// Expedição ao Cerrado — 2ª série infantil · Ciências + localização espacial.
// Todo o conteúdo escolar está no trilha.json; o cenário do tema, no scene.js.
// Trocar a matéria da semana = editar o JSON. Nada de código.
import { runQuest } from "../../engine/quest.js";
import { PROPS, buildTerrain } from "./scene.js";

runQuest({
  gameId: "cerrado",
  url: "./trilha.json",
  props: PROPS,
  terrain: buildTerrain,
  icon: "🌿",
});
