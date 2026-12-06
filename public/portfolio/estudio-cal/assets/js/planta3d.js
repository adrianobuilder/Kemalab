// A planta que vira casa: maquete 3D guiada pela rolagem.
// A planta se desenha, as paredes sobem, o cobogó se monta bloco a bloco, os móveis descem e a tarde vira noite.
// Raio-X: tudo vira planta azul de arquiteto (arestas, grade, cotas).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { ScrollTrigger, reduz, marcarPronto, clamp, smooth } from "./nucleo.js";

const W = 6, D = 4.5, H = 2.7, ESP = 0.14;           // sala 6,00 × 4,50 m, pé-direito 2,70 m
const X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
const COB_Z1 = 0.75;                                  // o cobogó vai do fundo até z = 0,75
const ease = { saida: (t) => 1 - Math.pow(1 - t, 3), volta: (t) => { const c = 1.25; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
const lerp = (a, b, t) => a + (b - a) * t;
const faixa = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

/* ------------------------------------------------ texturas desenhadas em canvas */
function texCanvas(w, h, desenhar, repetir = [1, 1], cor = true) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  desenhar(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repetir);
  t.anisotropy = 8;
  return t;
}
function semente(s) { return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296; }

const texTravertino = () => texCanvas(512, 512, (g, w, h) => {
  const r = semente(7);
  g.fillStyle = "#E4D7C3"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const y = r() * h; g.strokeStyle = `rgba(${150 + r() * 40},${120 + r() * 30},${90 + r() * 20},${0.05 + r() * 0.12})`; g.lineWidth = 1 + r() * 5;
    g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 + (r() - 0.5) * 2); g.stroke();
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,95,70,${0.08 + r() * 0.18})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 4, 0.6 + r() * 1.4, 0, 0, Math.PI * 2); g.fill(); }
});
const texJuta = () => texCanvas(256, 256, (g, w, h) => {
  const r = semente(3);
  g.fillStyle = "#C7B08A"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
    const alt = ((x + y) / 8) % 2 === 0;
    g.fillStyle = alt ? `rgba(255,240,210,${0.10 + r() * 0.1})` : `rgba(90,70,40,${0.08 + r() * 0.1})`;
    g.fillRect(x + 1, y + 1, 6, 6);
  }
}, [5, 4]);
const texFreijo = () => texCanvas(512, 512, (g, w, h) => {
  const r = semente(11);
  const grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, "#B27E48"); grad.addColorStop(1, "#BE8A52");
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x0 = r() * w; g.strokeStyle = `rgba(${90 + r() * 30},${55 + r() * 20},${25},${0.10 + r() * 0.16})`; g.lineWidth = 0.6 + r() * 2.2;
    g.beginPath(); g.moveTo(x0, 0); for (let y = 0; y <= h; y += 16) g.lineTo(x0 + Math.sin(y * 0.012 + i) * 6 + (r() - 0.5) * 1.5, y); g.stroke();
  }
}, [1, 1]);
function texPapel() {
  return texCanvas(1024, 768, (g, w, h) => {
    g.fillStyle = "#F3ECDF"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(60,90,130,.10)"; g.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, h); g.stroke(); }
    for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); g.stroke(); }
  }, [1, 1]);
}

/* ------------------------------------------------ geometria do bloco de cobogó */
function geoBloco() {
  const s = 0.3, m = s / 2 - 0.004;
  const sh = new THREE.Shape();
  sh.moveTo(-m, -m); sh.lineTo(m, -m); sh.lineTo(m, m); sh.lineTo(-m, m); sh.lineTo(-m, -m);
  const furo = (cx, cy, r) => { const p = new THREE.Path(); p.absarc(cx, cy, r, 0, Math.PI * 2, true); return p; };
  sh.holes.push(furo(0, 0, 0.085));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => sh.holes.push(furo(a * 0.104, b * 0.104, 0.031)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 18 });
  g.translate(0, 0, -0.045);
  g.rotateY(Math.PI / 2);
  return g;
}

/* ------------------------------------------------ cena */
export async function iniciarPlanta() {
  const sec = document.getElementById("planta");
  const canvas = sec.querySelector(".planta__canvas");
  const palco = sec.querySelector(".planta__palco");
  const avisoCarga = sec.querySelector("[data-carregando]");
  const etapasLi = [...sec.querySelectorAll(".planta__etapas li")];
  const chave = sec.querySelector("[data-chave-luz]");
  const camadaEtq = sec.querySelector(".planta__etiquetas");
  const celular = matchMedia("(max-width: 720px)").matches;
  // clicar numa etapa leva a rolagem até ela
  const INICIO = [0.03, 0.22, 0.42, 0.66, 0.94];
  etapasLi.forEach((li, i) => {
    li.setAttribute("role", "button"); li.tabIndex = 0;
    const ir = () => { const y = sec.getBoundingClientRect().top + scrollY + (sec.offsetHeight - innerHeight) * INICIO[i]; if (window.lenis) window.lenis.scrollTo(y, { duration: 1.6 }); else scrollTo({ top: y, behavior: "smooth" }); };
    li.addEventListener("click", ir);
    li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ir(); } });
  });

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

  // fundo: esfera com degradê (dia, noite, raio-x)
  const fundoMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { n: { value: 0 }, rx: { value: 0 } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; uniform float n; uniform float rx;
      void main(){
        float h = clamp(vP.y*0.5+0.5, 0.0, 1.0);
        vec3 dia = mix(vec3(0.62,0.52,0.40), vec3(0.86,0.79,0.68), smoothstep(0.2,0.8,h));
        vec3 noite = mix(vec3(0.03,0.05,0.09), vec3(0.09,0.14,0.24), smoothstep(0.25,0.8,h));
        vec3 raio = mix(vec3(0.02,0.07,0.14), vec3(0.05,0.15,0.28), smoothstep(0.2,0.8,h));
        vec3 c = mix(dia, noite, n);
        c = mix(c, raio, rx);
        gl_FragColor = vec4(c, 1.0);
      }`
  });
  cena.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), fundoMat));

  const sala = new THREE.Group();
  cena.add(sala);

  /* ---------- luz */
  const hemi = new THREE.HemisphereLight(0xfff3e2, 0x6b5a48, 0.45);
  cena.add(hemi);
  const sol = new THREE.DirectionalLight(0xffd6a2, 0);
  sol.position.set(-8.5, 3.4, -1.2);
  sol.target.position.set(0.6, 0, 0.2);
  sol.castShadow = true;
  sol.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 20 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.025; sol.shadow.radius = 2.5;
  cena.add(sol, sol.target);

  /* ---------- carregamento */
  const loaderGLB = new GLTFLoader();
  const loaderTex = new THREE.TextureLoader();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = (n, cor = true, rep = [1, 1]) => loaderTex.loadAsync(`assets/3d/tex/${n}.webp`).then((t) => { if (cor) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; });
  const glb = (n) => loaderGLB.loadAsync(`assets/3d/${n}.glb`).then((g) => g.scene);

  let ambiente = null;
  const img = (n) => loaderTex.loadAsync(`assets/img/${n}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; });
  const [hdr, tacoD, tacoN, rebocoN, linhoN, cidDiaTex, cidNoiteTex, mPlanta, mVaso, mMesinha, mPoltrona, mPendente, mCadeira] = await Promise.all([
    new HDRLoader().loadAsync("assets/3d/lebombo_1k.hdr").catch(() => null),
    tex("herringbone_parquet_diff", true, [3, 2.25]), tex("herringbone_parquet_nor_gl", false, [3, 2.25]),
    tex("plastered_wall_04_nor_gl", false, [2, 1]),
    tex("rough_linen_nor_gl", false, [3, 3]),
    img("cidade-dia"), img("cidade-noite"),
    glb("potted_plant_02"), glb("ceramic_vase_02"), glb("side_table_01"), glb("modern_arm_chair_01"), glb("modern_ceiling_lamp_01"), glb("painted_wooden_chair_01")
  ]);
  if (hdr) { hdr.mapping = THREE.EquirectangularReflectionMapping; ambiente = pmrem.fromEquirectangular(hdr).texture; hdr.dispose(); }
  cena.environment = ambiente;
  cena.environmentIntensity = 0.45;

  /* ---------- materiais */
  const matTaco = new THREE.MeshStandardMaterial({ map: tacoD, normalMap: tacoN, roughness: 0.74, color: 0xffffff, normalScale: new THREE.Vector2(0.8, 0.8) });
  const matReboco = new THREE.MeshStandardMaterial({ normalMap: rebocoN, color: 0xe9dac4, roughness: 0.93, normalScale: new THREE.Vector2(0.7, 0.7) });
  const matBase = new THREE.MeshStandardMaterial({ color: 0xe2d2b8, roughness: 0.85 });
  // linho cru, areia quente (a textura de cor da Poly Haven é azulada, então fica só o relevo da trama)
  const matLinho = new THREE.MeshPhysicalMaterial({ normalMap: linhoN, color: 0xd8c29c, roughness: 0.96, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffe6c0), normalScale: new THREE.Vector2(0.45, 0.45), envMapIntensity: 0.45 });
  const matOliva = new THREE.MeshPhysicalMaterial({ normalMap: linhoN, color: 0x6c7448, roughness: 0.95, sheen: 0.5, sheenColor: new THREE.Color(0xd8e0b0), envMapIntensity: 0.45 });
  const matTerra = new THREE.MeshPhysicalMaterial({ normalMap: linhoN, color: 0xc0623f, roughness: 0.95, sheen: 0.4, sheenColor: new THREE.Color(0xffd0b0), envMapIntensity: 0.45 });
  const matTrav = new THREE.MeshStandardMaterial({ map: texTravertino(), roughness: 0.5, color: 0xffffff });
  const matFreijo = new THREE.MeshStandardMaterial({ map: texFreijo(), roughness: 0.55, color: 0xffffff });
  const matJuta = new THREE.MeshStandardMaterial({ map: texJuta(), roughness: 1, color: 0xffffff });
  const matCobogo = new THREE.MeshStandardMaterial({ color: 0xf3eee6, roughness: 0.72 });
  const matCaixilho = new THREE.MeshStandardMaterial({ color: 0xf5f3ef, roughness: 0.35, metalness: 0.2 });
  const matVidro = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.14, envMapIntensity: 1.4 });
  const matPapelLum = new THREE.MeshStandardMaterial({ color: 0xf7efe2, roughness: 0.9, emissive: 0xffbe72, emissiveIntensity: 0, side: THREE.DoubleSide, transparent: true, opacity: 0.97 });
  const matFita = new THREE.MeshStandardMaterial({ color: 0x2b2116, emissive: 0xffbf73, emissiveIntensity: 0 });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x9a8156, roughness: 0.35, metalness: 0.9 });

  const sombras = (o, emite = true, recebe = true) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = emite; m.receiveShadow = recebe; } }); return o; };

  /* ---------- base da maquete, papel da planta e piso */
  const base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.7, 0.16, D + 0.7), matBase);
  base.position.y = -0.08; base.receiveShadow = true; sala.add(base);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(W, D), matTaco);
  piso.rotation.x = -Math.PI / 2; piso.position.y = 0.002; piso.receiveShadow = true; sala.add(piso);
  const matPapel = new THREE.MeshBasicMaterial({ map: texPapel(), transparent: true, opacity: 1 });
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, D + 0.6), matPapel);
  papel.rotation.x = -Math.PI / 2; papel.position.y = 0.006; papel.receiveShadow = true; sala.add(papel);

  /* ---------- linhas da planta (se desenham na etapa 1) */
  const seg = [];
  const L = (x1, z1, x2, z2, y = 0.012) => seg.push(x1, y, z1, x2, y, z2);
  const ret = (x, z, w, d) => { L(x, z, x + w, z); L(x + w, z, x + w, z + d); L(x + w, z + d, x, z + d); L(x, z + d, x, z); };
  // paredes (linha dupla)
  [[X0, Z0 - ESP, X1 + ESP, Z0 - ESP], [X0, Z0, X1, Z0]].forEach(([a, b, c, d2]) => { L(a, b, -1.6, d2); L(1.6, b, c, d2); });
  L(-1.6, Z0 - ESP, -1.6, Z0); L(1.6, Z0 - ESP, 1.6, Z0);
  L(-1.6, Z0 - ESP * 0.5, 1.6, Z0 - ESP * 0.5);                      // janela
  L(X1, Z0, X1, Z1); L(X1 + ESP, Z0 - ESP, X1 + ESP, Z1); L(X1, Z1, X1 + ESP, Z1);
  L(X0, COB_Z1, X0, Z1); L(X0 - ESP, COB_Z1, X0 - ESP, Z1); L(X0 - ESP, Z1, X0, Z1);
  for (let z = Z0; z <= COB_Z1 + 0.001; z += 0.3) L(X0 - 0.09, z, X0 + 0.0, z);   // marcação do cobogó
  L(X0 - 0.09, Z0, X0 - 0.09, COB_Z1); L(X0, Z0, X0, COB_Z1);
  // móveis (contornos)
  ret(1.93, -1.1, 0.98, 2.44); ret(-0.55, 0.0, 1.0, 0.84); ret(-2.21, -1.05, 0.92, 1.7);
  ret(-0.15, -2.19, 1.8, 0.42); ret(-0.2, -0.83, 2.7, 1.95);
  for (let i = 0; i < 48; i++) { const a1 = (i / 48) * Math.PI * 2, a2 = ((i + 1) / 48) * Math.PI * 2; L(1.15 + Math.cos(a1) * 0.46, 0.15 + Math.sin(a1) * 0.46, 1.15 + Math.cos(a2) * 0.46, 0.15 + Math.sin(a2) * 0.46); }
  // cotas
  L(X0, Z1 + 0.42, X1, Z1 + 0.42); L(X0, Z1 + 0.32, X0, Z1 + 0.52); L(X1, Z1 + 0.32, X1, Z1 + 0.52);
  L(X1 + 0.5, Z0, X1 + 0.5, Z1); L(X1 + 0.4, Z0, X1 + 0.6, Z0); L(X1 + 0.4, Z1, X1 + 0.6, Z1);
  const geoPlanta = new THREE.BufferGeometry();
  geoPlanta.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
  const matLinhas = new THREE.LineBasicMaterial({ color: 0x1b2a40, transparent: true, opacity: 1, depthWrite: false });
  const linhasPlanta = new THREE.LineSegments(geoPlanta, matLinhas);
  linhasPlanta.renderOrder = 3;
  sala.add(linhasPlanta);
  const totalVert = seg.length / 3;
  // paredes cheias na planta (poché), como num desenho de arquiteto
  const matPoche = new THREE.MeshBasicMaterial({ color: 0x24303f, transparent: true, opacity: 0, depthWrite: false });
  const poche = new THREE.Group(); sala.add(poche);
  [[X0, Z0 - ESP, -1.6 - X0, ESP], [1.6, Z0 - ESP, X1 + ESP - 1.6, ESP], [X1, Z0, ESP, D], [X0 - ESP, COB_Z1, ESP, Z1 - COB_Z1]].forEach(([x, z, w, d]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), matPoche); m.rotation.x = -Math.PI / 2; m.position.set(x + w / 2, 0.01, z + d / 2); m.renderOrder = 2; poche.add(m);
  });

  /* ---------- paredes (sobem na etapa 2) */
  const paredes = [];
  const parede = (x, z, w, h, d, y0 = 0, atraso = 0) => {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
    const m = new THREE.Mesh(g, matReboco); m.position.set(x, y0, z); sombras(m);
    m.userData.atraso = atraso; paredes.push(m); sala.add(m); return m;
  };
  parede((X0 + -1.6) / 2, Z0 - ESP / 2, -1.6 - X0, H, ESP, 0, 0.0);
  parede((1.6 + X1 + ESP) / 2, Z0 - ESP / 2, X1 + ESP - 1.6, H, ESP, 0, 0.12);
  parede(0, Z0 - ESP / 2, 3.2, 0.9, ESP, 0, 0.06);
  parede(0, Z0 - ESP / 2, 3.2, 0.4, ESP, 2.3, 0.2);
  // parede da direita em corte (1,05 m), para a gente ver a sala por dentro, como numa maquete de arquiteto
  const corteDir = parede(X1 + ESP / 2, (Z0 + Z1) / 2, ESP, 1.05, D, 0, 0.24);
  const matCorte = new THREE.MeshStandardMaterial({ color: 0x2a231d, roughness: 0.8 });
  corteDir.material = [matReboco, matReboco, matCorte, matReboco, matReboco, matReboco];
  parede(X0 - ESP / 2, (COB_Z1 + Z1) / 2, ESP, H, Z1 - COB_Z1, 0, 0.32);
  // janela: caixilho e vidro
  const janela = new THREE.Group();
  const barra = (x, y, w, h) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), matCaixilho); b.position.set(x, y, Z0 - ESP / 2); b.castShadow = true; janela.add(b); };
  barra(0, 0.92, 3.2, 0.05); barra(0, 2.28, 3.2, 0.05); barra(-1.58, 1.6, 0.05, 1.4); barra(1.58, 1.6, 0.05, 1.4); barra(-0.53, 1.6, 0.04, 1.36); barra(0.53, 1.6, 0.04, 1.36); barra(0, 2.0, 3.16, 0.035);
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.32), matVidro); vidro.position.set(0, 1.6, Z0 - ESP / 2 + 0.01); janela.add(vidro);
  janela.userData.atraso = 0.4; sala.add(janela);
  // a cidade lá fora
  // o plano fica colado atrás da abertura da janela: só aparece pelo vidro, nunca por cima da parede.
  // A foto foi montada para um plano de 6,4 × 2,3 m (alturas 0,4 a 2,7); aqui entra só o trecho da janela.
  [cidDiaTex, cidNoiteTex].forEach((t) => { t.repeat.set(3.4 / 6.4, 1.6 / 2.3); t.offset.set((3.2 - 1.7) / 6.4, (0.8 - 0.4) / 2.3); });
  const cidadeDia = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.6), new THREE.MeshBasicMaterial({ map: cidDiaTex, transparent: true, opacity: 0, depthWrite: false }));
  cidadeDia.position.set(0, 1.6, Z0 - ESP - 0.04);
  const cidadeNoite = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.6), new THREE.MeshBasicMaterial({ map: cidNoiteTex, transparent: true, opacity: 0, depthWrite: false }));
  cidadeNoite.position.set(0, 1.6, Z0 - ESP - 0.035);
  sala.add(cidadeDia, cidadeNoite);
  // fita de luz no alto (sanca), acende de noite
  const fita1 = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.025, 0.03), matFita); fita1.position.set(0, H - 0.03, Z0 + 0.03);
  fita1.scale.x = 0.00001;
  sala.add(fita1);

  /* ---------- cobogó instanciado (monta na etapa 3) */
  const COLS = Math.round((COB_Z1 - Z0) / 0.3), ROWS = Math.round(H / 0.3);
  const NB = COLS * ROWS;
  const blocos = new THREE.InstancedMesh(geoBloco(), matCobogo, NB);
  blocos.castShadow = true; blocos.receiveShadow = true;
  const finais = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) finais.push(new THREE.Vector3(X0 - 0.045, 0.15 + r * 0.3, Z0 + 0.15 + c * 0.3));
  const tmp = new THREE.Object3D();
  sala.add(blocos);

  /* ---------- móveis */
  const moveis = [];
  const movel = (obj, x, y, z, ry = 0, s = 1, nome = "") => {
    const g = new THREE.Group(); g.add(obj); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s);
    g.userData = { final: new THREE.Vector3(x, y, z), s, nome, on: false }; sombras(g); g.scale.setScalar(0.00001); moveis.push(g); sala.add(g); return g;
  };
  // tapete
  const tapete = new THREE.Mesh(new RoundedBoxGeometry(2.7, 0.012, 1.95, 2, 0.006), matJuta);
  movel(tapete, 1.15, 0.008, 0.15, 0, 1, "tapete").traverse((m) => (m.castShadow = false));
  // sofá de linho (desenhado em código)
  const sofa = new THREE.Group();
  const rb = (w, h, d, r, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); sofa.add(m); return m; };
  rb(2.44, 0.26, 0.98, 0.05, matLinho, 0, 0.17, 0);
  rb(1.04, 0.17, 0.8, 0.075, matLinho, -0.53, 0.38, 0.07); rb(1.04, 0.17, 0.8, 0.075, matLinho, 0.53, 0.38, 0.07);
  rb(1.06, 0.46, 0.22, 0.1, matLinho, -0.53, 0.6, -0.36, -0.12); rb(1.06, 0.46, 0.22, 0.1, matLinho, 0.53, 0.6, -0.36, -0.12);
  rb(0.17, 0.5, 0.98, 0.07, matLinho, -1.13, 0.37, 0); rb(0.17, 0.5, 0.98, 0.07, matLinho, 1.13, 0.37, 0);
  rb(0.44, 0.42, 0.13, 0.065, matOliva, -0.7, 0.62, -0.18, -0.15, 0.25, 0.08); rb(0.42, 0.4, 0.13, 0.065, matTerra, 0.72, 0.61, -0.19, -0.15, -0.3, -0.06);
  [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.05, 12), matFreijo); p.position.set(x, 0.025, z); sofa.add(p); });
  movel(sofa, 2.42, 0, 0.12, -Math.PI / 2, 1, "sofa");
  // mesa de centro de travertino
  const mesa = new THREE.Group();
  const tampo = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 64), matTrav); tampo.position.y = 0.37; mesa.add(tampo);
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.34, 48), matTrav); pe.position.y = 0.17; mesa.add(pe);
  movel(mesa, 1.15, 0, 0.15, 0, 1, "mesa");
  // vaso de cerâmica (Poly Haven) tingido de terracota
  mVaso.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color = new THREE.Color(0xd08a66); } });
  movel(mVaso, 1.02, 0.4, 0.06, 0, 1.15, "vaso");
  // poltrona (Poly Haven), almofada trocada para linho
  mPoltrona.traverse((m) => { if (m.isMesh && /pillow/i.test(m.material.name)) { m.material = m.material.clone(); m.material.map = null; m.material.color = new THREE.Color(0xcbbda4); m.material.roughness = 0.92; m.material.metalness = 0; } });
  movel(mPoltrona, -0.05, 0, 0.42, Math.PI / 2 + 0.25, 1, "poltrona");
  // mesa lateral (Poly Haven)
  movel(mMesinha, 2.5, 0, -1.48, 0, 0.9, "mesinha");
  // luminária de papel (desenhada em código)
  const lum = new THREE.Group();
  const baseLum = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.02, 32), matMetal); baseLum.position.y = 0.01; lum.add(baseLum);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1.22, 8), matMetal); haste.position.y = 0.62; lum.add(haste);
  const globo = new THREE.Mesh(new THREE.SphereGeometry(0.25, 40, 24), matPapelLum); globo.scale.set(1, 1.3, 1); globo.position.y = 1.46; globo.castShadow = false; lum.add(globo);
  movel(lum, 2.55, 0, 1.55, 0, 1, "luminaria");
  const luzLum = new THREE.PointLight(0xffb565, 0, 7, 1.8); luzLum.position.set(2.55, 1.46, 1.55); sala.add(luzLum);
  // planta (Poly Haven)
  movel(mPlanta, -2.38, 0, -1.82, 0.6, 1.4, "planta");
  // aparador de freijó sob a janela
  const apar = new THREE.Group();
  const corpo = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.44, 0.42, 3, 0.02), matFreijo); corpo.position.y = 0.3; apar.add(corpo);
  [-0.3, 0.3].forEach((x) => { const v = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.36, 0.005), new THREE.MeshStandardMaterial({ color: 0x5a3a1c })); v.position.set(x, 0.3, 0.212); apar.add(v); });
  [[-0.8, 0.04], [0.8, 0.04]].forEach(([x, y]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.36), matFreijo); p.position.set(x, y, 0); apar.add(p); });
  const livros = [[0x6c7448, 0.05], [0xc0623f, 0.04], [0xe7dccb, 0.06]];
  let ly = 0.52; livros.forEach(([c, h]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.24), new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })); b.position.set(0.5, ly + h / 2, 0); b.rotation.y = 0.12; ly += h; apar.add(b); });
  movel(apar, 0.75, 0, -1.98, 0, 1, "aparador");
  // mesa de jantar de freijó
  const jantar = new THREE.Group();
  const tj = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.05, 1.7, 3, 0.012), matFreijo); tj.position.y = 0.75; jantar.add(tj);
  [[-0.38, -0.75], [0.38, -0.75], [-0.38, 0.75], [0.38, 0.75]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.73, 0.05), matFreijo); p.position.set(x, 0.365, z); jantar.add(p); });
  movel(jantar, -1.75, 0, -0.2, 0, 1, "jantar");
  // cadeiras (Poly Haven) cor de mel
  mCadeira.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color = new THREE.Color(0xc8935c); } });
  [[-2.32, -0.62, Math.PI / 2], [-2.32, 0.24, Math.PI / 2], [-1.18, -0.62, -Math.PI / 2], [-1.18, 0.24, -Math.PI / 2]].forEach(([x, z, r], i) => movel(i === 0 ? mCadeira : mCadeira.clone(true), x, 0, z, r, 1, "cadeira"));
  // pendente de vidro (Poly Haven) sobre a mesa
  let globoPend = null;
  mPendente.traverse((m) => { if (m.isMesh && /globe/i.test(m.material.name)) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(0xffc27a); m.material.emissiveIntensity = 0; globoPend = m; } });
  movel(mPendente, -1.75, H - 1.17, -0.2, 0, 1, "pendente").traverse((m) => (m.castShadow = false));
  const luzPend = new THREE.PointLight(0xffbe75, 0, 5, 1.8); luzPend.position.set(-1.75, 1.85, -0.2); sala.add(luzPend);
  const luzSanca = new THREE.PointLight(0xffc27a, 0, 9, 1.6); luzSanca.position.set(1.5, 2.4, -1.2); sala.add(luzSanca);

  /* ---------- Raio-X: arestas azuis, grade e cotas */
  const matAresta = new THREE.LineBasicMaterial({ color: 0x8ec3ff, transparent: true, opacity: 0, depthWrite: false });
  const matPreenche = new THREE.MeshBasicMaterial({ color: 0x0f2a4a, transparent: true, opacity: 0.88 });
  const arestas = new THREE.Group(); cena.add(arestas);
  const malhas = [];
  sala.updateMatrixWorld(true);
  const addArestas = (mesh, ang = 30) => {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, ang), matAresta);
    e.matrixAutoUpdate = false; e.userData.dono = mesh; arestas.add(e); return e;
  };
  [base, piso, ...paredes].forEach((m) => { malhas.push(m); addArestas(m); });
  janela.traverse((m) => { if (m.isMesh) { malhas.push(m); addArestas(m); } });
  moveis.forEach((g) => g.traverse((m) => { if (m.isMesh) { malhas.push(m); if (g.userData.nome !== "planta") addArestas(m, 35); } }));
  // arestas do cobogó nas posições finais
  {
    const eb = new THREE.EdgesGeometry(blocos.geometry, 30);
    const pos = eb.attributes.position.array, todas = new Float32Array(pos.length * NB);
    finais.forEach((f, i) => { for (let k = 0; k < pos.length; k += 3) { todas[i * pos.length + k] = pos[k] + f.x; todas[i * pos.length + k + 1] = pos[k + 1] + f.y; todas[i * pos.length + k + 2] = pos[k + 2] + f.z; } });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(todas, 3));
    arestas.add(new THREE.LineSegments(g, matAresta));
  }
  const grade = new THREE.GridHelper(12, 48, 0x3e77b5, 0x1e4570);
  grade.material.transparent = true; grade.material.opacity = 0; grade.position.y = -0.165; sala.add(grade);
  const orig = new Map(), sombraOrig = new Map(); malhas.forEach((m) => { orig.set(m, m.material); sombraOrig.set(m, m.castShadow); });
  let modoAzul = false;
  const aplicarAzul = (v) => {
    if (v === modoAzul) return; modoAzul = v;
    malhas.forEach((m) => { m.material = v ? matPreenche : orig.get(m); m.castShadow = v ? false : sombraOrig.get(m); });
    blocos.material = v ? matPreenche : matCobogo;
  };

  /* ---------- etiquetas */
  const ETQ = [
    { t: "Sala e jantar · 27 m²", p: [0.4, 0.05, 0.9], e: 0, ate: 0 },
    { t: "Taco em espinha de peixe", p: [0.2, 0.05, 1.7], e: 1 },
    { t: "Parede de cal", p: [2.35, 2.2, Z0], e: 1, cel: false },
    { t: "Cobogó de cerâmica 30 × 30", p: [X0, 2.25, -0.9], e: 2 },
    { t: "Sofá de linho", p: [2.42, 0.95, 0.12], e: 3 },
    { t: "Mesa de travertino", p: [1.15, 0.5, 0.62], e: 3 },
    { t: "Poltrona de madeira", p: [-0.05, 1.08, 0.42], e: 3, cel: false },
    { t: "Luminária de papel", p: [2.55, 1.98, 1.55], e: 3, cel: false },
    { t: "Mesa de freijó", p: [-1.75, 0.84, 0.62], e: 3, cel: false },
    { t: "6,00 m", p: [0, 0.05, Z1 + 0.42], rx: true },
    { t: "4,50 m", p: [X1 + 0.5, 0.05, 0], rx: true },
    { t: "pé-direito 2,70 m", p: [X0 - 0.1, 1.35, Z1], rx: true },
    { t: "janela 3,20 × 1,40 m", p: [0, 2.45, Z0], rx: true },
    { t: "cobogó: 90 blocos", p: [X0, 2.85, -0.75], rx: true }
  ].map((d) => {
    const el = document.createElement("div"); el.className = "etq"; el.innerHTML = `<span>${d.t}</span>`; camadaEtq.append(el);
    return { ...d, el, v: new THREE.Vector3(...d.p), on: false };
  });

  /* ---------- pós-processamento */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(cena, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.08, 0.55, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function redimensionar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    if (w > 900) camera.setViewOffset(w, h, -w * 0.11, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  redimensionar();
  addEventListener("resize", redimensionar, { passive: true });

  /* ---------- estado guiado pela rolagem */
  let pAlvo = reduz ? 1 : 0, p = pAlvo;
  const stPlanta = ScrollTrigger.create({ trigger: sec, start: "top top", end: "bottom bottom", onUpdate: (st) => { pAlvo = reduz ? 1 : st.progress; } });
  let noiteManual = null, n = 0, rx = 0, rxAlvo = 0;
  chave?.addEventListener("click", () => { noiteManual = !(noiteManual ?? n > 0.5); });
  document.addEventListener("raiox", (e) => { rxAlvo = e.detail.ligado ? 1 : 0; });
  window.__planta = { noite: (v) => { noiteManual = !!v; }, auto: () => { noiteManual = null; }, estado: () => ({ p: +p.toFixed(3), n: +n.toFixed(3), rx: +rx.toFixed(3), fundo: fundoMat.uniforms.n.value, exp: renderer.toneMappingExposure }) };

  // arrastar para girar
  let yaw = 0, pitch = 0, vy = 0, vp = 0, arrastando = false, ux = 0, uy = 0;
  canvas.addEventListener("pointerdown", (e) => { arrastando = true; ux = e.clientX; uy = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (!arrastando) return; vy += (e.clientX - ux) * 0.0035; vp += (e.clientY - uy) * 0.0018; ux = e.clientX; uy = e.clientY; });
  const soltar = () => (arrastando = false);
  canvas.addEventListener("pointerup", soltar); canvas.addEventListener("pointercancel", soltar);

  // câmera: quadros-chave (p, theta, phi, raio, alvo)
  const KF = [
    [0.00, 0.00, 0.06, 11.0, [0, 0, 0.1]],
    [0.13, 0.04, 0.12, 10.4, [0, 0, 0.1]],
    [0.33, 0.62, 1.00, 11.6, [0, 0.8, 0]],
    [0.50, 0.34, 1.02, 11.0, [-0.6, 0.9, -0.2]],
    [0.78, 0.72, 1.02, 11.2, [0.2, 0.85, 0]],
    [1.00, 0.56, 1.05, 10.8, [0.1, 0.95, -0.1]]
  ];
  const alvoCam = new THREE.Vector3();
  function cameraEm(pp) {
    let i = 0; while (i < KF.length - 2 && pp > KF[i + 1][0]) i++;
    const a = KF[i], b = KF[i + 1], t = smooth(pp, a[0], b[0]);
    const th = lerp(a[1], b[1], t) + yaw, ph = clamp(lerp(a[2], b[2], t) + pitch * Math.min(1, pp * 3), 0.05, 1.32);
    let r = lerp(a[3], b[3], t);
    r *= Math.max(1, Math.pow(1.5 / camera.aspect, 0.82));
    alvoCam.set(lerp(a[4][0], b[4][0], t), lerp(a[4][1], b[4][1], t), lerp(a[4][2], b[4][2], t));
    camera.position.set(alvoCam.x + r * Math.sin(ph) * Math.sin(th), alvoCam.y + r * Math.cos(ph), alvoCam.z + r * Math.sin(ph) * Math.cos(th));
    camera.lookAt(alvoCam);
  }

  let visivel = false, ultimoT = performance.now(), etapaAtual = -1, noiteCls = null, rxCls = null, pronto = false;
  new IntersectionObserver((e) => (visivel = e[0].isIntersecting), { rootMargin: "200px 0px" }).observe(sec);
  const v3 = new THREE.Vector3();
  const gLum = moveis.find((g) => g.userData.nome === "luminaria"), gPend = moveis.find((g) => g.userData.nome === "pendente");
  let pPlanta = 0, etapa = 0;

  // Aplica um estado (rolagem pp, noite nn, raio-x r) na cena inteira. Não cria nada e não muda
  // visibilidade de luz nem de móvel: só números (escala, opacidade, intensidade), para nunca recompilar shader.
  function aplicar(pp, nn, r) {
    aplicarAzul(r > 0.5);
    // 1. a planta se desenha
    pPlanta = faixa(pp, 0.0, 0.14);
    linhasPlanta.geometry.setDrawRange(0, Math.floor(totalVert * ease.saida(pPlanta) / 2) * 2);
    const somePapel = faixa(pp, 0.18, 0.32);
    matPapel.opacity = modoAzul ? 0 : 1 - somePapel;
    matLinhas.opacity = Math.max(1 - faixa(pp, 0.2, 0.3), r);
    matLinhas.color.setRGB(lerp(0.105, 0.62, r), lerp(0.165, 0.8, r), lerp(0.25, 1, r));
    matPoche.opacity = 0.9 * clamp(pPlanta * 1.4 - 0.3, 0, 1) * (1 - somePapel) * (1 - r);
    // 2. as paredes sobem
    const pPar = faixa(pp, 0.15, 0.34);
    for (const m of paredes) { const t = ease.saida(clamp((pPar - m.userData.atraso) / 0.6, 0, 1)); m.scale.y = Math.max(0.0001, t); }
    janela.scale.y = Math.max(0.001, ease.saida(clamp((pPar - 0.5) / 0.5, 0, 1)));
    const fitaOn = pPar > 0.95 && !modoAzul;
    fita1.scale.x = fitaOn ? 1 : 0.00001;
    const cidadeOk = pPar > 0.85 && !modoAzul ? 1 : 0;
    cidadeDia.material.opacity = cidadeOk * (1 - nn * 0.96);
    cidadeNoite.material.opacity = cidadeOk * nn;
    // 3. o cobogó monta bloco a bloco
    const pCob = faixa(pp, 0.33, 0.5);
    for (let i = 0; i < NB; i++) {
      const rr = Math.floor(i / COLS), c = i % COLS;
      const atraso = (rr * 0.55 + c * 0.45) / (ROWS * 0.55 + COLS * 0.45) * 0.72;
      const t = clamp((pCob - atraso) / 0.28, 0, 1), e = t > 0 ? ease.volta(t) : 0;
      tmp.position.copy(finais[i]); tmp.position.y += (1 - Math.min(1, e)) * 1.4;
      tmp.scale.setScalar(t > 0 ? Math.max(0.0001, Math.min(1.05, e)) : 0.0001);
      tmp.updateMatrix(); blocos.setMatrixAt(i, tmp.matrix);
    }
    blocos.instanceMatrix.needsUpdate = true;
    const solEtapa = 0.45 * faixa(pp, 0.16, 0.3) + 0.55 * faixa(pp, 0.34, 0.46);
    // 4. os móveis descem (escondidos por escala, nunca por visible)
    const pMov = faixa(pp, 0.5, 0.78);
    moveis.forEach((g, i) => {
      const t = clamp((pMov - i / moveis.length * 0.78) / 0.22, 0, 1);
      const on = t > 0.001, e = ease.volta(t);
      g.userData.on = on;
      g.position.y = g.userData.final.y + (1 - Math.min(1, e)) * 1.8;
      g.scale.setScalar(on ? g.userData.s * (0.86 + 0.14 * Math.min(1, e)) : 0.00001);
    });
    // 5. a luz: dia e noite (a sombra do sol fica sempre ligada; só a intensidade muda)
    sol.intensity = lerp(3.6, 0, nn) * solEtapa * (1 - r);
    hemi.intensity = lerp(0.32, 0.07, nn); hemi.color.setRGB(lerp(1, 0.55, nn), lerp(0.95, 0.65, nn), lerp(0.89, 0.95, nn));
    cena.environmentIntensity = lerp(0.45, 0.06, nn);
    matPapelLum.emissiveIntensity = lerp(0, 2.6, nn); luzLum.intensity = lerp(0, 6.5, nn) * (gLum.userData.on ? 1 : 0);
    if (globoPend) globoPend.material.emissiveIntensity = lerp(0, 3, nn);
    luzPend.intensity = lerp(0, 4.5, nn) * (gPend.userData.on ? 1 : 0);
    matFita.emissiveIntensity = lerp(0, 3.5, nn) * (fitaOn ? 1 : 0); luzSanca.intensity = lerp(0, 3.2, nn) * (fitaOn ? 1 : 0);
    renderer.toneMappingExposure = lerp(0.98, 1.15, nn);
    fundoMat.uniforms.n.value = nn; fundoMat.uniforms.rx.value = r;
    bloom.strength = lerp(lerp(0.0, 0.62, nn), 0.42, r);
    bloom.threshold = lerp(lerp(0.96, 0.78, nn), 0.2, r);
    // raio-x: arestas e grade
    matAresta.opacity = r; grade.material.opacity = r * 0.8;
    const verArestas = r > 0.01;
    arestas.visible = verArestas; grade.visible = verArestas;
    cameraEm(pp);
    sala.updateMatrixWorld();
    if (verArestas) for (const e of arestas.children) { const d = e.userData.dono; if (d) e.matrix.copy(d.matrixWorld); }
    etapa = pp < 0.15 ? 0 : pp < 0.33 ? 1 : pp < 0.5 ? 2 : pp < 0.8 ? 3 : 4;
  }

  function quadro(agora) {
    const dt = Math.min(0.1, (agora - ultimoT) / 1000); ultimoT = agora;
    if (!visivel && pronto) return;
    p += (pAlvo - p) * (1 - Math.pow(0.0016, dt));                   // suaviza a rolagem
    const nAlvo = noiteManual === null ? (p > 0.86 ? 1 : 0) : (noiteManual ? 1 : 0);
    n += (nAlvo - n) * (1 - Math.pow(0.12, dt));
    rx += (rxAlvo - rx) * (1 - Math.pow(0.02, dt));
    if (!arrastando) { vy *= Math.pow(0.02, dt); vp *= Math.pow(0.02, dt); yaw *= Math.pow(0.55, dt); pitch *= Math.pow(0.55, dt); }
    yaw = clamp(yaw + vy, -1.0, 1.0); pitch = clamp(pitch + vp, -0.25, 0.3); vy *= 0.85; vp *= 0.85;

    aplicar(p, n, rx);

    if (etapa !== etapaAtual) { etapaAtual = etapa; etapasLi.forEach((li, i) => { li.classList.toggle("ativa", i === etapa); li.classList.toggle("feita", i < etapa); }); }
    const nc = n > 0.5 || rx > 0.5;
    if (nc !== noiteCls) { noiteCls = nc; sec.classList.toggle("noite", nc); palco.style.setProperty("--noite", nc ? 1 : 0); }
    const rc = rx > 0.5;
    if (rc !== rxCls) { rxCls = rc; sec.toggleAttribute("data-raiox-3d", rc); }
    if (chave) { const pressed = String(nAlvo === 1); if (chave.getAttribute("aria-pressed") !== pressed) chave.setAttribute("aria-pressed", pressed); }

    // etiquetas
    const w = canvas.clientWidth, h = canvas.clientHeight;
    for (const q of ETQ) {
      const quer = (q.cel !== false || !celular) && (q.rx ? rx > 0.5 : (rx < 0.5 && etapa >= q.e && (q.ate === undefined || etapa <= q.ate) && (q.e > 0 || pPlanta > 0.6)));
      v3.copy(q.v).applyMatrix4(sala.matrixWorld).project(camera);
      const dentro = v3.z < 1 && Math.abs(v3.x) < 0.95 && Math.abs(v3.y) < 0.92;
      const on = quer && dentro;
      if (on !== q.on) { q.on = on; q.el.classList.toggle("on", on); }
      if (on) {
        const px = (v3.x + 1) / 2 * w, py = (1 - v3.y) / 2 * h;
        const vira = px > w * 0.62;
        if (vira !== q.vira) { q.vira = vira; q.el.classList.toggle("etq--esq", vira); }
        q.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(${vira ? "-100%" : "0"}, -50%)`;
      }
    }

    composer.render(dt);
    if (!pronto) { pronto = true; avisoCarga.hidden = true; canvas.classList.add("pronta"); marcarPronto("tres"); }
  }

  // Aquecimento: antes do "pronto", sobe toda textura para a GPU e compila todo shader nos três modos
  // (dia com sombra, noite, raio-x), para nada travar na hora em que aparece rolando a página.
  async function aquecer() {
    const texs = new Set();
    const juntar = (m) => { if (!m) return; for (const k of Object.keys(m)) { const v = m[k]; if (v && v.isTexture) texs.add(v); } };
    cena.traverse((o) => { if (o.material) [].concat(o.material).forEach(juntar); });
    orig.forEach((m) => [].concat(m).forEach(juntar));
    texs.forEach((t) => renderer.initTexture(t));
    try {
      renderer.setRenderTarget(composer.readBuffer);
      aplicar(1, 0, 0);
      if (renderer.compileAsync) await renderer.compileAsync(cena, camera);
      aplicar(0.72, 0, 1);
      if (renderer.compileAsync) await renderer.compileAsync(cena, camera);
    } catch (err) { console.warn("pré-compilação:", err); }
    renderer.setRenderTarget(null);
    for (const [pp, nn, r] of [[1, 0, 0], [1, 1, 0], [0.72, 1, 1], [0.72, 0, 1], [0.3, 0, 0], [0.02, 0, 0]]) { aplicar(pp, nn, r); composer.render(0); }
  }

  await aquecer();
  p = pAlvo = reduz ? 1 : stPlanta.progress;
  n = p > 0.86 ? 1 : 0; rx = rxAlvo;
  ultimoT = performance.now();
  renderer.setAnimationLoop(quadro);
}
