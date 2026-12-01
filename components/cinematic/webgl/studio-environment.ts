import * as THREE from "three";

export function createStudioEnvironment(renderer: THREE.WebGLRenderer) {
  // The reflection map contains broad studio lights, without high-frequency image detail.
  const width = 128;
  const height = width / 2;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      const key = Math.exp(-((u - 0.28) ** 2 * 105 + (v - 0.64) ** 2 * 24));
      const rim = Math.exp(-((u - 0.75) ** 2 * 165 + (v - 0.58) ** 2 * 35));
      const ceiling = Math.exp(-((v - 0.86) ** 2 * 100));
      const value = Math.min(255, 9 + 26 * v + key * 184 + rim * 147 + ceiling * 61);
      data.set([value, value * 0.98, value * 0.89, 255], (y * width + x) * 4);
    }
  }

  const panorama = new THREE.DataTexture(data, width, height);
  panorama.mapping = THREE.EquirectangularReflectionMapping;
  panorama.minFilter = panorama.magFilter = THREE.LinearFilter;
  panorama.needsUpdate = true;
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromEquirectangular(panorama);
  generator.dispose();
  panorama.dispose();
  return environment;
}
