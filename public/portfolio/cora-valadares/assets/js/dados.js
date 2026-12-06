// Dados da página (marca fictícia). Nome, registro e telefone ficam só aqui.
// Horas em decimal: 6.25 = 6h15, 12.5 = 12h30.

export const DADOS = {
  nome: "Cora Valadares", primeiroNome: "Cora", profissao: "Nutricionista",
  crn: "CRN-0 00000 (exemplo)", cidade: "São Paulo · consultório e on-line",
  whats: "(00) 00000-0000", email: "contato@exemplo.com",
  fotoAbertura: "abertura-clinica-a", foco: "62% 50%", focoCel: "74% 40%"
};

// Cada rotina tem: as barras (linha do dia da seção 2), a agenda (o que a pessoa conta na
// 1ª consulta, tela do aplicativo), as 4 refeições, o ajuste da semana 3 e uma frase.
export const ROTINAS = {
  escritorio: {
    titulo: "Escritório", sub: "das 9h às 18h", chip: "Escritório",
    barras: [
      { k: "transito",   a: 6.5,   b: 8.5,  rot: "trânsito", tipo: "transito" },
      { k: "trabalho",   a: 9,     b: 12.25, rot: "trabalho", tipo: "trabalho", rotuloEm: 11.62 },
      { k: "reuniao",    a: 9.5,   b: 11,   rot: "reunião",  tipo: "reuniao", rotuloEm: 10.45 },
      { k: "trabalho2",  a: 13.25, b: 18,   rot: "trabalho", tipo: "trabalho" },
      { k: "treino",     a: 18.5,  b: 20,   rot: "treino",   tipo: "treino", rotuloEm: 19.45 },
      { k: "sono-noite", a: 23,    b: 24,   rot: "sono",     tipo: "sono", abertoFim: true }
    ],
    agenda: [
      { h: 6.5,   b: 8.5,   txt: "Trânsito", tipo: "transito" },
      { h: 9,     b: 12.25, txt: "Trabalho", extra: "reunião às 9h30", tipo: "trabalho" },
      { h: 13.25, b: 18,    txt: "Trabalho", tipo: "trabalho" },
      { h: 18.5,  b: 20,    txt: "Treino", tipo: "treino" },
      { h: 23,              txt: "Dormir", tipo: "sono" }
    ],
    refeicoes: [
      { k: "m1", h: 6.25,  curto: "Café",   nome: "Café antes do trânsito",  prato: "pão com ovo mexido e mamão" },
      { k: "m2", h: 12.75, curto: "Almoço", nome: "Almoço no intervalo",     prato: "arroz, feijão, frango grelhado e salada" },
      { k: "m3", h: 18.25, curto: "Lanche", nome: "Lanche antes do treino",  prato: "iogurte natural com banana e aveia" },
      { k: "m4", h: 20.5,  curto: "Jantar", nome: "Jantar depois do treino", prato: "omelete de forno com legumes" }
    ],
    ajuste: { k: "m3", para: 17.5, pede: "Saio correndo para o treino. Às 18h15 não dá para lanchar.", responde: "Então leva o lanche e come às 17h30, ainda no trabalho." },
    frase: "Café antes do trânsito, almoço no intervalo e lanche antes do treino.",
    aria: "Rotina de escritório: trânsito das 6h30 às 8h30, trabalho das 9h às 12h15 e das 13h15 às 18h, treino às 18h30. Refeições às 6h15, 12h45, 18h15 e 20h30."
  },
  plantao: {
    titulo: "Plantão à noite", sub: "das 19h às 7h", chip: "Plantão",
    barras: [
      { k: "sono-manha", a: 6,     b: 9,     rot: "sono",           tipo: "sono", abertoIni: true },
      { k: "cochilo",    a: 14.5,  b: 16.5,  rot: "cochilo",        tipo: "sono" },
      { k: "transito",   a: 17.75, b: 18.75, rot: "trânsito",       tipo: "transito" },
      { k: "trabalho",   a: 19,    b: 24,    rot: "plantão até 7h", tipo: "trabalho", abertoFim: true }
    ],
    agenda: [
      { h: 6,     b: 9,     txt: "Dormir", extra: "depois do plantão", tipo: "sono", ate: true },
      { h: 14.5,  b: 16.5,  txt: "Cochilo", tipo: "sono" },
      { h: 17.75, b: 18.75, txt: "Trânsito", tipo: "transito" },
      { h: 19,    b: 7,     txt: "Plantão", tipo: "trabalho" }
    ],
    refeicoes: [
      { k: "m1", h: 9.5,   curto: "Café",    nome: "Café ao acordar",      prato: "tapioca com queijo e café com leite" },
      { k: "m2", h: 13,    curto: "Almoço",  nome: "Almoço",               prato: "arroz, feijão, carne moída com abobrinha" },
      { k: "m3", h: 17.25, curto: "Jantar",  nome: "Jantar antes de sair", prato: "sopa de legumes com frango e pão" },
      { k: "m4", h: 23.5,  curto: "Marmita", nome: "Marmita no plantão",   prato: "arroz, feijão, frango e legumes" }
    ],
    ajuste: { k: "m4", para: 22.5, pede: "Às 23h30 começa a ronda e a marmita fica para depois.", responde: "Passa a marmita para 22h30, antes da ronda." },
    frase: "O café vem depois de dormir, às 9h30, e a marmita vai junto para o plantão.",
    aria: "Dia de plantão noturno: sono até 9h, cochilo das 14h30 às 16h30, plantão das 19h às 7h. Refeições às 9h30, 13h, 17h15 e 23h30."
  },
  treino6: {
    titulo: "Treino às 6h", sub: "antes do trabalho", chip: "Treino às 6h",
    barras: [
      { k: "treino",     a: 6,   b: 7,    rot: "treino",   tipo: "treino" },
      { k: "transito",   a: 7.5, b: 8.5,  rot: "trânsito", tipo: "transito" },
      { k: "trabalho",   a: 8.5, b: 17.5, rot: "trabalho", tipo: "trabalho", rotuloEm: 13.75 },
      { k: "sono-noite", a: 22,  b: 24,   rot: "sono",     tipo: "sono", abertoFim: true }
    ],
    agenda: [
      { h: 6,   b: 7,    txt: "Treino", tipo: "treino" },
      { h: 7.5, b: 8.5,  txt: "Trânsito", tipo: "transito" },
      { h: 8.5, b: 17.5, txt: "Trabalho", tipo: "trabalho" },
      { h: 22,           txt: "Dormir", tipo: "sono" }
    ],
    refeicoes: [
      { k: "m1", h: 7.25, curto: "Café",   nome: "Café depois do treino", prato: "pão com ovo, queijo branco e fruta" },
      { k: "m2", h: 12,   curto: "Almoço", nome: "Almoço",                prato: "arroz, feijão, carne e legumes refogados" },
      { k: "m3", h: 15.5, curto: "Lanche", nome: "Lanche da tarde",       prato: "iogurte natural com fruta e aveia" },
      { k: "m4", h: 19.5, curto: "Jantar", nome: "Jantar",                prato: "frango desfiado com purê de abóbora" }
    ],
    ajuste: { k: "m3", para: 16, pede: "Às 15h30 tenho reunião toda semana.", responde: "Passa o lanche para 16h, logo depois da reunião." },
    frase: "Meia banana antes do treino, se quiser, e o café de verdade depois.",
    aria: "Rotina com treino às 6h: treino das 6h às 7h, trabalho das 8h30 às 17h30. Refeições às 7h15, 12h, 15h30 e 19h30."
  },
  filhos: {
    titulo: "Filhos pequenos", sub: "escola às 7h", chip: "Filhos pequenos",
    barras: [
      { k: "escola",     a: 7,     b: 7.75,  rot: "escola",   tipo: "criancas" },
      { k: "trabalho",   a: 8,     b: 17,    rot: "trabalho", tipo: "trabalho", rotuloEm: 14 },
      { k: "busca",      a: 17.25, b: 18,    rot: "busca",    tipo: "criancas" },
      { k: "criancas",   a: 18,    b: 20.5,  rot: "crianças", tipo: "criancas" },
      { k: "sono-noite", a: 23,    b: 24,    rot: "sono",     tipo: "sono", abertoFim: true }
    ],
    agenda: [
      { h: 7,     b: 7.75, txt: "Escola", tipo: "criancas" },
      { h: 8,     b: 17,   txt: "Trabalho", tipo: "trabalho" },
      { h: 17.25, b: 18,   txt: "Busca na escola", tipo: "criancas" },
      { h: 18,    b: 20.5, txt: "Crianças", extra: "banho e janta", tipo: "criancas" },
      { h: 23,             txt: "Dormir", tipo: "sono" }
    ],
    refeicoes: [
      { k: "m1", h: 6.5,  curto: "Café",   nome: "Café com as crianças",   prato: "pão, ovo mexido e fruta" },
      { k: "m2", h: 12,   curto: "Almoço", nome: "Almoço",                 prato: "marmita: arroz, feijão, carne de panela e legumes" },
      { k: "m3", h: 16,   curto: "Lanche", nome: "Lanche antes de buscar", prato: "fruta e castanhas" },
      { k: "m4", h: 19.5, curto: "Jantar", nome: "Jantar com as crianças", prato: "arroz, feijão, frango e legumes para todos" }
    ],
    ajuste: { k: "m3", para: 16.75, pede: "Às 16h ainda estou em reunião.", responde: "Leva a fruta e come às 16h45, antes de sair para a busca." },
    frase: "Um cardápio só para a casa toda, criança incluída.",
    aria: "Rotina com filhos pequenos: escola às 7h, trabalho das 8h às 17h, busca às 17h15, crianças até 20h30. Refeições às 6h30, 12h, 16h e 19h30."
  }
};

// Ordem dos botões (e do gancho window.__rotina(1 a 4))
export const ORDEM_ROTINAS = ["escritorio", "plantao", "treino6", "filhos"];

// Seção 2: a dieta de 3 em 3 horas sobre a rotina de escritório
export const DIFERENCA = {
  rotina: "escritorio",
  dieta: [7, 10, 13, 16, 19, 22],
  choques: { 7: "7h no trânsito", 10: "10h na reunião", 19: "19h no treino" },
  choqueBarra: { 7: "transito", 10: "reuniao", 19: "treino" },
  destino: [6.25, 12.75, 12.75, 18.25, 20.5, 20.5], // para onde cada ponto desliza
  somem: [1, 5],                                     // 10h e 22h se juntam aos vizinhos e somem
  // notas que ficariam encostadas: a do lanche cresce para a esquerda e a do jantar para a direita
  ancora: { m3: "dir", m4: "esq" }
};

// Seção O processo: as 4 etapas (o celular mostra cada uma)
export const PASSOS = [
  { quando: "Dia 1",           titulo: "1ª consulta",   texto: "Uma hora sobre o seu dia: que horas acorda, onde almoça, quando treina e o que não come de jeito nenhum." },
  { quando: "Semana 1",        titulo: "Plano inicial", texto: "As refeições entram nos intervalos que você já tem. O plano chega no aplicativo, com receitas simples." },
  { quando: "Semanas 2 a 6",   titulo: "Ajustes",       texto: "Você conta pelo aplicativo o que não deu certo, e a Cora ajusta um ponto por semana." },
  { quando: "Mês 2 em diante", titulo: "Vira hábito",   texto: "Retorno por volta de 60 dias. A meta é saber o que comer em cada horário sem abrir o plano." }
];

// 6.25 > "6h15", 12.5 > "12h30", 20 > "20h"
export function horaTexto(h) {
  let hh = Math.floor(h + 1e-6), mm = Math.round((h - hh) * 60);
  if (mm === 60) { hh += 1; mm = 0; }
  return mm ? `${hh}h${String(mm).padStart(2, "0")}` : `${hh}h`;
}
