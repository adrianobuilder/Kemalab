// Manhã Solar · simulador de estimativa. A conta roda no navegador, com as premissas
// listadas no rodapé (fonte e data de cada uma). Nada é enviado para lugar nenhum.

export const PREMISSAS = {
  tarifaPadrao: 1.1,          // R$/kWh com impostos (ANEEL InfoTarifas, jun/2026, + ICMS e PIS/Cofins médios)
  hsp: { sudeste: 5.2, sul: 4.5, outros: 4.5 }, // kWh/m² por dia (Atlas Brasileiro de Energia Solar, INPE)
  rendimento: [0.75, 0.8],    // premissa de mercado
  placaW: 585,                // premissa
  precoWp: 2.45,              // R$ por Wp instalado (Radar Solfácil, 1º tri 2026)
  fioB: 0.1239,               // R$ por kWh compensado, exemplo CPFL Paulista 2026 (60% do Fio B)
  minimo: { mono: 30, bi: 50, tri: 100 },
};
const SUDESTE = ["SP", "RJ", "MG", "ES"];
const SUL = ["PR", "SC", "RS"];
export const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

const brl = (v, casas = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const arred = (v, passo) => Math.round(v / passo) * passo;
function dinheiro(v) {
  if (v >= 1000) return `R$ ${brl(v / 1000, v >= 100000 ? 0 : 1)} mil`;
  return `R$ ${brl(v)}`;
}
function faixa(a, b, fmt) { return fmt(a) === fmt(b) ? fmt(a) : `${fmt(a)} a ${fmt(b)}`; }

export function calcular({ conta, ligacao, uf, tarifa }) {
  const P = PREMISSAS;
  const regiao = SUDESTE.includes(uf) ? "sudeste" : SUL.includes(uf) ? "sul" : "outros";
  const hsp = P.hsp[regiao];
  const consumo = conta / tarifa;
  const minimo = P.minimo[ligacao] ?? 50;
  const alvo = Math.max(0, consumo - minimo);
  const [r0, r1] = P.rendimento;
  const kwpMin = alvo / (hsp * 30 * r1);
  const kwpMax = alvo / (hsp * 30 * r0);
  const placasMin = Math.ceil((kwpMin * 1000) / P.placaW - 1e-9);
  const placasMax = Math.ceil((kwpMax * 1000) / P.placaW - 1e-9);
  const potMin = (placasMin * P.placaW) / 1000, potMax = (placasMax * P.placaW) / 1000;
  const invMin = potMin * 1000 * P.precoWp, invMax = potMax * 1000 * P.precoWp;
  const depoisMin = alvo * P.fioB;
  const depoisMax = alvo * P.fioB + minimo * tarifa;
  const ecoMin = Math.max(0, conta - depoisMax), ecoMax = Math.max(0, conta - depoisMin);
  const baixo = alvo < 80;
  return { regiao, hsp, consumo, minimo, alvo, kwpMin, kwpMax, placasMin, placasMax, potMin, potMax, invMin, invMax, depoisMin, depoisMax, ecoMin, ecoMax, baixo, tarifa, conta };
}

export function ligarSimulador(form, casa) {
  const $ = (s) => form.querySelector(s);
  const conta = $("#sim-conta"), faixaConta = $("#sim-conta-faixa"), uf = $("#sim-uf"), tarifa = $("#sim-tarifa");
  const saida = {
    placas: $("[data-n=placas]"), pot: $("[data-n=pot]"), inv: $("[data-n=inv]"), depois: $("[data-n=depois]"), eco: $("[data-n=eco]"),
    aviso: $("[data-n=aviso]"), capacidade: $("[data-n=capacidade]"), consumo: $("[data-n=consumo]"), regiao: $("[data-n=regiao]"),
  };
  uf.innerHTML = UFS.map((u) => `<option value="${u}"${u === "SP" ? " selected" : ""}>${u}</option>`).join("");

  const ler = () => ({
    conta: Math.min(20000, Math.max(0, parseFloat(String(conta.value).replace(",", ".")) || 0)),
    ligacao: form.querySelector("input[name=ligacao]:checked")?.value || "bi",
    uf: uf.value,
    tarifa: Math.min(3, Math.max(0.4, parseFloat(String(tarifa.value).replace(",", ".")) || PREMISSAS.tarifaPadrao)),
  });

  let ultimo = "";
  function escrever(el, txt) { if (el && el.textContent !== txt) { el.textContent = txt; el.classList.remove("is-mudou"); void el.offsetWidth; el.classList.add("is-mudou"); } }

  function atualizar() {
    const e = ler();
    const r = calcular(e);
    const chave = JSON.stringify(e);
    if (chave === ultimo) return r;
    ultimo = chave;
    const NOMES = { sudeste: "Sudeste, 5,2 kWh/m² por dia", sul: "Sul, 4,5 kWh/m² por dia", outros: "4,5 kWh/m² por dia, o valor mais baixo da faixa, para não exagerar" };
    escrever(saida.consumo, `${brl(r.consumo)} kWh por mês`);
    escrever(saida.regiao, NOMES[r.regiao]);
    form.classList.toggle("is-baixo", r.baixo);
    if (r.baixo || e.conta <= 0) {
      escrever(saida.placas, "0");
      escrever(saida.pot, "não compensa");
      escrever(saida.inv, "não se aplica");
      escrever(saida.depois, `cerca de ${dinheiro(arred(e.conta, 5))}`);
      escrever(saida.eco, "pequena");
      escrever(saida.aviso, `Com essa conta, o consumo fica perto do mínimo da ligação (${r.minimo} kWh). A energia solar pode não compensar. A visita técnica tira a dúvida sem custo de projeto.`);
      casa?.setPaineis(0, 0);
      if (saida.capacidade) saida.capacidade.hidden = true;
      return r;
    }
    escrever(saida.placas, faixa(r.placasMin, r.placasMax, (v) => brl(v)));
    escrever(saida.pot, `${faixa(r.potMin, r.potMax, (v) => brl(v, 1))} kWp`);
    escrever(saida.inv, faixa(arred(r.invMin, 100), arred(r.invMax, 100), dinheiro));
    escrever(saida.depois, `${faixa(arred(r.depoisMin, 5), arred(r.depoisMax, 5), dinheiro)} por mês`);
    escrever(saida.eco, `${faixa(arred(r.ecoMin, 10), arred(r.ecoMax, 10), dinheiro)} por mês`);
    escrever(saida.aviso, `O mínimo da sua ligação continua (${r.minimo} kWh) e a taxa de iluminação pública da cidade também. A geração real varia com clima, sombra, telhado e consumo.`);
    const cap = casa?.capacidade ?? 34;
    if (saida.capacidade) {
      saida.capacidade.hidden = r.placasMax <= cap;
      saida.capacidade.textContent = `Acima de ${cap} placas, só a visita técnica confirma se o telhado e a garagem comportam.`;
    }
    casa?.setPaineis(Math.min(r.placasMin, cap), Math.min(r.placasMax, cap));
    form.dispatchEvent(new CustomEvent("simulou", { detail: r, bubbles: true }));
    return r;
  }

  let t = null;
  const agendar = () => { clearTimeout(t); t = setTimeout(atualizar, 90); };
  conta.addEventListener("input", () => { faixaConta.value = conta.value; agendar(); });
  faixaConta.addEventListener("input", () => { conta.value = faixaConta.value; agendar(); pintarFaixa(); });
  form.addEventListener("change", agendar);
  tarifa.addEventListener("input", agendar);
  form.addEventListener("submit", (e) => e.preventDefault());

  function pintarFaixa() {
    const min = +faixaConta.min, max = +faixaConta.max;
    const k = (Math.min(max, Math.max(min, +faixaConta.value)) - min) / (max - min);
    faixaConta.style.setProperty("--k", k.toFixed(3));
  }
  conta.addEventListener("input", pintarFaixa);
  pintarFaixa();
  return { atualizar, ler };
}
