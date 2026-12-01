import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { transit } from "@/lib/product";
import { referenceEnamel } from "./studio-settings";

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

function brushedSteelTexture() {
  const width = 32;
  const height = 128;
  const values = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const track = 184 + ((y * 73 + (y >> 2) * 31) % 29);
    for (let x = 0; x < width; x++) {
      const value = track + ((x * 7 + y) % 13);
      values.set([value, value, value, 255], (y * width + x) * 4);
    }
  }
  const texture = new THREE.DataTexture(values, width, height);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 4);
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
  const brush = brushedSteelTexture();
  const enamel = new THREE.MeshStandardMaterial({ ...referenceEnamel, bumpMap: surface, bumpScale: 0.0055 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc4c8c5, roughness: 0.23, metalness: 0.93, side: THREE.DoubleSide });
  const linerSteel = new THREE.MeshStandardMaterial({
    color: 0xbfc8c8, roughness: 0.45, roughnessMap: brush, metalness: 0.96, side: THREE.DoubleSide, vertexColors: true,
  });
  const cap = new THREE.MeshStandardMaterial({ color: 0x626f52, roughness: 0.60, metalness: 0.04 });
  const capTint = new THREE.Color().setRGB(cap.color.r / enamel.color.r, cap.color.g / enamel.color.g, cap.color.b / enamel.color.b);
  const dark = new THREE.MeshStandardMaterial({ color: 0x202520, roughness: 0.54, metalness: 0.05 });
  const crossSection = new THREE.MeshStandardMaterial({ color: 0x8e9d88, metalness: 0.82, roughness: 0.35, side: THREE.DoubleSide });
  const whole = [0, Math.PI * 2] as const;

  const lathe = (profile: number[][], material: THREE.MeshStandardMaterial, arc: readonly [number, number] = whole) => {
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 72, ...arc), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const exterior = [[0.442, base + 0.02], [0.465, base + 0.035], [0.478, base + 0.097], [bodyRadius, rim - 0.065]];
  const band = [[bodyRadius, rim - 0.065], [0.482, rim - 0.054], [0.482, rim - 0.013], [0.473, rim], [0.412, rim]];
  const foot = [[0, base], [0.43, base], [0.451, base + 0.014], [0.466, base + 0.035]];
  const jacket = new THREE.Group();
  const removableFront = new THREE.Group();
  jacket.add(lathe(exterior, enamel, back), lathe(band, steel, back), lathe(foot, dark, back));
  removableFront.add(lathe(exterior, enamel.clone(), front), lathe(band, steel.clone(), front), lathe(foot, dark.clone(), front));

  const liner = lathe([
    [0, -1.454], [0.23, -1.454], [0.305, -1.443], [0.35, -1.418], [0.373, -1.382], [0.385, -1.326],
    [0.391, -0.85], [0.399, 1.28], [0.407, 1.37], [0.412, 1.401], [0.408, 1.417],
  ], linerSteel, back);
  const linerVertices = liner.geometry.getAttribute("position");
  const linerUv = liner.geometry.getAttribute("uv");
  const linerShading = new Float32Array(linerVertices.count * 3);
  for (let index = 0; index < linerVertices.count; index++) {
    const height = linerVertices.getY(index);
    const shade = 0.63 + 0.37 * THREE.MathUtils.smoothstep(height, -1.45, -0.57);
    linerUv.setY(index, (height + 1.454) / 2.871);
    linerShading.fill(shade, index * 3, index * 3 + 3);
  }
  liner.geometry.setAttribute("color", new THREE.BufferAttribute(linerShading, 3));
  const outerLining = lathe([[0.45, -1.49], [0.451, rim - 0.025]], crossSection, back);
  const cut = new THREE.Group();
  cut.add(outerLining);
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

  lid.add(lathe([
    [0.462, 0], [0.477, 0.012], [0.477, 0.124], [0.462, 0.150], [0.423, 0.170],
    [0.388, 0.174], [0.367, 0.154], [0.342, 0.091], [0, 0.088],
  ], cap));
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.178, -0.271);
  const flip = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.054, 0.262, 4, 0.026), dark);
  flip.position.set(0, 0.027, 0.12);
  flip.castShadow = true;
  const latch = new THREE.Mesh(new RoundedBoxGeometry(0.298, 0.066, 0.274, 3, 0.024), cap);
  latch.position.set(0, 0.124, 0.087);
  latch.castShadow = true;
  latch.receiveShadow = true;
  hinge.add(flip);
  lid.add(hinge, latch);
  product.add(jacket, removableFront, liner, cut, lid);

  const logoMaterial = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0, roughness: 0.7, depthWrite: false });
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(0.481, 0.481, 0.34, 28, 1, true, -0.61, 1.22), logoMaterial);
  logo.position.y = 0.786;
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
    position(lift: number, interior: number, tilt: number, flipAngle = 0, spread = 0) {
      const coverage = 1 - interior;
      removableFront.visible = coverage > 0.005;
      cut.visible = interior > 0.055;
      liner.visible = interior > 0.055 || lift > 0.45;
      for (const material of frontMaterials) {
        material.opacity = coverage;
        material.transparent = coverage < 0.998;
        material.depthWrite = coverage >= 0.998;
      }
      logoMaterial.opacity = logoMaterial.map ? coverage : 0;
      lid.visible = interior < 0.96;
      lid.position.set(spread * 0.5, rim + lift * 0.61 + interior * 0.92, -lift * 0.043 - spread * 0.14);
      lid.rotation.set(lift * 0.28, lift * 0.13, lift * -0.074);
      hinge.rotation.x = -flipAngle;
      product.rotation.set(tilt * -0.035, tilt * -0.09, tilt * 0.034);
    },
    setEnamel(values: typeof referenceEnamel) {
      for (const material of [enamel, frontMaterials[0]]) {
        material.color.set(values.color);
        material.roughness = values.roughness;
        material.metalness = values.metalness;
      }
      cap.color.copy(enamel.color).multiply(capTint);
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
      brush.dispose();
      logoMaterial.map?.dispose();
    },
  };
}
