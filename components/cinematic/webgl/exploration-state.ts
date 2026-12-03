import { referenceEnamel } from "./studio-settings";

export const finishOptions = {
  olive: { label: "Verde militar", color: referenceEnamel.color },
  charcoal: { label: "Grafite conceitual", color: "#353b43" },
  sand: { label: "Areia conceitual", color: "#af9772" },
} as const;

export const productHotspots = [
  {
    id: "lid", short: "Tampa", label: "Tampa Flip Top", text: "A aba articulada dá acesso à abertura para beber.",
    camera: { yaw: -18, zoom: 1.28, elevation: 49, target: 0.32 },
  },
  {
    id: "rim", short: "Aro", label: "Aro metálico", text: "O aro marca a união entre a tampa e o corpo.",
    camera: { yaw: 24, zoom: 1.22, elevation: 22, target: 0.22 },
  },
  {
    id: "body", short: "Corpo", label: "Corpo em aço inoxidável", text: "A estrutura de 473 ml usa isolamento a vácuo entre as paredes.",
    camera: { yaw: 0, zoom: 1.16, elevation: 8, target: 0 },
  },
  {
    id: "base", short: "Base", label: "Base da garrafa", text: "O anel preto contorna o rebaixo verde com as marcações da garrafa.",
    camera: { yaw: 0, zoom: 1.3, elevation: -77, target: -0.32 },
  },
] as const;

export type Finish = keyof typeof finishOptions;
export type InspectionCamera = { yaw: number; zoom: number; elevation: number; target: number };
export type InspectionView = InspectionCamera & { flip: number; color: string };

export const inspectionOrbit = { radius: Math.hypot(8.1, 1.92), min: -83, max: 83 };
export const initialCamera: InspectionCamera = { yaw: 0, zoom: 1, elevation: Math.atan2(1.92, 8.1) * 180 / Math.PI, target: 0 };
export const initialInspection: InspectionView = { ...initialCamera, flip: 0, color: finishOptions.olive.color };
export const inspectionZoom = { min: 0.82, max: 1.35, step: 0.01 };

export function wrapAngle(yaw: number) {
  return ((yaw % 360) + 360) % 360;
}
