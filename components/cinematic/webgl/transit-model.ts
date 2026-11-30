import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { transit } from "@/lib/product";

// Scene units. The two internal shells illustrate a principle, without engineering dimensions.
const bodyRadius = 0.48;
const base = -1.59;
const rim = 1.43;
const opening = Math.PI * 0.43;
const back = [opening, Math.PI * 2 - opening * 2] as const;
const front = [-opening, opening * 2] as const;

function finishTexture() {
  const size = 64;
  const values = new Uint8Array(size * size * 4);
  for (let index = 0; index < size * size; index++) {
    const value = 116 + ((index * 53 ^ index * 17) & 31);
    values.set([value, value, value, 255], index * 4);
  }
  const texture = new THREE.DataTexture(values, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 12);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function createTransitModel() {
  const product = new THREE.Group();
  const lid = new THREE.Group();
  const surface = finishTexture();
  const enamel = new THREE.MeshStandardMaterial({ color: 0x536047, roughness: 0.61, metalness: 0.22, bumpMap: surface, bumpScale: 0.008 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc2c8c2, roughness: 0.28, metalness: 0.95, side: THREE.DoubleSide });
  const cap = new THREE.MeshStandardMaterial({ color: 0x697458, roughness: 0.55, metalness: 0.04 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x202520, roughness: 0.54, metalness: 0.05 });
  const crossSection = new THREE.MeshStandardMaterial({ color: 0x8e9d88, metalness: 0.82, roughness: 0.35, side: THREE.DoubleSide });
  const whole = [0, Math.PI * 2] as const;

  const lathe = (profile: number[][], material: THREE.MeshStandardMaterial, arc: readonly [number, number] = whole) => {
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 72, ...arc), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const exterior = [[0.442, base + 0.02], [0.465, base + 0.035], [0.478, base + 0.097], [bodyRadius, rim - 0.076]];
  const band = [[bodyRadius, rim - 0.076], [0.482, rim - 0.061], [0.482, rim - 0.015], [0.473, rim], [0.412, rim]];
  const foot = [[0, base], [0.43, base], [0.451, base + 0.014], [0.466, base + 0.035]];
  const jacket = new THREE.Group();
  const removableFront = new THREE.Group();
  jacket.add(lathe(exterior, enamel, back), lathe(band, steel, back), lathe(foot, dark, back));
  removableFront.add(lathe(exterior, enamel.clone(), front), lathe(band, steel.clone(), front), lathe(foot, dark.clone(), front));

  const liner = lathe([[0, -1.454], [0.34, -1.454], [0.374, -1.42], [0.389, -1.35], [0.399, rim - 0.017]], steel, back);
  const outerLining = lathe([[0.45, -1.49], [0.451, rim - 0.025]], crossSection, back);
  const cut = new THREE.Group();
  cut.add(outerLining, liner);
  for (const edge of [opening, -opening]) {
    const edgeGroup = new THREE.Group();
    edgeGroup.rotation.y = edge;
    for (const [radius, thickness, height] of [[0.463, 0.032, 2.92], [0.4, 0.021, 2.83]]) {
      const inset = new THREE.Mesh(new THREE.BoxGeometry(0.008, height, thickness), crossSection);
      inset.position.set(0, -0.045, radius);
      edgeGroup.add(inset);
    }
    cut.add(edgeGroup);
  }

  lid.add(lathe([[0.462, 0], [0.477, 0.012], [0.477, 0.125], [0.458, 0.151], [0.351, 0.18], [0, 0.187]], cap));
  const flip = new THREE.Mesh(new RoundedBoxGeometry(0.53, 0.049, 0.265, 4, 0.024), dark);
  flip.position.set(0, 0.183, -0.095);
  flip.castShadow = true;
  const latch = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.029, 0.235, 3, 0.014), cap);
  latch.position.set(0, 0.193, 0.099);
  lid.add(flip, latch);
  product.add(jacket, removableFront, cut, lid);

  const logoMaterial = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, roughness: 0.7, depthWrite: false });
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(0.481, 0.481, 0.46, 28, 1, true, -0.77, 1.54), logoMaterial);
  logo.position.y = 0.714;
  removableFront.add(logo);

  const logoSource = new Image();
  logoSource.decoding = "async";
  const logoLoaded = new Promise<boolean>((resolve) => {
    logoSource.onerror = () => resolve(false);
    logoSource.onload = () => {
      const textureCanvas = document.createElement("canvas");
      textureCanvas.width = 192;
      textureCanvas.height = 112;
      const context = textureCanvas.getContext("2d", { willReadFrequently: true });
      if (!context) return resolve(false);
      context.drawImage(logoSource, 507, 284, 192, 112, 0, 0, 192, 112);
      const pixels = context.getImageData(0, 0, 192, 112);
      for (let index = 0; index < pixels.data.length; index += 4) {
        const green = pixels.data[index + 1];
        pixels.data[index] = 29;
        pixels.data[index + 1] = 34;
        pixels.data[index + 2] = 25;
        pixels.data[index + 3] = Math.max(0, Math.min(255, (56 - green) * 22));
      }
      context.putImageData(pixels, 0, 0);
      const logoTexture = new THREE.CanvasTexture(textureCanvas);
      logoTexture.colorSpace = THREE.SRGBColorSpace;
      logoMaterial.map = logoTexture;
      logoMaterial.needsUpdate = true;
      resolve(true);
    };
  });
  logoSource.src = transit.photos[0].src;

  const frontMaterials = removableFront.children.slice(0, 3).map((object) => (object as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material);

  return {
    product,
    logoLoaded,
    position(lift: number, interior: number, tilt: number) {
      const coverage = 1 - interior;
      removableFront.visible = coverage > 0.005;
      cut.visible = interior > 0.055 || lift > 0.45;
      for (const material of frontMaterials) {
        material.opacity = coverage;
        material.transparent = coverage < 0.998;
        material.depthWrite = coverage >= 0.998;
      }
      logoMaterial.opacity = logoMaterial.map ? coverage : 0;
      lid.visible = interior < 0.96;
      lid.position.set(0, rim + lift * 0.61 + interior * 0.92, -lift * 0.043);
      lid.rotation.set(lift * -0.09, lift * 0.13, lift * -0.095);
      product.rotation.set(tilt * -0.035, tilt * -0.09, tilt * 0.034);
    },
    dispose() {
      logoSource.onload = logoSource.onerror = null;
      logoSource.removeAttribute("src");
      const materials = new Set<THREE.Material>();
      product.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
      });
      for (const material of materials) material.dispose();
      surface.dispose();
      logoMaterial.map?.dispose();
    },
  };
}
