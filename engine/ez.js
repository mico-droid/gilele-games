// Gilelê Engine — entry point. Import what you need:
//   import { THREE, createWorld, createPhysics, createBody, Character, ... } from "../../engine/ez.js";
import * as THREE from "./three.js";
export { THREE };
export const VERSION = "0.8.2";
export * from "./core.js";
export * from "./storage.js";
export * from "./i18n.js";
export * from "./physics.js";
export * from "./input.js";
export * from "./words.js";
export * from "./camera.js";
export * from "./avatar.js";
export * from "./audio.js";
export * from "./net.js";
export * from "./ui.js";
export * from "./pwa.js";
export * from "./analytics.js";
export * from "./props.js";
export * from "./scenery.js";
export * from "./player.js";
export * from "./vehicle.js";
export * from "./road.js";
export * from "./traffic.js";
export * from "./throw.js";
export * from "./unlocks.js";
export * from "./party.js";
// Peças genéricas novas (26/11/2026) — todas desligadas por padrão:
export * from "./npc.js";        // bots com papel, figurantes, conversa com frases prontas
export * from "./pickups.js";    // objetos para encontrar e colecionáveis
export * from "./profile.js";    // perfil local do jogador (moedas, jogos, notas)
export * from "./finish.js";     // tela de comemoração final
export * from "./guide.js";      // caixinha da missão sobre a cabeça + seta + facho de luz
export * from "./mission-panel.js"; // painel fixo de missão (o que fazer, por quê, lista ✅/▶/⬜)
export * from "./corridor.js";   // fecha o mundo aberto num corredor com clareiras e cerca viva
export * from "./victory.js";    // pose de vitória: força, cara de brava, aura amarela, cabelo piscando, câmera girando
