export const referenceEnamel = { color: "#47543b", roughness: 0.55, metalness: 0.08 };

export const studioDefaults = {
  cameraX: 0, cameraY: 0, cameraZ: 0, pitch: 0, yaw: 0, roll: 0,
  zoom: 1, fov: 0, targetX: 0, targetY: 0, targetZ: 0, dolly: 0, orbit: 0,
  key: 1, fill: 1, rim: 1, kelvin: 6500, ambient: 1, reflections: 1, exposure: 1.03, shadows: true,
  x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0,
  lift: -1, spread: 0, flip: 0, cut: -1, warm: -1, cold: -1,
  ...referenceEnamel,
};

export type StudioSettings = typeof studioDefaults;
type StudioNumericKey = { [Key in keyof StudioSettings]: StudioSettings[Key] extends number ? Key : never }[keyof StudioSettings];
type StudioSlider = readonly [StudioNumericKey, string, number, number, number];

export const studioGroups = [
  { title: "Câmera", sliders: [
    ["cameraX", "Posição X", -2, 2, 0.01], ["cameraY", "Posição Y", -2, 2, 0.01], ["cameraZ", "Posição Z", -2, 2, 0.01],
    ["pitch", "Rotação X (°)", -25, 25, 0.5], ["yaw", "Rotação Y (°)", -25, 25, 0.5], ["roll", "Rotação Z (°)", -25, 25, 0.5],
    ["zoom", "Zoom", 0.65, 1.55, 0.01], ["fov", "Campo de visão (Δ°)", -12, 16, 0.5],
    ["targetX", "Ponto de interesse X", -1, 1, 0.01], ["targetY", "Ponto de interesse Y", -1, 1, 0.01],
    ["targetZ", "Ponto de interesse Z", -1, 1, 0.01], ["dolly", "Distância", -2.5, 3, 0.01], ["orbit", "Órbita (°)", -95, 95, 1],
  ] },
  { title: "Iluminação", sliders: [
    ["key", "Luz principal", 0, 2.5, 0.01], ["fill", "Preenchimento", 0, 2.5, 0.01], ["rim", "Contraluz", 0, 2.5, 0.01],
    ["kelvin", "Temperatura (K)", 2700, 10000, 50], ["ambient", "Luz ambiental", 0, 2, 0.01],
    ["reflections", "Intensidade dos reflexos", 0, 2, 0.01], ["exposure", "Exposição", 0.3, 2, 0.01],
    ["warm", "Ambiente quente", -1, 1, 0.01], ["cold", "Ambiente frio", -1, 1, 0.01],
  ] },
  { title: "Produto", sliders: [
    ["x", "Posição X", -1, 1, 0.01], ["y", "Posição Y", -1, 1, 0.01], ["z", "Posição Z", -1, 1, 0.01],
    ["rotateX", "Inclinação X (°)", -45, 45, 0.5], ["rotateY", "Rotação Y (°)", -180, 180, 1], ["rotateZ", "Inclinação Z (°)", -45, 45, 0.5],
    ["lift", "Separação da tampa", -1, 1, 0.01], ["spread", "Desmontagem lateral", 0, 1, 0.01],
    ["flip", "Abertura Flip Top (°)", 0, 120, 1], ["cut", "Corte interno", -1, 1, 0.01],
  ] },
  { title: "Materiais", sliders: [
    ["roughness", "Rugosidade", 0.05, 1, 0.01], ["metalness", "Metalness", 0, 1, 0.01],
  ] },
] as const satisfies readonly { title: string; sliders: readonly StudioSlider[] }[];

export const studioPresets = {
  "Studio Neutral": {},
  "Dark Premium": { key: 0.62, fill: 0.54, rim: 1.62, ambient: 0.72, exposure: 0.85 },
  "Warm Experience": { kelvin: 4200, lift: 1, cut: 1, warm: 1, cold: 0 },
  "Cold Experience": { kelvin: 8300, lift: 1, cut: 1, warm: 0, cold: 1 },
  "Exploded View": { lift: 1, cut: 0, spread: 0.62, flip: 35, orbit: 15, cameraY: 0.27 },
  "Internal View": { lift: 1, cut: 1, warm: 0, cold: 0, dolly: -0.52, targetY: 0.17 },
} satisfies Record<string, Partial<StudioSettings>>;

let settings: StudioSettings | null = null;
const listeners = new Set<(value: StudioSettings | null) => void>();

export function readStudioSettings() { return settings; }

export function publishStudioSettings(value: StudioSettings | null) {
  settings = value;
  for (const listener of listeners) listener(value);
}

export function subscribeStudioSettings(listener: (value: StudioSettings | null) => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
