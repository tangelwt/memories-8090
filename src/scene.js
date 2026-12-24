import { sceneFor } from "./data.js";

export function sceneMarkup(completed) {
  const stage = sceneFor(completed);
  return `<img class="scene-art" src="${stage.art}" alt="${stage.title}" />`;
}
