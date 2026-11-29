// Pose de vitória (easter egg pedido pelo dono em 29/11/2026), genérica para qualquer jogo do motor:
// quando a criança vence, o boneco faz pose de força com cara de bravo, uma luz amarela cresce ao
// redor dele, o cabelo pisca de cor e a câmera vai para a FRENTE dele, girando devagar em volta.
//
//   const v = victoryPose({ world, me });   // me = createPlayer(...)
//   ...                                      // abre a tela de vitória por cima
//   v.stop();                                // devolve rosto, cabelo, câmera e controle (opcional)
//
// Ligue DEPOIS de registrar o loop do jogo: o onUpdate daqui roda depois do me.update/cam.update
// e por isso manda na câmera enquanto estiver ativo.
import * as THREE from "./three.js";
import { getMat } from "./core.js";
import { Audio } from "./audio.js";

const CORES = ["#fde047", "#facc15", "#ffffff", "#f97316", "#22d3ee", "#a855f7", "#fde047", "#ef4444"];

export function victoryPose({ world, me, dist = 6, height = 2.1, speed = 0.28 } = {}) {
  if (!world || !me || !me.ch) return { stop() {} };
  const ch = me.ch, look0 = ch.look;
  me.freeze(true);
  const pose0 = me.pose;
  me.pose = "power";
  ch.setLook(Object.assign({}, look0, { f: "sigma" }));   // cara de bravo (o "Sério" do editor)
  try { Audio.play("fanfare"); } catch (e) {}

  // ---- aura: luz + "chama" amarela transparente + faíscas subindo
  const aura = new THREE.Group();
  const luz = new THREE.PointLight(0xffd23f, 0, 9, 1.6); luz.position.y = 1.6; aura.add(luz);
  const chama = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  chama.position.y = 1.7; chama.scale.set(1.25, 2.1, 1.25); aura.add(chama);
  const fGeo = new THREE.BoxGeometry(0.08, 0.3, 0.08);
  const fMat = new THREE.MeshBasicMaterial({ color: 0xfff3a0, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  const faiscas = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(fGeo, fMat); aura.add(m);
    faiscas.push({ m, a: Math.random() * Math.PI * 2, r: 0.6 + Math.random() * 0.6, y: Math.random() * 3.4, v: 2 + Math.random() * 2 });
  }
  ch.root.add(aura);

  // ---- câmera: começa de FRENTE para o boneco e dá a volta devagar
  const cam = world.camera;
  const keep = { p: cam.position.clone(), q: cam.quaternion.clone() };
  let ang = me.rot || 0, tm = 0, corT = 0, ci = 0, alive = true;
  const off = world.onUpdate((dt) => {
    if (!alive) return;
    tm += dt; ang += speed * dt;
    const k = Math.min(1, tm / 0.8);   // a luz cresce no primeiro instante
    luz.intensity = (6 + Math.sin(tm * 9) * 1.5) * k;
    chama.material.opacity = (0.22 + Math.sin(tm * 11) * 0.06) * k;
    const pul = 1 + Math.sin(tm * 7) * 0.06;
    chama.scale.set(1.25 * pul, 2.1 * (1 + Math.sin(tm * 5) * 0.05), 1.25 * pul);
    for (const f of faiscas) {
      f.y += f.v * dt; if (f.y > 3.6) f.y = 0;
      f.a += dt * 1.5;
      f.m.position.set(Math.cos(f.a) * f.r, f.y, Math.sin(f.a) * f.r);
    }
    // cabelo piscando de cor
    corT -= dt;
    if (corT <= 0) {
      corT = 0.12; ci = (ci + 1) % CORES.length;
      for (const m of ch.av.hair || []) m.material = getMat(CORES[ci]);
    }
    const x = me.x, y = me.y, z = me.z;
    cam.position.set(x + Math.sin(ang) * dist, y + height, z + Math.cos(ang) * dist);
    cam.lookAt(x, y + 1.7, z);
  });

  return {
    stop() {
      if (!alive) return;
      alive = false; off();
      ch.root.remove(aura); chama.geometry.dispose(); chama.material.dispose(); fGeo.dispose(); fMat.dispose();
      ch.setLook(look0); me.pose = pose0 || "walk"; me.freeze(false);
      cam.position.copy(keep.p); cam.quaternion.copy(keep.q);
    },
  };
}
