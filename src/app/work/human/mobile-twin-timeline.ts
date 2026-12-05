export const SCENES = [
  { start: 0, end: 5, poster: "twin-model", label: "Your biological twin." },
  { start: 5, end: 14, poster: "twin-lung", label: "Stage IV lung cancer" },
  { start: 14, end: 14, poster: "twin-lung", label: "Treatment simulations" },
  { start: 14, end: 20, poster: "twin-heart", label: "We consider the whole." },
  { start: 20, end: 20, poster: "twin-heart", label: "Scenario set aside." },
  { start: 20, end: 25, poster: "twin-candidates", label: "Parallel simulations" },
  { start: 25, end: 37, poster: "twin-life", label: "Beyond the model, your life." },
] as const;

export const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Entry transitions finish at the reading line; each image then holds for its copy. */
export function sampleTwinScroll(scroll: number, chapterEnds: number[], distance: number) {
  let active = 0;
  chapterEnds.forEach((end, index) => {
    if (scroll >= end - distance) active = index;
  });
  active = Math.min(active, SCENES.length - 1);
  const progress = clamp((scroll - (chapterEnds[active] - distance)) / distance);
  const eased = progress * progress * (3 - 2 * progress);
  const scene = SCENES[active];
  return { active, time: scene.start + (scene.end - scene.start) * eased };
}
