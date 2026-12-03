// MOTOR DE TRILHA ESCOLAR (Série Escolar) — um runner, vários pacotes de conteúdo.
//
//   import { runQuest } from "../../engine/quest.js";
//   runQuest({ gameId: "cerrado", url: "./trilha.json", props: PROPS, terrain: buildTerrain });
//
// QUEM MANDA É O trilha.json: a ordem dos nós, o que cada trecho ensina, cada desafio,
// dicas, placas, bots, colecionáveis e recompensas. Aqui NÃO existe ordem nem conteúdo
// escolar fixo — trocar a ordem ou uma pergunta é só editar o JSON.
//
// Só o que é escolar vive em engine/quest/: trilha, objetivos, portão por conhecimento,
// nota, código e segredo da turma. Bots, figurantes, placas, colecionáveis, moedinhas,
// efeitos de acerto, comemoração e perfil são peças GENÉRICAS do motor (npc.js,
// pickups.js, props.js, party.js, profile.js, finish.js) e qualquer jogo pode usar.
import {
  createWorld, createPhysics, endFrame, createInput, createFollowCamera, createPlayer,
  createRoom, createRemotePlayers, loadLook, createScenery, onAppHide, isTouch, VERSION,
  addStrings, t, getLang, onLangChange, h, screen, toast, openSettings, openRoomPanel, roomPill,
  openQuickChat, chatText, homeScreen, createCoins, addSign, addGate, createPickups,
  createNPC, createCrowd, openNpcTalk, Audio, registerPWA, initGTM, track, rewardPop, createGuide,
  getNick, setNick, addLabel, disposeSprite, createMissionPanel, createCorridor, victoryPose,
} from "./ez.js";
import { runChallenge } from "./quest/challenges.js";
import { createGrade, openConclusao, getApelido, setApelido, getSegredo, setSegredo } from "./quest/grade.js";
import { conferirCodigoTurma } from "./quest/code.js";
import { createAlbum } from "./quest/album.js";

// ---------------------------------------------------------------- textos do motor de trilha
addStrings({
  pt: {
    qPlay: "Começar a expedição", qChallenge: "Desafio", qHint: "Dica", qHintNone: "Pense no que você viu nas placas.",
    qTeachAgain: "Vamos ver de novo", qTry: "Tentar de novo", qRight: "Isso!", qOrder: "Ponha na ordem",
    qFit: "Encaixe cada peça", qCombine: "Junte as peças", qHere: "aqui", qPickFirst: "Toque numa peça primeiro.",
    qGate: "Portão", qGoGate: "🚪 Vá até o portão", qGateOpen: "O portão abriu! 🎉", qGateShut: "O portão só abre com a resposta certa.",
    qRead: "📖 Leia as placas e examine as coisas ({a}/{b})", qReadShort: "{a}/{b} placas", qStepOf: "{a} de {b}", qLocked: "🔒 {a} — é mais pra frente!", qFinishFirst: "Termine primeiro: {a}", qPlan: "A trilha tem estas paradas:", qTalk: "💬 Conversar com {a}", qKey: "({a})", qLook: "🔍 Examinar", qOpenGate: "🚪 Abrir o portão: {a}", qPick: "✋ Pegar {a}", qMark: "📍 Marcar o poste {a}",
    qWhyLearn: "Para aprender a {a}.", qWhyGate: "O portão só abre com a resposta certa — e aí o caminho continua!", qGateOf: "🚪 Portão: {a}", qReadDo: "Ache as placas com ❗ e leia todas", qGoGateDo: "Siga a seta até o portão", qPhStep: "Trecho {a} de {b}", qPhGate: "Portão {a} de {b}",
    qNote: "Nota", qCode: "Código", qNoSecret: "Sem o código da sala não dá para gerar o código da nota.",
    qLearned: "Você aprendeu", qReview: "Para rever em casa", qReviewGen: "vale olhar a placa deste trecho de novo.",
    qDone: "Trilha completa!", qDoneSub: "Mostre o código para a professora.", qAgain: "Jogar de novo",
    qAlbum: "Álbum", qAlbumN: "{a} de {b} cartas", qNewCard: "🃏 Carta nova: {a}!",
    qNick: "Seu apelido", qSecret: "Código da sala (opcional — a professora passa)", qFun: "🎈 Jogar só por diversão (sem código)", qFunWhy: "Sem código da sala você joga igualzinho, só não sai o código da nota para a professora.", qSecretWhy: "Serve para gerar o código da sua nota. Fica só neste aparelho.",
    qSecretBad: "⚠️ Esse código da sala não confere. Confira a letra por letra com a professora.",
    qSecretNoDigit: "✏️ Falta o número do final, depois do ponto (ex.: CIENCIAS3A.8).",
    qResumeT: "Continuar de onde parou?", qResumeWhy: "Você já tinha começado esta expedição. Dá para voltar direto para: {a}.", qResume: "Continuar", qRestart: "Começar do zero",
    qSecretOk: "✅ Código da sala certo!", qFromLink: "✅ A professora já preencheu o código da sala.", qProof: "📸 Mostre para a professora", qProofWhy: "Tire um print desta tela OU toque no botão abaixo e mande o link para a professora. O link abre a conferência da nota: ela vê na hora se a nota é sua mesmo.", qProofBtn: "📤 Enviar para a professora", qProofZap: "💬 WhatsApp", qProofMsg: "Professora, terminei o jogo! Confira minha nota:", qProofCopied: "Link copiado! Cole na conversa com a professora.",
    qNoNick: "Escreva o seu apelido para começar.",
    qStart: "▶ Começar", qStep: "Trecho {a} de {b}", qTeacher: "👩‍🏫 Para professores",
    qNext: "Próximo ▶", qBack: "◀ Voltar", qGot: "Entendi", qTime: "~{a} min",
    qHelpTouch: "Use o joystick para andar · ✋ para conversar e examinar",
    qHelp: "WASD/setas: andar · Espaço: pular · J ou botão direito: conversar e examinar · Arraste: câmera",
  },
  en: {
    qPlay: "Start the expedition", qChallenge: "Challenge", qHint: "Hint", qHintNone: "Think about what the signs said.",
    qTeachAgain: "Let's look again", qTry: "Try again", qRight: "Yes!", qOrder: "Put them in order",
    qFit: "Fit each piece", qCombine: "Combine the pieces", qHere: "here", qPickFirst: "Tap a piece first.",
    qGate: "Gate", qGoGate: "🚪 Go to the gate", qGateOpen: "The gate opened! 🎉", qGateShut: "The gate only opens with the right answer.",
    qRead: "📖 Read the signs and examine things ({a}/{b})", qReadShort: "{a}/{b} signs", qStepOf: "{a} of {b}", qLocked: "🔒 {a} — that's further ahead!", qFinishFirst: "Finish this first: {a}", qPlan: "The trail has these stops:", qTalk: "💬 Talk to {a}", qKey: "({a})", qLook: "🔍 Examine", qOpenGate: "🚪 Open the gate: {a}", qPick: "✋ Pick up {a}", qMark: "📍 Mark the {a} post",
    qWhyLearn: "To learn to {a}.", qWhyGate: "The gate only opens with the right answer — then the trail goes on!", qGateOf: "🚪 Gate: {a}", qReadDo: "Find the signs with ❗ and read them all", qGoGateDo: "Follow the arrow to the gate", qPhStep: "Part {a} of {b}", qPhGate: "Gate {a} of {b}",
    qNote: "Grade", qCode: "Code", qNoSecret: "Without the class code we can't build your grade code.",
    qLearned: "You learned", qReview: "To review at home", qReviewGen: "worth reading this part's sign again.",
    qDone: "Trail complete!", qDoneSub: "Show the code to your teacher.", qAgain: "Play again",
    qAlbum: "Album", qAlbumN: "{a} of {b} cards", qNewCard: "🃏 New card: {a}!",
    qNick: "Your nickname", qSecret: "Class code (optional — your teacher gives it)", qFun: "🎈 Just play for fun (no code)", qFunWhy: "Without a class code you play exactly the same; you just don't get a grade code for your teacher.", qSecretWhy: "It builds your grade code. It stays on this device only.",
    qSecretBad: "⚠️ That class code doesn't check out. Go through it letter by letter with your teacher.",
    qSecretNoDigit: "✏️ The number at the end is missing, after the dot (e.g. SCIENCE3A.8).",
    qResumeT: "Continue where you left off?", qResumeWhy: "You had already started this expedition. You can go straight back to: {a}.", qResume: "Continue", qRestart: "Start over",
    qSecretOk: "✅ Class code is right!", qFromLink: "✅ Your teacher already filled in the class code.", qProof: "📸 Show your teacher", qProofWhy: "Take a screenshot of this screen OR tap the button below and send the link to your teacher. The link opens the grade check: they see right away that the grade is really yours.", qProofBtn: "📤 Send to my teacher", qProofZap: "💬 WhatsApp", qProofMsg: "Teacher, I finished the game! Check my grade:", qProofCopied: "Link copied! Paste it in the chat with your teacher.",
    qNoNick: "Type your nickname to start.",
    qStart: "▶ Start", qStep: "Part {a} of {b}", qTeacher: "👩‍🏫 For teachers",
    qNext: "Next ▶", qBack: "◀ Back", qGot: "Got it", qTime: "~{a} min",
    qHelpTouch: "Use the joystick to walk · ✋ to talk and examine",
    qHelp: "WASD/arrows: move · Space: jump · J or right click: talk and examine · Drag: camera",
  },
  es: {
    qPlay: "Empezar la expedición", qChallenge: "Desafío", qHint: "Pista", qHintNone: "Piensa en lo que viste en los carteles.",
    qTeachAgain: "Veamos otra vez", qTry: "Intentar de nuevo", qRight: "¡Eso es!", qOrder: "Ponlos en orden",
    qFit: "Encaja cada pieza", qCombine: "Junta las piezas", qHere: "aquí", qPickFirst: "Toca una pieza primero.",
    qGate: "Portón", qGoGate: "🚪 Ve hasta el portón", qGateOpen: "¡El portón se abrió! 🎉", qGateShut: "El portón solo se abre con la respuesta correcta.",
    qRead: "📖 Lee los carteles y examina las cosas ({a}/{b})", qReadShort: "{a}/{b} carteles", qStepOf: "{a} de {b}", qLocked: "🔒 {a} — ¡eso es más adelante!", qFinishFirst: "Termina primero: {a}", qPlan: "El sendero tiene estas paradas:", qTalk: "💬 Hablar con {a}", qKey: "({a})", qLook: "🔍 Examinar", qOpenGate: "🚪 Abrir el portón: {a}", qPick: "✋ Recoger {a}", qMark: "📍 Marcar el poste {a}",
    qWhyLearn: "Para aprender a {a}.", qWhyGate: "El portón solo se abre con la respuesta correcta — ¡y el camino sigue!", qGateOf: "🚪 Portón: {a}", qReadDo: "Busca los carteles con ❗ y léelos todos", qGoGateDo: "Sigue la flecha hasta el portón", qPhStep: "Parte {a} de {b}", qPhGate: "Portón {a} de {b}",
    qNote: "Nota", qCode: "Código", qNoSecret: "Sin el código de la clase no se puede generar el código de la nota.",
    qLearned: "Aprendiste", qReview: "Para repasar en casa", qReviewGen: "vale mirar el cartel de esta parte otra vez.",
    qDone: "¡Sendero completo!", qDoneSub: "Muestra el código a tu maestra.", qAgain: "Jugar otra vez",
    qAlbum: "Álbum", qAlbumN: "{a} de {b} cartas", qNewCard: "🃏 ¡Carta nueva: {a}!",
    qNick: "Tu apodo", qSecret: "Código de la clase (opcional — lo da la maestra)", qFun: "🎈 Jugar solo por diversión (sin código)", qFunWhy: "Sin código de la clase juegas igual, solo que no sale el código de la nota para la maestra.", qSecretWhy: "Sirve para generar el código de tu nota. Se queda solo en este aparato.",
    qSecretBad: "⚠️ Ese código de la clase no cuadra. Revísalo letra por letra con la maestra.",
    qSecretNoDigit: "✏️ Falta el número del final, después del punto (ej.: CIENCIAS3A.8).",
    qResumeT: "¿Seguir donde lo dejaste?", qResumeWhy: "Ya habías empezado esta expedición. Puedes volver directo a: {a}.", qResume: "Seguir", qRestart: "Empezar de cero",
    qSecretOk: "✅ ¡Código de la clase correcto!", qFromLink: "✅ La maestra ya puso el código de la clase.", qProof: "📸 Muéstraselo a la maestra", qProofWhy: "Toma una captura de esta pantalla O toca el botón de abajo y manda el enlace a la maestra. El enlace abre la comprobación de la nota: ella ve al instante que la nota es tuya de verdad.", qProofBtn: "📤 Enviar a la maestra", qProofZap: "💬 WhatsApp", qProofMsg: "¡Maestra, terminé el juego! Revisa mi nota:", qProofCopied: "¡Enlace copiado! Pégalo en el chat con la maestra.",
    qNoNick: "Escribe tu apodo para empezar.",
    qStart: "▶ Empezar", qStep: "Parte {a} de {b}", qTeacher: "👩‍🏫 Para maestros",
    qNext: "Siguiente ▶", qBack: "◀ Volver", qGot: "Entendido", qTime: "~{a} min",
    qHelpTouch: "Usa el joystick para caminar · ✋ para hablar y examinar",
    qHelp: "WASD/flechas: mover · Espacio: saltar · J o clic derecho: hablar y examinar · Arrastra: cámara",
  },
});

/** Desafios que se resolvem ANDANDO pelo mundo (os outros são de tela e param o boneco). */
const DESAFIO_MUNDO = ["coleta", "rota"];

/** Traduz um texto do JSON: {pt,en,es} → idioma atual (cai no pt). Texto simples passa direto. */
export function pick(x) {
  if (x == null) return "";
  if (typeof x === "string") return x;
  return x[getLang()] || x.pt || x.en || x.es || "";
}

/**
 * Caixa de imagem da ficha (a criança vê a coisa de verdade, não só o polígono).
 * O campo "foto" do JSON pode vir de duas formas:
 *   "termiteiro.jpg" → usa esse arquivo direto (sem tentativa, sem 404 no console)
 *   "termiteiro"     → tenta .jpg, depois .png, depois .svg
 * Trocar a ilustração por uma FOTO REAL = pôr o arquivo em fotos/ e escrever o nome dele aqui.
 */
const EXT_OK = new Map();   // id → extensão que funcionou (evita repetir 404 a cada abertura)
function caixaFoto(id, emoji, alt) {
  if (!id) return null;
  const cx = h("div", { style: {
    width: "100%", maxWidth: "340px", aspectRatio: "4/3", margin: "0 auto 10px", borderRadius: "14px",
    overflow: "hidden", background: "#e7eef3", display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,.18)", fontSize: "76px",
  } });
  const temExt = /\.(jpg|jpeg|png|svg|webp|gif)$/i.test(id);
  const tentativas = temExt ? [""] : ["jpg", "png", "svg"];
  let k = temExt ? 0 : Math.max(0, tentativas.indexOf(EXT_OK.get(id) || "jpg"));
  const img = h("img", { alt: alt || "", style: { width: "100%", height: "100%", objectFit: "cover", display: "block" } });
  img.addEventListener("load", () => EXT_OK.set(id, tentativas[k]));
  img.addEventListener("error", () => {
    k++;
    if (k < tentativas.length) img.src = caminho(k);
    else cx.replaceChildren(emoji || "🖼️");          // sem arquivo nenhum: mostra o emoji
  });
  const caminho = (i) => "./fotos/" + id + (temExt ? "" : "." + tentativas[i]);
  img.src = caminho(k);
  cx.appendChild(img);
  return cx;
}

/** Cartões em sequência, com ◀ Voltar e Próximo ▶ (regra do repo para instruções). */
function cartoes(lista, { icon = "🗒️", titulo = "", fotos = null, quem = null } = {}) {
  return new Promise((resolve) => {
    const textos = lista.map(pick).filter(Boolean);
    if (!textos.length) return resolve();
    let i = 0, scr = null;
    const desenhar = () => {
      if (scr) scr.close();
      const ultimo = i >= textos.length - 1;
      const foto = fotos ? caixaFoto(fotos[i] || fotos[0], icon, titulo) : null;
      scr = screen([
        h("h2", icon + " " + (titulo || "")),
        quem ? h("p.ez-msg", { style: { margin: "0 0 6px", fontWeight: "700" } }, "🗣️ " + quem) : null,
        foto,
        h("p", { style: { fontSize: "19px", minHeight: foto ? "0" : "70px", whiteSpace: "pre-line", textAlign: "left" } }, textos[i]),
        h("div.ez-row", { style: { justifyContent: "space-between", marginTop: "10px" } },
          i > 0 ? h("button.ez-btn.gray.small", { "data-k": "back", onclick: () => { i--; desenhar(); } }, t("qBack")) : h("span"),
          h("button.ez-btn.ok.small", { "data-k": "next", onclick: () => { Audio.play("click"); if (ultimo) { scr.close(); resolve(); } else { i++; desenhar(); } } },
            ultimo ? t("qGot") : t("qNext"))),
        textos.length > 1 ? h("p.ez-msg", { style: { textAlign: "center", margin: "6px 0 0" } }, (i + 1) + "/" + textos.length) : null,
      ].filter(Boolean), { dim: true, x: () => { scr.close(); resolve(); } });
    };
    desenhar();
  });
}

/**
 * runQuest({ gameId, url, props, terrain, icon, portal })
 *  props:   paleta de props do tema (games/<id>/scene.js)
 *  terrain: (world, phys, sc) => void — relevo, céu e cenário do tema
 */
export async function runQuest(cfg = {}) {
  const { gameId, url = "./trilha.json", props = {}, terrain, icon = "🌿" } = cfg;
  registerPWA("../../sw.js");
  initGTM("GTM-54JJ46D9");

  // ---------------------------------------------------------------- conteúdo
  let T;
  try {
    const r = await fetch(url, { cache: "no-cache" });
    T = await r.json();
  } catch (e) {
    document.body.appendChild(h("div.ez-card", { style: { margin: "40px auto", maxWidth: "420px" } },
      h("h2", "😕"), h("p", "Não deu para carregar a trilha (" + url + ").")));
    console.error("[quest] trilha.json", e);
    return;
  }
  // LINK DA PROFESSORA: ?turma=CIENCIAS3A.8&prof=Marta~f~long~5b3a1e~a855f7~f4c095~happy
  // (cabelo "afro" = black power, que desde 29/11/2026 é cabelo comum; o 7º campo é o rosto)
  // Assim o aluno não digita nada: clica no link que ela mandou e já começa.
  const qs = new URLSearchParams(location.search);
  const turmaLink = qs.get("turma") || "";
  const profLink = (() => {
    const v = qs.get("prof");
    if (!v) return null;
    const [nome, genero, cabelo, corCabelo, corDetalhe, pele, rosto] = v.split("~");
    return {
      nome: (nome || "").slice(0, 20),
      look: {
        n: (nome || "").slice(0, 14), g: genero === "m" ? "m" : "f",
        h: cabelo || "long", hc: "#" + (corCabelo || "5b3a1e").replace(/^#/, ""),
        c: ["#" + (pele || "f4c095").replace(/^#/, ""), "#" + (corDetalhe || "a855f7").replace(/^#/, ""),
            "#" + (pele || "f4c095").replace(/^#/, ""), "#3b82f6"],
        a: "none", f: rosto || "happy",
      },
    };
  })();
  if (turmaLink) setSegredo(turmaLink);

  const nos = Array.isArray(T.nos) ? T.nos : [];
  let atual = null;         // nó em que a trilha está (serve para testar no console)
  let missaoAtual = "";     // texto curto da missão de agora, para o aviso de "termine antes"
  const objetivos = T.objetivos || [];
  const L = pick;
  const album = createAlbum(gameId, T.album || [], L);
  const grade = createGrade();
  let moedasPartida = 0;

  // ---------------------------------------------------------------- mundo
  const world = createWorld({ canvas: document.getElementById("c"), sky: T.ceu ?? 0xaee6ff, fog: [70, 240], far: 620 });
  const phys = createPhysics();
  const sc = createScenery(world, phys);
  let playing = false;
  const cam = createFollowCamera(world.camera, { phys });
  const input = createInput({
    canvas: world.renderer.domElement,
    enabled: () => playing,
    onLook: (dx, dy, touch) => cam.look(dx, dy, touch),
    onZoom: (d) => cam.zoom(d),
  });
  // ✋ é o botão de AÇÃO (como no Apagão): chegar perto só MOSTRA a opção; a ação só
  // acontece quando aperta ✋ / J (pedido do dono, 02/12/2026). O 💬 de baixo saiu: o chat
  // fica só no topo e só aparece com amigos na sala (era um botão de chat a mais).
  const actBtn = input.addButton({ label: "✋", action: "act", big: true, hold: false });
  input.addButton({ label: "⤒", action: "jump" });
  input.setVisible(false);

  // terrain pode devolver { caminho: [[x,z],…] } — a pista do cenário, usada pelo corredor
  const cenario = (terrain && terrain(world, phys, sc, { L, props })) || {};

  const spawn = { x: (T.inicio && T.inicio[0]) || 0, y: 0.05, z: (T.inicio && T.inicio[1]) || 8 };
  const room = createRoom({ gameId, max: 4 });
  const me = createPlayer({ world, phys, input, cam, look: loadLook(), spawn, room, onDie: () => me.respawn(spawn) });
  const remotes = createRemotePlayers(world.scene, room);
  const coins = createCoins(world, { radius: 1.4 });
  const descobertas = createPickups(world);
  // guia da missão: caixinha sobre a cabeça + seta + facho de luz no lugar
  const guia = createGuide(world, { cam, jogador: () => me });
  // painel fixo de missão (o mesmo do Apagão): UMA missão por vez, o que fazer e por quê,
  // e a lista ✅ feita / ▶ agora / ⬜ a fazer. A seta e o facho do guia apontam para ela.
  const painel = createMissionPanel({ topo: () => { const top = document.querySelector(".ez-hud .ez-top"); return top ? top.getBoundingClientRect().bottom + 8 : 64; } });

  // ---------------------------------------------------------------- bots e mundo vivo
  const bots = [];
  function montarBot(b, centro) {
    const onde = b.onde || centro || [0, 0];
    // a professora de verdade (perfil que ela montou e mandou no link) entra no lugar da padrão
    if (profLink && b.papel === "guia" && b.professora !== false && ehProfessora(b)) {
      b = Object.assign({}, b, { nome: { pt: profLink.nome, en: profLink.nome, es: profLink.nome }, visual: profLink.look });
    }
    const npc = createNPC({
      world, phys,
      role: b.papel || "figurante",
      name: L(b.nome) || "",
      bicho: !!b.modelo,
      light: b.papel === "figurante",
      spawn: { x: onde[0], y: 0.05, z: onde[1] },
      route: b.rota || null,
      // seguir o jogador o tempo todo incomoda: só segue se o JSON pedir ("segue": true)
      follow: b.segue ? () => ({ x: me.x, z: me.z }) : null,
      // "modelo" aponta um bicho da paleta do jogo: bicho tem de parecer bicho
      modelo: b.modelo && props.ANIMAIS && props.ANIMAIS[b.modelo] ? props.ANIMAIS[b.modelo] : null,
      alturaModelo: b.altura || 1.3,
      descanso: b.descanso ?? 26,
      // personagem da história é gente de verdade: "genero" ("m"/"f") decide o boneco,
      // senão o sorteio do motor pode dar ET, zumbi ou bicho (o dono viu "cara de robô")
      genero: b.genero || (b.modelo ? null : "f"),
      cor: b.cor || null,
      look: b.visual || null,
    });
    npc.cfg = b;
    bots.push(npc);
    return npc;
  }
  /** O bot da abertura (o que o nó `intro` aponta como `falante`). */
  function ehProfessora(b) {
    const intro = nos.find((n) => n.tipo === "intro");
    return !!intro && intro.falante && L(intro.falante.nome) === L(b.nome);
  }

  // figurantes genéricos da trilha toda (mundo vivo: jogo vazio passa impressão ruim)
  const fig = T.figurantes || {};
  const povo = createCrowd({
    world, phys,
    n: fig.quantos ?? 5,
    routes: fig.rotas || [],
    names: (fig.nomes || []).map(L),
    generos: fig.generos || ["m", "f"],
  });

  // ---------------------------------------------------------------- montagem da trilha (ordem do JSON)
  const pontosEnsino = [];   // { no, dado, x, z, visto, tipo }
  const portoes = new Map(); // nó de desafio → portão
  nos.forEach((no, idx) => {
    const centro = no.centro || [0, -idx * 22];
    (no.bots || []).forEach((b) => montarBot(b, centro));
    if (no.tipo === "trecho") {
      (no.ensina || []).forEach((en, k) => {
        const onde = en.onde || [centro[0] + (k - 1) * 5, centro[1]];
        if (en.placa) {
          addSign(world, "", onde[0], 0, onde[1], en.ry ?? 0, { lines: L(en.placa).split("\n"), icon: en.icone || "", width: en.largura || 4.6 });
        } else if (en.examinar && props[en.examinar]) {
          props[en.examinar](world, phys, onde[0], onde[1], en.opcoes || {});
        }
        // marcador flutuante: a criança de 8 anos precisa VER onde está o que falta ler
        const marca = addLabel(world, "❗", onde[0], en.placa ? 3.6 : 2.2, onde[1], { color: "#fde047" });
        pontosEnsino.push({ no, dado: en, x: onde[0], z: onde[1], visto: false, marca });
      });
      (no.descobertas || []).forEach((d) => {
        const carta = (T.album || []).find((c) => c.id === d.album);
        const onde = d.onde || centro;
        descobertas.add({ id: d.album, emoji: (carta && carta.emoji) || "🃏", label: carta ? L(carta.nome) : "", x: onde[0], z: onde[1] });
      });
      (no.moedas || []).forEach(([x, z]) => coins.add(x, sc.heightAt(x, z) + 1.1, z));   // segue o relevo: em y fixo a moeda ficava fora do alcance (02/12/2026)
      (no.props || []).forEach((p) => { if (props[p.tipo]) props[p.tipo](world, phys, p.onde[0], p.onde[1], p.opcoes || {}); });
    }
    if (no.tipo === "desafio") {
      const g = no.portao || centro;
      portoes.set(no, addGate(world, phys, { x: g[0], z: g[1], ry: g[2] || 0, width: no.largura_portao || 5.4, blockH: T.corredor && T.corredor.bloquear !== false ? 5 : 0 }));
      (no.props || []).forEach((p) => { if (props[p.tipo]) props[p.tipo](world, phys, p.onde[0], p.onde[1], p.opcoes || {}); });
    }
  });

  // ---------------------------------------------------------------- corredor (mundo fechado)
  // Mundo aberto não serve para 8 anos: com "corredor" no JSON, a trilha vira um caminho com
  // clareiras, cercado por cerca viva, e cada portão fecha de parede a parede — o próximo
  // trecho só abre quando o anterior termina (pedido do dono, 29/11/2026, opção A).
  // A clareira de cada parada sai SOZINHA do conteúdo do JSON (placas, bots, cartas, moedas,
  // itens da coleta, postes da rota): mudou o JSON, mudou o corredor.
  let corredor = null;
  if (T.corredor) {
    const cfgC = T.corredor === true ? {} : T.corredor;
    const pts = [], grupos = [];
    let pts0 = pts;
    const add = (p, r) => { if (Array.isArray(p) && p.length >= 2) pts0.push([p[0], p[1], r]); };
    nos.forEach((no, idx) => {
      // cada parada é um GRUPO: vira uma clareira convexa só (nada de "dedos" de cerca)
      pts0 = []; grupos.push(pts0);
      const centro = no.centro || [0, -idx * 22];
      if (no.tipo === "trecho") add(centro, no.clareira ?? cfgC.clareira ?? 8);
      if (no.tipo === "desafio" && no.centro) add(no.centro, no.clareira ?? 5);
      (no.ensina || []).forEach((en, k) => add(en.onde || [centro[0] + (k - 1) * 5, centro[1]], 3.2));
      (no.bots || []).forEach((b) => { add(b.onde || centro, 2.6); (b.rota || []).forEach((p) => add(p, 2)); });
      (no.descobertas || []).forEach((d) => add(d.onde || centro, 2.2));
      (no.moedas || []).forEach((m) => add(m, 1.8));
      (no.props || []).forEach((pp) => add(pp.onde, 3));
      if (no.desafio === "coleta") {
        const its = no.itens || [], [cx, cz] = no.centro || no.portao || centro;
        its.forEach((it, k) => { const a = (k / Math.max(1, its.length)) * Math.PI * 2; add(it.onde || [cx + Math.cos(a) * 7, cz + Math.sin(a) * 7], 2.6); });
        // os itens ficam numa roda de 7 m: a clareira cobre a roda inteira, senão a seta
        // aponta reto para um item e a criança bate na cerca entre dois "dedos" da clareira
        if (its.some((it) => !it.onde)) add([cx, cz], 10);
      }
      (no.pontos || []).forEach((pp) => add(pp.onde, 3));
    });
    pts0 = pts;
    (cfgC.extra || []).forEach((e) => add(e, e[2] ?? 4));
    add(T.inicio || [spawn.x, spawn.z], 4);
    corredor = createCorridor(world, phys, {
      caminho: cfgC.caminho || cenario.caminho || [], largura: cfgC.largura || 9, pontos: pts, grupos,
      heightAt: sc.heightAt, folhas: cfgC.folhas, bloquear: cfgC.bloquear !== false,
    });
    nos.forEach((no, idx) => {
      if (no.tipo !== "desafio") return;
      const g = no.portao || no.centro || [0, -idx * 22];
      corredor.portao(g[0], g[1], g[2] || 0, no.largura_portao || 5.4);
    });
    corredor.construir();
  }

  // ---------------------------------------------------------------- HUD
  const pillObj = h("div.ez-pill");
  const pillCoin = h("div.ez-pill", { style: { fontSize: "17px", transition: "transform .15s" } });
  const chatTop = h("button.ez-rbtn", { title: "💬", style: { display: "none" }, onclick: () => openQuickChat(falar) }, "💬");
  const tarefa = h("div.ez-pill", { style: { position: "fixed", left: "50%", bottom: "20%", transform: "translateX(-50%)", display: "none", maxWidth: "88vw", textAlign: "center", whiteSpace: "normal", pointerEvents: "none" } });
  const dicaPerto = h("div.ez-pill", { style: { position: "fixed", left: "50%", bottom: "28%", transform: "translateX(-50%)", display: "none", pointerEvents: "none" } });
  const hud = h("div.ez-hud.ez-hidden",
    h("div.ez-top",
      pillObj, pillCoin, roomPill(room), h("div.ez-spacer"),
      h("button.ez-rbtn", { title: t("qAlbum"), onclick: () => { pausar(false); album.abrir({ onClose: retomar }); } }, "🃏"),
      chatTop,
      h("button.ez-rbtn", { title: t("paused"), onclick: () => pausar() }, "✕")));
  hud.append(tarefa, dicaPerto);
  document.body.appendChild(hud);
  const updCoin = (pulo) => {
    pillCoin.textContent = "🪙 " + moedasPartida;
    if (pulo) { pillCoin.style.transform = "scale(1.35)"; setTimeout(() => (pillCoin.style.transform = ""), 160); }
  };
  updCoin();
  const setObj = (txt) => (pillObj.textContent = txt);

  let contador = null;
  function mostrarTarefa(txt, cont) { tarefa.dataset.base = txt || ""; contador = cont || null; atualizarTarefa(); tarefa.style.display = ""; }
  function atualizarTarefa() { tarefa.textContent = (tarefa.dataset.base || "") + (contador ? "  " + contador() : ""); }
  function esconderTarefa() { tarefa.style.display = "none"; contador = null; }

  // ---------------------------------------------------------------- interação (✋ / J)
  let perto = null;   // { tipo:"bot"|"ensino", alvo }
  input.onAction("act", () => {
    if (!playing || !perto) return;
    if (perto.tipo === "bot") {
      const b = perto.alvo, c = b.cfg || {};
      const duvidas = (c.duvidas || []).map((d) => ({ q: L(d.pergunta), a: L(d.resposta) }));
      if (duvidas.length) { pausar(false); openNpcTalk({ name: b.name, icon: c.icone || "🧑", hello: L(c.falas && c.falas.oi), questions: duvidas, onClose: retomar }); }
      else b.say(L((c.falas || {}).oi) || "👋", 4);
      return;
    }
    if (perto.tipo === "ensino") { verEnsino(perto.alvo); return; }
    if (perto.tipo === "extra") perto.alvo.fazer();
  });

  /**
   * Ações que os desafios e o portão oferecem: cada uma é uma função que devolve
   * { d2, texto, fazer } quando o jogador está perto, ou null. Elas entram na mesma
   * disputa do "mais perto" que os bots e as placas, e só rodam com ✋ / J.
   */
  const acoesExtras = [];
  function addAcao(fn) { acoesExtras.push(fn); return () => { const i = acoesExtras.indexOf(fn); if (i >= 0) acoesExtras.splice(i, 1); }; }
  input.onAction("chat", () => { if (playing) openQuickChat(falar); });
  input.onAction("pause", () => { if (playing) pausar(); });
  function falar(i) { me.ch.say(chatText(i)); Audio.play("pop"); room.send("chat", { m: i }); }
  room.on("chat", (d, from) => { const r = remotes.get(from); if (r && d && typeof d.m === "number") { r.ch.say(chatText(d.m)); Audio.play("pop"); } });

  /** Abre o cartão de um ponto de ensino (placa ou objeto examinado) e marca como visto. */
  let aoVer = null, lendo = false, avisoT = 0;
  async function verEnsino(p) {
    if (lendo) return;
    lendo = true;
    const txt = p.dado.texto || p.dado.placa;
    pausar(false);
    // "foto" no JSON → a criança vê a coisa de verdade, não só o polígono do jogo
    await cartoes([txt], { icon: p.dado.icone || "🔍", titulo: L(p.dado.nome) || L(p.no.titulo), fotos: p.dado.foto ? [p.dado.foto] : null });
    if (!p.visto) {
      p.visto = true;
      if (p.marca) { disposeSprite(p.marca); p.marca = null; }
      Audio.play("coin"); rewardPop({ emoji: "💡", sound: null });
    }
    retomar();
    lendo = false;
    if (aoVer) aoVer();
  }

  // ---------------------------------------------------------------- painel de missão
  // As missões são os nós "trecho" e "desafio", na ordem do JSON (nada fixo no código).
  const missoes = nos.filter((n) => n.tipo === "trecho" || n.tipo === "desafio");
  const trechos = nos.filter((n) => n.tipo === "trecho"), desafios = nos.filter((n) => n.tipo === "desafio");
  const feitas = new Set();
  const minuscula = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : "");
  /** Nome curto de cada missão na lista. Desafio sem título vira "🚪 Portão: <trecho anterior>". */
  function nomeMissao(n) {
    if (n.tipo === "trecho") return L(n.titulo) || t("qChallenge");
    if (n.titulo) return L(n.titulo);
    const ant = nos.slice(0, nos.indexOf(n)).reverse().find((x) => x.tipo === "trecho");
    return t("qGateOf", { a: ant ? L(ant.titulo) : t("qChallenge") });
  }
  /** "Por quê" da missão: campo `porque` do JSON; senão, o objetivo que ela ensina/cobra. */
  function porqueMissao(n) {
    if (n.porque) return L(n.porque);
    if (n.tipo === "desafio") return t("qWhyGate");
    const ob = objetivos.find((o) => o.id === ((n.ensina || [])[0] || {}).obj);
    return ob ? t("qWhyLearn", { a: minuscula(L(ob.descricao || ob.desc)) }) : "";
  }
  /** Atualiza o painel para a missão `no`. `oque` e `passo` mudam durante a missão. */
  function missaoPainel(no, { oque, passo } = {}) {
    const k = missoes.indexOf(no);
    painel.set({
      id: (no.id || k) + "",
      fase: no.tipo === "trecho" ? t("qPhStep", { a: trechos.indexOf(no) + 1, b: trechos.length })
                                 : t("qPhGate", { a: desafios.indexOf(no) + 1, b: desafios.length }),
      n: k + 1, total: missoes.length,
      oque: oque || (no.tipo === "desafio" ? L(no.enunciado) : t("qReadDo")),
      porque: porqueMissao(no), passo,
      lista: missoes.map((m) => ({ txt: nomeMissao(m), estado: feitas.has(m) ? "ok" : m === no ? "agora" : "falta" })),
    });
  }
  let passoVisto = "";

  // ---------------------------------------------------------------- percurso
  function esperar(cond) {
    return new Promise((resolve) => {
      const off = onFrame(() => { if (cond()) { off(); resolve(); } });
    });
  }
  const frameFns = [];
  function onFrame(fn) { frameFns.push(fn); return () => { const i = frameFns.indexOf(fn); if (i >= 0) frameFns.splice(i, 1); }; }

  const ctxDesafio = {
    world, phys, me, props, L, zone: { x: 0, z: 0 }, guia,
    onFrame, mostrarTarefa, atualizarTarefa, esconderTarefa, addAcao,
    onCorrect: () => {},
  };

  async function fazerTrecho(no, i) {
    const nTrechos = nos.filter((n) => n.tipo === "trecho").length;
    setObj(t("qStep", { a: i, b: nTrechos }));
    missaoAtual = L(no.titulo) || t("qStep", { a: i, b: nTrechos });
    missaoPainel(no);
    if (no.cartoes && no.cartoes.length) await cartoes(no.cartoes, { icon: no.icone || "🗒️", titulo: L(no.titulo) });
    const meus = pontosEnsino.filter((p) => p.no === no);
    if (!meus.length) { feitas.add(no); return; }
    const vistos = () => meus.filter((p) => p.visto).length;
    /** Aponta para a placa mais perto que ainda não foi lida. */
    const apontar = () => {
      const faltam = meus.filter((p) => !p.visto);
      if (!faltam.length) return;
      faltam.sort((a, b) => ((a.x - me.x) ** 2 + (a.z - me.z) ** 2) - ((b.x - me.x) ** 2 + (b.z - me.z) ** 2));
      const alvo = faltam[0];
      guia.missao({ x: alvo.x, z: alvo.z, r: 3.2, texto: L(no.titulo) || t("qChallenge"),
                    passo: { feito: vistos(), total: meus.length } });
    };
    mostrarTarefa(t("qRead", { a: 0, b: meus.length }), null);
    const refresh = () => { mostrarTarefa(t("qRead", { a: vistos(), b: meus.length }), null); apontar(); };
    refresh(); aoVer = refresh;
    // a placa mais perto muda conforme a criança anda: reaponta de vez em quando
    const offApontar = onFrame(() => { if (++quadro % 30 === 0) apontar(); });
    await esperar(() => vistos() >= meus.length);
    offApontar(); aoVer = null; esconderTarefa();
    feitas.add(no);
    Audio.play("cp");
  }
  let quadro = 0;

  async function fazerDesafio(no) {
    const g = portoes.get(no);
    const pos = no.portao || no.centro || [0, 0];
    // o portão é a chave física: o aluno vai até ele e só passa com a resposta certa
    missaoAtual = L(no.enunciado) || t("qChallenge");
    mostrarTarefa(t("qGoGate"), null);
    missaoPainel(no, { oque: t("qGoGateDo") + ": " + (L(no.enunciado) || t("qChallenge")) });
    guia.missao({ x: pos[0], z: pos[1], r: 5, texto: t("qGate") + " · " + (L(no.enunciado) || "") });
    // chegar no portão só MOSTRA "Abrir o portão"; o desafio começa no ✋ / J (02/12/2026)
    let abrir = false;
    const offPortao = addAcao(() => {
      const d2 = (me.x - pos[0]) ** 2 + (me.z - pos[1]) ** 2;
      return d2 < 42 ? { d2: d2 * 0.3, texto: t("qOpenGate", { a: L(no.enunciado) || t("qChallenge") }), fazer: () => { abrir = true; } } : null;
    });
    await esperar(() => abrir);
    offPortao();
    esconderTarefa();
    guia.missao({ x: pos[0], z: pos[1], r: 5, texto: L(no.enunciado) || t("qChallenge") });
    missaoPainel(no);
    ctxDesafio.zone = { x: (no.centro || pos)[0], z: (no.centro || pos)[1] };
    // desafio de MUNDO (coleta, rota): o boneco continua andando. Desafio de TELA: ele para.
    const deMundo = DESAFIO_MUNDO.includes(no.desafio);
    if (!deMundo) pausarEntrada(true);
    const res = await runChallenge(no, ctxDesafio);
    if (!deMundo) pausarEntrada(false);
    grade.add(no, res);
    feitas.add(no);
    if (g) g.open();
    guia.missao(null);
    toast(t("qGateOpen"), 2400, true);
    const rec = no.recompensa || {};
    if (rec.moedas) { moedasPartida += rec.moedas; updCoin(true); rewardPop({ emoji: "🪙", text: "+" + rec.moedas }); }
    if (rec.album) {
      const c = album.ganhar(rec.album);
      if (c) toast(t("qNewCard", { a: L(c.nome) }), 3200, true);
    }
    track("level_complete", { score: Math.round((res.pontos || 0) * 100) });
  }

  /** Enquanto um desafio de tela está aberto, o boneco para (a criança está lendo). */
  function pausarEntrada(v) { me.freeze(v); input.setVisible(!v); }

  async function percorrer(inicio = 0) {
    let iTrecho = 0;
    for (let k = 0; k < nos.length; k++) {
      const no = nos[k];
      if (!playing) return;
      if (k < inicio) {                       // partida retomada: refaz só o EFEITO do que já foi feito
        if (no.tipo === "trecho") { iTrecho++; pontosEnsino.forEach((p) => { if (p.no === no) { p.visto = true; if (p.marca) { disposeSprite(p.marca); p.marca = null; } } }); }
        else if (no.tipo === "desafio") { feitas.add(no); const g = portoes.get(no); if (g) g.open(); }
        continue;
      }
      atual = no;
      if (no.tipo === "intro") await abertura(no);
      else if (no.tipo === "trecho") { iTrecho++; await fazerTrecho(no, iTrecho); }
      else if (no.tipo === "desafio") await fazerDesafio(no);
      else if (no.tipo === "conclusao") { terminar(); return; }
      salvarProgresso(k + 1);
    }
    if (!nos.some((n) => n.tipo === "conclusao")) terminar();
  }

  // ---------------------------------------------------------------- CONTINUAR DE ONDE PAROU
  // Teste de 29/11/2026: a criança que fechava a aba na missão 3 voltava do zero (~20 min perdidos).
  // Depois de cada parada o progresso vai para o aparelho (só ele, sem servidor): de onde continuar,
  // as notas dos portões já feitos e as moedas. Vale 12 h e só para o mesmo apelido + sala.
  const K_SAVE = "gilele:questSave:" + gameId;
  function lerSave() {
    try {
      const s = JSON.parse(localStorage.getItem(K_SAVE) || "null");
      if (!s || !(s.k > 0) || s.k >= nos.length || Date.now() - (s.t || 0) > 12 * 3600e3) return null;
      if ((s.apelido || "") !== (getApelido() || "") || (s.segredo || "") !== (getSegredo() || "")) return null;
      return s;
    } catch (e) { return null; }
  }
  function salvarProgresso(k) {
    try {
      localStorage.setItem(K_SAVE, JSON.stringify({
        k, t: Date.now(), apelido: getApelido() || "", segredo: getSegredo() || "", moedas: moedasPartida,
        itens: grade.itens.map((i) => ({ id: i.id, res: { pontos: i.res && i.res.pontos, erros: i.res && i.res.erros, acertos: i.res && i.res.acertos } })),
      }));
    } catch (e) {}
  }
  const apagarSave = () => { try { localStorage.removeItem(K_SAVE); } catch (e) {} };
  /** Põe o boneco logo DEPOIS do último portão aberto e devolve as notas e moedas guardadas. */
  function retomarDe(sv) {
    for (const it of sv.itens || []) { const no = nos.find((n) => (n.id || n.desafio) === it.id && n.tipo === "desafio"); if (no) grade.add(no, it.res || {}); }
    moedasPartida = +sv.moedas || 0; updCoin();
    const ult = nos.slice(0, sv.k).filter((n) => n.tipo === "desafio").pop();
    const pos = ult && (ult.portao || ult.centro);
    if (pos) { const prox = nos.slice(sv.k).find((n) => n.portao || n.centro); const alvo = prox && (prox.portao || prox.centro);
      const dz = alvo ? Math.sign(alvo[1] - pos[1]) || -1 : -1; me.respawn({ x: pos[0], y: 2, z: pos[1] + dz * 3 }); }
  }

  /**
   * ABERTURA: quem fala é a PROFESSORA (um bot), que diz o objetivo geral e,
   * no último cartão, a SEQUÊNCIA de missões — montada sozinha a partir do JSON,
   * então mudar a ordem dos nós muda a lista sem tocar em texto nenhum.
   */
  async function abertura(no) {
    const quem = profLink ? profLink.nome : (no.falante ? L(no.falante.nome) : null);
    const ic = (no.falante && no.falante.icone) || icon;
    // o bot da abertura olha para o jogador enquanto ela fala
    const prof = bots.find((b) => quem && b.name === quem);
    if (prof) prof.say(L((prof.cfg.falas || {}).oi) || "", 6);
    const lista = nos.filter((n) => n.tipo === "trecho");
    const passos = lista.map((n, k) => {
      const ob = objetivos.find((o) => o.id === ((n.ensina || [])[0] || {}).obj);
      return `${k + 1}. ${L(n.titulo)}${ob ? " — " + L(ob.descricao || ob.desc) : ""}`;
    }).join("\n");
    const cartoesIntro = (no.cartoes || [L(T.missao)]).slice();
    if (passos) cartoesIntro.push({ pt: t("qPlan") + "\n" + passos, en: t("qPlan") + "\n" + passos, es: t("qPlan") + "\n" + passos });
    await cartoes(cartoesIntro, { icon: ic, titulo: L(T.titulo), quem, fotos: no.fotos || null });
  }

  function terminar() {
    apagarSave();
    playing = false; input.setVisible(false); esconderTarefa(); guia.missao(null); painel.mostrar(false);
    dicaPerto.style.display = "none"; dicaPerto.textContent = "";
    track("game_end", { result: "win", score: grade.nota });
    const cumpridos = objetivos.filter((o) => grade.itens.some((i) => i.obj === o.id));
    // pose de vitória (29/11/2026): o boneco aparece sozinho uns segundos antes da tela final
    victoryPose({ world, me });
    setTimeout(() => openConclusao({
      gameId, titulo: L(T.titulo), grade, album, moedas: moedasPartida, L,
      objetivos: cumpridos,
      onRefazer: () => location.reload(),
      onMenu: () => location.reload(),
    }), 4500);
  }

  // ---------------------------------------------------------------- telas
  let titulo = null;
  function telaInicial() {
    playing = false; hud.classList.add("ez-hidden"); input.setVisible(false); painel.mostrar(false);
    titulo = homeScreen({
      icon, title: L(T.titulo), subtitle: L(T.missao),
      look: me.ch.look, onLook: (lk) => me.setLook(lk),
      world, room, reopen: telaInicial,
      scenicAt: { x: me.x, y: me.y, z: me.z },
      note: isTouch ? t("qHelpTouch") : t("qHelp"),
      extra: h("div.ez-row", { style: { justifyContent: "center", gap: "6px", flexWrap: "wrap" } },
        h("span.ez-pill", "🎓 " + (T.serie || "")),
        h("span.ez-pill", "⏱️ " + t("qTime", { a: T.tempo_alvo || T.tempoAlvo || 20 })),
        h("span.ez-pill", "🃏 " + album.quantas + "/" + album.total)),
      buttons: [
        h("button.ez-btn.ok.main", { "data-k": "next", onclick: () => { titulo.close(); telaAluno(); } }, "▶ " + t("qPlay")),
        h("button.ez-btn", { onclick: () => { titulo.close(); album.abrir({ onClose: telaInicial }); } }, "🃏 " + t("qAlbum")),
      ],
    });
  }

  /** Apelido + código da turma: só no aparelho, sem login (ECA Digital). */
  function telaAluno() {
    const nick = h("input.ez-input", { maxlength: 14, value: getApelido() || getNick() || "", placeholder: t("namePh") });
    const sec = h("input.ez-input", { maxlength: 40, value: getSegredo(), placeholder: "CIENCIAS3A.8" });
    const recado = h("p.ez-msg", { style: { margin: "4px 0 0", fontWeight: "700" } });
    const btn = h("button.ez-btn.ok.wide", { style: { marginTop: "12px" }, "data-k": "next", onclick: () => entrar() }, t("qStart"));

    /** Confere o dígito verificador do código da turma e avisa NA HORA. */
    function conferir() {
      const v = sec.value.trim();
      if (!v) { recado.textContent = ""; recado.style.color = ""; btn.disabled = false; return true; }
      const r = conferirCodigoTurma(v);
      if (!r.ok) {
        // sem o número final: a nota nunca bateria na conferência → avisa e bloqueia (teste de 29/11/2026)
        recado.textContent = t(r.erro === "semDigito" ? "qSecretNoDigit" : "qSecretBad");
        recado.style.color = r.erro === "semDigito" ? "#b45309" : "#b91c1c"; btn.disabled = true;
        return false;
      }
      recado.textContent = turmaLink ? t("qFromLink") : t("qSecretOk");
      recado.style.color = "#15803d"; btn.disabled = false;
      return true;
    }
    /** Sem código da sala: joga do mesmo jeito, só não gera o código da nota. */
    function diversao() {
      sec.value = ""; setSegredo("");
      if (!nick.value.trim()) nick.value = getApelido() || getNick() || t("namePh");
      setApelido(nick.value); setNick(nick.value.trim());
      scr.close(); comecar();
    }
    function entrar() {
      if (!conferir()) { Audio.play("wrong"); sec.focus(); return; }
      if (!nick.value.trim()) { recado.textContent = t("qNoNick"); recado.style.color = "#b91c1c"; nick.focus(); return; }
      setApelido(nick.value); setSegredo(sec.value.trim());
      setNick(nick.value.trim());
      scr.close(); comecar();
    }
    sec.addEventListener("input", conferir);
    sec.addEventListener("blur", conferir);

    const scr = screen([
      h("h2", "🧍 " + t("qNick")),
      nick,
      h("h3", { style: { marginBottom: "2px" } }, "🔑 " + t("qSecret")),
      sec,
      recado,
      h("p.ez-msg", t("qSecretWhy")),
      btn,
      turmaLink ? null : h("button.ez-btn.blue.wide", { style: { marginTop: "8px" }, onclick: diversao }, t("qFun")),
      turmaLink ? null : h("p.ez-msg", { style: { fontSize: "12px", margin: "4px 0 0" } }, t("qFunWhy")),
      h("button.ez-btn.gray.wide", { style: { marginTop: "8px" }, "data-k": "back", onclick: () => { scr.close(); telaInicial(); } }, t("qBack")),
    ].filter(Boolean), { dim: true, x: () => { scr.close(); telaInicial(); } });
    conferir();
    return scr;
  }

  function comecar() {
    playing = true; hud.classList.remove("ez-hidden"); input.setVisible(true); world.setPaused(false);
    painel.mostrar(true);
    olharParaTrilha();
    Audio.init(); track("game_start", { mode: gameId, multiplayer: room.connected ? 1 : 0 });
    const sv = lerSave();
    if (!sv) { percorrer(); return; }
    // partida guardada: pergunta antes (o jogo já está rodando atrás, parado)
    playing = false; input.setVisible(false);
    const prox = nos[sv.k];
    const nome = prox && (L(prox.titulo) || (prox.tipo === "desafio" ? t("qGate") : "")) || "";
    const go = (continuar) => {
      scr.close(); playing = true; input.setVisible(true);
      if (continuar) { retomarDe(sv); percorrer(sv.k); } else { apagarSave(); percorrer(); }
    };
    const scr = screen([
      h("h2", "💾 " + t("qResumeT")),
      h("p.ez-msg", t("qResumeWhy", { a: nome })),
      h("button.ez-btn.ok.wide", { "data-k": "next", onclick: () => go(true) }, "▶ " + t("qResume")),
      h("button.ez-btn.gray.wide", { style: { marginTop: "8px" }, onclick: () => go(false) }, "🆕 " + t("qRestart")),
    ], { dim: true, x: () => go(true) });
  }
  let pausaScr = null;
  function pausar(comMenu = true) {
    playing = false; world.setPaused(true); input.setVisible(false);
    if (!comMenu) return;
    pausaScr = screen([
      h("h2", "⏸ " + t("paused")),
      h("div.ez-col",
        h("button.ez-btn.wide", { onclick: () => { pausaScr.close(); retomar(); } }, "▶ " + t("resume")),
        h("button.ez-btn.gray.wide", { onclick: () => { pausaScr.close(); album.abrir({ onClose: () => pausar() }); } }, "🃏 " + t("qAlbum")),
        h("button.ez-btn.gray.wide", { onclick: () => { pausaScr.close(); openSettings({ world, onClose: () => pausar() }); } }, "⚙️ " + t("settings")),
        h("button.ez-btn.gray.wide", { onclick: () => location.reload() }, t("exitMenu"))),
    ], { dim: true, x: () => { pausaScr.close(); retomar(); } });
  }
  function retomar() { playing = true; world.setPaused(false); input.setVisible(true); }
  onAppHide(() => { if (playing) pausar(); });
  onLangChange(() => { updCoin(); atualizarTarefa(); if (atual && missoes.includes(atual)) missaoPainel(atual); });

  /**
   * A criança nasce OLHANDO PARA A TRILHA (para o 1º trecho). Antes a câmera começava no
   * padrão do motor (olhando para +z), ou seja, de costas para o caminho: ela via o pedaço
   * de pista atrás da entrada acabar a 14 m e achava que a trilha terminava ali.
   */
  function olharParaTrilha() {
    const prim = nos.find((n) => n.tipo === "trecho" || n.tipo === "desafio");
    const alvo = prim && (prim.centro || prim.portao);
    if (!alvo || !cam.state) return;
    const dx = alvo[0] - spawn.x, dz = alvo[1] - spawn.z;
    if (dx * dx + dz * dz < 1) return;
    cam.state.yaw = Math.atan2(-dx, -dz);   // frente da câmera = (−sen yaw, −cos yaw)
  }

  // ---------------------------------------------------------------- loop
  world.onUpdate((dt, tm) => {
    sc.update(dt, me.x, me.y, me.z);
    me.update(dt);
    for (const b of bots) b.update(dt, me);
    povo.update(dt, me);
    remotes.update(dt);
    endFrame(phys);
    for (const g of portoes.values()) g.update(dt);
    // moedas e cartas do caminho
    const n = coins.update(dt, me.x, me.y, me.z);
    if (n) { moedasPartida += n; Audio.play("coin"); updCoin(true); rewardPop({ emoji: "🪙", text: "+" + n, sound: null }); }   // a carteira soma na tela final (perfil)
    descobertas.update(dt, me.x, me.y, me.z).forEach((it) => {
      const c = album.ganhar(it.id);
      if (c) { toast(t("qNewCard", { a: L(c.nome) }), 3000, true); rewardPop({ emoji: c.emoji || "🃏" }); }
    });
    // o que está por perto para ✋ (bot com dúvidas ou ponto de ensino)
    if (playing) {
      perto = null;
      let melhor = 16;
      for (const b of bots) {
        const d2 = b.d2(me);
        if (d2 < melhor) { melhor = d2; perto = { tipo: "bot", alvo: b }; }
      }
      for (const p of pontosEnsino) {
        const d2 = (me.x - p.x) ** 2 + (me.z - p.z) ** 2;
        // O mapa é aberto: a criança pode chegar numa parada FUTURA antes da hora.
        // Nesse caso não abre a ficha (não ensina fora de ordem): mostra só o nome e
        // lembra qual é a missão de agora (pedido do dono, 27/11/2026).
        if (!p.visto && d2 < 12 && p.no !== atual) {
          if (avisoT <= 0) {
            avisoT = 6;
            toast(t("qLocked", { a: L(p.dado.nome) || L(p.no.titulo) }) +
                  (missaoAtual ? " " + t("qFinishFirst", { a: missaoAtual }) : ""), 3600, true);
            Audio.play("click");
          }
          continue;
        }
        // chegar perto NÃO abre mais o cartão sozinho: só mostra "🔍 Examinar" e espera
        // o ✋ / J, como no Apagão (pedido do dono, 02/12/2026)
        if (d2 > 16) continue;
        // o que falta ler ganha prioridade sobre o bot que estiver do lado
        const peso = p.visto ? d2 : d2 * 0.35;
        if (peso < melhor) { melhor = peso; perto = { tipo: "ensino", alvo: p }; }
      }
      for (const fn of acoesExtras) {
        const a = fn();
        if (a && a.d2 < melhor) { melhor = a.d2; perto = { tipo: "extra", alvo: a }; }
      }
      // a marca "❗" balança um pouquinho: chama o olho de longe
      for (const p of pontosEnsino) if (p.marca) p.marca.position.y += Math.sin(tm * 2.4 + p.x) * 0.004;
      // no PC mostra a tecla da ação junto do texto: "💬 Conversar com Dona Marta (J)" (29/11/2026)
      // no celular também aparece (antes só no PC): a criança vê a opção e decide apertar ✋
      const rot = !perto ? "" : perto.tipo === "bot" ? t("qTalk", { a: perto.alvo.name || "" }).trim()
        : perto.tipo === "extra" ? perto.alvo.texto : t("qLook");
      const txt = !rot ? "" : isTouch ? rot + "  ✋" : rot + " " + t("qKey", { a: "J" });
      if (dicaPerto.textContent !== txt) { dicaPerto.textContent = txt; dicaPerto.style.display = txt ? "" : "none"; }
      actBtn.style.opacity = perto ? 1 : 0.45;
      // bot "ajuda" aparece depois de um tempo sem progresso; "atrapalha" faz graça
      for (const b of bots) {
        const c = b.cfg || {};
        if (c.papel === "ajuda" && b.near(me, 4)) b.maybeSay(L((c.falas || {}).dica), 5);
        if (c.papel === "colega" && b.near(me, 5) && Math.random() < dt * 0.06) b.maybeSay(L(((c.falas || {}).pensa) || (c.falas || {}).oi), 4);
        if (c.papel === "guia" && b.near(me, 4)) b.maybeSay(L((c.falas || {}).oi), 5);
        if (c.papel === "atrapalha" && b.near(me, 3)) b.maybeSay(L((c.falas || {}).graca), 3);
      }
    }
    if (avisoT > 0) avisoT -= dt;
    const chatVis = room.connected ? "" : "none";
    if (chatTop.style.display !== chatVis) chatTop.style.display = chatVis;
    for (const fn of frameFns.slice()) fn(dt, tm);
    guia.ligar(playing); guia.update();
    // a subetapa ("2 de 5") que o guia mostra vai também para o painel
    const ps = guia.alvo && guia.alvo.passo ? guia.alvo.passo.feito + "/" + guia.alvo.passo.total : "";
    if (ps !== passoVisto && atual && missoes.includes(atual) && painel.missao) {
      passoVisto = ps;
      painel.set(Object.assign({}, painel.missao, { passo: guia.alvo && guia.alvo.passo }));
    }
    input.endFrame();
  });

  world.start();
  me.respawn(spawn);
  olharParaTrilha();
  cam.update(0.016, me.body);
  if (room.autoJoin()) toast(t("mpConnecting"));
  telaInicial();

  // atalhos para testar no console (padrão do repo)
  window.GAME = {
    world, phys, me, cam, input, room, bots, povo, album, grade, trilha: T, nos, portoes, pontosEnsino, painel, guia, corredor,
    get atual() { return atual ? (atual.id || atual.tipo) : null; },
    get estado() { return { playing, lendo, telas: document.querySelectorAll('.ez-screen').length, pausado: world.paused }; },
    pular: () => { pontosEnsino.forEach((p) => { p.visto = true; if (p.marca) { disposeSprite(p.marca); p.marca = null; } }); },
    abrirTudo: () => portoes.forEach((g) => g.open()),
    fim: terminar,
  };
  return window.GAME;
}
