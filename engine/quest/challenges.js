// BIBLIOTECA DE DESAFIOS — fechada: estes 7 tipos servem os 4 jogos da Série Escolar.
//
// Interface única: run(no, ctx) → Promise<{ ok, acertos, erros, pontos }>
// Nenhum jogo inventa tipo novo na própria pasta: tipo novo entra AQUI (serve os outros).
//
// Regra didática que vale para todos (item 3 do documento):
//   1º erro → dica · 2º erro → dica mais forte e uma alternativa errada sai ·
//   3º erro → o jogo ENSINA de novo e deixa passar valendo menos nota.
//   Errar nunca bloqueia e nunca mata. A criança nunca fica presa.
import * as THREE from "../three.js";
import { h, screen, toast } from "../ui.js";
import { t } from "../i18n.js";
import { Audio } from "../audio.js";
import { getMat, GEO } from "../core.js";
import { rewardPop } from "../party.js";
import { createPickups } from "../pickups.js";

export const TIPOS = ["quiz", "coleta", "ordenar", "encaixar", "mecanismo", "rota", "combinar"];

/** Acerto na 1ª tentativa = peso cheio · 2ª = 70% · depois = 40%. */
export function fator(erros) { return erros <= 0 ? 1 : erros === 1 ? 0.7 : 0.4; }

const shuffle = (a) => { const c = a.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };

/** Caixa de dica (nível 1, 2 ou 3 = o jogo ensina de novo). */
let dicaAberta = null;
function mostrarDica(ctx, no, nivel) {
  // Nunca empilhar dicas: se já há uma aberta, é ela (teste de 29/11/2026 — 9 janelas em 2 s na rota).
  if (dicaAberta && dicaAberta.el && dicaAberta.el.isConnected) return dicaAberta;
  const dicas = no.dicas || [];
  const txt = ctx.L(dicas[Math.min(nivel - 1, dicas.length - 1)]) || t("qHintNone");
  const forte = nivel >= 3;
  Audio.play("wrong");
  const scr = screen([
    h("h2", (forte ? "📚 " : "💡 ") + (forte ? t("qTeachAgain") : t("qHint"))),
    h("p", { style: { fontSize: "18px" } }, txt),
    h("button.ez-btn.ok.wide", { style: { marginTop: "10px" }, "data-k": "next", onclick: () => scr.close() }, t("qTry")),
  ], { dim: true, x: true });
  dicaAberta = scr;
  return scr;
}

/** Painel padrão dos desafios de tela (pergunta grande + botões grandes). */
function painel({ titulo, enunciado, corpo, rodape, x }) {
  return screen([
    h("h2", titulo),
    enunciado ? h("p", { style: { fontSize: "18px" } }, enunciado) : null,
    corpo,
    rodape || null,
  ].filter(Boolean), { dim: true, x: x === undefined ? true : x });
}

// ================================================================= 1. QUIZ
/**
 * Múltipla escolha, no estilo da Tabuada Simples. 2–3 alternativas para os pequenos.
 * JSON: { "desafio": "quiz", "perguntas": [ { "enunciado": {..}, "icone": "🥭",
 *          "alternativas": [ { "texto": {..}, "certa": true }, { "texto": {..} } ] } ] }
 * Também aceita UMA pergunta solta no próprio nó (enunciado + alternativas).
 */
async function quiz(no, ctx) {
  const perguntas = no.perguntas && no.perguntas.length ? no.perguntas : [{ enunciado: no.enunciado, alternativas: no.alternativas || [], icone: no.icone }];
  let acertos = 0, erros = 0;
  for (const p of perguntas) {
    await new Promise((resolve) => {
      let fora = [];        // alternativas erradas já retiradas
      let errosAqui = 0;
      const alts = shuffle(p.alternativas || []);
      let scr = null;
      const desenhar = () => {
        const corpo = h("div.ez-col", ...alts.map((a, i) => fora.includes(i) ? null : h("button.ez-btn.wide", {
          style: { marginTop: "7px", fontSize: "17px", whiteSpace: "normal" },
          onclick: () => responder(a, i),
        }, (a.icone ? a.icone + " " : "") + ctx.L(a.texto))).filter(Boolean));
        if (scr) scr.close();
        scr = painel({
          titulo: "❓ " + (p.icone || "🧠") + " " + t("qChallenge"),
          enunciado: ctx.L(p.enunciado),
          corpo,
          x: false,
        });
      };
      const responder = (a, i) => {
        if (a.certa) {
          Audio.play("ok"); rewardPop({ emoji: "⭐", text: t("qRight") });
          acertos++; scr.close(); ctx.onCorrect && ctx.onCorrect(); resolve();
          return;
        }
        errosAqui++; erros++;
        if (errosAqui >= 3) {
          // o jogo ensina de novo e deixa passar valendo menos nota
          mostrarDica(ctx, no, 3);
          const certa = alts.find((x) => x.certa);
          setTimeout(() => {
            toast("✅ " + ctx.L(certa && certa.texto), 3200, true);
            scr.close(); resolve();
          }, 60);
          return;
        }
        if (errosAqui === 2) { const idx = alts.findIndex((x, k) => !x.certa && k !== i && !fora.includes(k)); if (idx >= 0) fora.push(idx); }
        fora.push(i);
        mostrarDica(ctx, no, errosAqui);
        desenhar();
      };
      desenhar();
    });
  }
  return { ok: true, acertos, erros, pontos: fator(erros) };
}

// ================================================================= 2. COLETA
/**
 * Achar e levar N objetos que atendem a um critério, andando pelo mundo.
 * JSON: { "desafio": "coleta", "criterio": "vivo", "quantos": 4,
 *         "itens": [ { "id":"ipe", "emoji":"🌳", "nome": {..}, "vivo": true, "onde": [4,-3] } ] }
 * Pegar o errado NÃO bloqueia: dá dica, conta erro e o objeto volta para o lugar.
 */
function coleta(no, ctx) {
  return new Promise((resolve) => {
    const crit = no.criterio || "certo";
    const itens = no.itens || [];
    const alvo = no.quantos || itens.filter((i) => i[crit]).length;
    const pk = createPickups(ctx.world, { sound: null });
    const [cx, cz] = no.centro || [ctx.zone.x, ctx.zone.z];
    itens.forEach((it, k) => {
      const a = (k / Math.max(1, itens.length)) * Math.PI * 2;
      const [x, z] = it.onde || [cx + Math.cos(a) * 7, cz + Math.sin(a) * 7];
      pk.add({ id: it.id, emoji: it.emoji || "❔", label: ctx.L(it.nome), x, z, color: it[crit] ? "#86efac" : "#fca5a5", dado: it });
    });
    let acertos = 0, erros = 0, fimColeta = () => {};
    // Item errado volta para o chão — mas NUNCA embaixo do boneco parado. Antes ele
    // voltava por tempo (1,4 s) e, como a criança continuava no mesmo lugar, era pego de
    // novo na hora: erro, aviso, erro, aviso, sem fim (bug do dono, 27/11/2026).
    // Agora ele só reaparece quando a criança se afasta, e há um descanso mínimo.
    const esperando = [];   // { it, t }
    const LONGE = 3.4;
    ctx.mostrarTarefa(ctx.L(no.enunciado), () => t("qStepOf", { a: acertos, b: alvo }));
    // a seta e o facho apontam o próximo item certo que ainda está no chão
    const apontar = () => {
      if (!ctx.guia) return;
      const faltam = pk.list.filter((i) => !i.got && i.dado[crit]);
      if (!faltam.length) { ctx.guia.missao(null); return; }
      faltam.sort((a, b) => ((a.x - ctx.me.x) ** 2 + (a.z - ctx.me.z) ** 2) - ((b.x - ctx.me.x) ** 2 + (b.z - ctx.me.z) ** 2));
      ctx.guia.missao({ x: faltam[0].x, z: faltam[0].z, r: 2, texto: ctx.L(no.enunciado), passo: { feito: acertos, total: alvo } });
    };
    apontar();
    let q = 0;
    const off = ctx.onFrame((dt) => {
      if (++q % 30 === 0) apontar();
      for (let i = esperando.length - 1; i >= 0; i--) {
        const e = esperando[i];
        e.t -= dt;
        const longe = Math.hypot(ctx.me.x - e.it.x, ctx.me.z - e.it.z) > LONGE;
        if (e.t <= 0 && longe) { pk.show(e.it.id); esperando.splice(i, 1); }
      }
      pk.update(dt, 1e9, 0, 1e9);                     // só anima: pegar é com ✋ / J (abaixo)
    });
    // Passar por cima NÃO pega mais: chegar perto mostra "✋ Pegar …" e o item só vem com
    // o botão de ação (pedido do dono, 02/12/2026 — igual ao Apagão). Sem ctx.addAcao
    // (jogo antigo), cai no comportamento velho de pegar ao encostar.
    const pegar = (it) => {
      if (it.got) return;
      it.got = true; it.g.visible = false;
        if (it.dado[crit]) {
          acertos++; Audio.play("coin"); rewardPop({ emoji: it.emoji || "⭐" });
          ctx.atualizarTarefa();
          apontar();
          if (acertos >= alvo) {
            off(); fimColeta(); ctx.esconderTarefa(); pk.clear(); if (ctx.guia) ctx.guia.missao(null);
            resolve({ ok: true, acertos, erros, pontos: fator(erros) });
          }
        } else {
          erros++;
          mostrarDica(ctx, no, Math.min(3, erros));
          esperando.push({ it, t: 1.2 });             // volta quando a criança sair de perto
        }
    };
    const offAcao = ctx.addAcao ? ctx.addAcao(() => {
      let best = null, bd = 7.5;
      for (const it of pk.list) {
        if (it.got) continue;
        const d2 = (ctx.me.x - it.x) ** 2 + (ctx.me.z - it.z) ** 2;
        if (d2 < bd) { bd = d2; best = it; }
      }
      return best ? { d2: bd * 0.3, texto: t("qPick", { a: (best.emoji || "") + " " + (best.label || "") }), fazer: () => pegar(best) } : null;
    }) : null;
    const offVelho = ctx.addAcao ? null : ctx.onFrame((dt) => {
      pk.list.forEach((it) => { if (!it.got && Math.abs(ctx.me.x - it.x) < 1.3 && Math.abs(ctx.me.z - it.z) < 1.3) pegar(it); });
    });
    fimColeta = () => { if (offAcao) offAcao(); if (offVelho) offVelho(); };
  });
}

// ================================================================= 3. ORDENAR
/**
 * Montar uma sequência na ordem certa (cadeia alimentar, etapas de uma obra…).
 * JSON: { "desafio": "ordenar", "sequencia": [ { "id":"sol", "emoji":"☀️", "texto": {..} } ] }
 * A ordem CERTA é a ordem em que estão no JSON. O jogo embaralha na tela.
 */
function ordenar(no, ctx) {
  return new Promise((resolve) => {
    const certa = (no.sequencia || []).map((s) => s.id);
    const pecas = shuffle(no.sequencia || []);
    let passo = 0, erros = 0, errosAqui = 0;
    const fila = h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "6px", minHeight: "44px" } });
    const banca = h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "10px" } });
    let scr = null;
    const desenhar = () => {
      fila.replaceChildren(...certa.slice(0, passo).map((id, i) => {
        const s = no.sequencia.find((x) => x.id === id);
        return h("span.ez-chip.sel", { style: { fontSize: "15px" } }, (i ? "→ " : "") + (s.emoji || "") + " " + ctx.L(s.texto));
      }));
      banca.replaceChildren(...pecas.filter((p) => !certa.slice(0, passo).includes(p.id)).map((p) => h("button.ez-btn", {
        style: { fontSize: "16px", whiteSpace: "normal" },
        onclick: () => tocar(p),
      }, (p.emoji || "") + " " + ctx.L(p.texto))));
    };
    const tocar = (p) => {
      if (p.id === certa[passo]) {
        passo++; errosAqui = 0; Audio.play("coin"); rewardPop({ emoji: p.emoji || "⭐" });
        desenhar();
        if (passo >= certa.length) {
          Audio.play("ok");
          setTimeout(() => { scr.close(); resolve({ ok: true, acertos: certa.length, erros, pontos: fator(erros) }); }, 350);
        }
        return;
      }
      erros++; errosAqui++;
      if (errosAqui >= 3) {
        mostrarDica(ctx, no, 3);
        const s = no.sequencia.find((x) => x.id === certa[passo]);
        toast("✅ " + (s.emoji || "") + " " + ctx.L(s.texto), 3000, true);
        passo++; errosAqui = 0; desenhar();
        if (passo >= certa.length) setTimeout(() => { scr.close(); resolve({ ok: true, acertos: certa.length, erros, pontos: fator(erros) }); }, 400);
        return;
      }
      mostrarDica(ctx, no, errosAqui);
    };
    desenhar();
    scr = painel({ titulo: "🔗 " + t("qOrder"), enunciado: ctx.L(no.enunciado), corpo: h("div.ez-col", fila, banca), x: false });
  });
}

// ================================================================= 4. ENCAIXAR
/**
 * Pôr cada peça no lugar certo (pirâmide, átomo, cromossomo…).
 * JSON: { "desafio": "encaixar",
 *         "lugares": [ { "id":"copa", "rotulo": {..}, "aceita": "folha" } ],
 *         "pecas":   [ { "id":"folha", "emoji":"🍃", "nome": {..} } ] }
 */
function encaixar(no, ctx) {
  return new Promise((resolve) => {
    const lugares = (no.lugares || []).map((l) => Object.assign({}, l, { posto: null }));
    const pecas = shuffle(no.pecas || []);
    let erros = 0, sel = null, errosAqui = 0;
    const grade = h("div.ez-col"), banca = h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "10px" } });
    let scr = null;
    const prontos = () => lugares.every((l) => l.posto);
    const desenhar = () => {
      grade.replaceChildren(...lugares.map((l) => h("div.ez-row", { style: { justifyContent: "space-between", gap: "8px", margin: "3px 0" } },
        h("b", { style: { fontSize: "15px" } }, ctx.L(l.rotulo)),
        h("button.ez-chip" + (l.posto ? ".sel" : ""), { onclick: () => soltar(l) },
          l.posto ? (pecas.find((p) => p.id === l.posto).emoji || "") + " " + ctx.L(pecas.find((p) => p.id === l.posto).nome) : "⬜ " + t("qHere")))));
      banca.replaceChildren(...pecas.filter((p) => !lugares.some((l) => l.posto === p.id)).map((p) => h("button.ez-btn" + (sel === p.id ? ".ok" : ""), {
        style: { fontSize: "16px", whiteSpace: "normal" }, onclick: () => { sel = sel === p.id ? null : p.id; Audio.play("click"); desenhar(); },
      }, (p.emoji || "") + " " + ctx.L(p.nome))));
    };
    const soltar = (l) => {
      if (!sel) { if (l.posto) { l.posto = null; Audio.play("click"); desenhar(); } else toast(t("qPickFirst"), 1800); return; }
      if (l.aceita === sel) {
        l.posto = sel; sel = null; errosAqui = 0; Audio.play("coin"); rewardPop({ emoji: "✅" }); desenhar();
        if (prontos()) { Audio.play("ok"); setTimeout(() => { scr.close(); resolve({ ok: true, acertos: lugares.length, erros, pontos: fator(erros) }); }, 350); }
        return;
      }
      erros++; errosAqui++;
      if (errosAqui >= 3) {
        mostrarDica(ctx, no, 3);
        const certo = lugares.find((x) => x.aceita === sel);
        if (certo) { certo.posto = sel; toast("✅ " + ctx.L(certo.rotulo), 3000, true); }
        sel = null; errosAqui = 0; desenhar();
        if (prontos()) setTimeout(() => { scr.close(); resolve({ ok: true, acertos: lugares.length, erros, pontos: fator(erros) }); }, 400);
        return;
      }
      mostrarDica(ctx, no, errosAqui);
    };
    desenhar();
    scr = painel({ titulo: "🧩 " + t("qFit"), enunciado: ctx.L(no.enunciado), corpo: h("div.ez-col", grade, banca), x: false });
  });
}

// ================================================================= 5. MECANISMO
/**
 * Resolver um cálculo/balanço para abrir o portão (multiplicação, área, balanceamento).
 * JSON: { "desafio": "mecanismo", "contas": [ { "enunciado": {..}, "resposta": 12, "opcoes": [8,12,16] } ] }
 * Sem `opcoes`, o jogo monta 3 botões em volta da resposta (criança não digita).
 */
function mecanismo(no, ctx) {
  const contas = no.contas && no.contas.length ? no.contas : [{ enunciado: no.enunciado, resposta: no.resposta, opcoes: no.opcoes }];
  const perguntas = contas.map((c) => {
    const alvo = +c.resposta;
    const ops = (c.opcoes && c.opcoes.length ? c.opcoes : [alvo, alvo + Math.max(1, Math.round(alvo * 0.25)) || 1, Math.max(0, alvo - (Math.max(1, Math.round(alvo * 0.25)) || 1))]);
    return {
      enunciado: c.enunciado, icone: c.icone || "⚙️",
      alternativas: ops.map((v) => ({ texto: String(v), certa: +v === alvo })),
    };
  });
  return quiz(Object.assign({}, no, { perguntas }), ctx);
}

// ================================================================= 6. ROTA
/**
 * Ir de A a B seguindo direções e formas — a localização espacial do 3º ano.
 * JSON: { "desafio": "rota",
 *         "pontos": [ { "onde": [6,-4], "forma": "triangulo", "instrucao": {..} } ] }
 * Formas: triangulo (cone), quadrado (cubo), circulo (bola), estrela (bola amarela).
 * Passar na ordem errada não bloqueia: dá dica e segue.
 */
const FORMA_GEO = { triangulo: "cone", quadrado: "box", circulo: "sphere", estrela: "sphere" };
const FORMA_COR = { triangulo: "#f97316", quadrado: "#3b82f6", circulo: "#22c55e", estrela: "#facc15" };
function rota(no, ctx) {
  return new Promise((resolve) => {
    const pontos = no.pontos || [];
    const marcos = pontos.map((p, i) => {
      const [x, z] = p.onde;
      const g = new THREE.Group(); g.position.set(x, 0, z); ctx.world.scene.add(g);
      const cor = FORMA_COR[p.forma] || "#a855f7";
      const geo = FORMA_GEO[p.forma] === "cone" ? new THREE.ConeGeometry(0.9, 1.6, 3) : FORMA_GEO[p.forma] === "box" ? GEO.box : GEO.sphere;
      const m = new THREE.Mesh(geo, getMat(cor, 0.6));
      if (FORMA_GEO[p.forma] !== "cone") m.scale.setScalar(FORMA_GEO[p.forma] === "box" ? 1.3 : 0.9);
      m.position.y = 2.1; m.castShadow = true; g.add(m);
      const poste = new THREE.Mesh(GEO.cyl, getMat("#cbd5e1"));
      poste.scale.set(0.12, 2.1, 0.12); poste.position.y = 1.05; g.add(poste);
      return { p, x, z, g, m, feito: false, armado: true };
    });
    let passo = 0, erros = 0;
    const instrucao = () => ctx.L(pontos[passo] && pontos[passo].instrucao) || ctx.L(no.enunciado);
    const apontar = () => {
      if (!ctx.guia) return;
      const p = pontos[passo];
      ctx.guia.missao(p ? { x: p.onde[0], z: p.onde[1], r: 2.4, texto: instrucao(), passo: { feito: passo, total: pontos.length } } : null);
    };
    ctx.mostrarTarefa(instrucao(), () => t("qStepOf", { a: passo, b: pontos.length }));
    apontar();
    const off = ctx.onFrame((dt, tm) => {
      marcos.forEach((mk, i) => {
        if (mk.feito) return;
        mk.m.rotation.y += dt * (i === passo ? 2.4 : 0.6);
        mk.m.position.y = 2.1 + (i === passo ? Math.sin(tm * 3) * 0.18 : 0);
        mk.m.material.emissiveIntensity = i === passo ? 1.4 : 0.25;
        if (ctx.addAcao) return;   // jogo com botão de ação: marca com ✋ / J (abaixo)
        const d2 = (ctx.me.x - mk.x) ** 2 + (ctx.me.z - mk.z) ** 2;
        if (d2 > 16) mk.armado = true;   // só conta de novo depois de se AFASTAR (> 4 m) do poste
        if (d2 > 9) return;        // ~3 m: o boneco pode ser empurrado por um objeto com colisão
        tocar(mk, i);
      });
    });
    // Encostar no poste só MOSTRA "📍 Marcar o poste"; conta com ✋ / J (02/12/2026).
    const NOME_FORMA = { triangulo: "🔺", quadrado: "🟦", circulo: "🟢", estrela: "⭐" };
    const offAcao = ctx.addAcao ? ctx.addAcao(() => {
      let best = null, bi = -1, bd = 12;
      marcos.forEach((mk, i) => {
        if (mk.feito) return;
        const d2 = (ctx.me.x - mk.x) ** 2 + (ctx.me.z - mk.z) ** 2;
        if (d2 < bd) { bd = d2; best = mk; bi = i; }
      });
      return best ? { d2: bd * 0.3, texto: t("qMark", { a: NOME_FORMA[best.p.forma] || "" }), fazer: () => { best.armado = true; tocar(best, bi); } } : null;
    }) : null;
    function tocar(mk, i) {
        if (i === passo) {
          mk.feito = true; mk.m.visible = false; passo++;
          Audio.play("cp"); rewardPop({ emoji: "📍" });
          if (passo >= pontos.length) {
            off(); if (offAcao) offAcao(); ctx.esconderTarefa(); if (ctx.guia) ctx.guia.missao(null);
            marcos.forEach((o) => ctx.world.scene.remove(o.g));
            resolve({ ok: true, acertos: pontos.length, erros, pontos: fator(erros) });
          } else { ctx.mostrarTarefa(instrucao(), () => t("qStepOf", { a: passo, b: pontos.length })); apontar(); }
        } else if (i > passo && mk.armado) {
          // poste fora da ordem: UM erro e UMA dica por encostada (antes contava a cada quadro
          // enquanto a criança ficava parada perto — nota despencava e as dicas empilhavam)
          mk.armado = false;
          erros++;
          mostrarDica(ctx, no, Math.min(3, erros));
        }
    }
  });
}

// ================================================================= 7. COMBINAR
/**
 * Juntar 2 itens e gerar outro (transformações químicas, biotecnologia…).
 * JSON: { "desafio": "combinar", "pecas": [ { "id","emoji","nome" } ],
 *         "combinacoes": [ { "a":"x", "b":"y", "resultado": {..}, "emoji":"💧" } ] }
 */
function combinar(no, ctx) {
  return new Promise((resolve) => {
    const combos = (no.combinacoes || []).map((c) => Object.assign({}, c, { feito: false }));
    const pecas = no.pecas || [];
    let sel = [], erros = 0, errosAqui = 0;
    const feitos = h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "6px", minHeight: "40px" } });
    const banca = h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "6px", marginTop: "10px" } });
    let scr = null;
    const desenhar = () => {
      feitos.replaceChildren(...combos.filter((c) => c.feito).map((c) => h("span.ez-chip.sel", (c.emoji || "✨") + " " + ctx.L(c.resultado))));
      banca.replaceChildren(...pecas.map((p) => h("button.ez-btn" + (sel.includes(p.id) ? ".ok" : ""), {
        style: { fontSize: "16px", whiteSpace: "normal" }, onclick: () => tocar(p),
      }, (p.emoji || "") + " " + ctx.L(p.nome))));
    };
    const tocar = (p) => {
      Audio.play("click");
      if (sel.includes(p.id)) sel = sel.filter((x) => x !== p.id);
      else sel.push(p.id);
      if (sel.length < 2) { desenhar(); return; }
      const [a, b] = sel; sel = [];
      const c = combos.find((k) => !k.feito && ((k.a === a && k.b === b) || (k.a === b && k.b === a)));
      if (c) {
        c.feito = true; errosAqui = 0; Audio.play("coin"); rewardPop({ emoji: c.emoji || "✨" }); desenhar();
        if (combos.every((k) => k.feito)) { Audio.play("ok"); setTimeout(() => { scr.close(); resolve({ ok: true, acertos: combos.length, erros, pontos: fator(erros) }); }, 360); }
        return;
      }
      erros++; errosAqui++;
      desenhar();
      if (errosAqui >= 3) {
        mostrarDica(ctx, no, 3);
        const falta = combos.find((k) => !k.feito);
        if (falta) {
          falta.feito = true; errosAqui = 0;
          const pa = pecas.find((x) => x.id === falta.a), pb = pecas.find((x) => x.id === falta.b);
          toast("✅ " + (pa ? ctx.L(pa.nome) : falta.a) + " + " + (pb ? ctx.L(pb.nome) : falta.b), 3200, true);
          desenhar();
          if (combos.every((k) => k.feito)) setTimeout(() => { scr.close(); resolve({ ok: true, acertos: combos.length, erros, pontos: fator(erros) }); }, 420);
        }
        return;
      }
      mostrarDica(ctx, no, errosAqui);
    };
    desenhar();
    scr = painel({ titulo: "🔬 " + t("qCombine"), enunciado: ctx.L(no.enunciado), corpo: h("div.ez-col", feitos, banca), x: false });
  });
}

export const CHALLENGES = { quiz, coleta, ordenar, encaixar, mecanismo, rota, combinar };

/** Roda o desafio do nó. Tipo desconhecido não derruba o jogo: avisa e deixa passar. */
export function runChallenge(no, ctx) {
  const fn = CHALLENGES[no.desafio];
  if (!fn) {
    console.warn("[quest] desafio desconhecido:", no.desafio);
    return Promise.resolve({ ok: true, acertos: 0, erros: 0, pontos: 0 });
  }
  return fn(no, ctx);
}
