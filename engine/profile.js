// PERFIL LOCAL DO JOGADOR — peça genérica do motor (vale para todo jogo, aula ou não).
//
// Fica só no aparelho (localStorage via `shared`, que já envolve tudo em try/catch).
// NADA sai do aparelho: sem login, sem servidor, sem dado pessoal além do apelido
// que a criança escolhe (ECA Digital / LGPD art. 14 — ver privacidade.html).
//
//   const p = getProfile();                       // { apelido, moedas, jogos: {...} }
//   addCoins(10);                                 // carteira única entre os jogos
//   recordGame("cerrado", { nota: 8.5, moedas: 40, colecionaveis: ["ipe"], concluido: true });
import { shared } from "./storage.js";

const KEY = "perfil";
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);

/** Perfil completo (sempre devolve um objeto válido, mesmo sem nada salvo). */
export function getProfile() {
  const p = shared.getJSON(KEY, null) || {};
  return {
    apelido: typeof p.apelido === "string" ? p.apelido : "",
    moedas: Math.max(0, Math.floor(num(p.moedas))),
    jogos: p.jogos && typeof p.jogos === "object" ? p.jogos : {},
  };
}
function save(p) { shared.setJSON(KEY, p); return p; }

export function setNick(apelido) { const p = getProfile(); p.apelido = String(apelido || "").slice(0, 14); return save(p); }
export function getNick() { return getProfile().apelido; }

/** Carteira única: as moedas valem em todos os jogos (mesma origem). */
export function walletCoins() { return getProfile().moedas; }
export function addCoins(n) {
  const p = getProfile();
  p.moedas = Math.max(0, p.moedas + Math.floor(num(n)));
  save(p);
  return p.moedas;
}

/**
 * Guarda o resultado de uma partida.
 * recordGame(gameId, { nota, moedas, colecionaveis:[ids], concluido, data })
 * Soma as moedas na carteira, junta os colecionáveis sem repetir e guarda
 * última e melhor nota. Devolve o registro daquele jogo.
 */
export function recordGame(gameId, { nota = null, moedas = 0, colecionaveis = [], concluido = true, data } = {}) {
  const p = getProfile();
  const g = p.jogos[gameId] || { concluido: false, vezes: 0, colecionaveis: [] };
  g.vezes = Math.floor(num(g.vezes)) + 1;
  g.concluido = g.concluido || !!concluido;
  g.data = data || new Date().toISOString().slice(0, 10);
  if (nota !== null && Number.isFinite(+nota)) {
    g.ultimaNota = +nota;
    g.melhorNota = Math.max(num(g.melhorNota, -1), +nota);
  }
  g.moedas = Math.floor(num(g.moedas)) + Math.floor(num(moedas));
  const set = new Set(Array.isArray(g.colecionaveis) ? g.colecionaveis : []);
  for (const c of colecionaveis || []) set.add(c);
  g.colecionaveis = [...set];
  p.jogos[gameId] = g;
  p.moedas = Math.max(0, p.moedas + Math.floor(num(moedas)));
  save(p);
  return g;
}

/** O que já foi feito neste jogo (ou null). */
export function gameRecord(gameId) { return getProfile().jogos[gameId] || null; }
/** Apaga o perfil (botão de limpar dados; nenhum jogo chama sozinho). */
export function clearProfile() { shared.del(KEY); }
