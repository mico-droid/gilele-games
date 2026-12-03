// Expedição ao Cerrado — CENÁRIO E PALETA DE PROPS DO TEMA.
//
// É o único arquivo "visual" do jogo. O trilha.json cita os props pelo nome
// ("examinar": "pedra", "props": [{ "tipo": "termiteiro", ... }]) e o motor resolve aqui.
// Nada de luz própria: usa sky.js + THREE.GFX como os outros jogos, para herdar
// automaticamente as melhorias de gráficos (Leve / Equilibrado / Realista).
import { THREE, getMat, GEO, addSign, PAL } from "../../engine/ez.js";

// Paleta do bioma: terra vermelha, capim seco, verde de folha dura.
export const CORES = {
  terra: 0xa85b24, capim: 0xa9a359, capimSeco: 0xc9b26b, folha: 0x4f7a34,
  tronco: 0x6b4b2a, cupim: 0x8d5524, agua: 0x2aa7df, buriti: 0x3f8f4a,
  ipe: 0xffc93c, pequi: 0xd8d84a, flor: 0xff8c42,
};

// O Cerrado NÃO é gramado de parque: é capim seco sobre terra vermelha, com árvore
// baixa e torta. A paleta do motor (`PAL`) é trocada aqui, só nesta página — cada jogo
// carrega o próprio módulo, então nenhum outro jogo muda de cor por causa disto.
PAL.grass = ["#b3a95c", "#c2b46a", "#9d9a52", "#cbbd7a"];
PAL.leaf = ["#4f7a34", "#5c8a3a", "#3f6b2c", "#6b9440"];
PAL.rock = ["#a86a44", "#95603c", "#8f5c3a"];   // laterita: a pedra do Cerrado é avermelhada
PAL.bark = ["#6b4b2a", "#7a5a30", "#5c3f22"];

const g3 = (parent, geo, cor, s, x, y, z, emis = 0) => {
  const m = new THREE.Mesh(geo, getMat(cor, emis));
  if (Array.isArray(s)) m.scale.set(s[0], s[1], s[2]); else m.scale.setScalar(s);
  m.position.set(x, y, z); m.castShadow = true; parent.add(m);
  return m;
};
const grupo = (world, x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); world.scene.add(g); return g; };

// ---------------------------------------------------------------- props do Cerrado
/** Árvore retorcida do Cerrado: tronco grosso e torto, copa baixa e dura. */
function arvoreCerrado(world, phys, x, z, { cor = CORES.folha, s = 1, flor = null } = {}) {
  const g = grupo(world, x, z); g.scale.setScalar(s); g.rotation.y = Math.random() * 6.28;
  const t1 = g3(g, GEO.cyl, CORES.tronco, [0.3, 1.5, 0.3], 0, 0.75, 0);
  const t2 = g3(g, GEO.cyl, CORES.tronco, [0.24, 1.2, 0.24], 0.28, 2.0, 0.1); t2.rotation.z = -0.35;
  g3(g, GEO.sphere, cor, [1.5, 0.85, 1.4], 0.45, 2.9, 0.1);
  g3(g, GEO.sphere, cor, [1.0, 0.65, 1.0], -0.5, 2.5, -0.3);
  if (flor) { g3(g, GEO.sphere, flor, [1.25, 0.5, 1.2], 0.45, 3.35, 0.1, 0.25); }
  if (phys) phys.addBox({ x, y: 1.1 * s, z, w: 0.7 * s, h: 2.2 * s, d: 0.7 * s, mesh: false });
  return g;
}


// ================================================================= BICHOS DE VERDADE
// O que é para ser bicho tem de PARECER bicho (pedido do dono, 27/11/2026): antes o
// tatu e o saruê eram bonecos humanos com nome de animal. Cada função devolve um
// THREE.Group montado com as mesmas caixas e esferas do resto do jogo.
const cx = (g, geo, cor, s, x, y, z, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, getMat(cor));
  m.scale.set(s[0], s[1], s[2]); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; g.add(m); return m;
};
/** 4 patas iguais, nas 4 quinas do corpo. */
const patas = (g, cor, larg, comp, alt, esp = 0.16) => {
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    cx(g, GEO.box, cor, [esp, alt, esp], sx * larg, alt / 2, sz * comp);
};

export const ANIMAIS = {
  /** Tatu-bola: casco em cúpula com faixas, focinho curto, patas curtinhas. */
  tatu() {
    const g = new THREE.Group();
    const casco = "#9b7a4a", pele = "#d9c3a0";
    cx(g, GEO.sphere, casco, [0.62, 0.46, 0.78], 0, 0.46, 0);              // casco
    for (let i = 0; i < 3; i++)                                             // faixas do casco
      cx(g, GEO.box, "#8a6a3a", [0.96, 0.1, 0.1], 0, 0.62 - i * 0.02, -0.18 + i * 0.18);
    cx(g, GEO.sphere, pele, [0.26, 0.24, 0.3], 0, 0.4, 0.78);               // cabeça
    cx(g, GEO.box, casco, [0.34, 0.26, 0.12], 0, 0.5, 0.74);                // capacete do focinho
    cx(g, GEO.sphere, pele, [0.1, 0.1, 0.16], 0, 0.34, 1.0);                // focinho
    for (const sx of [-1, 1]) cx(g, GEO.sphere, "#111827", [0.05, 0.05, 0.03], sx * 0.12, 0.46, 0.95);
    for (const sx of [-1, 1]) cx(g, GEO.box, casco, [0.1, 0.16, 0.06], sx * 0.16, 0.6, 0.68); // orelhinhas
    cx(g, GEO.box, casco, [0.14, 0.14, 0.42], 0, 0.36, -0.86);              // rabo curto
    patas(g, pele, 0.4, 0.42, 0.24, 0.17);
    return g;
  },
  /** Saruê (gambá): corpo baixo e comprido, focinho pontudo, rabo pelado comprido. */
  sarue() {
    const g = new THREE.Group();
    const pelo = "#8f8578", claro = "#efe7d6";
    cx(g, GEO.sphere, pelo, [0.42, 0.4, 0.86], 0, 0.52, 0);                 // corpo
    cx(g, GEO.sphere, claro, [0.3, 0.3, 0.34], 0, 0.56, 0.84);              // cabeça clara
    cx(g, GEO.box, claro, [0.16, 0.14, 0.34], 0, 0.48, 1.08, -0.12);        // focinho pontudo
    cx(g, GEO.sphere, "#f9a8d4", [0.06, 0.06, 0.06], 0, 0.45, 1.25);        // narizinho rosa
    for (const sx of [-1, 1]) cx(g, GEO.sphere, "#111827", [0.06, 0.06, 0.04], sx * 0.14, 0.64, 1.02);
    for (const sx of [-1, 1]) cx(g, GEO.sphere, "#3f3a33", [0.12, 0.14, 0.05], sx * 0.2, 0.78, 0.8);  // orelhas redondas
    const r = cx(g, GEO.cyl, "#e7cdbb", [0.07, 1.1, 0.07], 0, 0.52, -1.1, Math.PI / 2.3);             // rabo pelado
    r.castShadow = false;
    patas(g, "#6f665a", 0.3, 0.5, 0.3, 0.15);
    return g;
  },
  /** Lobo-guará: pernas MUITO altas e pretas ("de meia"), pelo ruivo, crina preta,
   *  orelhonas em pé, focinho preto e rabo peludo de ponta branca (refeito em 02/12/2026). */
  loboGuara() {
    const g = new THREE.Group();
    const ruivo = "#d2571a", escuro = "#b8480f", preto = "#141414", branco = "#f8f5ee";
    cx(g, GEO.sphere, ruivo, [0.4, 0.38, 0.86], 0, 1.32, 0);                  // corpo esguio
    cx(g, GEO.sphere, "#f2d3b3", [0.3, 0.16, 0.6], 0, 1.08, 0.02);            // barriga clara
    cx(g, GEO.box, preto, [0.2, 0.22, 0.8], 0, 1.66, 0.18);                    // crina preta no lombo
    const pesc = cx(g, GEO.cyl, ruivo, [0.2, 0.62, 0.2], 0, 1.72, 0.74, 0.55); // pescoço comprido
    pesc.castShadow = true;
    cx(g, GEO.box, preto, [0.12, 0.5, 0.18], 0, 1.86, 0.62, 0.55);             // crina do pescoço
    cx(g, GEO.sphere, branco, [0.15, 0.14, 0.12], 0, 1.66, 0.96);              // garganta branca
    cx(g, GEO.sphere, ruivo, [0.24, 0.24, 0.3], 0, 2.04, 1.0);                 // cabeça
    cx(g, GEO.box, escuro, [0.16, 0.14, 0.32], 0, 1.98, 1.3, -0.08);           // focinho fino
    cx(g, GEO.box, preto, [0.17, 0.12, 0.14], 0, 1.98, 1.46, -0.08);           // ponta preta
    cx(g, GEO.sphere, "#000", [0.05, 0.04, 0.04], 0, 2.01, 1.54);              // narizinho
    for (const sx of [-1, 1]) {
      cx(g, GEO.box, ruivo, [0.1, 0.42, 0.06], sx * 0.13, 2.36, 0.94, 0, 0, sx * 0.22);   // orelhonas
      cx(g, GEO.box, "#fbe6d3", [0.06, 0.32, 0.02], sx * 0.13, 2.34, 0.98, 0, 0, sx * 0.22);
      cx(g, GEO.sphere, "#1b1208", [0.045, 0.045, 0.03], sx * 0.12, 2.1, 1.22);   // olhos
    }
    cx(g, GEO.sphere, ruivo, [0.16, 0.16, 0.5], 0, 1.18, -0.98, 0.5);           // rabo peludo
    cx(g, GEO.sphere, branco, [0.13, 0.13, 0.2], 0, 0.96, -1.26, 0.5);         // ponta branca
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      cx(g, GEO.box, ruivo, [0.13, 0.32, 0.13], sx * 0.2, 1.08, sz * 0.46);     // coxa ruiva
      cx(g, GEO.box, preto, [0.1, 0.92, 0.1], sx * 0.2, 0.46, sz * 0.48);       // canela preta e fina
      cx(g, GEO.box, preto, [0.13, 0.06, 0.18], sx * 0.2, 0.03, sz * 0.48 + 0.04);
    }
    return g;
  },
  /** Tamanduá-bandeira: focinho comprido e rabo bandeira. */
  tamandua() {
    const g = new THREE.Group();
    const cinza = "#8b8378", preto = "#2b2b2b";
    cx(g, GEO.sphere, cinza, [0.46, 0.42, 0.9], 0, 0.62, 0);
    cx(g, GEO.box, preto, [0.5, 0.3, 0.42], 0, 0.72, 0.18, 0, 0, 0.5);      // faixa preta do ombro
    cx(g, GEO.cyl, cinza, [0.13, 0.95, 0.13], 0, 0.6, 1.1, Math.PI / 2.1);  // focinho comprido
    cx(g, GEO.sphere, "#111827", [0.07, 0.07, 0.07], 0, 0.56, 1.56);
    const rabo = cx(g, GEO.box, cinza, [0.12, 0.8, 0.9], 0, 0.9, -1.0, 0.35);
    rabo.castShadow = false;
    patas(g, preto, 0.34, 0.46, 0.4, 0.18);
    return g;
  },
  /** Capivara: corpo de barril, cabeça quadrada, pernas curtas. */
  capivara() {
    const g = new THREE.Group();
    const marrom = "#8a5a2b";
    cx(g, GEO.sphere, marrom, [0.5, 0.46, 0.82], 0, 0.6, 0);
    cx(g, GEO.box, marrom, [0.46, 0.4, 0.44], 0, 0.66, 0.82);
    cx(g, GEO.box, "#6b4423", [0.2, 0.16, 0.12], 0, 0.58, 1.06);
    for (const sx of [-1, 1]) cx(g, GEO.sphere, "#111827", [0.05, 0.05, 0.03], sx * 0.16, 0.76, 1.0);
    for (const sx of [-1, 1]) cx(g, GEO.box, "#6b4423", [0.12, 0.1, 0.06], sx * 0.17, 0.88, 0.76);
    patas(g, "#6b4423", 0.36, 0.46, 0.34, 0.2);
    return g;
  },
};

const arvoreCerradoPub = (w, p, x, z, o = {}) => arvoreCerrado(w, p, x, z, o);

export const PROPS = {
  ANIMAIS,
  /** Pedra: o exemplo de "não vivo" do primeiro trecho. */
  pedra(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z);
    const s = o.s || 1;
    const m = g3(g, GEO.sphere, 0x9a8878, [1.0 * s, 0.7 * s, 0.9 * s], 0, 0.45 * s, 0);
    m.rotation.set(Math.random(), Math.random(), Math.random());
    g3(g, GEO.sphere, 0x8a7868, [0.5 * s, 0.35 * s, 0.5 * s], 0.7 * s, 0.25 * s, 0.3 * s);
    if (phys) phys.addBox({ x, y: 0.4 * s, z, w: 1.8 * s, h: 0.8 * s, d: 1.6 * s, mesh: false });
    return g;
  },
  /** Termiteiro (cupinzeiro): o marco do Cerrado — cone de terra. */
  termiteiro(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z);
    const h = o.h || 1.8;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.9, h, 7), getMat(CORES.cupim));
    c.position.y = h / 2; c.castShadow = true; g.add(c);
    g3(g, GEO.sphere, 0x7a4a1f, [0.35, 0.3, 0.35], 0.5, 0.28, 0.3);
    if (phys) phys.addBox({ x, y: h / 2, z, w: 1.5, h, d: 1.5, mesh: false });
    return g;
  },
  /** Ipê-amarelo florido: a árvore-bandeira do Cerrado. */
  ipe(world, phys, x, z, o = {}) { return arvoreCerrado(world, phys, x, z, { cor: CORES.folha, flor: CORES.ipe, s: o.s || 1.15 }); },
  /** Pequizeiro: fruto comestível (com caroço espinhoso por dentro). */
  pequizeiro(world, phys, x, z, o = {}) {
    const g = arvoreCerrado(world, phys, x, z, { cor: 0x5c8a3a, s: o.s || 1.1 });
    for (let i = 0; i < 3; i++) g3(g, GEO.sphere, CORES.pequi, 0.26, Math.cos(i * 2.1) * 0.9, 2.5 + (i % 2) * 0.3, Math.sin(i * 2.1) * 0.9, 0.2);
    return g;
  },
  /** Barueiro: a castanha de baru. */
  baru(world, phys, x, z, o = {}) {
    const g = arvoreCerrado(world, phys, x, z, { cor: 0x3f6b2c, s: o.s || 1.25 });
    for (let i = 0; i < 4; i++) g3(g, GEO.sphere, 0x8a6a3a, [0.2, 0.26, 0.2], Math.cos(i * 1.6) * 1.0, 2.7, Math.sin(i * 1.6) * 1.0);
    return g;
  },
  /** Buriti: a palmeira das veredas (onde tem água). */
  buriti(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z); g.rotation.y = Math.random() * 6.28;
    const h = o.h || 6;
    g3(g, GEO.cyl, 0x7a6a4a, [0.26, h, 0.26], 0, h / 2, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.28;
      const l = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.8, 4), getMat(CORES.buriti));
      l.position.set(Math.cos(a) * 1.0, h + 0.2, Math.sin(a) * 1.0);
      l.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); l.castShadow = true; g.add(l);
    }
    if (phys) phys.addBox({ x, y: h / 2, z, w: 0.6, h, d: 0.6, mesh: false });
    return g;
  },
  /** Tronco seco caído: lugar de bicho morar (e exemplo de "já foi vivo"). */
  tronco(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z); g.rotation.y = o.ry ?? Math.random() * 3;
    const m = g3(g, GEO.cyl, 0x8a6a4a, [0.34, 3.2, 0.34], 0, 0.36, 0); m.rotation.z = Math.PI / 2;
    if (phys) phys.addBox({ x, y: 0.36, z, w: 3.2, h: 0.7, d: 0.8, mesh: false });
    return g;
  },
  /** Touceira de capim-flecha. Puro enfeite, barato. */
  capim(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28;
      const b = g3(g, GEO.box, i % 2 ? CORES.capimSeco : CORES.capim, [0.1, 1.1, 0.1], Math.cos(a) * 0.2, 0.55, Math.sin(a) * 0.2);
      b.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25); b.castShadow = false;
    }
    return g;
  },
  /** Poça / olho d'água da vereda. */
  poca(world, phys, x, z, o = {}) {
    const r = o.r || 3;
    const w = new THREE.Mesh(new THREE.CircleGeometry(r, 20), getMat(CORES.agua));
    w.rotation.x = -Math.PI / 2; w.position.set(x, 0.06, z); world.scene.add(w);
    const areia = new THREE.Mesh(new THREE.CircleGeometry(r * 1.25, 20), getMat(0xd8c08a));
    areia.rotation.x = -Math.PI / 2; areia.position.set(x, 0.04, z); areia.receiveShadow = true; world.scene.add(areia);
    return w;
  },
  /** Cercado de madeira (o lugar onde a criança leva os seres vivos). */
  cercado(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z);
    const r = o.r || 3.4;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.28;
      if (a > 1.1 && a < 2.0) continue;                      // vão de entrada
      g3(g, GEO.box, 0xa9714b, [0.16, 1.2, 0.16], Math.cos(a) * r, 0.6, Math.sin(a) * r);
    }
    addSign(world, "", x, 0, z + r + 0.8, Math.PI, { lines: [o.rotulo || "🐾"], width: 3 });
    return g;
  },
  /** Posto de observação: plataforma com escada, onde fica o brigadista. */
  posto(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z);
    const h = o.h || 2.6;
    for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) g3(g, GEO.box, 0x8a6a4a, [0.22, h, 0.22], dx, h / 2, dz);
    g3(g, GEO.box, 0xc08552, [4, 0.2, 4], 0, h, 0);
    const telh = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.3, 4), getMat(0x8a5a2b));
    telh.position.y = h + 1.6; telh.rotation.y = Math.PI / 4; telh.castShadow = true; g.add(telh);
    if (phys) {
      phys.addPlatform(x, h + 0.1, z, 4, 4, "#c08552", { mesh: false });
      for (let i = 0; i < 6; i++) phys.addPlatform(x, 0.42 * (i + 1), z + 2.2 + i * 0.6, 2, 0.6, "#b9b2a4", { scene: world.scene });
    }
    return g;
  },
  /** Mapa de madeira fincado no chão (o prop da parte de geometria/direções). */
  mapa(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z); g.rotation.y = o.ry || 0;
    g3(g, GEO.box, 0x8a6a4a, [0.16, 1.4, 0.16], -0.9, 0.7, 0);
    g3(g, GEO.box, 0x8a6a4a, [0.16, 1.4, 0.16], 0.9, 0.7, 0);
    g3(g, GEO.box, 0xf2e3b8, [2.4, 1.6, 0.1], 0, 1.7, 0);
    g3(g, GEO.box, 0xef4444, [0.22, 0.22, 0.06], -0.6, 1.5, 0.08, 0.3);
    g3(g, GEO.box, 0x3b82f6, [0.22, 0.22, 0.06], 0.5, 2.0, 0.08, 0.3);
    return g;
  },
  /** Ninho num galho: a descoberta "ser vivo que nasce do ovo". */
  ninho(world, phys, x, z, o = {}) {
    const g = grupo(world, x, z);
    g3(g, GEO.cyl, 0x8a6a4a, [0.14, 2.2, 0.14], 0, 1.1, 0);
    g3(g, GEO.sphere, 0x9b7a4a, [0.5, 0.3, 0.5], 0, 2.3, 0);
    for (let i = 0; i < 3; i++) g3(g, GEO.sphere, 0xfdf6e3, 0.12, Math.cos(i * 2) * 0.16, 2.42, Math.sin(i * 2) * 0.16);
    return g;
  },
};

// ---------------------------------------------------------------- terreno do bioma
/**
 * buildTerrain(world, phys, sc) — relevo, campo sujo, vereda com córrego, cerradão e morros.
 * A trilha vai de z = +10 (entrada do parque) até z = −116 (córrego) e, desde 02/12/2026
 * (jogo dobrado), segue pelo viveiro, a toca dos bichos e a trilha limpa até z ≈ −205.
 */
export function buildTerrain(world, phys, sc) {
  // chão de capim seco sobre terra vermelha, com manchas
  sc.ground({ size: 560, color: CORES.capim, amp: 0.45 });
  // morros em volta do MEIO da trilha (z ≈ −95), não da entrada: com a trilha dobrada,
  // o anel centrado na origem caía em cima do caminho novo
  const morros = sc.hills({ radius: 175, count: 18, color: 0x8a8a4e, height: 14 });
  if (morros) morros.position.z = -95;
  // manchas de terra exposta: o vermelho do Cerrado aparecendo entre o capim
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39, r = 14 + ((i * 13) % 58);
    const x = Math.cos(a) * r, z = -52 + Math.sin(a) * r * 1.5;
    if (Math.abs(x) < 9) continue;                       // longe da pista: a pista é só a trilha
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.6 + (i % 5) * 0.7, 14), getMat(0xa08255));
    m.rotation.x = -Math.PI / 2; m.rotation.z = a;
    m.scale.set(1 + (i % 3) * 0.5, 0.7 + (i % 4) * 0.25, 1);    // manchas irregulares, não discos
    m.position.set(x, sc.heightAt(x, z) + 0.035, z); m.receiveShadow = true; world.scene.add(m);
  }

  // CAMINHO DA TRILHA: é a pista que a criança segue, então tem de saltar aos olhos.
  // São três camadas — uma borda clara larga, a pista de terra batida por cima, e
  // pedrinhas nas laterais de 8 em 8 metros, como numa trilha de parque de verdade.
  const CURVA = [[0, 22], [0, 14], [1, 0], [-1, -14], [0, -30], [2, -44], [-1, -58], [0, -74], [1, -90], [0, -104], [1, -116], [0, -126], [1, -140], [-1, -156], [0, -170], [1, -186], [0, -200], [0, -212]];
  // As duas camadas SEGUEM O RELEVO (o `y` é a altura acima do chão). Plana, a pista sumia
  // embaixo do capim entre z ≈ −4 e z ≈ −72, onde o terreno sobe até 0,36 — era esse o
  // "caminho que não vai até o fim" (achado jogando, 29/11/2026).
  sc.path(CURVA, { width: 5.0, color: 0xe8d7a6, y: 0.04 });      // borda clara (contorno)
  sc.path(CURVA, { width: 3.6, color: 0xc2691f, y: 0.08 });      // pista de terra batida
  // marcos das laterais: a pista fica legível mesmo de longe e no modo Leve
  for (let i = 0; i < CURVA.length - 1; i++) {
    const [x0, z0] = CURVA[i], [x1, z1] = CURVA[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 8));
    for (let k = 0; k < n; k++) {
      const t2 = (k + 0.5) / n, px = x0 + (x1 - x0) * t2, pz = z0 + (z1 - z0) * t2;
      for (const lado of [-1, 1]) {
        const m = new THREE.Mesh(GEO.sphere, getMat(0xe9e2d2));
        m.scale.set(0.34, 0.22, 0.34); m.position.set(px + lado * 2.3, sc.heightAt(px + lado * 2.3, pz) + 0.1, pz);
        m.castShadow = true; world.scene.add(m);
      }
    }
  }

  // vereda: córrego com buritis no meio da trilha
  sc.water({ size: 1200, y: -6, kill: false });
  sc.pond({ x: -14, z: -44, r: 7, color: CORES.agua });
  for (let i = 0; i < 9; i++) PROPS.buriti(world, phys, -20 + Math.sin(i) * 6, -36 - i * 3.2, { h: 5 + (i % 3) });
  // passarela da vereda NO SENTIDO da pista (antes cruzava a pista de lado, com corrimão na frente)
  sc.bridge([1.7, -43], [0.6, -50], { width: 3.6 });

  // campo sujo (trecho 1): capim, cupinzeiros e árvore baixa e torta, bem espaçada
  for (let i = 0; i < 22; i++) PROPS.capim(world, phys, -26 + (i * 7) % 52, 12 - (i * 5) % 38);
  for (let i = 0; i < 6; i++) {
    const x = -18 + i * 8.5, z = -2 - (i % 3) * 7;
    if (Math.abs(x) < 6) continue;                   // um caía NO MEIO da pista (−1, −16) e travava o boneco
    PROPS.termiteiro(world, phys, x, z, { h: 1.4 + (i % 3) * 0.5 });
  }
  // termiteiros pelo parque inteiro: é o marco visual do bioma
  for (let i = 0; i < 16; i++) {
    const x = -46 + ((i * 17) % 92), z = 14 - ((i * 23) % 128);
    if (Math.abs(x) < 7) continue;                    // longe do caminho
    PROPS.termiteiro(world, phys, x, z, { h: 1.2 + (i % 4) * 0.45 });
  }
  // árvores do Cerrado espalhadas no campo (poucas e afastadas, como é de verdade)
  for (let i = 0; i < 14; i++) {
    const x = -40 + ((i * 19) % 80), z = 16 - ((i * 11) % 60);
    if (Math.abs(x) < 8) continue;
    (i % 3 === 0 ? PROPS.ipe : i % 3 === 1 ? PROPS.baru : arvoreCerradoPub)(world, phys, x, z, { s: 0.9 + (i % 3) * 0.2 });
  }

  // cerradão (trecho 3): mais árvore, mais sombra
  for (let i = 0; i < 18; i++) {
    const x = -28 + ((i * 11) % 56), z = -66 - ((i * 7) % 26);
    (i % 3 === 0 ? PROPS.pequizeiro : i % 3 === 1 ? PROPS.baru : PROPS.ipe)(world, phys, x, z, {});
  }
  // beira do córrego (trecho 4)
  sc.pond({ x: 10, z: -104, r: 8, color: CORES.agua });
  for (let i = 0; i < 6; i++) PROPS.buriti(world, phys, 16 + Math.cos(i) * 5, -98 - i * 3, { h: 5.5 });
  for (let i = 0; i < 10; i++) PROPS.capim(world, phys, -8 + (i * 5) % 26, -96 - (i * 3) % 18);

  // ---- parte nova (02/12/2026): viveiro de mudas, toca dos bichos e trilha limpa
  // viveiro: casinha do viveirista e canteiros de mudas em fileira
  sc.hut({ x: 12, z: -126, ry: -Math.PI / 2 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const x = -16 + c * 1.8, z = -118 - r * 3;
    const terra = new THREE.Mesh(GEO.box, getMat(0x6b3f1f)); terra.scale.set(1.2, 0.25, 1.2);
    terra.position.set(x, sc.heightAt(x, z) + 0.12, z); world.scene.add(terra);
    const muda = new THREE.Mesh(GEO.sphere, getMat(r % 2 ? 0x5c8a3a : 0x6b9440));
    muda.scale.set(0.35 + (c % 2) * 0.1, 0.5, 0.35); muda.position.set(x, sc.heightAt(x, z) + 0.6, z); muda.castShadow = true; world.scene.add(muda);
  }
  for (let i = 0; i < 8; i++) {
    const x = 14 + (i % 4) * 5, z = -132 - Math.floor(i / 4) * 8;
    (i % 2 ? PROPS.ipe : arvoreCerradoPub)(world, phys, x, z, { s: 0.8 + (i % 3) * 0.15 });
  }
  // toca dos bichos: cupinzeiros, troncos e ninho
  for (let i = 0; i < 7; i++) PROPS.termiteiro(world, phys, (i % 2 ? 1 : -1) * (12 + (i * 5) % 14), -142 - i * 3, { h: 1.3 + (i % 3) * 0.5 });
  PROPS.tronco(world, phys, 10, -160, { ry: 0.6 });
  PROPS.ninho(world, phys, -9, -148, {});
  for (let i = 0; i < 8; i++) PROPS.baru(world, phys, (i % 2 ? 1 : -1) * (20 + (i * 7) % 16), -140 - i * 4, { s: 0.9 + (i % 3) * 0.15 });
  // trilha limpa: córrego com buritis e lixeiras de reciclagem
  sc.pond({ x: 12, z: -180, r: 6, color: CORES.agua });
  for (let i = 0; i < 5; i++) PROPS.buriti(world, phys, 18 + Math.cos(i) * 4, -174 - i * 3.4, { h: 5 + (i % 2) });
  [["#3b82f6", -7], ["#ef4444", -5.6], ["#facc15", -4.2], ["#22c55e", -2.8]].forEach(([cor, x]) => {
    const z = -197, y = sc.heightAt(x, z);
    const b = new THREE.Mesh(GEO.box, getMat(cor)); b.scale.set(1.1, 1.3, 1.1); b.position.set(x - 4, y + 0.65, z); b.castShadow = true; world.scene.add(b);
    const tampa = new THREE.Mesh(GEO.box, getMat(0x1f2937)); tampa.scale.set(1.2, 0.12, 1.2); tampa.position.set(x - 4, y + 1.36, z); world.scene.add(tampa);
  });
  for (let i = 0; i < 12; i++) PROPS.capim(world, phys, -20 + (i * 7) % 40, -168 - (i * 5) % 30);
  // árvores em volta do fim da trilha
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? 1 : -1) * (16 + (i * 9) % 24), z = -186 - (i * 7) % 26;
    (i % 3 === 0 ? PROPS.pequizeiro : i % 3 === 1 ? PROPS.ipe : arvoreCerradoPub)(world, phys, x, z, {});
  }
  sc.butterflies({ x: -6, z: -124, n: 6 });
  sc.fireflies({ x: 12, z: -180, n: 8, r: 6 });

  // natureza de enchimento, longe do caminho (o motor evita o que já existe)
  sc.scatter({
    area: [-74, -222, 74, 30], trees: 12, rocks: 38, bushes: 22, grass: 7, flowers: 0.1,
    kinds: ["round"],                 // nada de pinheiro: não existe pinheiro no Cerrado
    avoid: [{ x: 0, z: 10, r: 8 }, { x: 0, z: -6, r: 12 }, { x: 0, z: -26, r: 12 }, { x: 0, z: -44, r: 16 },
            { x: 4, z: -56, r: 14 }, { x: 0, z: -72, r: 14 }, { x: 0, z: -88, r: 12 }, { x: 0, z: -102, r: 16 },
            { x: -14, z: -44, r: 11 }, { x: 10, z: -104, r: 12 },
            { x: 0, z: -124, r: 14 }, { x: 0, z: -137, r: 10 }, { x: 0, z: -150, r: 15 }, { x: 0, z: -163, r: 10 },
            { x: 0, z: -176, r: 14 }, { x: -2, z: -190, r: 14 }, { x: 12, z: -180, r: 10 }, { x: 12, z: -126, r: 6 }],
  });

  // coisas vivas: borboletas, pássaros e vaga-lumes na vereda
  sc.birds({ n: 8, y: 26, r: 60 });
  sc.butterflies({ x: -4, z: -8, n: 6 });
  sc.butterflies({ x: 6, z: -70, n: 5 });
  sc.fireflies({ x: -14, z: -44, n: 10, r: 8 });

  // marcos de cenário citados pela trilha
  PROPS.posto(world, phys, 9, -66, {});   // ao LADO do caminho: em cima do portão a escada empurrava o boneco
  // a roda dos itens da coleta (7 m em volta) tem de ficar ANTES do portão (z = −30)
  PROPS.cercado(world, phys, -8, -21, { rotulo: "🐾 cercado" });
  PROPS.mapa(world, phys, 3, -40, { ry: -0.3 });
  PROPS.tronco(world, phys, -5, -70, {});
  PROPS.ninho(world, phys, 7, -10, {});
  // a pista vai para o motor: com "corredor" no trilha.json, a cerca viva acompanha ela
  return { caminho: CURVA };
}
