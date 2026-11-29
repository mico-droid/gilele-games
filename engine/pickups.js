// Objetos para ENCONTRAR e COLECIONAR: peça genérica do motor.
//
// Serve para a figurinha de bicho do jogo escolar, para a peça do quebra-cabeça,
// para o item escondido num jogo de exploração. Nasce desligado.
//
//   const itens = createPickups(world);
//   itens.add({ id: "pequi", emoji: "🥭", x: 12, z: -8, label: "Pequi" });
//   const pegos = itens.update(dt, me.x, me.y, me.z);   // → array do que entrou agora
import * as THREE from "./three.js";
import { getMat, GEO } from "./core.js";
import { makeTextSprite, disposeSprite } from "./avatar.js";
import { Audio } from "./audio.js";

/**
 * createPickups(world, { sound, radius })
 * Cada item é um emoji flutuando sobre um brilho. Barato: 1 sprite + 1 cubinho.
 */
export function createPickups(world, { sound = "coin", radius = 1.3 } = {}) {
  const list = [];
  const api = {
    list,
    /** add({ id, emoji, x, z, y, color, label, data }) */
    add(o) {
      const y = o.y ?? 1.1;
      const g = new THREE.Group(); g.position.set(o.x, y, o.z); world.scene.add(g);
      const glow = new THREE.Mesh(GEO.sphere, getMat(o.color || "#fde047", 0.8));
      glow.scale.setScalar(0.34); g.add(glow);
      const sp = makeTextSprite((o.emoji || "⭐") + (o.label ? " " + o.label : ""), { color: "#ffffff" });
      sp.position.y = 0.75; g.add(sp);
      const it = Object.assign({}, o, { x: o.x, y, z: o.z, g, glow, sp, got: false });
      list.push(it);
      return it;
    },
    /** Devolve os itens coletados NESTE frame (array, normalmente vazio). */
    update(dt, px, py, pz) {
      const out = [];
      const t = performance.now() / 420;
      for (const it of list) {
        if (it.got) continue;
        it.g.rotation.y += dt * 1.4;
        it.g.position.y = it.y + Math.sin(t + it.x) * 0.16;
        if (Math.abs(px - it.x) < radius && Math.abs(pz - it.z) < radius && py < it.y + 1.6 && py + 2.7 > it.y - 1) {
          it.got = true; it.g.visible = false; out.push(it);
        }
      }
      if (out.length && sound) Audio.play(sound);
      return out;
    },
    /** Devolve um item ao mundo (o papel "atrapalha" esconde e devolve). */
    hide(id) { const it = api.byId(id); if (it) { it.got = true; it.g.visible = false; } return it; },
    show(id) { const it = api.byId(id); if (it) { it.got = false; it.g.visible = true; } return it; },
    move(id, x, z) { const it = api.byId(id); if (it) { it.x = x; it.z = z; it.g.position.set(x, it.y, z); } return it; },
    byId(id) { return list.find((i) => i.id === id) || null; },
    get left() { return list.filter((i) => !i.got).length; },
    reset() { list.forEach((i) => { i.got = false; i.g.visible = true; }); },
    clear() {
      list.forEach((i) => { disposeSprite(i.sp); if (i.g.parent) i.g.parent.remove(i.g); });
      list.length = 0;
    },
  };
  return api;
}
