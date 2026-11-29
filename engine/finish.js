// TELA DE COMEMORAÇÃO FINAL — peça genérica do motor.
//
// Confete + moedas ganhas na partida + total da carteira + colecionáveis novos +
// as linhas que o jogo quiser acrescentar (no escolar: nota e código).
// Ao ABRIR, grava no perfil local do jogador (engine/profile.js).
// Nasce desligada: só aparece se o jogo chamar.
import { h, screen } from "./ui.js";
import { t } from "./i18n.js";
import { celebrate } from "./party.js";
import { addCoins, recordGame, walletCoins, getNick } from "./profile.js";
import { Audio } from "./audio.js";

/**
 * openFinishScreen({
 *   gameId, icon, title, subtitle,
 *   coins,            // moedas ganhas NESTA partida
 *   collectibles,     // [{ id, emoji, nome }] conquistados nesta partida
 *   nota,             // opcional (escolar) — vai para o perfil
 *   rows,             // [nó, ...] linhas extras no meio da tela (nota, código, erros…)
 *   buttons,          // [nó, ...] botões do fim (padrão: só Fechar)
 *   onClose, record   // record:false não grava no perfil
 * })
 */
export function openFinishScreen(o = {}) {
  const {
    gameId = "", icon = "🏆", title = "", subtitle = "",
    coins = 0, collectibles = [], nota = null, rows = [], buttons = null,
    onClose, record = true, big = true, festaMs,
  } = o;

  // grava no perfil ANTES de desenhar (a tela mostra o total já atualizado)
  let total = walletCoins();
  if (record && gameId) {
    recordGame(gameId, { nota, moedas: coins, colecionaveis: collectibles.map((c) => c.id), concluido: true });
    total = walletCoins();
  } else if (record && coins) {
    total = addCoins(coins);
  }

  const party = celebrate({ big, ms: festaMs });   // festaMs: festa curta (ex.: tela que vai virar print)
  Audio.play("win");

  const nick = getNick();
  const cards = collectibles.length
    ? h("div.ez-row", { style: { flexWrap: "wrap", justifyContent: "center", gap: "6px" } },
        ...collectibles.map((c) => h("span.ez-chip.sel", (c.emoji || "⭐") + " " + (c.nome || c.id))))
    : null;

  let scr = null;
  const close = () => { party.stop(); scr.close(); };
  scr = screen([
    h("h2", icon + " " + (title || "🎉")),
    subtitle ? h("p", subtitle) : null,
    nick ? h("p.ez-msg", { style: { margin: "0 0 6px" } }, "🧍 " + nick) : null,
    ...rows.filter(Boolean),
    h("div.ez-row", { style: { justifyContent: "center", gap: "10px", marginTop: "8px" } },
      h("span.ez-pill", "🪙 +" + coins),
      h("span.ez-pill", "👛 " + total)),
    cards ? h("h3", { style: { marginBottom: "4px" } }, "🃏") : null,
    cards,
    h("div.ez-col", { style: { marginTop: "14px" } },
      ...(buttons && buttons.length ? buttons : [h("button.ez-btn.ok.wide", { "data-k": "next", onclick: close }, t("close"))])),
  ].filter(Boolean), { dim: true, x: close, onClose });
  scr.party = party;
  const base = scr.close;
  scr.close = () => { party.stop(); base(); };
  return scr;
}
