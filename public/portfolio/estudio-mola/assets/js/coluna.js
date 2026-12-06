// A coluna 3D do Estúdio Mola, escrita em código com Three.js (nenhum modelo baixado).
// 24 vértebras (C1 a L5) montadas com formas simples (corpo torneado, anel, processos), sacro e cóccix,
// discos azul-petróleo. Começa tensa (curvas exageradas, desvio lateral, torção) e se alinha com a rolagem.
// Toque numa região: a câmera vai até ela. Modo exame: shader de borda (fresnel), estilo raio-x.

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Mola } from "./nucleo.js";

const { ScrollTrigger, reduz, toque, marcarPronto } = Mola;
const secao = document.getElementById("coluna");
const canvas = secao.querySelector(".coluna__canvas");
const camadaRotulos = secao.querySelector(".coluna__rotulos");
const passos = [...secao.querySelectorAll(".coluna__passo")];
const botoesRegiao = [...secao.querySelectorAll(".regiao")];
const cartaoTexto = secao.querySelector(".coluna__cartao-texto");
const botaoExame = secao.querySelector(".coluna__exame");

const TEXTOS = {
  cervical: "Pescoço e cabeça. A gente olha como você gira e inclina, a posição da cabeça no dia a dia e se a dor desce para o ombro ou o braço.",
  toracica: "Meio das costas e costelas. Olhamos a respiração, a rotação e a postura de quem passa horas na mesa.",
  lombar: "A região que mais aparece na avaliação. Vemos como você se curva, levanta peso e senta, e o que alivia ou piora a dor.",
  sacro: "A base da coluna e o encaixe com o quadril. Olhamos apoio, equilíbrio e como a força passa das pernas para as costas."
};
const TEXTO_INICIAL = cartaoTexto.textContent;

/* ------------------------------------------------------------------ renderizador */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (erro) {
  renderer = null;
}
if (!renderer) {
  canvas.hidden = true;
  secao.querySelector(".coluna__sem3d").hidden = false;
  ligarSemTres();
  marcarPronto("coluna");
} else {
  iniciar();
}

function ligarSemTres() {
  botoesRegiao.forEach((b) => b.addEventListener("click", () => {
    const ja = b.getAttribute("aria-pressed") === "true";
    botoesRegiao.forEach((o) => o.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", String(!ja));
    cartaoTexto.textContent = ja ? TEXTO_INICIAL : TEXTOS[b.dataset.regiao];
  }));
}

function iniciar() {
  const DPR_MAX = toque ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPR_MAX));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);

  const cena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);

  // luz da manhã: sol quente pela esquerda, contraluz frio por trás
  const sol = new THREE.DirectionalLight(0xffdfb3, 2.7);
  sol.position.set(-7, 9, 8);
  const contra = new THREE.DirectionalLight(0x9fe6ee, 1.5);
  contra.position.set(6, 2, -9);
  const ceu = new THREE.HemisphereLight(0xf6e6d0, 0x0b2c31, 0.55);
  cena.add(sol, contra, ceu);

  /* -------------------------------------------------------------- textura de poros (normal map gerado) */
  function texturaPoros() {
    const n = 256, alt = new Float32Array(n * n);
    const rnd = (() => { let s = 99; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
    for (let o = 0, amp = 1, f = 8; o < 4; o++, amp *= 0.5, f *= 2) {
      const g = new Float32Array((f + 1) * (f + 1)).map(() => rnd());
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const gx = (x / n) * f, gy = (y / n) * f, x0 = Math.floor(gx), y0 = Math.floor(gy);
        const tx = gx - x0, ty = gy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
        const v = (i, j) => g[((j % f) * (f + 1)) + (i % f)];
        const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * sx;
        const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * sx;
        alt[y * n + x] += (a + (b - a) * sy) * amp;
      }
    }
    const c = document.createElement("canvas"); c.width = c.height = n;
    const ctx = c.getContext("2d"), img = ctx.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const h = (i, j) => alt[((j + n) % n) * n + ((i + n) % n)];
      const dx = (h(x + 1, y) - h(x - 1, y)) * 2.2, dy = (h(x, y + 1) - h(x, y - 1)) * 2.2;
      const l = Math.hypot(dx, dy, 1), k = (y * n + x) * 4;
      img.data[k] = (-dx / l * 0.5 + 0.5) * 255; img.data[k + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }
  const poros = texturaPoros();

  /* -------------------------------------------------------------- materiais */
  const baseOsso = new THREE.MeshPhysicalMaterial({
    color: 0xece0cb, roughness: 0.6, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.5,
    sheen: 0.5, sheenRoughness: 0.75, sheenColor: new THREE.Color(0xffe6c0),
    normalMap: poros, normalScale: new THREE.Vector2(0.28, 0.28),
    emissive: new THREE.Color(0xf2c38a), emissiveIntensity: 0
  });
  const matDisco = new THREE.MeshPhysicalMaterial({
    color: 0x2f8088, roughness: 0.3, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.2,
    emissive: new THREE.Color(0x0d3a40), emissiveIntensity: 0.45
  });
  const exameVert = /* glsl */`
    varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`;
  const exameFrag = /* glsl */`
    uniform vec3 cor; uniform float forca; uniform float realce;
    varying vec3 vN; varying vec3 vV;
    void main() {
      float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
      f = pow(f, 1.7);
      vec3 c = mix(cor, vec3(1.0), f * 0.55) + realce * vec3(1.0, 0.85, 0.55) * 0.6;
      gl_FragColor = vec4(c, (0.05 + f * 0.95) * forca);
    }`;
  const criarExame = (cor, forca) => new THREE.ShaderMaterial({
    uniforms: { cor: { value: new THREE.Color(cor) }, forca: { value: forca }, realce: { value: 0 } },
    vertexShader: exameVert, fragmentShader: exameFrag,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });

  /* -------------------------------------------------------------- geometria das vértebras */
  function cilindro(rTopo, rBase, alt, dir, base) {
    const g = new THREE.CylinderGeometry(rTopo, rBase, alt, 10, 1);
    g.translate(0, alt / 2, 0); // base na origem, topo em +y
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    g.applyQuaternion(q);
    g.translate(base.x, base.y, base.z);
    return g;
  }
  function corpoTorneado(r, h, bojo = 0.07) {
    const pts = [new THREE.Vector2(0.001, -h / 2)];
    const seg = 12;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, y = -h / 2 + h * t;
      let rr = r * (1 - bojo * Math.sin(Math.PI * t));
      const borda = Math.min(t, 1 - t);
      if (borda < 0.12) rr *= 0.9 + 0.1 * (borda / 0.12);
      pts.push(new THREE.Vector2(rr, y));
    }
    pts.push(new THREE.Vector2(0.001, h / 2));
    const g = new THREE.LatheGeometry(pts, 30);
    g.scale(1, 1, 0.8);
    return g;
  }
  function geoVertebra(tipo, r, h) {
    const partes = [];
    const corpo = corpoTorneado(r, h, tipo === "lombar" ? 0.09 : 0.06);
    corpo.translate(0, 0, r * 0.2);
    partes.push(corpo);
    const rf = r * (tipo === "cervical" ? 0.6 : tipo === "toracica" ? 0.46 : 0.5);
    const tubo = r * (tipo === "lombar" ? 0.17 : tipo === "cervical" ? 0.13 : 0.15);
    const zAnel = r * 0.2 - r * 0.8 - rf * 0.72;
    const anel = new THREE.TorusGeometry(rf, tubo, 9, 26);
    anel.rotateX(Math.PI / 2);
    anel.scale(1.08, 1.9 * (h / (r * 0.9)) * 0.42, 1);
    anel.translate(0, 0, zAnel);
    partes.push(anel);
    const atras = new THREE.Vector3(0, 0, zAnel - rf);
    // processo espinhoso
    if (tipo === "lombar") {
      const L = r * 1.2;
      const g = new THREE.BoxGeometry(r * 0.16, h * 0.62, L, 1, 1, 1);
      g.translate(0, -h * 0.05, atras.z - L / 2 + tubo * 0.5);
      partes.push(g);
    } else {
      const ang = tipo === "toracica" ? 0.95 : 0.32;
      const L = tipo === "toracica" ? r * 1.75 : r * 1.1;
      const dir = new THREE.Vector3(0, -Math.sin(ang), -Math.cos(ang));
      partes.push(cilindro(tubo * 0.45, tubo * 1.1, L, dir, atras.clone().add(new THREE.Vector3(0, 0, tubo * 0.4))));
      if (tipo === "cervical") { // ponta bífida
        const ponta = atras.clone().add(dir.clone().multiplyScalar(L * 0.92));
        [-1, 1].forEach((s) => partes.push(cilindro(tubo * 0.2, tubo * 0.45, r * 0.25, new THREE.Vector3(s * 0.7, -0.3, -0.6), ponta)));
      }
    }
    // processos transversos
    const Lt = tipo === "lombar" ? r * 1.45 : tipo === "toracica" ? r * 1.2 : r * 0.85;
    const traz = tipo === "toracica" ? -0.55 : tipo === "lombar" ? -0.12 : 0.05;
    [-1, 1].forEach((s) => {
      const base = new THREE.Vector3(s * rf * 0.92, 0, zAnel + rf * 0.15);
      partes.push(cilindro(tubo * 0.45, tubo * 0.9, Lt, new THREE.Vector3(s, tipo === "toracica" ? 0.12 : 0, traz), base));
      // processos articulares (pilares que encaixam na vizinha)
      const art = new THREE.Vector3(s * rf * 0.7, 0, zAnel - rf * 0.25);
      partes.push(cilindro(tubo * 0.55, tubo * 0.7, h * 0.55, new THREE.Vector3(s * 0.15, 1, -0.1), art));
      partes.push(cilindro(tubo * 0.55, tubo * 0.7, h * 0.55, new THREE.Vector3(s * 0.15, -1, -0.1), art));
    });
    const g = mergeGeometries(partes.map((p) => p.index ? p.toNonIndexed() : p), false);
    partes.forEach((p) => p.dispose());
    g.computeVertexNormals();
    return g;
  }
  function geoSacral(r, h, asa) {
    const partes = [];
    const corpo = corpoTorneado(r, h, 0.03);
    corpo.translate(0, 0, r * 0.15);
    partes.push(corpo);
    if (asa > 0) { // asas arredondadas que fundem o sacro numa peça triangular
      [-1, 1].forEach((s) => {
        const g = new THREE.SphereGeometry(1, 24, 16);
        g.scale(asa * 0.5 + r * 0.22, h * 1.35, r * 0.5);
        g.translate(s * (r * 0.5 + asa * 0.4), 0, -r * 0.1);
        partes.push(g);
      });
      const crista = new THREE.SphereGeometry(1, 14, 10);
      crista.scale(r * 0.16, h * 0.55, r * 0.34);
      crista.translate(0, 0, -r * 0.82);
      partes.push(crista);
    }
    const g = mergeGeometries(partes.map((p) => p.index ? p.toNonIndexed() : p), false);
    partes.forEach((p) => p.dispose());
    g.computeVertexNormals();
    return g;
  }

  /* -------------------------------------------------------------- as peças em ordem (de cima para baixo) */
  const pecas = [];
  const lerp = THREE.MathUtils.lerp;
  for (let i = 0; i < 7; i++) pecas.push({ nome: "C" + (i + 1), regiao: "cervical", tipo: "cervical", r: lerp(0.3, 0.37, i / 6), h: lerp(0.19, 0.22, i / 6), dh: 0.075 });
  for (let i = 0; i < 12; i++) pecas.push({ nome: "T" + (i + 1), regiao: "toracica", tipo: "toracica", r: lerp(0.4, 0.53, i / 11), h: lerp(0.24, 0.31, i / 11), dh: lerp(0.065, 0.085, i / 11) });
  for (let i = 0; i < 5; i++) pecas.push({ nome: "L" + (i + 1), regiao: "lombar", tipo: "lombar", r: lerp(0.58, 0.66, i / 4), h: lerp(0.34, 0.37, i / 4), dh: lerp(0.11, 0.125, i / 4) });
  for (let i = 0; i < 5; i++) pecas.push({ nome: "S" + (i + 1), regiao: "sacro", tipo: "sacral", r: lerp(0.6, 0.3, i / 4), h: lerp(0.3, 0.2, i / 4), dh: 0, asa: lerp(0.9, 0.25, i / 4) });
  for (let i = 0; i < 4; i++) pecas.push({ nome: "Co" + (i + 1), regiao: "sacro", tipo: "coccix", r: lerp(0.2, 0.1, i / 3), h: lerp(0.13, 0.09, i / 3), dh: 0.02 });
  pecas[pecas.length - 1].dh = 0;

  const grupo = new THREE.Group();
  cena.add(grupo);
  const REGIOES = ["cervical", "toracica", "lombar", "sacro"];
  const matRegiao = Object.fromEntries(REGIOES.map((r) => [r, baseOsso.clone()]));
  const exameOsso = Object.fromEntries(REGIOES.map((r) => [r, criarExame(0x6fdcff, 0.9)]));
  const exameDisco = criarExame(0x2f9fd0, 0.55);
  const malhasOsso = [];
  pecas.forEach((p) => {
    const geo = p.tipo === "sacral" ? geoSacral(p.r, p.h, p.asa)
      : p.tipo === "coccix" ? (() => { const g = new THREE.SphereGeometry(p.r, 16, 12); g.scale(1, p.h / p.r, 0.8); return g; })()
      : geoVertebra(p.tipo, p.r, p.h);
    const m = new THREE.Mesh(geo, matRegiao[p.regiao]);
    m.userData = { peca: p, normal: matRegiao[p.regiao], exame: exameOsso[p.regiao] };
    grupo.add(m);
    p.malha = m;
    malhasOsso.push(m);
  });
  // discos entre as vértebras que têm disco depois
  const discos = [];
  pecas.forEach((p, i) => {
    if (!p.dh || i === pecas.length - 1) return;
    if (p.tipo === "sacral" || p.tipo === "coccix") return;
    const r = Math.min(p.r, pecas[i + 1].r) * 0.96;
    const g = corpoTorneado(r, 1, -0.05);
    const m = new THREE.Mesh(g, matDisco);
    m.userData = { normal: matDisco, exame: exameDisco };
    grupo.add(m);
    discos.push({ malha: m, de: i, r });
  });

  // silhueta do corpo, só no modo exame
  const torsoPts = [[0.001, 6.1], [0.95, 6.0], [1.05, 5.4], [1.0, 4.9], [2.6, 4.2], [2.75, 3.4], [2.35, 1.2], [1.95, -0.6], [2.15, -2.2], [2.55, -3.4], [2.35, -4.6], [0.001, -4.8]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(torsoPts).getPoints(60), 48), criarExame(0x3fa8d8, 0.16));
  torso.scale.set(1, 1, 0.6);
  torso.position.z = -0.1;
  torso.visible = false;
  grupo.add(torso);

  /* -------------------------------------------------------------- curvas: tensa e no eixo */
  // t = 0 no topo (C1) e 1 na ponta do cóccix. x = lado, z = frente.
  const PONTOS_T = [0, 0.08, 0.17, 0.38, 0.62, 0.73, 0.84, 0.93, 1];
  const EIXO = { x: [0, 0, 0, 0, 0, 0, 0, 0, 0], z: [0.1, 0.32, 0.02, -0.42, -0.05, 0.3, 0.02, -0.38, -0.22] };
  const TENSA = { x: [0.18, 0.3, 0.52, 0.95, 0.18, -0.68, -0.26, -0.08, 0], z: [1.2, 0.98, 0.3, -1.08, -0.22, 0.62, 0.05, -0.42, -0.28] };
  const seededJ = (() => { let s = 1234; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1; })();
  pecas.forEach((p) => { p.jx = seededJ() * 0.13; p.jz = seededJ() * 0.13; });

  const curva = new THREE.CatmullRomCurve3(PONTOS_T.map(() => new THREE.Vector3()), false, "centripetal");
  curva.arcLengthDivisions = 160;
  const tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), tmpE = new THREE.Euler();
  const CIMA = new THREE.Vector3(0, 1, 0), tmpV = new THREE.Vector3(), tmpT = new THREE.Vector3();
  const easeIO = (t) => t * t * (3 - 2 * t);
  let alturaTotal = 0;

  function posicionar(a, tempo) {
    const e = easeIO(a);
    const respiro = reduz ? 0 : Math.sin(tempo * 1.3);
    const sDisco = lerp(0.62, 1.06, e) + respiro * 0.035 * e;
    let L = 0;
    pecas.forEach((p) => { p.s0 = L; L += p.h + p.dh * sDisco; });
    alturaTotal = L;
    PONTOS_T.forEach((t, i) => {
      curva.points[i].set(lerp(TENSA.x[i], EIXO.x[i], e), (0.5 - t) * L * 0.985, lerp(TENSA.z[i], EIXO.z[i], e));
    });
    curva.updateArcLengths();
    const comp = curva.getLength();
    const torcao = 1 - e;
    pecas.forEach((p, i) => {
      const u = Math.min(0.9999, (p.s0 + p.h / 2) / L);
      curva.getPointAt(u, tmpV);
      curva.getTangentAt(u, tmpT).negate();
      const m = p.malha;
      m.position.copy(tmpV);
      tmpQ.setFromUnitVectors(CIMA, tmpT);
      tmpQ2.setFromAxisAngle(tmpT, 0.55 * Math.sin((i / pecas.length) * Math.PI * 2.2) * torcao);
      tmpE.set(p.jx * torcao, 0, p.jz * torcao);
      m.quaternion.copy(tmpQ2).multiply(tmpQ).multiply(new THREE.Quaternion().setFromEuler(tmpE));
      m.scale.setScalar(comp / L);
    });
    discos.forEach((d) => {
      const p = pecas[d.de], q = pecas[d.de + 1];
      const u = Math.min(0.9999, (p.s0 + p.h + p.dh * sDisco / 2) / L);
      curva.getPointAt(u, tmpV);
      d.malha.position.copy(tmpV);
      d.malha.quaternion.copy(p.malha.quaternion).slerp(q.malha.quaternion, 0.5);
      d.malha.scale.set(1, p.dh * sDisco * (comp / L), 1);
    });
  }

  /* -------------------------------------------------------------- câmera, arraste, regiões */
  let largura = 1, altura = 1, celular = false;
  function medir() {
    largura = canvas.clientWidth || innerWidth;
    altura = canvas.clientHeight || innerHeight;
    celular = largura < 900;
    renderer.setSize(largura, altura, false);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    sujo = true;
  }
  addEventListener("resize", medir);

  let progressoRolagem = 0, aAlvo = 0, aAtual = 0;
  let arraste = 0, arrasteVel = 0, apertado = false, xIni = 0, moveu = 0, ultimoToque = 0;
  let regiaoSel = null, regiaoHover = null;
  const foco = { y: 0, dist: 1, alvoY: 0, alvoDist: 1 };
  let exame = false;
  let sujo = true;

  function centroRegiao(nome) {
    const ms = pecas.filter((p) => p.regiao === nome).map((p) => p.malha.position.y);
    return (Math.min(...ms) + Math.max(...ms)) / 2;
  }

  const raycaster = new THREE.Raycaster();
  const ponteiro = new THREE.Vector2();
  function regiaoNoPonto(ev) {
    const r = canvas.getBoundingClientRect();
    ponteiro.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ponteiro, camera);
    const hit = raycaster.intersectObjects(malhasOsso, false)[0];
    return hit ? hit.object.userData.peca.regiao : null;
  }
  canvas.addEventListener("pointerdown", (ev) => { apertado = true; xIni = ev.clientX; moveu = 0; arrasteVel = 0; canvas.setPointerCapture?.(ev.pointerId); });
  canvas.addEventListener("pointermove", (ev) => {
    if (apertado) {
      const dx = ev.clientX - xIni;
      xIni = ev.clientX;
      moveu += Math.abs(dx);
      arraste += dx * 0.009;
      arrasteVel = dx * 0.009;
      ultimoToque = performance.now();
      sujo = true;
    } else if (ev.pointerType === "mouse") {
      const reg = regiaoNoPonto(ev);
      if (reg !== regiaoHover) { regiaoHover = reg; canvas.dataset.cursor = reg ? "tocar" : "arraste"; sujo = true; }
    }
  });
  const soltar = (ev) => {
    if (!apertado) return;
    apertado = false;
    if (moveu < 6) { const reg = regiaoNoPonto(ev); selecionar(reg && reg === regiaoSel ? null : reg); }
  };
  canvas.addEventListener("pointerup", soltar);
  canvas.addEventListener("pointercancel", () => { apertado = false; });
  canvas.addEventListener("pointerleave", () => { if (regiaoHover) { regiaoHover = null; sujo = true; } });
  canvas.dataset.cursor = "arraste";

  function selecionar(nome) {
    regiaoSel = nome || null;
    botoesRegiao.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.regiao === regiaoSel)));
    cartaoTexto.textContent = regiaoSel ? TEXTOS[regiaoSel] : TEXTO_INICIAL;
    sujo = true;
  }
  botoesRegiao.forEach((b) => b.addEventListener("click", () => selecionar(b.dataset.regiao === regiaoSel ? null : b.dataset.regiao)));

  function definirExame(ligar) {
    if (ligar === exame) return;
    exame = ligar;
    secao.classList.toggle("is-exame", ligar);
    botaoExame.setAttribute("aria-pressed", String(ligar));
    malhasOsso.forEach((m) => { m.material = ligar ? m.userData.exame : m.userData.normal; });
    discos.forEach((d) => { d.malha.material = ligar ? d.malha.userData.exame : d.malha.userData.normal; });
    torso.visible = ligar;
    sujo = true;
  }
  botaoExame.addEventListener("click", () => definirExame(!exame));
  document.addEventListener("mola:pulo", () => { aAtual = aAlvo; sujo = true; }); // num pulo, a coluna já chega no estado certo
  document.addEventListener("mola:raiox", (e) => definirExame(!!e.detail));

  // rótulos das vértebras no modo exame
  const NOMES_ROTULO = ["C1", "C7", "T1", "T6", "T12", "L1", "L5", "S1", "Co1"];
  const rotulos = NOMES_ROTULO.map((n) => {
    const el = document.createElement("span");
    el.className = "vrot";
    el.textContent = n === "Co1" ? "cóccix" : n;
    camadaRotulos.append(el);
    return { el, peca: pecas.find((p) => p.nome === n), x: -1, y: -1 };
  });
  const direitaCam = new THREE.Vector3();

  /* -------------------------------------------------------------- rolagem */
  ScrollTrigger.create({
    trigger: secao, start: "top top", end: "bottom bottom",
    onUpdate: (st) => {
      progressoRolagem = st.progress;
      aAlvo = reduz ? 1 : THREE.MathUtils.smoothstep(st.progress, 0.08, 0.78);
      const idx = st.progress < 0.34 ? 0 : st.progress < 0.68 ? 1 : 2;
      passos.forEach((li, i) => li.classList.toggle("is-ativo", i === idx));
      secao.style.setProperty("--alinhamento", aAlvo.toFixed(3));
      sujo = true;
    }
  });

  /* -------------------------------------------------------------- laço de desenho (só com a seção na tela) */
  let visivel = false, primeiro = true, rodando = false, ultimoT = performance.now();
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel && !rodando) { rodando = true; ultimoT = performance.now(); requestAnimationFrame(quadro); } }, { rootMargin: "200px" }).observe(secao);

  const realceAtual = Object.fromEntries(REGIOES.map((r) => [r, 0]));
  function quadro(agora) {
    if (!visivel) { rodando = false; return; }
    desenhar(agora);
    requestAnimationFrame(quadro);
  }
  function desenhar(agora) {
    const dt = Math.min(0.05, Math.max(0, (agora - ultimoT) / 1000));
    ultimoT = agora;
    const tempo = agora / 1000;

    aAtual += (aAlvo - aAtual) * (1 - Math.pow(0.0015, dt));
    // arraste com inércia, volta devagar ao ângulo da rolagem
    if (!apertado) {
      arraste += arrasteVel; arrasteVel *= Math.pow(0.02, dt);
      if (agora - ultimoToque > 2600) arraste *= Math.pow(0.35, dt);
    }
    posicionar(aAtual, tempo);

    // foco da câmera
    foco.alvoY = regiaoSel ? centroRegiao(regiaoSel) : 0;
    foco.alvoDist = regiaoSel ? (celular ? 0.62 : 0.5) : 1;
    const kf = 1 - Math.pow(0.01, dt);
    foco.y += (foco.alvoY - foco.y) * kf;
    foco.dist += (foco.alvoDist - foco.dist) * kf;

    const fovV = THREE.MathUtils.degToRad(camera.fov);
    const precisa = (alturaTotal + 1.6) / (celular ? 0.4 : 0.86);
    let R = precisa / (2 * Math.tan(fovV / 2));
    R *= foco.dist;
    const desvio = celular ? -0.05 * precisa * foco.dist : 0; // no celular a coluna fica entre o texto de cima e o painel de baixo
    const theta = THREE.MathUtils.lerp(-0.32, -1.28, easeIO(progressoRolagem)) + arraste + (reduz ? 0 : Math.sin(tempo * 0.35) * 0.06);
    const elev = 0.1;
    camera.position.set(Math.sin(theta) * R * Math.cos(elev), foco.y + desvio + Math.sin(elev) * R, Math.cos(theta) * R * Math.cos(elev));
    camera.lookAt(0, foco.y + desvio, 0);

    // realce da região (hover ou selecionada)
    REGIOES.forEach((r) => {
      const quer = r === regiaoSel ? 1 : r === regiaoHover ? 0.55 : 0;
      realceAtual[r] += (quer - realceAtual[r]) * (1 - Math.pow(0.002, dt));
      matRegiao[r].emissiveIntensity = realceAtual[r] * 0.62;
      exameOsso[r].uniforms.realce.value = realceAtual[r];
    });

    renderer.render(cena, camera);

    if (exame) {
      direitaCam.setFromMatrixColumn(camera.matrixWorld, 0);
      rotulos.forEach((rt) => {
        const p = rt.peca;
        tmpV.copy(p.malha.position).addScaledVector(direitaCam, p.r * 2.4 + 0.25).project(camera);
        const x = Math.round((tmpV.x * 0.5 + 0.5) * largura), y = Math.round((-tmpV.y * 0.5 + 0.5) * altura);
        if (x !== rt.x || y !== rt.y) { rt.x = x; rt.y = y; rt.el.style.transform = `translate3d(${x}px, ${y - 8}px, 0)`; }
      });
    }

    if (primeiro) { primeiro = false; marcarPronto("coluna"); }
  }

  medir();
  posicionar(0, 0);
  // desenha um primeiro quadro mesmo fora da tela, para a gravação e para o primeiro scroll
  requestAnimationFrame((t) => desenhar(t));

  window.__coluna = { selecionar, definirExame };
}
