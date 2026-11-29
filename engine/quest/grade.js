// NOTA + CÓDIGO + TELA DE CONCLUSÃO (parte escolar).
//
// nota = 10 × pontos obtidos / pontos possíveis, com `peso` por desafio.
// Acerto na 1ª tentativa = peso cheio · 2ª = 70% · depois = 40% (ver challenges.js).
// O código de 4 dígitos sai de engine/quest/code.js — a MESMA função que a página
// verificar/ usa para ler. Apelido e segredo da turma ficam só em localStorage.
import { h } from "../ui.js";
import { t } from "../i18n.js";
import { shared } from "../storage.js";
import { openFinishScreen } from "../finish.js";
import { grantWin } from "../party.js";
import { gerarCodigo, normDate } from "./code.js";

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
  const data = normDate(new Date());
  const codigo = segredo ? gerarCodigo({ nota, apelido, segredo, data }) : null;

  // nota ≥ 6 conta como grande vitória (libera item do boneco, como nos outros jogos)
  if (nota >= 6) grantWin();

  const linhaNota = h("div.ez-row", { style: { justifyContent: "center", gap: "12px", margin: "10px 0 2px", flexWrap: "wrap" } },
    h("div", { style: { textAlign: "center" } },
      h("div.ez-msg", { style: { margin: 0 } }, t("qNote")),
      h("div", { style: { fontSize: "40px", fontWeight: "800", lineHeight: "1.1" } }, virg(nota))),
    codigo ? h("div", { style: { textAlign: "center" } },
      h("div.ez-msg", { style: { margin: 0 } }, t("qCode")),
      h("div", { style: { fontSize: "40px", fontWeight: "800", letterSpacing: "4px", lineHeight: "1.1" } }, codigo)) : null);

  const semSegredo = codigo ? null : h("p.ez-msg", "ℓ " + t("qNoSecret"));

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
    rows: [linhaNota, semSegredo, cumpridos, rever].filter(Boolean),
    buttons: botoes.length ? botoes : null,
  });
  return scr;
}
