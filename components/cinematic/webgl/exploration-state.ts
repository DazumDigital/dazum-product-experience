import { referenceEnamel } from "./studio-settings";

export const finishOptions = {
  olive: { label: "Verde militar", color: referenceEnamel.color },
  charcoal: { label: "Grafite conceitual", color: "#353b43" },
  sand: { label: "Areia conceitual", color: "#af9772" },
} as const;

export const productHotspots = [
  { id: "lid", short: "Tampa", label: "Tampa Flip Top", text: "A tampa pode ser movida pela articulação nesta vista conceitual." },
  { id: "rim", short: "Anel", label: "Anel metálico", text: "O anel marca a união entre a tampa e o corpo." },
  { id: "body", short: "Corpo", label: "Corpo em aço inoxidável", text: "A estrutura de 473 ml usa isolamento a vácuo entre as paredes." },
] as const;

export type Finish = keyof typeof finishOptions;
export type InspectionView = { yaw: number; zoom: number; rise: number; flip: number; color: string };

export const initialInspection: InspectionView = { yaw: 0, zoom: 1, rise: 0, flip: 0, color: finishOptions.olive.color };
export const inspectionZoom = { min: 0.82, max: 1.35, step: 0.01 };

export function wrapAngle(yaw: number) {
  return ((yaw % 360) + 360) % 360;
}
