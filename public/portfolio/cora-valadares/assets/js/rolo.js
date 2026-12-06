// Dígitos que rolam: o texto velho sobe e o novo entra por baixo, coluna por coluna.
// Usado nos horários do aplicativo (o que muda é a hora) e nos números das receitas.

const criar = (pai, cls, txt) => {
  const e = document.createElement("span");
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  pai.append(e);
  return e;
};

// Monta as colunas de a para b e devolve set(p), para a rolagem controlar (scrub).
// Colunas com o mesmo caractere ficam paradas; as outras rolam em sequência.
export function rolo(el, a, b) {
  const n = Math.max(a.length, b.length);
  el.textContent = "";
  el.classList.add("rolo");
  el.setAttribute("aria-label", b);
  const tiras = [];
  for (let i = 0; i < n; i++) {
    const ca = a[i] ?? "", cb = b[i] ?? "";
    const col = criar(el, "rolo__col");
    col.setAttribute("aria-hidden", "true");
    const tira = criar(col, "");
    criar(tira, "", ca || "​");
    criar(tira, "", cb || "​");
    if (ca !== cb) tiras.push(tira);
  }
  const passo = tiras.length > 1 ? 0.5 / (tiras.length - 1) : 0;
  let ultimo = -1;
  function set(p) {
    if (Math.abs(p - ultimo) < 0.001) return;
    ultimo = p;
    tiras.forEach((t, i) => {
      const k = Math.min(1, Math.max(0, (p - i * passo) / (1 - passo * (tiras.length - 1) || 1)));
      t.style.transform = `translate3d(0, ${(-50 * k).toFixed(2)}%, 0)`;
    });
  }
  set(0);
  return { set, a, b };
}

// Troca animada (0,5 s, 0,03 s entre dígitos) e volta a ser texto simples no fim.
export function rolar(gsap, el, novo, { duration = 0.5, stagger = 0.03, delay = 0, fim } = {}) {
  const velho = el.getAttribute("aria-label") ?? el.textContent;
  if (velho === novo) { fim?.(); return null; }
  const r = rolo(el, velho, novo);
  const proxy = { p: 0 };
  return gsap.to(proxy, {
    p: 1, duration: duration + stagger * 4, delay, ease: "power2.inOut",
    onUpdate: () => r.set(proxy.p),
    onComplete: () => { if (fim) fim(); else { el.classList.remove("rolo"); el.textContent = novo; el.removeAttribute("aria-label"); } }
  });
}

// Entrada: cada caractere sobe de baixo (yPercent 100 > 0) dentro da própria máscara.
export function prepararEntrada(el) {
  const txt = el.textContent;
  el.textContent = "";
  el.classList.add("rolo");
  el.setAttribute("aria-label", txt);
  return [...txt].map((c) => {
    const col = criar(el, "rolo__col");
    col.setAttribute("aria-hidden", "true");
    const t = criar(col, "", c === " " ? " " : c);
    return t;
  });
}
