// Reusable scenery and gameplay props built from boxes (same blocky style as the avatars).
import * as THREE from "./three.js";
import { getMat, part, GEO } from "./core.js";
import { makeTextSprite } from "./avatar.js";
import { Audio } from "./audio.js";

/** Big ground slab with collision (top at y=0 by default). */
export function addGround(world, phys, { size = 200, color = 0x6cc04a, y = 0 } = {}) {
  return phys.addBox({ x: 0, y: y - 0.5, z: 0, w: size, h: 1, d: size, color, scene: world.scene, castShadow: false });
}
export function addTree(world, phys, x, z, s = 1, y = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); world.scene.add(g);
  part(0.6, 2.4, 0.6, "#8b5a2b", 0, 1.2, 0, g);
  part(2.4, 1.6, 2.4, "#16a34a", 0, 3.0, 0, g); part(1.6, 1.0, 1.6, "#22c55e", 0, 4.1, 0, g);
  if (phys) phys.addBox({ x, y: y + 1.2 * s, z, w: 0.6 * s, h: 2.4 * s, d: 0.6 * s, mesh: false });
  return g;
}
export function addCloud(world, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); world.scene.add(g);
  [[0, 0, 0, 4, 1.4, 2.4], [1.6, 0.6, 0.2, 2.4, 1.2, 2], [-1.5, 0.4, -0.2, 2.2, 1, 1.8]].forEach(([a, b, c, w, h, d]) => {
    const m = new THREE.Mesh(GEO.box, getMat("#ffffff")); m.scale.set(w, h, d); m.position.set(a, b, c); g.add(m);
  });
  return g;
}
/** Trampoline: bounce box. power = jump velocity. */
export function addTrampoline(world, phys, x, z, { y = 0, power = 24, size = 3 } = {}) {
  part(size, 0.3, size, "#1f2937", x, y + 0.15, z, world.scene);
  return phys.addBox({ x, y: y + 0.4, z, w: size * 0.9, h: 0.2, d: size * 0.9, color: "#ef4444", type: "bounce", power, scene: world.scene });
}
/**
 * Placa de madeira com texto virado para +Z (gire com ry).
 * opts: { width, lines:[...], icon:"🌿", color, ink }
 *  - `lines` escreve várias linhas (placa infantil: frase curta + ícone grande).
 *  - `icon` põe um emoji grande à esquerda do texto.
 * A chamada antiga `addSign(world, "texto", x, y, z, ry, { width })` continua igual.
 */
export function addSign(world, text, x, y, z, ry = 0, { width = 4, lines = null, icon = "", color = "#fef3c7", ink = "#78350f", post = "#8b5a2b", frame = "#d97706" } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; world.scene.add(g);
  const rows = (lines && lines.length ? lines : String(text || "").split("\n")).filter((s) => s !== "");
  const tall = rows.length > 1 ? 1.2 + (rows.length - 1) * 0.42 : 1.2;
  part(0.2, 2, 0.2, post, 0, 1, 0, g);
  part(width, tall, 0.15, frame, 0, 2.4 + (tall - 1.2) / 2, 0, g);
  const W = 512, H = Math.round(154 * (tall / 1.2));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  c.fillStyle = color; c.fillRect(0, 0, W, H);
  c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "middle";
  let left = 0;
  if (icon) { c.font = "700 " + Math.round(H * 0.6) + "px system-ui"; c.textAlign = "left"; c.fillText(icon, 14, H / 2); left = H * 0.62; c.textAlign = "center"; }
  const avail = W - left - 24;
  const base = rows.length > 1 ? Math.min(52, Math.round((H - 20) / rows.length * 0.78)) : 64;
  rows.forEach((row, i) => {
    let fs = base; c.font = `700 ${fs}px Fredoka, system-ui`;
    while (c.measureText(row).width > avail && fs > 18) { fs -= 3; c.font = `700 ${fs}px Fredoka, system-ui`; }
    const yy = rows.length > 1 ? (H / (rows.length + 1)) * (i + 1) : H * 0.52;
    c.fillText(row, left + 12 + avail / 2, yy);
  });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.94, tall * 0.9), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.set(0, 2.4 + (tall - 1.2) / 2, 0.08); g.add(face);
  const back = face.clone(); back.position.z = -0.08; back.rotation.y = Math.PI; g.add(back);
  g.setText = () => {};
  return g;
}

/**
 * Collectible coins. Returns { list, update(dt, px, py, pz) → number collected this frame, reset() }.
 */
/** createCoins(world, { radius }) — radius = alcance da coleta no chão (padrão 0,9 m, o de sempre). */
export function createCoins(world, { radius = 0.9 } = {}) {
  const geo = new THREE.CylinderGeometry(0.5, 0.5, 0.14, 20);
  const mat = new THREE.MeshLambertMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.35 });
  if (THREE.GFX.pbr) Object.assign(mat, { metalness: 0.25, roughness: 0.3, envMapIntensity: 1.5, emissiveIntensity: 0.5 }); // shiny gold
  const list = [];
  return {
    list,
    add(x, y, z) { const m = new THREE.Mesh(geo, mat); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.castShadow = true; world.scene.add(m); list.push({ x, y, z, m, got: false }); },
    update(dt, px, py, pz) {
      let n = 0;
      for (const c of list) {
        if (c.got) continue;
        c.m.rotation.z += dt * 3; c.m.position.y = c.y + Math.sin(performance.now() / 400 + c.x) * 0.15;
        if (Math.abs(px - c.x) < radius && Math.abs(pz - c.z) < radius && py < c.y + 0.6 && py + 2.7 > c.y - 0.4) { c.got = true; c.m.visible = false; n++; }
      }
      return n;
    },
    reset() { list.forEach((c) => { c.got = false; c.m.visible = true; }); },
    get left() { return list.filter((c) => !c.got).length; },
  };
}
/** Checkpoint flag: trigger box that calls onReach once (until reset). */
export function addCheckpoint(world, phys, x, top, z, onReach) {
  const g = new THREE.Group(); g.position.set(x, top, z); world.scene.add(g);
  part(0.15, 3, 0.15, "#e5e7eb", 0, 1.5, 0, g);
  const flagMat = new THREE.MeshLambertMaterial({ color: 0x9ca3af });
  const f = new THREE.Mesh(GEO.box, flagMat); f.scale.set(1.2, 0.8, 0.06); f.position.set(0.65, 2.55, 0); g.add(f);
  const cp = { x, y: top, z, reached: false, g, flagMat };
  phys.addBox({ x, y: top + 1.5, z, w: 3, h: 3, d: 3, type: "trigger", onEnter: () => { if (cp.reached) return; cp.reached = true; flagMat.color.set(0x22c55e); onReach && onReach(cp); } });
  cp.reset = () => { cp.reached = false; flagMat.color.set(0x9ca3af); };
  return cp;
}
/** Floating label in the world (always faces camera). */
export function addLabel(world, text, x, y, z, opt) { const s = makeTextSprite(text, opt); s.position.set(x, y, z); world.scene.add(s); return s; }
/** Platform that moves between two points. Call update(t) every frame BEFORE stepping bodies. */
export function addMover(phys, a, b, { w = 4, h = 1, d = 4, color = "#a855f7", period = 4, scene } = {}) {
  const box = phys.addBox({ x: a[0], y: a[1], z: a[2], w, h, d, color, scene });
  return {
    box,
    update(t) { const k = (1 - Math.cos((t / period) * Math.PI * 2)) / 2; phys.moveBox(box, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); },
  };
}

/**
 * PORTÃO (peça genérica, 26/11/2026): duas folhas entre dois mourões.
 * Fechado tem colisão; `open()` gira as folhas e TIRA a colisão — o portão abrindo
 * na frente do jogador é a melhor recompensa que existe (progresso visível).
 *   const g = addGate(world, phys, { x: 0, z: -12, ry: 0, width: 5 });
 *   g.open();                      // abre com animação e som
 *   world.onUpdate(g.update);      // (ou chame g.update(dt) no loop)
 */
export function addGate(world, phys, { x = 0, z = 0, ry = 0, width = 5, height = 2.6, color = "#a9714b", postColor = "#6b4226", locked = true, blockH = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.scene.add(g);
  const hw = width / 2;
  part(0.32, height + 0.5, 0.32, postColor, -hw - 0.16, (height + 0.5) / 2, 0, g);
  part(0.32, height + 0.5, 0.32, postColor, hw + 0.16, (height + 0.5) / 2, 0, g);
  const leaves = [];
  for (const sx of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(sx * hw, 0, 0); g.add(L);
    part(hw, 0.22, 0.18, color, -sx * hw / 2, height * 0.78, 0, L);
    part(hw, 0.22, 0.18, color, -sx * hw / 2, height * 0.42, 0, L);
    for (let i = 0; i < 4; i++) part(0.18, height, 0.14, color, -sx * (0.25 + i * (hw - 0.5) / 3), height / 2, 0, L);
    leaves.push({ L, sx });
  }
  // blockH: altura da colisão (invisível) acima do portão — com o pulo alto do motor (~3,6 m)
  // dava para pular um portão de 2,6 m. O corredor usa 5 m, igual à cerca.
  const bh = Math.max(height, blockH || 0);
  const cfg = { x, y: bh / 2, z, w: Math.abs(Math.cos(ry)) * width + Math.abs(Math.sin(ry)) * 0.4, h: bh, d: Math.abs(Math.cos(ry)) * 0.4 + Math.abs(Math.sin(ry)) * width, mesh: false };
  let box = locked ? phys.addBox(cfg) : null;
  let k = locked ? 0 : 1, want = k;
  const api = {
    g, leaves,
    get isOpen() { return want > 0.5; },
    /** Abre o portão (com animação, som e colisão saindo). */
    open() { if (want > 0.5) return api; want = 1; Audio.play("cp"); return api; },
    close() { want = 0; if (!box) box = phys.addBox(cfg); return api; },
    update(dt) {
      if (Math.abs(want - k) < 0.001) return;
      k += (want - k) * Math.min(1, dt * 3.2);
      leaves.forEach((o) => { o.L.rotation.y = o.sx * k * 1.85; });
      if (k > 0.25 && box) { phys.removeBox(box); box = null; }
    },
  };
  leaves.forEach((o) => { o.L.rotation.y = o.sx * k * 1.85; });
  return api;
}
