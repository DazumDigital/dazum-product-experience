import { referenceEnamel } from "./studio-settings";

export const finishOptions = {
  olive: { label: "Verde militar", color: referenceEnamel.color },
  charcoal: { label: "Grafite conceitual", color: "#353b43" },
  sand: { label: "Areia conceitual", color: "#af9772" },
} as const;

export const productHotspots = [
  {
    id: "lid", short: "Tampa", label: "Tampa Flip Top", text: "A articulação permite levantar a aba para beber.",
    camera: { yaw: -18, zoom: 1.33, rise: 2.6, target: 0.66 },
  },
  {
    id: "rim", short: "Anel", label: "Anel metálico", text: "O anel marca a união entre a tampa e o corpo.",
    camera: { yaw: 24, zoom: 1.26, rise: 0.76, target: 0.58 },
  },
  {
    id: "body", short: "Corpo", label: "Corpo em aço inoxidável", text: "A estrutura de 473 ml usa isolamento a vácuo entre as paredes.",
    camera: { yaw: 0, zoom: 1.14, rise: 0, target: -0.15 },
  },
] as const;

export type Finish = keyof typeof finishOptions;
export type InspectionCamera = { yaw: number; zoom: number; rise: number; target: number };
export type InspectionView = InspectionCamera & { flip: number; color: string };

export const initialCamera: InspectionCamera = { yaw: 0, zoom: 1, rise: 0, target: 0 };
export const initialInspection: InspectionView = { ...initialCamera, flip: 0, color: finishOptions.olive.color };
export const inspectionZoom = { min: 0.82, max: 1.35, step: 0.01 };

export function wrapAngle(yaw: number) {
  return ((yaw % 360) + 360) % 360;
}
