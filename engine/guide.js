// GUIA DA MISSÃO — peça genérica do motor (vale para qualquer jogo, aula ou não).
//
// Três ajudas juntas, no mesmo estilo do Apagão:
//   · caixinha SOBRE A CABEÇA do boneco dizendo a missão de agora e a distância;
//   · seta dentro da caixinha apontando para onde ir (gira com a câmera);
//   · facho de luz amarelo em pé no lugar da missão, visível de longe.
// Nasce desligada: só aparece depois de `guia.missao({...})`.
//
//   const guia = createGuide(world, { cam, alvoDoJogador: () => me });
//   guia.missao({ x: 12, z: -40, r: 3, texto: "Ache a placa do pequi" });
//   world.onUpdate(() => guia.update());
import * as THREE from "./three.js";

let cssPosto = false;
function css() {
  if (cssPosto) return; cssPosto = true;
  const st = document.createElement("style");
  st.textContent = `
.ez-guia{position:fixed;left:0;top:0;transform:translate(-50%,-100%);z-index:7;pointer-events:none;
 display:flex;align-items:center;gap:7px;max-width:min(62vw,340px);
 background:rgba(253,224,71,.96);color:#111827;font-weight:700;font-size:15px;line-height:1.2;
 padding:7px 13px;border-radius:14px;box-shadow:0 3px 10px rgba(0,0,0,.35);transition:opacity .2s}
.ez-guia:after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-7px;border:7px solid transparent;border-top-color:rgba(253,224,71,.96);border-bottom:0}
.ez-guia .seta{font-size:19px;flex:0 0 auto;transition:transform .12s linear}
.ez-guia .txt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ez-guia .dist{flex:0 0 auto;opacity:.72;font-size:13px}
.ez-guia .passo{flex:0 0 auto;background:#111827;color:#fde047;border-radius:999px;padding:1px 9px;font-size:13px;font-weight:800}
.ez-guia .passo:empty{display:none}
.ez-guia.perto{background:rgba(134,239,172,.96)}
.ez-guia.oculta{opacity:0;visibility:hidden}
@media (max-width:620px){.ez-guia{font-size:13px;padding:5px 10px;max-width:72vw}.ez-guia .seta{font-size:16px}}`;
  document.head.appendChild(st);
}

/**
 * createGuide(world, { cam, jogador, metroPorUnidade })
 *   cam      — a câmera de seguir do jogo (precisa de cam.basis(), para a seta girar junto)
 *   jogador  — () => ({ x, y, z }) do boneco do jogador
 */
export function createGuide(world, { cam, jogador, metroPorUnidade = 1 } = {}) {
  css();
  const el = document.createElement("div");
  el.className = "ez-guia oculta";
  el.innerHTML = '<span class="seta">⬆</span><span class="txt"></span><span class="passo"></span><span class="dist"></span>';
  document.body.appendChild(el);
  const seta = el.querySelector(".seta"), txt = el.querySelector(".txt"),
        passo = el.querySelector(".passo"), dist = el.querySelector(".dist");

  const facho = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 44, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
  facho.visible = false; world.scene.add(facho);
  // anel no chão, embaixo do facho: marca o ponto exato
  const anel = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.3, 24),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  anel.rotation.x = -Math.PI / 2; anel.visible = false; world.scene.add(anel);

  let alvo = null, ligado = true;
  const v = new THREE.Vector3();

  const api = {
    el, facho,
    /** missao({ x, z, r, texto, chegouTexto }) — null tira o guia da tela. */
    missao(m) {
      alvo = m ? Object.assign({ r: 3 }, m) : null;
      if (!alvo) { el.classList.add("oculta"); facho.visible = anel.visible = false; }
      return api;
    },
    /** Só muda o texto, mantendo o lugar (ex.: "faltam 2 placas"). */
    texto(s) { if (alvo) alvo.texto = s; return api; },
    get alvo() { return alvo; },
    ligar(v2) { ligado = v2 !== false; if (!ligado) { el.classList.add("oculta"); facho.visible = anel.visible = false; } return api; },
    update() {
      const p = jogador && jogador();
      if (!alvo || !p || !ligado) { el.classList.add("oculta"); facho.visible = anel.visible = false; return; }
      const dx = alvo.x - p.x, dz = alvo.z - p.z;
      const d = Math.hypot(dx, dz);
      const chegou = d <= alvo.r;

      // facho e anel no lugar da missão (somem quando o jogador já está em cima)
      facho.visible = anel.visible = d > alvo.r * 0.9;
      if (facho.visible) {
        facho.position.set(alvo.x, 22, alvo.z);
        facho.material.opacity = 0.22 + Math.sin(performance.now() / 260) * 0.1;
        anel.position.set(alvo.x, 0.08, alvo.z);
        anel.material.opacity = 0.4 + Math.sin(performance.now() / 260) * 0.18;
      }

      // caixinha sobre a cabeça: projeta a posição do boneco na tela
      v.set(p.x, (p.y || 0) + 3.4, p.z).project(world.camera);
      const atras = v.z > 1;
      el.classList.toggle("oculta", atras);
      if (!atras) {
        el.style.left = ((v.x * 0.5 + 0.5) * innerWidth) + "px";
        el.style.top = ((-v.y * 0.5 + 0.5) * innerHeight) + "px";
      }
      el.classList.toggle("perto", chegou);
      txt.textContent = alvo.texto || "";
      // missão com subetapas: a criança precisa ver "2 de 5" para não se perder
      passo.textContent = alvo.passo ? `${alvo.passo.feito} de ${alvo.passo.total}` : "";
      dist.textContent = chegou ? "📍" : Math.max(1, Math.round(d * metroPorUnidade)) + " m";
      // a seta gira junto com a câmera (⬆ = em frente)
      if (cam && cam.basis) {
        const b = cam.basis();
        const ang = Math.atan2(dx * b.rx + dz * b.rz, dx * b.fx + dz * b.fz);
        seta.style.transform = `rotate(${ang}rad)`;
        seta.style.opacity = chegou ? 0.25 : 1;
      }
    },
    dispose() { el.remove(); world.scene.remove(facho); world.scene.remove(anel); },
  };
  return api;
}
