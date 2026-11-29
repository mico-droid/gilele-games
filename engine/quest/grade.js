// NOTA + CÓDIGO + TELA DE CONCLUSÃO (parte escolar).
//
// nota = 10 × pontos obtidos / pontos possíveis, com `peso` por desafio.
// Acerto na 1ª tentativa = peso cheio · 2ª = 70% · depois = 40% (ver challenges.js).
// O código de 5 dígitos sai de engine/quest/code.js — a MESMA função que a página
// verificar/ usa para ler. Apelido e segredo da turma ficam só em localStorage.
import { h, toast } from "../ui.js";
import { t } from "../i18n.js";
import { shared } from "../storage.js";
import { openFinishScreen } from "../finish.js";
import { grantWin } from "../party.js";
import { gerarCodigo } from "./code.js";

export { gerarCodigo, lerCodigo, normDate, hashH } from "./code.js";

const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const virg = (n) => n.toFixed(1).replace(".", ",");

/** Boletim da partida: soma pontos com peso e guarda o que a criança errou. */
export function createGrade() {
  const itens = [];
  const api = {
    itens,
    /** add(no, resultado) — `no` é o nó do desafio, `resultado` o que o desafio devolveu. */
    add(no, res) {
      const peso = Math.max(0, num(no.peso, 1));
      itens.push({ id: no.id || no.desafio, obj: no.obj, desafio: no.desafio, peso, res, no });
      return api;
    },
    get possiveis() { return itens.reduce((s, i) => s + i.peso, 0); },
    get obtidos() { return itens.reduce((s, i) => s + i.peso * num(i.res && i.res.pontos, 0), 0); },
    get erros() { return itens.reduce((s, i) => s + num(i.res && i.res.erros, 0), 0); },
    /** Nota de 0 a 10 com uma casa decimal. */
    get nota() {
      const p = api.possiveis;
      if (!p) return 0;
      return Math.round((10 * api.obtidos / p) * 10) / 10;
    },
    /** Os desafios em que a criança errou, para explicar na conclusão. */
    get aRever() { return itens.filter((i) => num(i.res && i.res.erros, 0) > 0); },
  };
  return api;
}

// ---------------------------------------------------------------- apelido e segredo da turma
const K_NICK = "qApelido", K_SEC = "qSegredo";
export const getApelido = () => shared.get(K_NICK, "") || "";
export const setApelido = (v) => shared.set(K_NICK, String(v || "").slice(0, 14));
export const getSegredo = () => shared.get(K_SEC, "") || "";
export const setSegredo = (v) => shared.set(K_SEC, String(v || "").slice(0, 32));

/**
 * TELA DE CONCLUSÃO escolar, montada sobre a comemoração genérica do motor.
 * openConclusao({ gameId, titulo, grade, album, moedas, apelido, segredo, objetivos, L, onRefazer, onMenu })
 */
export function openConclusao(o = {}) {
  const { gameId, titulo = "", grade, album, moedas = 0, objetivos = [], L = (x) => x, onRefazer, onMenu } = o;
  const apelido = o.apelido || getApelido();
  const segredo = o.segredo || getSegredo();
  const nota = grade ? grade.nota : 0;
  const codigo = segredo ? gerarCodigo({ nota, apelido, segredo, jogo: gameId }) : null;

  // nota ≥ 6 conta como grande vitória (libera item do boneco, como nos outros jogos)
  if (nota >= 6) grantWin();

  // Nota e código em CAIXAS separadas (teste de 29/11/2026: no celular "5,2" e "1431" grudavam e
  // pareciam um número só). O código fica numa pílula escura, com rótulo próprio.
  const caixa = (rot, val, extra) => h("div", { style: Object.assign({ textAlign: "center", padding: "6px 14px", borderRadius: "14px", minWidth: "110px" }, extra) },
    h("div.ez-msg", { style: { margin: 0, fontWeight: "700" } }, rot),
    h("div", { style: { fontSize: "36px", fontWeight: "800", lineHeight: "1.15" } }, val));
  const linhaNota = h("div.ez-row", { style: { justifyContent: "center", gap: "14px", margin: "10px 0 2px", flexWrap: "wrap" } },
    caixa(t("qNote"), virg(nota), { background: "rgba(34,197,94,.14)", border: "2px solid rgba(34,197,94,.5)" }),
    codigo ? caixa("🔑 " + t("qCode"), codigo, { background: "#0F2A3D", color: "#fff", letterSpacing: "3px", fontFamily: "ui-monospace, monospace" }) : null);

  const semSegredo = codigo ? null : h("p.ez-msg", "ℓ " + t("qNoSecret"));

  // PROVA PARA A PROFESSORA (vale para todos os jogos da Série Escolar, pedido do dono em 29/11/2026):
  // só aparece quando a partida foi feita com código de sala. O aluno tira print OU manda o link,
  // que abre a Área dos Professores já na conferência (verificar/?sala=…&apelido=…&cod=…&nota=…).
  // A página NÃO confia na nota do link: ela recalcula a partir do código e compara.
  const linkProva = codigo ? linkConferencia({ gameId, apelido, segredo, codigo, nota }) : "";
  const prova = codigo ? h("div", { style: { margin: "10px 0 2px", padding: "10px 12px", borderRadius: "12px", background: "rgba(232,163,61,.14)", border: "1px solid rgba(232,163,61,.5)", textAlign: "left" } },
    h("h3", { style: { margin: "0 0 4px" } }, t("qProof")),
    h("p.ez-msg", { style: { margin: "0 0 8px", textAlign: "left" } }, t("qProofWhy")),
    h("div.ez-row", { style: { gap: "8px", flexWrap: "wrap" } },
      h("button.ez-btn.ok", { style: { flex: "2 1 180px" }, onclick: () => enviarProva(linkProva, false) }, t("qProofBtn")),
      h("button.ez-btn", { style: { flex: "1 1 110px", background: "#22c55e", color: "#052e16" }, onclick: () => enviarProva(linkProva, true) }, t("qProofZap")))) : null;

  const cumpridos = objetivos.length
    ? h("div", h("h3", { style: { marginBottom: "2px" } }, "🎯 " + t("qLearned")),
        h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "5px" } },
          ...objetivos.map((ob) => h("span.ez-chip.sel", { style: { whiteSpace: "normal", fontSize: "13px" } }, "✓ " + L(ob.descricao || ob.desc)))))
    : null;

  const rever = grade && grade.aRever.length
    ? h("div", h("h3", { style: { marginBottom: "2px" } }, "📚 " + t("qReview")),
        ...grade.aRever.map((i) => h("p.ez-msg", { style: { margin: "2px 0", textAlign: "left" } },
          "• " + (L(i.no.enunciado) || i.desafio) + " — " + (L((i.no.dicas || [])[0]) || t("qReviewGen")))))
    : null;

  const botoes = [
    onRefazer ? h("button.ez-btn.wide", { onclick: () => { scr.close(); onRefazer(); } }, "↺ " + t("qAgain")) : null,
    onMenu ? h("button.ez-btn.gray.wide", { style: { marginTop: "8px" }, onclick: () => { scr.close(); onMenu(); } }, t("exitMenu")) : null,
  ].filter(Boolean);

  const scr = openFinishScreen({
    gameId, icon: "🏁", title: titulo || t("qDone"), subtitle: t("qDoneSub"),
    coins: moedas, collectibles: album ? album.paraFinal() : [], nota,
    festaMs: codigo ? 3000 : undefined,   // com código: confete some logo para o print sair limpo
    rows: [linhaNota, semSegredo, prova, cumpridos, rever].filter(Boolean),
    buttons: botoes.length ? botoes : null,
  });
  return scr;
}

/** Link que abre a conferência na Área dos Professores (verificar/), relativo ao jogo (games/<id>/). */
export function linkConferencia({ gameId, apelido, segredo, codigo, nota }) {
  const u = new URL("../../verificar/", location.href);
  u.search = new URLSearchParams({ sala: segredo || "", apelido: apelido || "", cod: codigo || "", nota: String(nota ?? ""), jogo: gameId || "" }).toString();
  u.hash = "notas";
  return u.href;
}

/** Compartilha (menu do celular) → senão copia; `zap` abre o WhatsApp com a mensagem pronta. */
async function enviarProva(url, zap) {
  const msg = t("qProofMsg");
  if (zap) { window.open("https://wa.me/?text=" + encodeURIComponent(msg + "\n" + url), "_blank", "noopener"); return; }
  try { if (navigator.share) { await navigator.share({ title: msg, text: msg, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(msg + "\n" + url); toast(t("qProofCopied"), 3200); }
  catch (e) { prompt(t("qProofCopied"), url); }
}
