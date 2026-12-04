export function transition(progress: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function sampleDirection(progress: number) {
  const fade = (start: number, end: number) => transition(progress, start, end);
  const approach = fade(0.018, 0.17);
  const lift = fade(0.138, 0.306) * (1 - fade(0.792, 0.887));
  const spread = fade(0.262, 0.414) * (1 - fade(0.735, 0.827));
  const underside = fade(0.244, 0.377) * (1 - fade(0.462, 0.586));
  const interior = fade(0.584, 0.647) * (1 - fade(0.737, 0.821));
  const dive = fade(0.56, 0.671) * (1 - fade(0.741, 0.854));
  const temperature = fade(0.647, 0.702);
  const closing = fade(0.747, 0.887);
  const demo = fade(0.882, 0.944);
  const flipOpening = fade(0.923, 0.981);
  const explodedFraming = fade(0.247, 0.422) * (1 - fade(0.585, 0.729));

  return {
    macro: demo,
    detailCamera: demo * 0.64,
    lift,
    spread,
    underside,
    interior,
    dive,
    warm: interior * (1 - temperature) * 0.76,
    cold: interior * temperature * 0.89,
    closing,
    orbit: 0.065 + approach * 0.215 - spread * 0.16 + underside * 0.18 + dive * 0.39 + demo * 0.37,
    elevation: 0.115 + approach * 0.37 + lift * 0.39 - underside * 0.36 + dive * 0.64 + demo * 2.24 + flipOpening * 0.82,
    distance: 6.89 - approach * 0.18 + lift * 0.43 + spread * 0.83 + dive * 0.1 + explodedFraming * 0.32 - demo * 0.39,
    targetX: spread * 0.25 + demo * 0.03,
    targetY: 0.038 + lift * 0.29 + spread * 0.23 + underside * 0.105 - dive * 0.04 + demo * 0.40,
    flip: flipOpening * 102,
    partLabels: fade(0.428, 0.468) * (1 - fade(0.548, 0.582)),
    sectionLabels: fade(0.628, 0.667) * (1 - fade(0.723, 0.756)),
  };
}

export type FilmDirection = ReturnType<typeof sampleDirection>;
