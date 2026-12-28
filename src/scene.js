import { chapterFor } from "./data.js";

export function sceneMarkup(completed) {
  const stage = chapterFor(completed);
  return `<img class="story-art" src="${stage.art}" alt="${stage.label} ${stage.title}" />`;
}
