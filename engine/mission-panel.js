// PAINEL DE MISSÃO FIXO — peça genérica do motor (vale para qualquer jogo, aula ou não).
//
// É o painel que funcionava no Apagão (`.sv-goals`), trazido para o motor:
//   · UMA missão por vez, com O QUE FAZER e POR QUÊ;
//   · a lista das missões com ✅ feita / ▶ agora / ⬜ a fazer;
//   · um ✕ que minimiza para a pílula "🚩 Ver missão" (tocar abre de novo);
//   · no celular a lista fica recolhida ("▾ toque para ver a lista") para não cobrir o jogo.
// Nasce desligado: só aparece depois de `painel.mostrar(true)`.
//
//   const painel = createMissionPanel({ topo: () => hudTop.getBoundingClientRect().bottom + 6 });
//   painel.set({ fase: "Trecho 1 de 4", n: 2, total: 8, oque: "Leia as 3 placas", porque: "Para aprender…",
//                passo: { feito: 1, total: 3 }, lista: [{ txt: "Campo sujo", estado: "ok" }, …] });
//   painel.mostrar(true);
import { addStrings, t } from "./i18n.js";

addStrings({
  pt: { mpN: "Missão {a} de {b}", mpNow: "Missão agora", mpWhy: "Por quê: ", mpShow: "Ver missão", mpList: "toque para ver a lista", mpHide: "Esconder" },
  en: { mpN: "Mission {a} of {b}", mpNow: "Mission now", mpWhy: "Why: ", mpShow: "Show mission", mpList: "tap to see the list", mpHide: "Hide" },
  es: { mpN: "Misión {a} de {b}", mpNow: "Misión ahora", mpWhy: "Por qué: ", mpShow: "Ver misión", mpList: "toca para ver la lista", mpHide: "Ocultar" },
});

let cssPosto = false;
function css() {
  if (cssPosto) return; cssPosto = true;
  const st = document.createElement("style");
  st.textContent = `
.ez-mp{position:fixed;left:10px;top:64px;z-index:6;max-width:320px;background:rgba(15,23,42,.86);color:#fff;
 padding:9px 12px 10px;border-radius:14px;font-size:13px;line-height:1.3;display:flex;flex-direction:column;gap:3px;
 pointer-events:auto;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.3)}
.ez-mp.oculto{display:none}
.ez-mp .ph{opacity:.75;text-transform:uppercase;letter-spacing:.4px;font-size:11px;padding-right:26px}
.ez-mp > b{color:#fde047;font-size:13px;padding-right:26px}
.ez-mp .what{font-size:16px;font-weight:700;line-height:1.25}
.ez-mp .passo{display:inline-block;margin-left:6px;background:#fde047;color:#111827;border-radius:999px;padding:0 8px;font-size:13px;font-weight:800;vertical-align:1px}
.ez-mp .why{opacity:.9}
.ez-mp .more{opacity:.65;display:none}
.ez-mp .li{opacity:.85}
.ez-mp .li.ok{opacity:.5}
.ez-mp .li.now{opacity:1;font-weight:700;color:#fde047}
.ez-mp .lista{display:flex;flex-direction:column;gap:1px;border-top:1px solid rgba(255,255,255,.2);padding-top:4px;margin-top:3px}
.ez-mp .x{position:absolute;top:5px;right:5px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(255,255,255,.2);
 color:#fff;font-size:12px;font-weight:700;cursor:pointer;line-height:1}
.ez-mp .chip{display:none;font-weight:700}
.ez-mp.min{padding:6px 12px}
.ez-mp.min > :not(.chip){display:none !important}
.ez-mp.min .chip{display:block}
.ez-mp.pulse{animation:ezmp .9s ease 2}
@keyframes ezmp{50%{box-shadow:0 0 0 5px rgba(253,224,71,.7)}}
@media (max-width:900px),(max-height:500px){
 .ez-mp{max-width:46vw;font-size:11px;padding:6px 9px}
 .ez-mp > b{font-size:11px}
 .ez-mp .what{font-size:13px}
 .ez-mp .why{display:none}
 .ez-mp .lista{display:none}
 .ez-mp .more{display:block}
 .ez-mp.open .why{display:block}
 .ez-mp.open .lista{display:flex}
 .ez-mp.open .more{display:none}
}`;
  document.head.appendChild(st);
}

/**
 * createMissionPanel({ topo, parent })
 *   topo   — número (px) ou () => número: onde o painel começa (embaixo da barra do HUD)
 *   parent — onde pendurar (padrão: body)
 * Devolve { el, set(m), mostrar(v), minimizar(v), dispose() }.
 */
export function createMissionPanel({ topo = 64, parent = document.body } = {}) {
  css();
  const el = document.createElement("div");
  el.className = "ez-mp oculto";
  parent.appendChild(el);
  el.addEventListener("click", () => {
    if (el.classList.contains("min")) el.classList.remove("min");
    else el.classList.toggle("open");
  });
  let atual = null, chave = "";

  function posicionar() {
    const y = typeof topo === "function" ? topo() : topo;
    if (y > 0) el.style.top = y + "px";
  }
  function mk(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function desenhar() {
    const m = atual;
    el.replaceChildren();
    if (!m) return;
    if (m.fase) el.appendChild(mk("small", "ph", m.fase));
    el.appendChild(mk("b", null, "🚩 " + (m.n && m.total ? t("mpN", { a: m.n, b: m.total }) : t("mpNow"))));
    const what = mk("div", "what", m.oque || "");
    if (m.passo && m.passo.total > 1) what.appendChild(mk("span", "passo", `${m.passo.feito}/${m.passo.total}`));
    el.appendChild(what);
    if (m.porque) el.appendChild(mk("small", "why", "💡 " + t("mpWhy") + m.porque));
    if (m.lista && m.lista.length) {
      el.appendChild(mk("small", "more", "▾ " + t("mpList")));
      const ls = mk("div", "lista");
      m.lista.forEach((it, i) => {
        const ic = it.estado === "ok" ? "✅ " : it.estado === "agora" ? "▶ " : "⬜ ";
        ls.appendChild(mk("div", "li" + (it.estado === "ok" ? " ok" : it.estado === "agora" ? " now" : ""), ic + (i + 1) + ". " + it.txt));
      });
      el.appendChild(ls);
    }
    const x = mk("button", "x", "✕"); x.title = t("mpHide");
    x.addEventListener("click", (e) => { e.stopPropagation(); el.classList.add("min"); });
    el.appendChild(x);
    el.appendChild(mk("span", "chip", "🚩 " + t("mpShow")));
    posicionar();
  }

  const api = {
    el,
    /** set({ fase, n, total, oque, porque, passo:{feito,total}, lista:[{txt, estado:"ok"|"agora"|"falta"}], id }) */
    set(m) {
      const nova = m && (m.id ?? m.oque) !== chave;
      atual = m || null;
      if (nova) {
        chave = m.id ?? m.oque;
        // missão nova: abre de novo (se estava minimizado) e pisca para chamar o olho
        el.classList.remove("min", "open", "pulse"); void el.offsetWidth; el.classList.add("pulse");
      }
      desenhar();
      return api;
    },
    mostrar(v = true) { el.classList.toggle("oculto", !v); if (v) posicionar(); return api; },
    minimizar(v = true) { el.classList.toggle("min", !!v); return api; },
    get missao() { return atual; },
    redesenhar() { desenhar(); return api; },
    dispose() { el.remove(); },
  };
  return api;
}
