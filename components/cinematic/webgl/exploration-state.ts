import { referenceEnamel, studioDefaults, type StudioSettings } from "./studio-settings";

export const finishOptions = {
  olive: { label: "Verde militar", color: referenceEnamel.color },
  charcoal: { label: "Grafite conceitual", color: "#353b43" },
  sand: { label: "Areia conceitual", color: "#af9772" },
} as const;

export const productHotspots = [
  { id: "lid", label: "Tampa Flip Top", text: "A tampa pode ser movida pela articulação nesta vista conceitual." },
  { id: "rim", label: "Anel metálico", text: "O anel marca a união entre a tampa e o corpo." },
  { id: "body", label: "Corpo em aço inoxidável", text: "A estrutura de 473 ml usa isolamento a vácuo entre as paredes." },
] as const;

type Finish = keyof typeof finishOptions;
export type ExploratoryPose = { yaw: number; lidOpen: boolean; finish: Finish };

let pose: ExploratoryPose | null = null;
const listeners = new Set<() => void>();

export function readExploration() { return pose; }
export function readServerExploration() { return null; }

export function setExploration(value: ExploratoryPose | null) {
  if (pose === value) return;
  pose = value;
  for (const listener of listeners) listener();
}

export function subscribeExploration(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function studioFromExploration(value: ExploratoryPose): StudioSettings {
  return {
    ...studioDefaults,
    rotateY: value.yaw,
    color: finishOptions[value.finish].color,
    lift: 0,
    cut: 0,
    warm: 0,
    cold: 0,
    flip: value.lidOpen ? 105 : 0,
  };
}
