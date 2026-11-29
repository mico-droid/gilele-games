// ÁLBUM DA MATÉRIA — colecionável e, ao mesmo tempo, o resumo do que a criança aprendeu.
// Cada descoberta vira uma carta: emoji, nome e UM fato curto.
// O mesmo módulo serve bicho do Cerrado, deus egípcio, elemento químico e organela.
import { h, screen } from "../ui.js";
import { t } from "../i18n.js";
import { shared } from "../storage.js";
import { Audio } from "../audio.js";

/**
 * createAlbum(gameId, cartas, L)
 *  cartas: a lista `album` do trilha.json
 *  L: função que traduz um texto {pt,en,es} do JSON
 * As cartas conquistadas ficam no aparelho (por jogo), então o álbum cresce entre partidas.
 */
export function createAlbum(gameId, cartas = [], L = (x) => x) {
  const KEY = "album:" + gameId;
  const byId = new Map(cartas.map((c) => [c.id, c]));
  let guardadas = new Set(shared.getJSON(KEY, []) || []);
  const novas = [];      // conquistadas NESTA partida

  const api = {
    cartas, byId,
    /** Ganha uma carta. Devolve a carta se for nova nesta partida, senão null. */
    ganhar(id) {
      const c = byId.get(id);
      if (!c) return null;
      if (novas.some((n) => n.id === id)) return null;
      novas.push(c);
      guardadas.add(id);
      shared.setJSON(KEY, [...guardadas]);
      return c;
    },
    tem(id) { return guardadas.has(id); },
    get novas() { return novas.slice(); },
    get total() { return cartas.length; },
    get quantas() { return guardadas.size; },
    /** As cartas desta partida no formato que a tela final espera. */
    paraFinal() { return novas.map((c) => ({ id: c.id, emoji: c.emoji || "⭐", nome: L(c.nome) })); },
    /** Abre o álbum. Carta não conquistada aparece com ❓. */
    abrir({ onClose } = {}) {
      const grid = h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "8px" } },
        ...cartas.map((c) => {
          const got = guardadas.has(c.id);
          return h("div" + (got ? ".ez-chip.sel" : ".ez-chip"), {
            style: { flexDirection: "column", alignItems: "center", padding: "8px 10px", maxWidth: "150px", whiteSpace: "normal", opacity: got ? 1 : 0.45 },
            onclick: () => { if (got) { Audio.play("click"); api.verCarta(c); } },
          },
            h("div", { style: { fontSize: "30px" } }, got ? (c.emoji || "⭐") : "❓"),
            h("b", { style: { fontSize: "13px" } }, got ? L(c.nome) : "???"));
        }));
      const scr = screen([
        h("h2", "🃏 " + t("qAlbum")),
        h("p.ez-msg", t("qAlbumN", { a: guardadas.size, b: cartas.length })),
        grid,
        h("button.ez-btn.ok.wide", { style: { marginTop: "14px" }, "data-k": "next", onclick: () => scr.close() }, t("close")),
      ], { dim: true, x: true, onClose });
      return scr;
    },
    /** Uma carta em tamanho grande (emoji + nome + 1 fato). */
    verCarta(c) {
      const scr = screen([
        h("div", { style: { fontSize: "64px", textAlign: "center" } }, c.emoji || "⭐"),
        h("h2", { style: { textAlign: "center" } }, L(c.nome)),
        h("p", { style: { textAlign: "center" } }, L(c.fato)),
        h("button.ez-btn.ok.wide", { style: { marginTop: "10px" }, "data-k": "next", onclick: () => scr.close() }, t("close")),
      ], { dim: true, x: true });
      return scr;
    },
  };
  return api;
}
