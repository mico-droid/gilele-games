// NPCs com PAPEL: gente e bichos que fazem o mundo parecer vivo.
//
// Peça GENÉRICA do motor (não é só de jogo escolar): qualquer jogo pode usar.
// Nasce desligada — nenhum jogo muda de comportamento sem chamar daqui.
//
//   const guia = createNPC({ world, phys, role: "guia", spawn: { x: 0, z: 4 },
//                            name: "Dona Marta", lines: { oi: "Bem-vindo!" } });
//   world.onUpdate((dt) => guia.update(dt, me));
//
// Papéis (os 6 do documento da Série Escolar, mas servem para qualquer jogo):
//   ajuda       bicho/objeto que aparece e dá a dica
//   atrapalha   faz graça: esconde coisa, embaralha placa. NUNCA mata nem bloqueia
//   guia        adulto da história que explica o lugar
//   colega      personagem que anda junto, comenta e comemora
//   figurante   só para o mundo não parecer vazio (rota simples, barato)
//   informante  parado num ponto; responde 1–3 dúvidas prontas
import * as THREE from "./three.js";
import { createBody } from "./physics.js";
import { Character, randomLook, makeTextSprite, disposeSprite } from "./avatar.js";
import { getMat, GEO, isMobile } from "./core.js";
import { Audio } from "./audio.js";
import { h, screen } from "./ui.js";
import { t } from "./i18n.js";

export const NPC_ROLES = ["ajuda", "atrapalha", "guia", "colega", "figurante", "informante"];

const PELE = ["#f4c095", "#e0a878", "#c68642", "#a0673f", "#6b4226"];
const CABELO = ["#1f1a17", "#5b3a1e", "#a0673f", "#e8c15a", "#e5e7eb"];
const CALCA = ["#3b82f6", "#1f2937", "#a855f7", "#0f766e", "#b45309"];
/** Visual de PESSOA (menino/menina), com rosto feliz. Semente pelo nome: o mesmo
 *  personagem sai igual toda partida, sem precisar escrever cores no JSON. */
function pessoa(genero, nome = "", cor = null) {
  let h = 7;
  for (let i = 0; i < nome.length; i++) h = (h * 31 + nome.charCodeAt(i)) >>> 0;
  const pega = (arr, k) => arr[(h >> (k * 3)) % arr.length];
  const g = genero === "f" ? "f" : "m";
  const cabelos = g === "f" ? ["long", "ponytail", "pigtails", "bob"] : ["short", "spiky", "curly"];
  return {
    n: nome, g,
    h: cabelos[h % cabelos.length],
    hc: pega(CABELO, 1),
    c: [pega(PELE, 2), cor || "#ec4899", pega(PELE, 2), pega(CALCA, 3)],
    a: "none", f: "happy",
  };
}

/** Cor do marcador por papel (o jogador tem de ver na hora que não é gente de verdade). */
const ROLE_COLOR = {
  ajuda: "#22c55e", atrapalha: "#f97316", guia: "#3b82f6",
  colega: "#a855f7", figurante: "#94a3b8", informante: "#06b6d4",
};
/** Distância em que o figurante some (o barato: nem anima nem desenha longe). */
const FAR = isMobile ? 46 : 70;

/**
 * Marcador em cima da cabeça: losango girando com a cor do papel.
 * É o que diferencia bot de jogador real no multijogador (pedido do documento).
 */
function marker(ch, role) {
  const m = new THREE.Mesh(GEO.sphere, getMat(ROLE_COLOR[role] || "#94a3b8", 0.5));
  m.scale.setScalar(0.17); m.position.y = ch.av.top + 0.42; m.castShadow = false;
  ch.root.add(m);
  return m;
}

/**
 * NPC com modelo próprio (bicho, carro, robô…) em vez do boneco humano do motor.
 * Devolve um objeto com a mesma cara de um Character: { root, av:{top}, say, animate, dispose },
 * então o resto do createNPC não muda. Usado quando o papel é de um ANIMAL: bicho tem de
 * parecer bicho, e não um humano com nome de bicho (pedido do dono, 27/11/2026).
 */
function criarModelo(world, construir, nome, altura) {
  const root = new THREE.Group(); world.scene.add(root);
  const corpo = construir(THREE, { getMat, GEO }) || new THREE.Group();
  root.add(corpo);
  const av = { top: altura };
  let etiqueta = nome ? makeTextSprite(nome, { color: "#fde68a", scale: 0.8 }) : null;
  if (etiqueta) { etiqueta.position.y = altura; root.add(etiqueta); }
  let balao = null, balaoT = 0, passo = 0;
  return {
    root, av, look: {},
    say(txt, secs = 4) {
      disposeSprite(balao);
      balao = makeTextSprite(txt, { bubble: true });
      balao.position.y = altura + 0.45 + balao.scale.y / 2;
      root.add(balao); balaoT = secs;
    },
    setLook() {}, setExtra() {},
    animate(dt, speed) {
      // passinho curto: o bicho sobe e desce um pouco quando anda
      if (speed > 0.4) { passo += dt * (6 + speed); corpo.position.y = Math.abs(Math.sin(passo)) * 0.07; corpo.rotation.z = Math.sin(passo) * 0.04; }
      else { corpo.position.y *= 0.9; corpo.rotation.z *= 0.9; }
      if (balao) { balaoT -= dt; if (balaoT <= 0) { disposeSprite(balao); balao = null; } }
    },
    dispose() { disposeSprite(etiqueta); disposeSprite(balao); world.scene.remove(root); },
  };
}

/**
 * createNPC({ world, phys, role, spawn, route, area, follow, look, name, lines, speed, light, marker, modelo })
 *  - route:  [[x,z], ...] → anda o circuito, parando um pouco em cada ponto
 *  - area:   { x0, z0, x1, z1 } → passeia à toa (como o createBot antigo)
 *  - follow: () => ({x,z}) → anda atrás do alvo, mantendo `near` de distância
 *  - nada disso → fica parado e vira o rosto para quem chega perto (informante/guia)
 *  - light: true → sem física (desliza no chão), some longe. É o figurante barato.
 * Devolve { ch, body, role, x, y, z, say(txt), update(dt, me), near(me), dispose() }
 */
export function createNPC(o = {}) {
  const { world, phys, role = "figurante", lines = {}, name = "", follow = null } = o;
  const light = o.light ?? role === "figurante";
  const spawn = o.spawn || { x: 0, y: 0.05, z: 0 };
  // Personagem da história é GENTE: nada de ET/zumbi/bicho sorteado pelo randomLook.
  // `genero` ("m"/"f") vem do JSON; `visual` permite mandar o look inteiro à mão.
  const look = o.look || pessoa(o.genero || (Math.random() < 0.5 ? "m" : "f"), name || String(Math.random()), o.cor);
  const speed = o.speed ?? (role === "colega" ? 0.85 : role === "figurante" ? 0.55 : 0.6);
  // `modelo`: função que devolve um THREE.Group (bicho de verdade, carro, o que for).
  // Sem ela, o NPC usa o boneco comum do motor. O que é para ser bicho tem de PARECER bicho.
  const ch = o.modelo
    ? criarModelo(world, o.modelo, name, o.alturaModelo ?? 1.4)
    // NADA de `bot: 1` aqui: esse campo faz o buildAvatar desenhar CABEÇA DE ROBÔ
    // (visor ciano + antena) — era a "cara de robô" que o dono via na professora.
    // O createBot antigo (games/demo) continua usando, porque lá os bots SÃO robôs.
    : new Character(world.scene, Object.assign({}, look, name ? { n: name } : {}),
                    { kind: "bot", prefix: o.prefixo != null ? o.prefixo : "" });
  const body = light || !phys ? null : createBody(phys, spawn.x, spawn.y, spawn.z, { speed: 7 });
  const pos = { x: spawn.x, y: spawn.y, z: spawn.z };
  const mk = o.marker === false ? null : marker(ch, role);

  const route = (o.route || []).map(([x, z]) => ({ x, z }));
  let leg = 0, wait = 0, rot = spawn.r || 0, visible = true, saidT = 0, animalHop = 0;
  let descanso = o.descansoInicial ?? 3;   // segundos de silêncio antes de poder falar de novo
  const area = o.area || null;
  let tx = route.length ? route[0].x : area ? (area.x0 + area.x1) / 2 : pos.x;
  let tz = route.length ? route[0].z : area ? (area.z0 + area.z1) / 2 : pos.z;
  const pickArea = () => { tx = area.x0 + Math.random() * (area.x1 - area.x0); tz = area.z0 + Math.random() * (area.z1 - area.z0); };

  const api = {
    ch, body, role, name, lines,
    get x() { return body ? body.x : pos.x; },
    get y() { return body ? body.y : pos.y; },
    get z() { return body ? body.z : pos.z; },
    /** Distância (ao quadrado) até o jogador. */
    d2(p) { return (p.x - api.x) ** 2 + (p.z - api.z) ** 2; },
    near(p, r = 3.2) { return api.d2(p) < r * r; },
    say(txt, secs = 4) { if (!txt) return; ch.say(txt, secs); saidT = secs; descanso = o.descanso ?? 24; Audio.play("pop"); },
    /**
     * Fala só se não estiver falando E se já passou o descanso desde a última fala.
     * Sem isso o bot vira tagarela e a criança para de ler (pedido do dono, 27/11/2026).
     */
    maybeSay(txt, secs = 4) { if (saidT <= 0 && descanso <= 0) api.say(txt, secs); },
    get calado() { return saidT <= 0 && descanso <= 0; },
    teleport(x, z, y = 0.05) { if (body) body.teleport(x, y, z); else { pos.x = x; pos.z = z; pos.y = y; } },
    setVisible(v) { visible = !!v; ch.root.visible = !!v; },
    update(dt, me) {
      saidT -= dt; if (saidT <= 0) descanso -= dt;
      // figurante longe: desliga de vez (custo zero)
      if (light && me) {
        const far = api.d2(me) > FAR * FAR;
        if (far === visible) api.setVisible(!far);
        if (far) return;
      }
      let wx = 0, wz = 0;
      if (follow && me) {
        const tg = follow(); const dx = tg.x - api.x, dz = tg.z - api.z, d = Math.hypot(dx, dz);
        if (d > (o.keep ?? 3.4)) { wx = dx / d; wz = dz / d; }
      } else if (route.length > 1) {
        const p = route[leg];
        const dx = p.x - api.x, dz = p.z - api.z, d = Math.hypot(dx, dz);
        if (wait > 0) wait -= dt;
        else if (d < 1.1) { wait = o.pause ?? (1 + Math.random() * 2.5); leg = (leg + 1) % route.length; }
        else { wx = dx / d; wz = dz / d; }
      } else if (area) {
        const dx = tx - api.x, dz = tz - api.z, d = Math.hypot(dx, dz);
        if (wait > 0) wait -= dt;
        else if (d < 1) { wait = 1 + Math.random() * 3; pickArea(); }
        else { wx = dx / d; wz = dz / d; }
      }
      let sp = 0;
      if (body) {
        const ev = body.step(dt, wx, wz, false, false, speed);
        if (ev.died || body.y < -20) body.teleport(spawn.x, spawn.y + 2, spawn.z);
        sp = Math.hypot(body.vx, body.vz);
      } else {
        const v = speed * 7;
        pos.x += wx * v * dt; pos.z += wz * v * dt;
        sp = Math.hypot(wx, wz) * v;
      }
      // olha para quem chega perto quando está parado
      let want = rot;
      if (sp > 0.5) want = Math.atan2(wx || (body ? body.vx : 0), wz || (body ? body.vz : 0));
      else if (me && api.near(me, 6)) want = Math.atan2(me.x - api.x, me.z - api.z);
      let a = want - rot; a = ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      rot += a * Math.min(1, dt * 8);
      const yy = api.y + (o.bicho ? Math.abs(Math.sin((animalHop += dt * 6))) * 0.08 : 0);
      ch.root.position.set(api.x, yy, api.z);
      ch.root.rotation.y = rot;
      ch.animate(dt, sp, true, sp < 0.3 && me && api.near(me, 5) && role === "guia" ? "wave" : "walk");
      if (mk) { mk.rotation.y += dt * 1.6; mk.position.y = ch.av.top + 0.42 + Math.sin(performance.now() / 420) * 0.05; }
    },
    dispose() { ch.dispose(); },
  };
  api.teleport(spawn.x, spawn.z, spawn.y);
  return api;
}

/**
 * MUNDO VIVO: um punhado de figurantes andando em rotas simples.
 * Jogo vazio passa impressão ruim — isto é o remédio barato.
 *   const povo = createCrowd({ world, phys, n: 5, routes: [...], names: [...] });
 *   world.onUpdate((dt) => povo.update(dt, me));
 * No modo Leve (GFX.level 0) a quantidade cai pela metade.
 */
export function createCrowd({ world, phys, n = 5, routes = [], area = null, names = [], looks = [], generos = ["m", "f"], speed } = {}) {
  const N = Math.max(1, Math.round(n * (THREE.GFX.level === 0 ? 0.5 : 1)));
  const list = [];
  for (let i = 0; i < N; i++) {
    const route = routes.length ? routes[i % routes.length] : null;
    list.push(createNPC({
      world, phys, role: "figurante", light: true, speed,
      name: names[i % (names.length || 1)] || "",
      look: looks[i % (looks.length || 1)] || null,
      genero: generos[i % generos.length],   // figurante também é gente, não ET sorteado
      route, area: route ? null : area,
      spawn: route ? { x: route[0][0], y: 0.05, z: route[0][1] } : { x: (area ? (area.x0 + area.x1) / 2 : 0) + i * 2, y: 0.05, z: area ? (area.z0 + area.z1) / 2 : i * 2 },
    }));
  }
  return {
    list,
    update(dt, me) { for (const p of list) p.update(dt, me); },
    dispose() { list.forEach((p) => p.dispose()); list.length = 0; },
  };
}

/**
 * Conversa com NPC usando SÓ frases prontas (ECA Digital: nunca texto livre).
 * openNpcTalk({ name, icon, hello, questions: [{ q, a }], onClose })
 * `questions` vem do conteúdo do jogo (no escolar, do trilha.json): 1–3 dúvidas curtas.
 */
export function openNpcTalk({ name = "", icon = "🧑", hello = "", questions = [], onClose } = {}) {
  const body = h("div.ez-col");
  const answer = h("p.ez-msg");
  let scr = null;
  function draw() {
    body.replaceChildren(...[
      hello ? h("p", hello) : null,
      ...questions.map((q) => h("button.ez-btn.wide", {
        style: { marginTop: "6px" },
        onclick: () => { Audio.play("click"); answer.textContent = "💬 " + q.a; },
      }, "❓ " + q.q)),
      answer,
    ].filter(Boolean));
  }
  draw();
  scr = screen([
    h("h2", icon + " " + (name || "...")),
    body,
    h("button.ez-btn.ok.wide", { style: { marginTop: "14px" }, "data-k": "next", onclick: () => scr.close() }, t("close")),
  ], { dim: true, x: true, onClose });
  return scr;
}
