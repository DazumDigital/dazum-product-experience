export const chapterTimes = [0, 0.195, 0.39, 0.61, 0.82] as const;

export function transition(progress: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function sampleDirection(progress: number) {
  const fade = (start: number, end: number) => transition(progress, start, end);
  const temperature = fade(0.671, 0.797);
  return {
    camera: fade(0, 0.159) * (1 - fade(0.167, 0.263)),
    macro: fade(0.06, 0.133) * (1 - fade(0.148, 0.216)),
    detailCamera: fade(0.053, 0.22),
    lift: fade(0.268, 0.412) * (1 - fade(0.815, 0.948)),
    interior: fade(0.329, 0.462) * (1 - fade(0.799, 0.913)),
    dive: fade(0.315, 0.548) * (1 - fade(0.788, 0.926)),
    warm: fade(0.558, 0.653) * (1 - temperature),
    cold: temperature * (1 - fade(0.817, 0.942)),
    closing: fade(0.908, 1),
    modelMix: fade(0.224, 0.309) * (1 - fade(0.952, 0.997)),
  };
}

export type FilmDirection = ReturnType<typeof sampleDirection>;
