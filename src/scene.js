import { chapterFor } from "./data.js";

export function sceneMarkup(completed) {
  const stage = chapterFor(completed);
  return `<img class="scene-art" src="${stage.art}" alt="${stage.label} ${stage.title}" />`;
}
