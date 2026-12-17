// Navalha 3D modelada só com código: sem arquivo de modelo nem imagem de textura.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gl');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { canvas.remove(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const sala = new RoomEnvironment();
// softboxes: faixas de luz que deslizam pelo cromo quando a navalha gira
[[0, 6, 2, 14, 1.4, 0xffffff, 9], [-7, 1, 3, 1.2, 10, 0xffffff, 7], [7, -2, 1, 1.2, 10, 0xffc777, 8], [0, -6, -3, 12, 1.2, 0xffffff, 4]].forEach(([x, y, z, w, h, cor, k]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k), side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.lookAt(0, 0, 0); sala.add(m);
});
scene.environment = pmrem.fromScene(sala, 0.02).texture;
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 0, 14);

const luzOuro = new THREE.DirectionalLight(0xffcf8a, 2.4); luzOuro.position.set(6, 5, 6); scene.add(luzOuro);
const luzRecorte = new THREE.DirectionalLight(0xffffff, 1.6); luzRecorte.position.set(-6, 3, -4); scene.add(luzRecorte);

// ---------- texturas da lâmina (polido espelhado + escovado fino + gravação) ----------
function texturaLamina() {
  const W = 2048, H = 512;
  const cor = document.createElement('canvas'); cor.width = W; cor.height = H;
  const rug = document.createElement('canvas'); rug.width = W; rug.height = H;
  const c = cor.getContext('2d'), r = rug.getContext('2d');
  c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, W, H);
  r.fillStyle = 'rgb(0,14,0)'; r.fillRect(0, 0, W, H);           // rugosidade base baixa (espelho)
  for (let i = 0; i < 900; i++) {                                // riscos finos de polimento ao longo da lâmina
    const y = Math.random() * H, x = Math.random() * W, w = 80 + Math.random() * 600, a = Math.random() * 0.025;
    c.fillStyle = `rgba(150,150,150,${a})`; c.fillRect(x, y, w, 1);
    r.fillStyle = `rgba(0,${50 + Math.random() * 60},0,${a * 4})`; r.fillRect(x, y, w, 1);
  }
  // faixa do fio (bisel afiado, mais brilhante) perto da borda v=1
  const g = r.createLinearGradient(0, H * 0.9, 0, H); g.addColorStop(0, 'rgba(0,22,0,0)'); g.addColorStop(1, 'rgba(0,8,0,1)');
  r.fillStyle = g; r.fillRect(0, H * 0.9, W, H * 0.1);
  // gravação ácida (fosca e levemente escura)
  const grava = (ctx, estilo) => {
    ctx.save(); ctx.translate(W * 0.5, H * 0.46); ctx.scale(-1, 1); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = estilo; ctx.font = '600 120px "Cormorant Garamond", Georgia, serif'; ctx.fillText('NAVALHA 3D', 0, -18);
    ctx.font = '600 44px Manrope, Arial, sans-serif'; ctx.fillText('T H R E E . J S', 0, 82);
    ctx.lineWidth = 3; ctx.strokeStyle = estilo; ctx.beginPath(); ctx.moveTo(-560, 40); ctx.lineTo(560, 40); ctx.stroke();
    ctx.restore();
  };
  grava(c, 'rgba(150,150,150,0.9)');
  grava(r, 'rgb(0,150,0)');
  const tCor = new THREE.CanvasTexture(cor); tCor.colorSpace = THREE.SRGBColorSpace; tCor.anisotropy = 8;
  const tRug = new THREE.CanvasTexture(rug); tRug.anisotropy = 8;
  return { tCor, tRug };
}

// ---------- materiais ----------
await document.fonts.ready;
const { tCor, tRug } = texturaLamina();
const aco = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 1, map: tCor, roughnessMap: tRug, envMapIntensity: 3.2, side: THREE.DoubleSide });
const acoLiso = new THREE.MeshPhysicalMaterial({ color: 0xe9e9e9, metalness: 1, roughness: 0.16, envMapIntensity: 2 });
const cabo = new THREE.MeshPhysicalMaterial({ color: 0x0b0b0c, metalness: 0.05, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.2, sheenColor: 0x332211 });
const ouro = new THREE.MeshPhysicalMaterial({ color: 0xf0b65a, metalness: 1, roughness: 0.2, envMapIntensity: 1.6 });

// ---------- lâmina: malha com afiação côncava (hollow grind) ----------
// lâmina fechada: lombo (spine) em y negativo, fio em y positivo; abre girando ~200°
function geometriaLamina() {
  const xs = 0.82, xe = 5.3, NU = 120, NV = 36;
  const lombo = u => -0.19 + 0.015 * u;                                   // lombo quase reto
  const fio = u => 0.48 + 0.11 * u + 0.025 * Math.sin(Math.PI * u);         // fio com leve "sorriso"
  const xmax = v => xe - 0.16 * Math.pow(Math.abs(2 * v - 1), 5);           // ponta quadrada com cantos suaves
  const meia = (u, v) => {                                                  // meia espessura (eixo z)
    const lomboEsp = 0.052 - 0.012 * u;                                     // lombo afina para a ponta
    if (v < 0.07) return lomboEsp;
    const s = (v - 0.07) / 0.93;
    let h = lomboEsp * Math.pow(1 - s, 1.15) - 0.011 * Math.sin(Math.PI * Math.min(1, s / 0.92)); // côncavo
    if (s > 0.94) h = Math.max(0, h) * (1 - (s - 0.94) / 0.06) + 0.0015;    // bisel do fio
    return Math.max(0.0015, h);
  };
  const P = (u, v) => [xs + u * (xmax(v) - xs), lombo(u) + v * (fio(u) - lombo(u))];
  const pos = [], uv = [], idx = [];
  const face = sinal => {
    const base = pos.length / 3;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const u = i / NU, v = j / NV, [x, y] = P(u, v);
      pos.push(x, y, sinal * meia(u, v)); uv.push(sinal > 0 ? u : 1 - u, 1 - v);
    }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      const a = base + j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
      if (sinal > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  };
  face(1); face(-1);
  // bordas: lombo (v=0), ponta (u=1), ombro (u=0)
  const tira = (pontos) => {
    const base = pos.length / 3;
    pontos.forEach(([x, y, z], k) => { pos.push(x, y, z, x, y, -z); uv.push(0.5, 0.5, 0.5, 0.5); });
    for (let k = 0; k < pontos.length - 1; k++) { const a = base + 2 * k; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  };
  const ida = [];
  for (let i = NU; i >= 0; i--) { const u = i / NU, [x, y] = P(u, 0); ida.push([x, y, meia(u, 0)]); }
  tira(ida);
  const ponta = []; for (let j = 0; j <= NV; j++) { const v = j / NV, [x, y] = P(1, v); ponta.push([x, y, meia(1, v)]); }
  tira(ponta);
  const ombro = []; for (let j = NV; j >= 0; j--) { const v = j / NV, [x, y] = P(0, v); ombro.push([x, y, meia(0, v)]); }
  tira(ombro);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// espiga (tang) com "jimps" (ranhuras para o polegar) e rabicho
function formaEspiga() {
  const s = new THREE.Shape();
  s.moveTo(-0.34, -0.15);
  s.quadraticCurveTo(-0.42, 0.0, -0.3, 0.17);
  s.lineTo(0.35, 0.22);
  s.quadraticCurveTo(0.7, 0.4, 0.86, 0.5);                 // ombro que encontra o fio
  s.lineTo(0.86, -0.19);
  let x = 0.84;                                            // ranhuras no lombo da espiga
  s.lineTo(x, -0.19);
  for (let k = 0; k < 7; k++) { s.lineTo(x - 0.035, -0.215); s.lineTo(x - 0.07, -0.19); x -= 0.07; }
  s.lineTo(-0.22, -0.17);
  s.quadraticCurveTo(-0.3, -0.17, -0.34, -0.15);
  return s;
}
const geoEspiga = new THREE.ExtrudeGeometry(formaEspiga(), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 });
geoEspiga.translate(0, 0, -0.035);

// ---------- cabo: talas abauladas que afinam para o rabo ----------
function formaCabo() {
  const s = new THREE.Shape(), E = -0.62, D = 6.2;
  const sup = x => 0.5 - 0.07 * ((x - E) / (D - E)), inf = x => -0.5 + 0.04 * ((x - E) / (D - E));
  s.moveTo(E + 0.42, sup(E));
  s.bezierCurveTo(2, sup(2) + 0.03, 4, sup(4) + 0.02, D - 0.55, sup(D));
  s.quadraticCurveTo(D + 0.02, sup(D) - 0.02, D, 0.02);
  s.quadraticCurveTo(D + 0.02, inf(D) + 0.02, D - 0.55, inf(D));
  s.bezierCurveTo(4, inf(4) - 0.02, 2, inf(2) - 0.03, E + 0.42, inf(E));
  s.quadraticCurveTo(E - 0.02, inf(E), E, 0);
  s.quadraticCurveTo(E - 0.02, sup(E), E + 0.42, sup(E));
  return s;
}
const geoCabo = new THREE.ExtrudeGeometry(formaCabo(), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 8, curveSegments: 48 });
geoCabo.translate(0, 0, -0.015);

const navalha = new THREE.Group();   // posição e giro geral
const interno = new THREE.Group();   // centraliza conforme abre
navalha.add(interno); scene.add(navalha);

[0.135, -0.135].forEach(z => {
  const t = new THREE.Mesh(geoCabo, cabo); t.position.z = z; interno.add(t);
  // filete dourado embutido
  const filete = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.028, 0.01), ouro);
  filete.position.set(2.9, 0.015, z + Math.sign(z) * 0.066); interno.add(filete);
  // arruelas (colares) dos pinos
  [0, 5.66].forEach(x => {
    const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 40).rotateX(Math.PI / 2), ouro);
    ar.position.set(x, 0, z + Math.sign(z) * 0.068); interno.add(ar);
  });
});
const pino = new THREE.CylinderGeometry(0.085, 0.085, 0.36, 32); pino.rotateX(Math.PI / 2);
[0, 5.66].forEach(x => {
  const m = new THREE.Mesh(pino, ouro); m.position.x = x; interno.add(m);
  // cabeça do pino levemente abaulada
  [1, -1].forEach(sg => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(sg * Math.PI / 2), ouro); c.position.set(x, 0, sg * 0.21); c.scale.z = 0.35; interno.add(c); });
});
// cunha (espaçador) no rabo do cabo
const cunha = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.2), cabo); cunha.position.set(5.85, 0, 0); interno.add(cunha);

const eixo = new THREE.Group(); interno.add(eixo);
const lamina = new THREE.Mesh(geometriaLamina(), aco); eixo.add(lamina);
const espiga = new THREE.Mesh(geoEspiga, acoLiso); eixo.add(espiga);

// ---------- tela, ponteiro e rolagem ----------
let larguraVisivel = 10;
function ajusta() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  larguraVisivel = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
}
ajusta(); addEventListener('resize', ajusta);

const mouse = { x: 0, y: 0, ax: 0, ay: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

const trilha = document.getElementById('trilha');
const progresso = () => {
  const r = trilha.getBoundingClientRect();
  return clamp(-r.top / (r.height - innerHeight), 0, 1);
};

const relogio = new THREE.Clock();
function quadro() {
  const t = relogio.getElapsedTime();
  const abertura = calmo ? 0.55 : suave(clamp(progresso() * 1.15, 0, 1));
  mouse.ax = lerp(mouse.ax, mouse.x, 0.05); mouse.ay = lerp(mouse.ay, mouse.y, 0.05);

  eixo.rotation.z = -abertura * (Math.PI + 0.28);           // a lâmina gira no pino
  interno.position.x = -lerp(2.8, 0.35, abertura);          // mantém o conjunto centralizado
  const comprimento = lerp(6.8, 11.6, abertura);            // aberta ela é mais longa: reduz para caber
  navalha.scale.setScalar(Math.min(1.15, larguraVisivel * 0.8 / comprimento));
  navalha.position.y = calmo ? 0 : Math.sin(t * 1.1) * 0.12;
  navalha.rotation.set(
    lerp(0.55, 0.12, abertura) + mouse.ay * 0.25,
    (calmo ? 0.4 : Math.sin(t * 0.5) * 0.7) * (1 - abertura) + mouse.ax * 0.45,
    lerp(0.32, 0.12, abertura)
  );
  renderer.render(scene, camera);
  if (!calmo) requestAnimationFrame(quadro);
}
quadro();
if (calmo) addEventListener('resize', quadro);
