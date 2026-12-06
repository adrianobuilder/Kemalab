// Manhã Solar · a casa em 3D, escrita em código com Three.js.
// O sol cruza o céu com a rolagem (amanhecer, meio-dia, fim de tarde), as placas descem
// no telhado conforme o simulador, e o Raio-X mostra o caminho da energia por dentro da casa.
import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOutBack = (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/* ------------------------------------------------------------------ texturas feitas em canvas */
function canvasTex(w, h, desenhar, { repeat = [1, 1], srgb = true } = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  desenhar(c.getContext("2d", { willReadFrequently: true }), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  return t;
}

// mapa normal a partir de um canvas de altura (Sobel): ondulação da telha, reboco
function normalDeAltura(fonte, forca = 2, repeat = [1, 1]) {
  const w = fonte.width, h = fonte.height;
  const src = fonte.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); const out = g.createImageData(w, h);
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = -(H(x + 1, y) - H(x - 1, y)) * forca, ny = (H(x, y + 1) - H(x, y - 1)) * forca;
    const inv = 1 / Math.hypot(nx, ny, 1);
    const i = (y * w + x) * 4;
    out.data[i] = (nx * inv * 0.5 + 0.5) * 255; out.data[i + 1] = (ny * inv * 0.5 + 0.5) * 255; out.data[i + 2] = (inv * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 8;
  return t;
}

function texAlturaReboco(seed = 5) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, rad = 2 + r() * 9;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const v = r() > 0.5 ? 255 : 0;
      gr.addColorStop(0, `rgba(${v},${v},${v},${0.08 + r() * 0.1})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }, { srgb: false });
}

function ruido(g, w, h, alfa, seed, tam = 1) {
  const r = rng(seed);
  const img = g.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y += tam) for (let x = 0; x < w; x += tam) {
    const v = (r() - 0.5) * alfa;
    for (let yy = 0; yy < tam; yy++) for (let xx = 0; xx < tam; xx++) {
      const i = ((y + yy) * w + (x + xx)) * 4;
      img.data[i] = clamp(img.data[i] + v, 0, 255);
      img.data[i + 1] = clamp(img.data[i + 1] + v, 0, 255);
      img.data[i + 2] = clamp(img.data[i + 2] + v, 0, 255);
    }
  }
  g.putImageData(img, 0, 0);
}

// telha cerâmica capa e canal: cada coluna é um meio cilindro sombreado
function texTelha(cor = [186, 92, 54], seed = 7) {
  const r = rng(seed);
  const desenhar = (g, w, h, bump) => {
    const linhas = 4, colunas = 6;
    const lh = h / linhas, cw = w / colunas;
    for (let li = 0; li < linhas; li++) {
      for (let ci = 0; ci < colunas; ci++) {
        const x = ci * cw + (li % 2 ? cw * 0.5 : 0);
        const tint = (r() - 0.5) * 26;
        const grad = g.createLinearGradient(x, 0, x + cw, 0);
        if (bump) {
          grad.addColorStop(0, "#3a3a3a"); grad.addColorStop(0.5, "#e8e8e8"); grad.addColorStop(1, "#3a3a3a");
        } else {
          const [R, G, B] = cor.map((v) => clamp(v + tint, 0, 255));
          grad.addColorStop(0, `rgb(${R * 0.62},${G * 0.6},${B * 0.6})`);
          grad.addColorStop(0.42, `rgb(${Math.min(255, R * 1.12)},${Math.min(255, G * 1.1)},${Math.min(255, B * 1.06)})`);
          grad.addColorStop(1, `rgb(${R * 0.58},${G * 0.55},${B * 0.55})`);
        }
        g.fillStyle = grad;
        g.fillRect(x, li * lh, cw, lh);
        g.fillRect(x - w, li * lh, cw, lh);
        // sombra da sobreposição no pé de cada fiada
        const s = g.createLinearGradient(0, li * lh + lh * 0.78, 0, (li + 1) * lh);
        s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(1, bump ? "rgba(0,0,0,.9)" : "rgba(40,12,4,.55)");
        g.fillStyle = s;
        g.fillRect(x, li * lh, cw, lh);
        g.fillRect(x - w, li * lh, cw, lh);
      }
    }
    if (!bump) ruido(g, w, h, 18, seed + 3, 2);
  };
  const map = canvasTex(256, 256, (g, w, h) => desenhar(g, w, h, false));
  const bumpMap = canvasTex(256, 256, (g, w, h) => desenhar(g, w, h, true), { srgb: false });
  return { map, bumpMap };
}

function texReboco(base = "#e9dcc4", seed = 11) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    ruido(g, w, h, 14, seed, 1);
    ruido(g, w, h, 10, seed + 1, 4);
  });
}

function texGrama() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#5b7c3d"; g.fillRect(0, 0, w, h);
    const r = rng(23);
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h, rad = 30 + r() * 90;
      const claro = i % 2 === 0;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, claro ? "rgba(126,154,74,.55)" : "rgba(58,88,40,.55)");
      gr.addColorStop(1, claro ? "rgba(126,154,74,0)" : "rgba(58,88,40,0)");
      g.fillStyle = gr;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(dx, dy); g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore(); }
    }
    ruido(g, w, h, 26, 21, 1);
    ruido(g, w, h, 12, 24, 3);
  }, { repeat: [30, 30] });
}

function texAsfalto(vertical = false) {
  const W = vertical ? 128 : 1024, Hh = vertical ? 1024 : 128;
  return canvasTex(W, Hh, (g, w, h) => {
    g.fillStyle = "#3a3c41"; g.fillRect(0, 0, w, h);
    ruido(g, w, h, 26, 31, 1);
    ruido(g, w, h, 10, 32, 4);
    // marcas de pneu
    g.fillStyle = "rgba(20,20,22,.18)";
    if (vertical) { g.fillRect(w * 0.22, 0, w * 0.1, h); g.fillRect(w * 0.68, 0, w * 0.1, h); }
    else { g.fillRect(0, h * 0.22, w, h * 0.1); g.fillRect(0, h * 0.68, w, h * 0.1); }
    // faixa central tracejada
    g.fillStyle = "rgba(236,226,196,.85)";
    for (let i = 0; i < 5; i++) {
      if (vertical) g.fillRect(w / 2 - 2, (i / 5) * h + h * 0.03, 4, h * 0.1);
      else g.fillRect((i / 5) * w + w * 0.03, h / 2 - 2, w * 0.1, 4);
    }
  }, { repeat: vertical ? [1, 20] : [20, 1] });
}

function texCalcada() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#c9c2b6"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(90,80,70,.35)"; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); }
    ruido(g, w, h, 16, 41, 1);
  }, { repeat: [30, 1] });
}

// a placa: 6 x 12 meias células, barramentos prateados, moldura de alumínio
function texPlaca() {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = "#c8ccd2"; g.fillRect(0, 0, w, h);
    const m = 7, cols = 6, rows = 12;
    const cw = (w - m * 2) / cols, ch = (h - m * 2) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = m + c * cw, y = m + r * ch + (r >= rows / 2 ? 2 : 0);
      const gr = g.createLinearGradient(x, y, x + cw, y + ch);
      gr.addColorStop(0, "#0d1d3d"); gr.addColorStop(0.55, "#132a57"); gr.addColorStop(1, "#0b1834");
      g.fillStyle = gr;
      g.fillRect(x + 1, y + 1, cw - 2, ch - 2);
      g.fillStyle = "rgba(190,200,220,.35)";
      for (let b = 1; b <= 3; b++) g.fillRect(x + (cw * b) / 4, y + 1, 0.8, ch - 2);
    }
    g.fillStyle = "rgba(200,205,215,.9)"; g.fillRect(m, h / 2 - 1, w - m * 2, 3);
  });
}

function texMadeira() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#8a5a35"; g.fillRect(0, 0, w, h);
    const r = rng(51);
    for (let i = 0; i < 16; i++) {
      const y = (i * h) / 16;
      g.fillStyle = `rgba(${60 + r() * 30},${36 + r() * 20},${20 + r() * 10},.35)`;
      g.fillRect(0, y, w, h / 16 - 3);
      g.fillStyle = "rgba(20,10,4,.55)"; g.fillRect(0, y + h / 16 - 3, w, 3);
    }
    ruido(g, w, h, 20, 52, 1);
  });
}

function texAgua() {
  // mapa normal de ondinhas para a piscina
  return canvasTex(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w * Math.PI * 2, v = y / h * Math.PI * 2;
      const nx = Math.sin(u * 3 + Math.cos(v * 2) * 1.5) * 0.5 + Math.sin(u * 7 + v * 5) * 0.25;
      const ny = Math.cos(v * 4 + Math.sin(u * 2) * 1.2) * 0.5 + Math.cos(v * 9 - u * 3) * 0.2;
      const i = (y * w + x) * 4;
      img.data[i] = 128 + nx * 60; img.data[i + 1] = 128 + ny * 60; img.data[i + 2] = 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { repeat: [2, 1], srgb: false });
}

function texFolha() {
  return canvasTex(128, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rng(61);
    g.strokeStyle = "#5c6b2c"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 6); g.stroke();
    for (let i = 0; i < 60; i++) {
      const y = h - 10 - (i / 60) * (h - 30);
      const len = (w / 2 - 4) * (0.55 + 0.45 * Math.sin((i / 60) * Math.PI)) * (0.85 + r() * 0.15);
      for (const lado of [-1, 1]) {
        g.strokeStyle = `rgb(${46 + r() * 30},${88 + r() * 34},${30 + r() * 18})`;
        g.lineWidth = 6.5;
        g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + lado * len * 0.6, y - 4, w / 2 + lado * len, y + 10); g.stroke();
      }
    }
  });
}

function texTronco() {
  return canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = "#7b6a55"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? "rgba(40,30,20,.35)" : "rgba(255,240,220,.08)"; g.fillRect(0, (i * h) / 26, w, 4); }
    ruido(g, w, h, 20, 71, 1);
  }, { repeat: [1, 3] });
}

/* ------------------------------------------------------------------ geometria: telhado de quatro águas */
// w (x) maior que d (z). Base em y=0, cumeeira em y=alt. UV em metros.
function geoQuatroAguas(w, d, alt) {
  const r = Math.max(0.01, w - d);
  const A = new THREE.Vector3(-w / 2, 0, d / 2), B = new THREE.Vector3(w / 2, 0, d / 2);
  const C = new THREE.Vector3(w / 2, 0, -d / 2), D = new THREE.Vector3(-w / 2, 0, -d / 2);
  const R1 = new THREE.Vector3(-r / 2, alt, 0), R2 = new THREE.Vector3(r / 2, alt, 0);
  const pos = [], uv = [];
  const face = (pts, eixoU, base) => {
    // eixoU: direção do beiral; v sobe a água
    const n = new THREE.Vector3().subVectors(pts[1], pts[0]).cross(new THREE.Vector3().subVectors(pts[2], pts[0])).normalize();
    const eixoV = new THREE.Vector3().crossVectors(n, eixoU).normalize();
    for (const p of pts) {
      pos.push(p.x, p.y, p.z);
      const q = new THREE.Vector3().subVectors(p, base);
      uv.push(q.dot(eixoU), q.dot(eixoV));
    }
  };
  const ex = new THREE.Vector3(1, 0, 0), ez = new THREE.Vector3(0, 0, 1);
  face([A, B, R2], ex, A); face([A, R2, R1], ex, A);            // frente (+z)
  face([C, D, R1], ex.clone().negate(), C); face([C, R1, R2], ex.clone().negate(), C); // fundo
  face([D, A, R1], ez, D);                                       // esquerda
  face([B, C, R2], ez.clone().negate(), B);                      // direita
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ a cena */
export function criarCasa(canvas, opcoes = {}) {
  const celular = matchMedia("(max-width: 720px)").matches;
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.6;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  let visivel = true, precisaRender = true, rafId = null, ultimo = 0, tempo = 0, primeiroQuadro = false;
  let placasMexeram = false, ultimoDiaSombra = -1;
  let largura = 1, altura = 1;
  const cena = new THREE.Scene();
  const fog = new THREE.FogExp2(0xe7b48f, 0.0043);
  cena.fog = fog;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 1500);
  const alvoCam = new THREE.Vector3(-2.2, 2.6, 2.4);

  /* céu físico + ambiente que acompanha o sol */
  const ceu = new Sky();
  ceu.scale.setScalar(5000);
  const U = ceu.material.uniforms;
  U.turbidity.value = 5.5; U.rayleigh.value = 1.9; U.mieCoefficient.value = 0.006; U.mieDirectionalG.value = 0.86;
  U.cloudCoverage.value = 0.32; U.cloudDensity.value = 0.42; U.cloudElevation.value = 0.55; U.cloudScale.value = 0.00028;
  cena.add(ceu);
  const ceuAmb = new Sky(); ceuAmb.material = ceu.material; ceuAmb.scale.setScalar(5000);
  const cenaAmb = new THREE.Scene(); cenaAmb.add(ceuAmb);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;

  const sol = new THREE.DirectionalLight(0xffffff, 3);
  sol.castShadow = true;
  sol.shadow.mapSize.set(celular ? 2048 : 4096, celular ? 2048 : 4096);
  Object.assign(sol.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 300 });
  sol.shadow.bias = -0.0002; sol.shadow.normalBias = 0.05; sol.shadow.radius = 4;
  cena.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight(0xbcd2ff, 0x5a4a3a, 0.8);
  cena.add(hemi);

  /* materiais */
  const telha = texTelha();
  telha.map.repeat.set(1 / 1.1, 1 / 1.0);
  const telhaN = normalDeAltura(telha.bumpMap.image, 7, [1 / 1.1, 1]);
  const matTelha = new THREE.MeshStandardMaterial({ map: telha.map, normalMap: telhaN, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.74, color: 0xffffff });
  const rebocoN = normalDeAltura(texAlturaReboco().image, 3, [1, 1]);
  const matParede = new THREE.MeshStandardMaterial({ map: texReboco(), normalMap: rebocoN, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.92, color: 0xffffff });
  const matParede2 = new THREE.MeshStandardMaterial({ map: texReboco("#f4efe6", 13), normalMap: rebocoN, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.9 });
  const matBeiral = new THREE.MeshStandardMaterial({ color: 0xf7f3ec, roughness: 0.7 });
  const matVidro = new THREE.MeshPhysicalMaterial({ color: 0x7c90ab, roughness: 0.05, metalness: 0.6, envMapIntensity: 1.25, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0xffbb70, emissiveIntensity: 0 });
  const matMoldura = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.5 });
  const matMadeira = new THREE.MeshStandardMaterial({ map: texMadeira(), roughness: 0.65 });
  const matGrama = new THREE.MeshStandardMaterial({ map: texGrama(), roughness: 1 });
  const matAsfalto = new THREE.MeshStandardMaterial({ map: texAsfalto(), roughness: 0.92 });
  const matAsfaltoV = new THREE.MeshStandardMaterial({ map: texAsfalto(true), roughness: 0.92 });
  const matCalcada = new THREE.MeshStandardMaterial({ map: texCalcada(), roughness: 0.9 });
  const matPiso = new THREE.MeshStandardMaterial({ color: 0xd8cbb5, roughness: 0.85 });
  const aguaN = texAgua();
  const matAgua = new THREE.MeshStandardMaterial({ color: 0x2fb2cf, roughness: 0.05, metalness: 0.15, envMapIntensity: 1.1, normalMap: aguaN, normalScale: new THREE.Vector2(0.35, 0.35), emissive: 0x0fb8d8, emissiveIntensity: 0 });
  const matPlaca = new THREE.MeshPhysicalMaterial({ map: texPlaca(), roughness: 0.09, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.5 });
  const texFantasma = canvasTex(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(244,194,107,.10)"; g.fillRect(6, 6, w - 12, h - 12);
    g.strokeStyle = "rgba(255,214,140,.95)"; g.lineWidth = 7; g.setLineDash([16, 11]);
    g.strokeRect(6, 6, w - 12, h - 12);
  });
  const matPlacaFantasma = new THREE.MeshBasicMaterial({ map: texFantasma, transparent: true, depthWrite: false, toneMapped: false });
  const matAluminio = new THREE.MeshStandardMaterial({ color: 0xb9bec6, metalness: 0.85, roughness: 0.35 });
  const matArbusto = new THREE.MeshStandardMaterial({ color: 0x3f6b33, roughness: 0.95 });
  const matMorro = new THREE.MeshLambertMaterial({ color: 0x35512c });

  const casca = []; // malhas da casa que ficam transparentes no Raio-X
  const sombra = (m, recebe = true, projeta = true) => { m.castShadow = projeta; m.receiveShadow = recebe; return m; };
  const bloco = (w, h, d, mat, x, y, z, naCasca = true) => {
    const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
    m.position.set(x, y + h / 2, z);
    cena.add(m);
    if (naCasca) casca.push(m);
    return m;
  };

  /* chão, rua e calçada */
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), matGrama);
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(600, 8), matAsfalto);
  rua.rotation.x = -Math.PI / 2; rua.position.set(0, 0.02, 18.5); rua.receiveShadow = true; cena.add(rua);
  const calcada = new THREE.Mesh(new THREE.PlaneGeometry(600, 2.4), matCalcada);
  calcada.rotation.x = -Math.PI / 2; calcada.position.set(0, 0.05, 13.4); calcada.receiveShadow = true; cena.add(calcada);
  const calcada2 = calcada.clone(); calcada2.position.z = 23.6; cena.add(calcada2);
  const entrada = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 7.6), matPiso);
  entrada.rotation.x = -Math.PI / 2; entrada.position.set(-9.8, 0.04, 8.6); entrada.receiveShadow = true; cena.add(entrada);
  const caminho = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 7.4), matPiso);
  caminho.rotation.x = -Math.PI / 2; caminho.position.set(0.4, 0.04, 8.6); caminho.receiveShadow = true; cena.add(caminho);
  // muro baixo da frente
  for (const [x, w] of [[-13.6, 1.0], [-3.2, 3.6], [8.6, 18.8]]) bloco(w, 1.0, 0.25, matParede2, x, 0, 12.15, false);

  /* casa principal: 14 x 9 m, dois andares, beiral, telhado de quatro águas */
  bloco(14, 3.1, 9, matParede, 0, 0, 0);
  bloco(14.5, 0.28, 9.5, matBeiral, 0, 3.1, 0);
  bloco(13.4, 2.8, 8.6, matParede, 0, 3.38, -0.2);
  bloco(14.6, 0.22, 9.6, matBeiral, 0, 6.18, 0);
  const geoTelhado = geoQuatroAguas(15.6, 10.4, 2.3);
  const telhado = sombra(new THREE.Mesh(geoTelhado, matTelha));
  telhado.position.set(0, 6.4, 0);
  cena.add(telhado); casca.push(telhado);

  // janelas e porta (frente = +z)
  const janela = (w, h, x, y, z, rotY = 0) => {
    const g = new THREE.Group();
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matVidro);
    vidro.position.z = 0.03;
    const fr = 0.08;
    const partes = [[w + fr * 2, fr, 0, h / 2 + fr / 2], [w + fr * 2, fr, 0, -h / 2 - fr / 2], [fr, h, -w / 2 - fr / 2, 0], [fr, h, w / 2 + fr / 2, 0], [fr * 0.6, h, 0, 0]];
    for (const [pw, ph, px, py] of partes) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.1), matMoldura);
      m.position.set(px, py, 0.05); g.add(m);
    }
    g.add(vidro);
    g.position.set(x, y, z); g.rotation.y = rotY;
    cena.add(g);
    g.traverse((o) => { if (o.isMesh) casca.push(o); });
    return g;
  };
  janela(2.6, 1.5, -3.6, 1.6, 4.5); janela(2.6, 1.5, 4.4, 1.6, 4.5);
  janela(3.2, 1.6, -3.4, 4.75, 4.1); janela(1.4, 1.6, 0.6, 4.75, 4.1); janela(3.4, 1.9, 4.6, 4.7, 4.1);
  janela(2.2, 1.5, 7.0, 1.6, -1.2, Math.PI / 2); janela(2.2, 1.5, 6.72, 4.75, -1.4, Math.PI / 2);
  const porta = bloco(1.3, 2.4, 0.12, matMadeira, 0.4, 0, 4.56);
  // varanda do andar de cima com guarda-corpo de vidro
  bloco(4.2, 0.18, 1.4, matBeiral, 4.6, 3.38, 4.6);
  const guarda = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshStandardMaterial({ color: 0x9fc3d6, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  guarda.position.set(4.6, 4.08, 5.29); cena.add(guarda); casca.push(guarda);

  /* garagem com laje à esquerda: 6 x 7,5 m, platibanda */
  bloco(6.4, 3.2, 7.6, matParede2, -10.2, 0, 0.7);
  bloco(6.6, 0.45, 7.8, matBeiral, -10.2, 3.2, 0.7);
  const portao = bloco(4.6, 2.5, 0.1, matMadeira, -10.2, 0, 4.56);
  portao.material = matMadeira;

  /* pergolado da garagem: aparece só quando o sistema precisa de mais placas */
  const pergolado = new THREE.Group();
  const matPergola = new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 0.7 });
  for (const [x, z] of [[-13.3, 5.4], [-6.7, 5.4], [-13.3, 11.0], [-6.7, 11.0]]) {
    const p = sombra(new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 0.22), matPergola)); p.position.set(x, 1.35, z); pergolado.add(p);
  }
  for (const z of [5.4, 11.0]) { const v = sombra(new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.22, 0.24), matPergola)); v.position.set(-10, 2.75, z); pergolado.add(v); }
  for (let i = 0; i < 7; i++) { const v = sombra(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 5.9), matPergola)); v.position.set(-13.1 + i * 1.03, 2.9, 8.2); pergolado.add(v); }
  pergolado.scale.setScalar(0.001); pergolado.visible = false;
  cena.add(pergolado);

  /* piscina com deck */
  const deck = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.1, 6.4), matPiso);
  deck.position.set(12.2, 0.05, 1.6); deck.receiveShadow = true; cena.add(deck);
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.8), matAgua);
  agua.rotation.x = -Math.PI / 2; agua.position.set(12.2, 0.12, 1.6); cena.add(agua);
  const borda = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.06, 4.2), new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.6 }));
  borda.position.set(12.2, 0.09, 1.6); cena.add(borda);
  agua.position.y = 0.13;

  /* palmeiras feitas em código */
  const folhaTex = texFolha();
  const matFolha = new THREE.MeshStandardMaterial({ map: folhaTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 });
  const profFolha = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: folhaTex, alphaTest: 0.45 });
  const matTronco = new THREE.MeshStandardMaterial({ map: texTronco(), roughness: 0.9 });
  const palmeiras = [];
  const palmeira = (x, z, alt, incl, giro, seed) => {
    const r = rng(seed);
    const g = new THREE.Group();
    const geoT = new THREE.CylinderGeometry(0.15, 0.24, alt, 9, 10);
    const p = geoT.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + alt / 2; const k = (y / alt) ** 2; p.setX(i, p.getX(i) + incl * k); }
    geoT.computeVertexNormals();
    const tronco = sombra(new THREE.Mesh(geoT, matTronco)); tronco.position.y = alt / 2; g.add(tronco);
    const topo = new THREE.Vector3(incl, alt, 0);
    const folhas = new THREE.Group(); folhas.position.copy(topo); g.add(folhas);
    const n = 14;
    for (let i = 0; i < n; i++) {
      const geoF = new THREE.PlaneGeometry(1.7, 4.4, 2, 12);
      geoF.translate(0, 2.2, 0);
      const fp = geoF.attributes.position;
      for (let k = 0; k < fp.count; k++) { const y = fp.getY(k), x = fp.getX(k); fp.setZ(k, -0.12 * y * y + Math.abs(x) * 0.35); }
      geoF.computeVertexNormals();
      const f = new THREE.Mesh(geoF, matFolha);
      f.castShadow = true; f.customDepthMaterial = profFolha;
      const pivo = new THREE.Group();
      pivo.rotation.y = (i / n) * Math.PI * 2 + r() * 0.3;
      f.rotation.x = -(0.35 + r() * 0.65);
      pivo.add(f); folhas.add(pivo);
    }
    g.position.set(x, 0, z); g.rotation.y = giro;
    cena.add(g);
    palmeiras.push({ folhas, fase: r() * 6 });
    return g;
  };
  palmeira(9.2, 6.4, 7.5, 0.8, 0.4, 3); palmeira(16.8, -3.5, 8.6, -0.6, 1.2, 5); palmeira(-15.4, 8.5, 6.8, 0.6, 2.4, 9);
  palmeira(3.6, 9.6, 5.6, -0.4, 0.9, 13); palmeira(17.6, 9.2, 7.2, 0.5, 2.0, 17); palmeira(-16.5, -4.5, 9.0, 0.3, 0.2, 19);

  // arbustos e cerca viva
  const geoArb = new THREE.SphereGeometry(1, 18, 12);
  const arbustos = new THREE.InstancedMesh(geoArb, matArbusto, 40);
  { const r = rng(91); const m4 = new THREE.Matrix4(); let i = 0;
    const pos = [];
    for (let x = -16; x <= 18; x += 1.7) pos.push([x, -8.4]);
    for (let z = -7; z <= 10; z += 2.2) { pos.push([-17.2, z]); pos.push([19.2, z]); }
    pos.push([-3.5, 6.2], [-5.4, 6.4], [2.6, 6.0], [6.4, 6.3], [7.6, 9.8]);
    for (const [x, z] of pos) { if (i >= 40) break; const s = 0.6 + r() * 0.5; m4.compose(new THREE.Vector3(x, s * 0.6, z), new THREE.Quaternion(), new THREE.Vector3(s * 1.2, s, s * 1.1)); arbustos.setMatrixAt(i++, m4); }
    arbustos.count = i; arbustos.castShadow = true; arbustos.receiveShadow = true; cena.add(arbustos); }

  /* o bairro: ruas, calçadas, casas variadas, árvores e morros na névoa */
  const bairro = new THREE.Group(); cena.add(bairro);
  const placasViz = [];
  const telhaV1 = texTelha([180, 92, 58], 33), telhaV2 = texTelha([148, 80, 62], 37);
  for (const t of [telhaV1, telhaV2]) { t.map.repeat.set(1 / 1.1, 1); t.bumpMap.repeat.copy(t.map.repeat); }
  const matTelhaV1 = new THREE.MeshStandardMaterial({ map: telhaV1.map, normalMap: telhaN, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.8 });
  const matTelhaV2 = new THREE.MeshStandardMaterial({ map: telhaV2.map, normalMap: telhaN, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.8 });
  const coresViz = ["#efe6d6", "#f6f1e9", "#e6d2b8", "#eadbc9", "#dfe2dc", "#f1e3cf", "#e9d6c0", "#f3efe7"];
  const matsParedeViz = coresViz.map((c, i) => new THREE.MeshStandardMaterial({ map: texReboco(c, 300 + i), normalMap: rebocoN, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.92 }));
  const matLaje = new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.8 });
  const matJanelaViz = new THREE.MeshPhysicalMaterial({ color: 0x6f819b, roughness: 0.08, metalness: 0.5, envMapIntensity: 1.0, emissive: 0xffb866, emissiveIntensity: 0 });
  const matEntradaViz = new THREE.MeshStandardMaterial({ color: 0xcfc6b6, roughness: 0.9 });
  const janelasViz = [];
  const rb = rng(202);
  const casaViz = (x, z, giro, opc = {}) => {
    const w = opc.w ?? 10 + rb() * 4, d = opc.d ?? 8 + rb() * 2.4;
    const dois = opc.dois ?? rb() > 0.45;
    const h = dois ? 6.0 : 3.3;
    const g = new THREE.Group();
    const corpo = sombra(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matsParedeViz[Math.floor(rb() * matsParedeViz.length)]));
    corpo.position.y = h / 2; g.add(corpo);
    const nj = Math.max(2, Math.floor(w / 3.4));
    for (let k = 0; k < nj; k++) for (const andar of dois ? [1.5, 4.4] : [1.5]) {
      janelasViz.push({ g, p: new THREE.Vector3(-w / 2 + (k + 0.5) * (w / nj), andar, d / 2 + 0.03), giro: 0 });
      janelasViz.push({ g, p: new THREE.Vector3(-w / 2 + (k + 0.5) * (w / nj), andar, -d / 2 - 0.03), giro: Math.PI });
    }
    if (opc.plano ?? rb() < 0.2) {
      const laje = sombra(new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.55, d + 0.3), matLaje)); laje.position.y = h + 0.27; g.add(laje);
    } else {
      const tw = w + 1.2, td = d + 1.2, alt = 1.7 + rb() * 0.5;
      const t = sombra(new THREE.Mesh(geoQuatroAguas(tw, td, alt), rb() < 0.7 ? matTelhaV1 : matTelhaV2)); t.position.y = h + 0.05; g.add(t);
      const n = opc.placas ?? (rb() < 0.42 ? 6 + Math.floor(rb() * 7) : 0);
      // placas sempre na água virada para o norte (+z no mundo)
      if (n) placasViz.push({ g, tw, td, alt, h: h + 0.05, n, lado: Math.abs(giro) < 0.1 ? 1 : -1 });
    }
    const ent = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6), matEntradaViz);
    ent.rotation.x = -Math.PI / 2; ent.position.set(w / 2 - 2.2, 0.035, d / 2 + 3); ent.receiveShadow = true; g.add(ent);
    g.position.set(x, 0, z); g.rotation.y = giro;
    bairro.add(g);
  };
  const longeDaRua = (x) => Math.abs(x + 48) > 10 && Math.abs(x - 54) > 10;
  for (const x of [-33, -66, -90, -114, 38, 72, 96, 120]) casaViz(x + (rb() - 0.5) * 3, 0.5 + (rb() - 0.5) * 2, 0);
  for (let x = -124; x <= 126; x += 21) if (longeDaRua(x)) casaViz(x + (rb() - 0.5) * 3, 33 + (rb() - 0.5) * 2, Math.PI);
  for (let x = -118; x <= 126; x += 21) if (longeDaRua(x)) casaViz(x + (rb() - 0.5) * 3, -26 + (rb() - 0.5) * 2, Math.PI);
  for (let x = -124; x <= 126; x += 22) if (longeDaRua(x)) casaViz(x + (rb() - 0.5) * 3, -63 + (rb() - 0.5) * 2, 0);
  for (let x = -120; x <= 126; x += 22) if (longeDaRua(x)) casaViz(x + (rb() - 0.5) * 3, 68 + (rb() - 0.5) * 2, 0);
  // janelas dos vizinhos numa malha só
  {
    const jm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.15), matJanelaViz, janelasViz.length);
    const m = new THREE.Matrix4();
    janelasViz.forEach((j, i) => {
      j.g.updateMatrixWorld(true);
      m.compose(j.p, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), j.giro), new THREE.Vector3(1, 1, 1)).premultiply(j.g.matrixWorld);
      jm.setMatrixAt(i, m);
    });
    cena.add(jm);
  }
  // ruas e calçadas do bairro
  const ruaX = (z, comp = 600) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(comp, 8), matAsfalto); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.02, z); m.receiveShadow = true; cena.add(m);
    for (const dz of [-5.2, 5.2]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(comp, 2.4), matCalcada); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.05, z + dz); c.receiveShadow = true; cena.add(c); } };
  const ruaZ = (x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 600), matAsfaltoV); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.021, 0); m.receiveShadow = true; cena.add(m); };
  ruaX(-45); ruaX(87); ruaZ(-48); ruaZ(54);
  /* árvores: copas de 5 a 9 blocos irregulares, em 2 ou 3 verdes, lado de baixo mais escuro, vento leve */
  const uVento = { value: 0 };
  {
    const VERDES = [0x3d6a2e, 0x507c35, 0x2e5426, 0x678a3e, 0x46703a].map((c) => new THREE.Color(c));
    const variante = (seed) => {
      const rr = rng(seed);
      const n = 5 + Math.floor(rr() * 5);
      const paleta = [VERDES[Math.floor(rr() * 5)], VERDES[Math.floor(rr() * 5)], VERDES[Math.floor(rr() * 5)]];
      const partes = [];
      for (let i = 0; i < n; i++) {
        const g = new THREE.SphereGeometry(1, 14, 10);
        const r0 = 0.5 + rr() * 0.42;
        const ang = (i / n) * Math.PI * 2 + rr() * 0.6, dist = i === 0 ? 0 : 0.45 + rr() * 0.55;
        const cx = Math.cos(ang) * dist, cz = Math.sin(ang) * dist, cy = (rr() - 0.35) * 0.8 + (i === 0 ? 0.35 : 0);
        const f1 = rr() * 6, f2 = rr() * 6, f3 = rr() * 6;
        const base = paleta[i % paleta.length];
        const pos = g.attributes.position; const cores = new Float32Array(pos.count * 3);
        for (let k = 0; k < pos.count; k++) {
          const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k);
          const ruido = 1 + 0.18 * Math.sin(x * 4.1 + f1) * Math.sin(z * 3.6 + f2) + 0.11 * Math.sin(y * 5.7 + x * 2.3 + f3);
          const X = x * r0 * ruido + cx, Y = y * r0 * 0.8 * ruido + cy, Z = z * r0 * ruido + cz;
          pos.setXYZ(k, X, Y, Z);
          const luz = 0.42 + 0.58 * smooth(clamp((Y + 0.7) / 1.5, 0, 1));
          cores[k * 3] = base.r * luz; cores[k * 3 + 1] = base.g * luz; cores[k * 3 + 2] = base.b * luz;
        }
        g.setAttribute("color", new THREE.BufferAttribute(cores, 3));
        g.computeVertexNormals();
        partes.push(g);
      }
      const geo = mergeGeometries(partes, false);
      partes.forEach((g) => g.dispose());
      return geo;
    };
    const matCopa = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    matCopa.onBeforeCompile = (sh) => {
      sh.uniforms.uVento = uVento;
      sh.vertexShader = "uniform float uVento;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 fase = instanceMatrix[3].xz * 0.21;
        #else
          vec2 fase = vec2(0.0);
        #endif
        float alturaV = clamp(position.y + 0.8, 0.0, 2.2);
        transformed.x += sin(uVento * 1.4 + fase.x + fase.y) * 0.045 * alturaV;
        transformed.z += cos(uVento * 1.1 + fase.y * 1.3) * 0.035 * alturaV;`);
    };
    const matTroncoArv = new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 0.95 });
    const pontos = [];
    for (let x = -130; x <= 130; x += 9) {
      for (const zc of [-12.5, -44 + 5.6, -44 - 5.6, 50, 14 + 9.4]) {
        if (Math.abs(x) < 24 && zc > -15 && zc < 24) continue;
        if (rb() < 0.45) pontos.push([x + (rb() - 0.5) * 5, zc + (rb() - 0.5) * 3]);
      }
    }
    for (let i = 0; i < 24; i++) pontos.push([(rb() - 0.5) * 260, -80 - rb() * 40]);
    const geos = [variante(11), variante(23), variante(37)];
    const grupos = geos.map(() => []);
    pontos.forEach((pt, i) => grupos[i % 3].push(pt));
    const m = new THREE.Matrix4(), cor = new THREE.Color(), q = new THREE.Quaternion(), eixoY = new THREE.Vector3(0, 1, 0);
    const troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.2, 1, 7), matTroncoArv, pontos.length);
    let it = 0;
    grupos.forEach((lista, gi) => {
      const copas = new THREE.InstancedMesh(geos[gi], matCopa, lista.length);
      lista.forEach(([x, z], i) => {
        const s = 2.0 + rb() * 1.9, tronco = 1.2 + rb() * 1.4;
        q.setFromAxisAngle(eixoY, rb() * 6.28);
        m.compose(new THREE.Vector3(x, tronco + s * 0.7, z), q, new THREE.Vector3(s * (0.95 + rb() * 0.2), s * (0.85 + rb() * 0.2), s));
        copas.setMatrixAt(i, m);
        const k = 0.86 + rb() * 0.24; copas.setColorAt(i, cor.setRGB(k, k, k * 0.96));
        m.compose(new THREE.Vector3(x, (tronco + s * 0.4) / 2, z), q, new THREE.Vector3(1, tronco + s * 0.4, 1));
        troncos.setMatrixAt(it++, m);
      });
      copas.castShadow = true; copas.receiveShadow = true; cena.add(copas);
    });
    troncos.count = it; troncos.castShadow = true; cena.add(troncos);
  }

  /* morros no horizonte, na névoa, como no vídeo da abertura */
  { const geo = new THREE.CylinderGeometry(380, 380, 1, 200, 1, true);
    const p = geo.attributes.position; const r = rng(101);
    const fases = [r() * 6, r() * 6, r() * 6];
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0) {
        const a = Math.atan2(p.getZ(i), p.getX(i));
        const h = 34 + 16 * Math.sin(a * 3 + fases[0]) + 10 * Math.sin(a * 7 + fases[1]) + 5 * Math.sin(a * 19 + fases[2]);
        p.setY(i, Math.max(14, h));
      } else p.setY(i, -2);
    }
    geo.computeVertexNormals();
    const morros = new THREE.Mesh(geo, matMorro); morros.material.side = THREE.BackSide; cena.add(morros); }

  /* vagas das placas: telhado principal (12), laje da garagem (10), pergolado (12) */
  const vagas = [];
  {
    // água da frente do telhado principal: base em z = +5.2 (beiral), cumeeira em z = 0
    const W = 15.6, Dd = 10.4, H = 2.3, y0 = 6.4;
    const e = new THREE.Vector3(1, 0, 0);
    const sobe = new THREE.Vector3(0, H, -Dd / 2).normalize();
    const n = new THREE.Vector3().crossVectors(e, sobe).normalize();
    const base = new THREE.Vector3(0, y0, Dd / 2);
    const compAgua = Math.hypot(H, Dd / 2);
    const meia = (s) => W / 2 - (s / compAgua) * ((W - (W - Dd)) / 2);
    const pw = 1.13, pl = 2.28, gap = 0.05;
    const fileiras = [{ s0: 0.35, qtd: 8 }, { s0: 0.35 + pl + 0.12, qtd: 4 }];
    for (const f of fileiras) {
      const sMeio = f.s0 + pl / 2;
      const larg = f.qtd * pw + (f.qtd - 1) * gap;
      if (larg / 2 > meia(f.s0 + pl) - 0.25) console.warn("placas passam do telhado");
      for (let i = 0; i < f.qtd; i++) {
        const x = -larg / 2 + pw / 2 + i * (pw + gap);
        const p = base.clone().addScaledVector(e, x).addScaledVector(sobe, sMeio).addScaledVector(n, 0.13);
        const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, sobe, n));
        vagas.push({ p, q, n: n.clone(), grupo: "telhado" });
      }
    }
    // laje: duas fileiras de 5 placas inclinadas a 20 graus, viradas para o norte (+z)
    const inc = THREE.MathUtils.degToRad(20);
    const sobeL = new THREE.Vector3(0, Math.sin(inc), -Math.cos(inc));
    const nL = new THREE.Vector3().crossVectors(e, sobeL).normalize();
    const qL = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, sobeL, nL));
    for (const zc of [3.0, -0.6]) for (let i = 0; i < 5; i++) {
      const x = -12.5 + i * 1.16;
      vagas.push({ p: new THREE.Vector3(x, 3.65 + Math.sin(inc) * pl / 2 + 0.25, zc), q: qL, n: nL.clone(), grupo: "laje", suporte: true });
    }
    // pergolado: duas fileiras de 6, quase planas (10 graus)
    const inc2 = THREE.MathUtils.degToRad(10);
    const sobeP = new THREE.Vector3(0, Math.sin(inc2), -Math.cos(inc2));
    const nP = new THREE.Vector3().crossVectors(e, sobeP).normalize();
    const qP = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, sobeP, nP));
    for (const zc of [9.6, 7.1]) for (let i = 0; i < 6; i++) {
      const x = -12.9 + i * 1.16;
      vagas.push({ p: new THREE.Vector3(x, 3.18 + (9.6 - zc) * 0.18, zc), q: qP, n: nP.clone(), grupo: "pergolado" });
    }
  }
  const CAPACIDADE = vagas.length; // 34
  const LIMITE_LAJE = 22;

  const geoPlaca = new THREE.BoxGeometry(1.13, 2.28, 0.04);
  const placas = new THREE.InstancedMesh(geoPlaca, matPlaca, CAPACIDADE);
  placas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  placas.castShadow = true; placas.receiveShadow = true;
  placas.setColorAt(0, new THREE.Color(1, 1, 1));
  cena.add(placas);
  const fantasmas = new THREE.InstancedMesh(new THREE.BoxGeometry(1.13, 2.28, 0.02), matPlacaFantasma, CAPACIDADE);
  fantasmas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cena.add(fantasmas);
  // suportes de alumínio na laje (aparecem junto com cada placa)
  const suportes = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 0.06, 0.06), matAluminio, CAPACIDADE * 2);
  suportes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cena.add(suportes);

  const estado = vagas.map(() => ({ v: 0, alvo: 0, atraso: 0, f: 0, fAlvo: 0, flash: 0 }));
  let qtdSolidas = 0, qtdFantasmas = 0;
  const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), cor = new THREE.Color();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);

  function setPaineis(min, max = min) {
    min = clamp(Math.round(min), 0, CAPACIDADE); max = clamp(Math.round(max), min, CAPACIDADE);
    const antes = qtdSolidas;
    qtdSolidas = min; qtdFantasmas = max - min;
    let k = 0;
    estado.forEach((s, i) => {
      const novo = i < min ? 1 : 0;
      if (novo !== s.alvo) { s.atraso = reduz ? 0 : (novo ? (i - antes) : (antes - i)) * 0.07; if (novo) s.flash = 1; }
      s.alvo = novo;
      s.fAlvo = i >= min && i < max ? 1 : 0;
      k++;
    });
    precisaRender = true;
    return { capacidade: CAPACIDADE };
  }

  function atualizarPlacas(dt) {
    let mexeu = false;
    let usaPergolado = false;
    let si = 0;
    estado.forEach((s, i) => {
      const vg = vagas[i];
      if (s.atraso > 0) { s.atraso -= dt; mexeu = true; }
      else if (s.v !== s.alvo) { s.v = reduz ? s.alvo : clamp(s.v + (s.alvo ? dt / 0.55 : -dt / 0.35), 0, 1); mexeu = true; }
      if (s.f !== s.fAlvo) { s.f = reduz ? s.fAlvo : clamp(s.f + (s.fAlvo ? dt / 0.5 : -dt / 0.3), 0, 1); mexeu = true; }
      if (s.flash > 0 && s.v >= 1) { s.flash = Math.max(0, s.flash - dt * 1.6); mexeu = true; }
      if ((s.v > 0 || s.f > 0 || s.alvo || s.fAlvo) && vg.grupo === "pergolado") usaPergolado = true;
      // placa sólida
      if (s.v > 0) {
        const t = s.alvo ? easeOutBack(s.v) : s.v;
        v3.copy(vg.p).addScaledVector(vg.n, (1 - t) * 2.2);
        const esc = 0.86 + 0.14 * clamp(t, 0, 1.2);
        s3.set(esc, esc, 1);
        m4.compose(v3, vg.q, s3);
        placas.setMatrixAt(i, m4);
        const b = 1 + s.flash * 2.4;
        placas.setColorAt(i, cor.setRGB(b, b, b * 1.05));
      } else placas.setMatrixAt(i, zero);
      // fantasma (a faixa de cima do "5 a 6 placas")
      if (s.f > 0 && s.v === 0) {
        s3.set(s.f, s.f, 1); m4.compose(vg.p, vg.q, s3); fantasmas.setMatrixAt(i, m4);
      } else fantasmas.setMatrixAt(i, zero);
      // suportes da laje
      if (vg.suporte && s.v > 0) {
        const t = clamp(s.v, 0, 1);
        for (const off of [-0.7, 0.7]) {
          v3.copy(vg.p).addScaledVector(new THREE.Vector3(0, 0, 1), off * 0.9).setY(3.7 + 0.03);
          v3.y += off < 0 ? 0.42 : 0;
          m4.compose(v3, new THREE.Quaternion(), s3.set(t, 1, 1));
          suportes.setMatrixAt(si++, m4);
        }
      }
    });
    for (let j = si; j < CAPACIDADE * 2; j++) suportes.setMatrixAt(j, zero);
    placas.instanceMatrix.needsUpdate = true;
    if (placas.instanceColor) placas.instanceColor.needsUpdate = true;
    fantasmas.instanceMatrix.needsUpdate = true;
    suportes.instanceMatrix.needsUpdate = true;
    // pergolado entra quando o sistema passa da laje
    const pAlvo = usaPergolado ? 1 : 0;
    pergolado.userData.t = pergolado.userData.t ?? 0;
    if (pergolado.userData.t !== pAlvo) {
      pergolado.userData.t = reduz ? pAlvo : clamp(pergolado.userData.t + (pAlvo ? dt / 0.6 : -dt / 0.5), 0, 1);
      const t = smooth(pergolado.userData.t);
      pergolado.visible = t > 0.001;
      pergolado.scale.set(1, Math.max(0.001, t), 1);
      mexeu = true;
    }
    return mexeu;
  }

  /* placas fixas dos vizinhos (sempre na água virada para +z) */
  {
    const total = placasViz.reduce((a, b) => a + b.n, 0);
    const pv = new THREE.InstancedMesh(geoPlaca, matPlaca, Math.max(1, total));
    let i = 0;
    for (const v of placasViz) {
      v.g.updateMatrixWorld(true);
      const e = new THREE.Vector3(v.lado, 0, 0);
      const sobe = new THREE.Vector3(0, v.alt, -v.lado * v.td / 2).normalize();
      const n = new THREE.Vector3().crossVectors(e, sobe).normalize();
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, sobe, n));
      const porFila = Math.min(Math.ceil(v.n / 2), Math.floor((v.tw - 3) / 1.18));
      for (let k = 0; k < v.n && i < total; k++) {
        const fila = Math.floor(k / porFila), col = k % porFila;
        if (fila > 1) break;
        const x = (col - (porFila - 1) / 2) * 1.18 * (fila === 1 ? 0.8 : 1);
        const p = new THREE.Vector3(0, v.h, v.lado * v.td / 2).addScaledVector(e, x).addScaledVector(sobe, 1.35 + fila * 2.35).addScaledVector(n, 0.12);
        pv.setMatrixAt(i++, new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)).premultiply(v.g.matrixWorld));
      }
    }
    pv.count = i; pv.castShadow = true; cena.add(pv);
  }

  /* o caminho da energia (Raio-X) */
  const raio = new THREE.Group(); raio.visible = false; cena.add(raio);
  const uTempo = { value: 0 };
  const matFluxo = (corA, sentido = 1) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uTempo, uCor: { value: new THREE.Color(corA) }, uSentido: { value: sentido }, uForca: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform float uTempo; uniform vec3 uCor; uniform float uSentido; uniform float uForca; varying vec2 vUv;
      void main(){
        float traco = fract(vUv.x * 9.0 - uTempo * 0.9 * uSentido);
        float pulso = smoothstep(0.0, 0.18, traco) * (1.0 - smoothstep(0.42, 0.62, traco));
        float borda = 1.0 - abs(vUv.y - 0.5) * 2.0;
        float a = (0.45 + pulso * 1.0) * smoothstep(0.0, 0.5, borda) * uForca;
        gl_FragColor = vec4(uCor * (0.75 + pulso * 1.6), a);
      }`
  });
  const fluxos = [];
  const tubo = (pts, corA, sentido = 1, raioT = 0.09) => {
    raioT *= 1.7;
    const curva = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.1);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curva, 120, raioT, 8, false), matFluxo(corA, sentido));
    m.renderOrder = 10; raio.add(m); fluxos.push(m); return m;
  };
  const OURO = 0xffc66b, CIANO = 0x5ee0ff;
  // corrente contínua: placas -> inversor
  tubo([[0, 7.6, 2.4], [-3, 7.0, 3.6], [-6.9, 6.45, 4.9], [-7.05, 4.0, 4.75], [-7.6, 2.6, 4.7], [-9.4, 1.9, 4.7]], OURO, 1, 0.1);
  tubo([[-11.2, 3.9, 1.2], [-11.0, 3.4, 3.9], [-10.0, 2.2, 4.7]], OURO, 1, 0.08);
  // alternada: inversor -> quadro -> tomadas
  tubo([[-9.6, 1.7, 4.62], [-7.6, 2.0, 4.0], [-5.6, 1.4, 3.7]], CIANO, 1);
  tubo([[-5.6, 1.3, 3.7], [-3.0, 0.5, 2.5], [-1.4, 0.45, 1.6]], CIANO, 1, 0.06);
  tubo([[-5.6, 1.3, 3.7], [-2.0, 2.4, 0.2], [2.4, 0.5, -1.0]], CIANO, 1, 0.06);
  tubo([[-5.6, 1.3, 3.7], [0.0, 4.6, 1.0], [4.8, 4.2, 2.6]], CIANO, 1, 0.06);
  // quadro -> medidor -> rede (nos dois sentidos)
  tubo([[-5.6, 1.2, 3.7], [-5.0, 0.15, 6.0], [-4.6, 0.15, 10.2], [-4.4, 1.3, 11.95]], CIANO, 1, 0.07);
  tubo([[-4.4, 1.5, 12.0], [-4.9, 4.5, 12.9], [-5.2, 7.4, 13.3]], CIANO, 1, 0.07);
  tubo([[-4.25, 1.5, 12.05], [-4.75, 4.5, 12.95], [-5.05, 7.4, 13.35]], OURO, -1, 0.05);
  const nos = [];
  const matNo = new THREE.MeshBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0, depthTest: false });
  for (const p of [[-9.8, 1.8, 4.68], [-5.6, 1.3, 3.7], [-4.4, 1.4, 12.0], [-5.2, 7.5, 13.3], [-1.4, 0.45, 1.6], [2.4, 0.5, -1.0], [4.8, 4.2, 2.6]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), matNo); s.position.set(...p); s.renderOrder = 11; raio.add(s); nos.push(s);
  }
  // inversor, medidor e poste existem de verdade na cena
  bloco(0.7, 0.9, 0.22, new THREE.MeshStandardMaterial({ color: 0xf1f1ef, roughness: 0.4 }), -9.8, 1.35, 4.62, false);
  bloco(0.5, 0.6, 0.3, new THREE.MeshStandardMaterial({ color: 0xdedcd6, roughness: 0.5 }), -4.4, 1.0, 12.0, false);
  { const poste = sombra(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 8.4, 10), new THREE.MeshStandardMaterial({ color: 0xa9a59c, roughness: 0.8 })));
    poste.position.set(-5.2, 4.2, 13.4); cena.add(poste);
    const cruz = sombra(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), poste.material)); cruz.position.set(-5.2, 7.6, 13.4); cena.add(cruz); }

  // arestas da casa no Raio-X
  const arestas = new THREE.Group(); arestas.visible = false; cena.add(arestas);
  const matAresta = new THREE.LineBasicMaterial({ color: CIANO, transparent: true, opacity: 0, depthTest: false });
  for (const m of casca) {
    if (!m.geometry || m.geometry.type === "PlaneGeometry") continue;
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 25), matAresta);
    m.updateMatrixWorld(true); l.applyMatrix4(m.matrixWorld); l.renderOrder = 9; arestas.add(l);
  }
  const matsCasca = [...new Set(casca.map((m) => m.material))];

  let raioX = 0, raioXAlvo = 0;
  function setRaioX(ligado) { raioXAlvo = ligado ? 1 : 0; precisaRender = true; if (ligado) requestAnimationFrame(() => medirRotulos()); }
  function aplicarRaioX(t) {
    const k = smooth(t);
    raio.visible = k > 0.001; arestas.visible = k > 0.001;
    for (const mat of matsCasca) {
      const transp = k > 0.001;
      if (mat.transparent !== transp && mat !== guarda.material) { mat.transparent = transp; mat.needsUpdate = true; }
      if (mat !== guarda.material) { mat.opacity = 1 - 0.88 * k; mat.depthWrite = k < 0.5; }
    }
    matAresta.opacity = 0.55 * k;
    matNo.opacity = 0.95 * k;
    for (const f of fluxos) f.material.uniforms.uForca.value = k;
  }

  /* pós: oclusão de ambiente, efeito de miniatura (foco na casa) e brilho só no muito claro */
  const usaPos = !celular;
  let composer = null, gtao = null, bokeh = null, bloom = null;
  const focoCasa = new THREE.Vector3(-1.5, 3.2, 3.0);
  if (usaPos) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(cena, camera));
    gtao = new GTAOPass(cena, camera, 2, 2);
    gtao.blendIntensity = 0.9;
    gtao.updateGtaoMaterial({ radius: 2.4, distanceExponent: 1.4, thickness: 2, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
    composer.addPass(gtao);
    bokeh = new BokehPass(cena, camera, { focus: 52, aperture: 0.00024, maxblur: 0.0072 });
    composer.addPass(bokeh);
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.35, 9);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  /* o sol: dia = 0 (amanhecer) .. 1 (fim de tarde) */
  let dia = 0.06, diaAlvo = 0.06;
  const dirSol = new THREE.Vector3();
  const corSolBaixo = new THREE.Color(0xff9a52), corSolAlto = new THREE.Color(0xffe4c4);
  const ceuBaixo = new THREE.Color(0xf1b07e), ceuAlto = new THREE.Color(0xbcd4f6);
  const nevoaBaixa = new THREE.Color(0xf2b892), nevoaAlta = new THREE.Color(0xd5e2f1);
  let ultimoEnv = -1, ultimoEnvT = 0;

  const luzesBairro = (p) => Math.max(smooth(clamp((p - 0.9) / 0.1, 0, 1)), 1 - smooth(clamp(p / 0.05, 0, 1))) * 0.8;
  function posicionarSol(p) {
    const h = (p * 2 - 1) * (Math.PI / 2) * 0.985;           // -90 graus (leste) .. +90 graus (oeste)
    dirSol.set(Math.sin(h), 0.012 + 0.33 * Math.cos(h), 0.38 * Math.cos(h)).normalize();
    U.sunPosition.value.copy(dirSol);
    const elev = Math.asin(dirSol.y);                          // em radianos
    const kAlto = smooth(clamp(elev / 0.72, 0, 1));
    sol.position.copy(alvoCam).addScaledVector(dirSol, 140);
    sol.target.position.copy(alvoCam);
    sol.color.copy(corSolBaixo).lerp(corSolAlto, kAlto);
    sol.intensity = lerp(1.2, 3.4, smooth(clamp(elev / 0.3, 0, 1)));
    hemi.color.copy(ceuBaixo).lerp(ceuAlto, kAlto);
    hemi.intensity = lerp(0.32, 0.6, kAlto);
    fog.color.copy(nevoaBaixa).lerp(nevoaAlta, kAlto);
    cena.environmentIntensity = lerp(0.32, 0.2, kAlto);
    renderer.toneMappingExposure = lerp(0.64, 0.4, kAlto) * (1 - 0.32 * smooth(raioX));
    if (bloom) bloom.strength = lerp(0.55, 0.22, kAlto);
    matJanelaViz.emissiveIntensity = 1.2 * luzesBairro(p);
    // janelas e piscina acendem no fim da tarde e no amanhecer
    const luzes = Math.max(smooth(clamp((p - 0.86) / 0.12, 0, 1)), 1 - smooth(clamp(p / 0.07, 0, 1)));
    matVidro.emissiveIntensity = 1.5 * luzes;
    matAgua.emissiveIntensity = 0.45 * luzes;
    U.turbidity.value = lerp(8, 3.2, kAlto);
    U.rayleigh.value = lerp(3, 1.6, kAlto);
    return elev;
  }

  function atualizarAmbiente(elev, agora, forcar = false) {
    if (!forcar && Math.abs(elev - ultimoEnv) < 0.03) return;
    if (!forcar && agora - ultimoEnvT < 260) return;
    ultimoEnv = elev; ultimoEnvT = agora; marcaPmrem = true;
    const novo = pmrem.fromScene(cenaAmb, 0, 0.1, 1000, { size: 128 });
    cena.environment = novo.texture;
    for (const m of [matVidro, matPlaca, matJanelaViz, matAgua]) { if (!m.envMap) m.needsUpdate = true; m.envMap = novo.texture; }
    envRT?.dispose(); envRT = novo;
  }

  /* câmera: drone que gira com a rolagem; arrastar gira mais */
  let giroArraste = 0, giroArrasteAlvo = 0, arrastando = false, ultimoX = 0;
  const finoMouse = matchMedia("(pointer: fine)").matches;
  if (finoMouse) {
    canvas.addEventListener("pointerdown", (e) => { arrastando = true; ultimoX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.classList.add("is-arrastando"); });
    canvas.addEventListener("pointermove", (e) => { if (!arrastando) return; giroArrasteAlvo = clamp(giroArrasteAlvo - (e.clientX - ultimoX) * 0.006, -1.1, 1.1); ultimoX = e.clientX; precisaRender = true; });
    const soltar = () => { arrastando = false; canvas.classList.remove("is-arrastando"); };
    canvas.addEventListener("pointerup", soltar); canvas.addEventListener("pointercancel", soltar);
  }

  // a câmera olha para a casa; o deslocamento de lente põe mais céu em cima e,
  // no computador, empurra a casa para a direita do painel do simulador
  let deslocX = 0;
  const alvoRaio = new THREE.Vector3(-3.6, 2.4, 6.2), alvoAtual = new THREE.Vector3();
  function posicionarCamera(p, t) {
    const asp = largura / altura;
    const retrato = asp < 0.9;
    const raioCam = retrato ? 66 : asp < 1.3 ? 62 : 54;
    camera.fov = retrato ? 62 : 54;
    const kx = smooth(raioX);
    const az = THREE.MathUtils.degToRad(lerp(lerp(34, -22, p), 12, kx)) + giroArraste;
    const el = THREE.MathUtils.degToRad((retrato ? 26 : 24) + 8 * kx) + Math.sin(t * 0.25) * 0.003;
    const entrada = 1 - smooth(clamp(p / 0.32, 0, 1));
    const R = raioCam * (1 - 0.42 * kx) * (1 - 0.2 * entrada * (1 - kx));
    alvoAtual.copy(alvoCam).lerp(alvoRaio, kx);
    camera.position.set(alvoAtual.x + R * Math.cos(el) * Math.sin(az), alvoAtual.y + R * Math.sin(el), alvoAtual.z + R * Math.cos(el) * Math.cos(az));
    camera.lookAt(alvoAtual);
    const fx = retrato ? 1 : 1 + deslocX, fy = retrato ? 1.3 : 1.4;
    camera.aspect = (largura * fx) / (altura * fy);
    camera.setViewOffset(largura * fx, altura * fy, 0, 0, largura, altura);
    camera.updateProjectionMatrix();
  }

  /* rótulos do Raio-X, projetados da cena para a tela */
  const rotulos = (opcoes.rotulos || []).map((r) => ({ ...r, v: new THREE.Vector3(...r.pos) }));
  function medirRotulos() { for (const r of rotulos) r.w = r.el.offsetWidth || 120; }
  function posicionarRotulos(w, h) {
    const estreito = w < 600;
    for (const r of rotulos) {
      r.v.project(camera);
      let x = (r.v.x * 0.5 + 0.5) * w;
      const y = (-r.v.y * 0.5 + 0.5) * h;
      if (estreito) x = clamp(x, (r.w || 120) / 2 + 6, w - (r.w || 120) / 2 - 6);
      r.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      r.v.set(...r.pos);
    }
  }

  /* tamanho e laço */
  function redimensionar() {
    const r = canvas.getBoundingClientRect();
    largura = Math.max(1, Math.round(r.width)); altura = Math.max(1, Math.round(r.height));
    renderer.setSize(largura, altura, false);
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(largura, altura); }
    camera.aspect = largura / altura;
    precisaRender = true;
  }
  const ro = new ResizeObserver(redimensionar); ro.observe(canvas);
  redimensionar();

  let resolverPronto; const pronto = new Promise((r) => (resolverPronto = r));
  const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) agendar(); }, { rootMargin: "200px" });
  io.observe(canvas);

  function agendar() { if (rafId === null && visivel) rafId = requestAnimationFrame(quadro); }
  // compila de antemão as variações de shader do Raio-X e do pergolado (evita engasgo no primeiro clique)
  function aquecerShaders() {
    const vis = [raio.visible, arestas.visible, pergolado.visible];
    raio.visible = arestas.visible = pergolado.visible = true;
    const estados = matsCasca.map((m) => m.transparent);
    matsCasca.forEach((m) => { m.transparent = true; m.needsUpdate = true; });
    renderer.compile(cena, camera);
    matsCasca.forEach((m, i) => { m.transparent = estados[i]; m.needsUpdate = true; });
    renderer.compile(cena, camera);
    // um quadro de verdade com o Raio-X ligado, fora da tela: sobe geometrias e termina de ligar os shaders
    const rt = new THREE.WebGLRenderTarget(64, 64);
    const escP = pergolado.scale.y;
    aplicarRaioX(1);
    raio.visible = arestas.visible = pergolado.visible = true;
    renderer.setRenderTarget(rt); renderer.render(cena, camera); renderer.setRenderTarget(null);
    aplicarRaioX(raioX);
    rt.dispose();
    pergolado.scale.y = escP;
    [raio.visible, arestas.visible, pergolado.visible] = vis;
    if (raioX > 0.001) { raio.visible = arestas.visible = true; }
    precisaRender = true; agendar();
  }
  const registro = (window.__casaLog = []);
  let marcaPmrem = false;
  function quadro(agora) {
    const t0 = performance.now();
    marcaPmrem = false;
    rafId = null;
    const dt = Math.min(0.05, (agora - (ultimo || agora)) / 1000); ultimo = agora;
    tempo += dt;
    let mexeu = precisaRender; precisaRender = false;
    if (Math.abs(diaAlvo - dia) > 0.0004) { dia += (diaAlvo - dia) * (1 - Math.pow(1 - 0.12, dt * 60)); mexeu = true; } else dia = diaAlvo;
    if (Math.abs(giroArrasteAlvo - giroArraste) > 0.0005) { giroArraste += (giroArrasteAlvo - giroArraste) * (1 - Math.pow(1 - 0.1, dt * 60)); mexeu = true; }
    if (raioX !== raioXAlvo) { raioX = reduz ? raioXAlvo : clamp(raioX + (raioXAlvo ? dt / 0.7 : -dt / 0.5), 0, 1); aplicarRaioX(raioX); mexeu = true; }
    placasMexeram = atualizarPlacas(dt);
    if (placasMexeram) mexeu = true;
    const vivo = !reduz; // água, nuvens e folhas se mexem de leve
    if (vivo) {
      aguaN.offset.set(tempo * 0.02, tempo * 0.013);
      U.time.value = tempo;
      for (const p of palmeiras) p.folhas.rotation.y = Math.sin(tempo * 0.6 + p.fase) * 0.04;
      uVento.value = tempo;
      mexeu = true;
    }
    if (raioX > 0) uTempo.value = tempo;
    if (mexeu || !primeiroQuadro) {
      const elev = posicionarSol(dia);
      if (!primeiroQuadro || Math.abs(dia - ultimoDiaSombra) > 0.0006 || placasMexeram) { renderer.shadowMap.needsUpdate = true; ultimoDiaSombra = dia; }
      atualizarAmbiente(elev, agora, !primeiroQuadro);
      posicionarCamera(dia, tempo);
      if (composer) {
        const kx = smooth(raioX);
        bokeh.uniforms.focus.value = camera.position.distanceTo(focoCasa);
        bokeh.uniforms.aperture.value = 0.00024 * (1 - kx);
        bokeh.enabled = kx < 0.98;
        gtao.blendIntensity = 0.9 * (1 - kx);
        gtao.enabled = kx < 0.98;
        composer.render();
      } else renderer.render(cena, camera);
      if (raioX > 0.01) posicionarRotulos(largura, altura);
      if (!primeiroQuadro) { primeiroQuadro = true; resolverPronto(); setTimeout(aquecerShaders, 250); }
      opcoes.aoQuadro?.(dia);
    }
    if (visivel && (vivo || mexeu)) agendar();
    const dur = performance.now() - t0;
    if (dur > 6 && registro.length < 400) registro.push([Math.round(t0), Math.round(dur * 10) / 10, marcaPmrem ? "pmrem" : "", renderer.shadowMap.needsUpdate ? "sombra" : "", placasMexeram ? "placas" : "", raioX > 0 && raioX < 1 ? "raiox" : ""].join(" "));
  }
  agendar();

  return {
    pronto,
    capacidade: CAPACIDADE,
    limiteSemPergolado: LIMITE_LAJE,
    setDia(p) { diaAlvo = clamp(p, 0, 1); if (reduz) dia = diaAlvo; precisaRender = true; agendar(); },
    setPaineis(min, max) { const r = setPaineis(min, max); agendar(); return r; },
    setRaioX(on) { setRaioX(on); agendar(); },
    setDeslocamento(f) { deslocX = clamp(f, 0, 0.6); precisaRender = true; agendar(); },
    destruir() { ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
}
