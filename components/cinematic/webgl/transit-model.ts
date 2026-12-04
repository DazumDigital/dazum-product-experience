import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { transit } from "@/lib/product";
import { referenceEnamel } from "./studio-settings";

// Scene units. The two internal shells illustrate a principle, without engineering dimensions.
const bodyRadius = 0.48;
const base = -1.59;
const rim = 1.43;
const opening = Math.PI * 0.43;
const back = [opening, Math.PI * 2 - opening * 2] as const;
const front = [-opening, opening * 2] as const;

function finishTexture(cinematic: boolean) {
  const size = 64;
  const values = new Uint8Array(size * size * 4);
  let seed = 143;
  for (let index = 0; index < size * size; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const value = 114 + (seed >>> 27);
    // Three samples red for bump and green for roughness.
    const roughness = cinematic ? 204 + (seed >>> 18) % 46 : value;
    values.set([value, roughness, value, 255], index * 4);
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

function makeCutFace(profile: number[][], depth: number, material: THREE.MeshStandardMaterial) {
  const geometry = new THREE.PlaneGeometry(1, 1, 1, profile.length - 1);
  const vertices = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (const [row, [radius, height]] of profile.entries()) {
    const index = row * 2;
    const v = (height - base) / (rim - base);
    vertices.setXYZ(index, 0, height, radius);
    vertices.setXYZ(index + 1, 0, height, radius + depth);
    uv.setY(index, v);
    uv.setY(index + 1, v);
  }
  geometry.computeVertexNormals();
  const face = new THREE.Mesh(geometry, material);
  face.receiveShadow = true;
  return face;
}

export function createTransitModel(cinematic = false) {
  const product = new THREE.Group();
  const body = cinematic ? new THREE.Group() : product;
  const lid = new THREE.Group();
  const surface = finishTexture(cinematic);
  const brush = brushedSteelTexture();
  const defaultFinish = cinematic ? { ...referenceEnamel, roughness: 0.49 } : referenceEnamel;
  const enamel = new THREE.MeshStandardMaterial({
    ...defaultFinish,
    bumpMap: surface,
    roughnessMap: cinematic ? surface : null,
    bumpScale: cinematic ? 0.0048 : 0.004,
    envMapIntensity: cinematic ? 0.84 : 1,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: cinematic ? 0xd4d8d5 : 0xc7cdcc, roughness: cinematic ? 0.31 : 0.24,
    metalness: 0.93, roughnessMap: cinematic ? brush : null, side: THREE.DoubleSide,
  });
  const linerSteel = new THREE.MeshStandardMaterial({
    color: cinematic ? 0xc1c9cd : 0xbfc8c8, roughness: cinematic ? 0.61 : 0.45,
    roughnessMap: brush, metalness: 0.96, side: THREE.DoubleSide, vertexColors: true,
    envMapIntensity: cinematic ? 0.88 : 1,
  });
  const cap = new THREE.MeshStandardMaterial({ color: 0x626f52, roughness: cinematic ? 0.53 : 0.60, metalness: 0.04 });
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

  const exterior = [
    [0.424, base + 0.025], [0.443, base + 0.048], [0.454, base + 0.105],
    [0.461, -0.58], [0.472, 0.62], [bodyRadius, rim - 0.065],
  ];
  const band = [
    [bodyRadius, rim - 0.065], [0.482, rim - 0.059], [0.483, rim - 0.05],
    [0.483, rim - 0.014], [0.479, rim - 0.005], [0.471, rim], [0.412, rim],
  ];
  const foot = cinematic
    ? [[0, base + 0.013], [0.341, base + 0.013], [0.361, base], [0.413, base],
      [0.431, base + 0.01], [0.442, base + 0.03], [0.446, base + 0.055]]
    : [[0.295, base + 0.036], [0.296, base + 0.018], [0.307, base + 0.003], [0.323, base],
      [0.418, base], [0.434, base + 0.009], [0.443, base + 0.029], [0.446, base + 0.055]];
  const baseRing = new THREE.MeshStandardMaterial({ color: 0x212627, roughness: 0.72, metalness: 0.05 });
  const jacket = new THREE.Group();
  const removableFront = new THREE.Group();
  jacket.add(lathe(exterior, enamel, back), lathe(band, steel, back), lathe(foot, baseRing, back));
  removableFront.add(lathe(exterior, enamel.clone(), front), lathe(band, steel.clone(), front), lathe(foot, baseRing.clone(), front));

  let baseMaterial: THREE.MeshStandardMaterial | undefined;
  let baseLoaded: Promise<void> | undefined;
  let disposed = false;
  if (!cinematic) {
    // IMG_7774 shows an inset disc with a smaller raised medallion. Its print comes from IMG_7701.
    const radius = 0.301;
    const profile = [[0, 0.024], [0.138, 0.024], [0.147, 0.026], [0.153, 0.034], [radius, 0.034]];
    const geometry = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, base + y)), 64);
    const vertices = geometry.getAttribute("position");
    const uv = geometry.getAttribute("uv");
    for (let index = 0; index < vertices.count; index++) {
      uv.setXY(index, 0.5 + vertices.getX(index) / (2 * radius), 0.5 + vertices.getZ(index) / (2 * radius));
    }
    const material = new THREE.MeshStandardMaterial({ color: 0x4e5d42, roughness: 0.67, metalness: 0.09 });
    baseMaterial = material;
    jacket.add(new THREE.Mesh(geometry, material));
    baseLoaded = new THREE.TextureLoader().loadAsync("/produto/base-07b.webp").then((texture) => {
      if (disposed) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      material.map = texture;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    }).catch(() => undefined);
  }

  const linerProfile = [
    [0, -1.454], [0.23, -1.454], [0.305, -1.443], [0.35, -1.418], [0.373, -1.382], [0.385, -1.326],
    [0.391, -0.85], [0.399, 1.28], [0.407, 1.37], [0.412, 1.401], [0.408, 1.417],
  ];
  function makeLiner(material: THREE.MeshStandardMaterial, arc: readonly [number, number]) {
    const mesh = lathe(linerProfile, material, arc);
    const vertices = mesh.geometry.getAttribute("position");
    const uv = mesh.geometry.getAttribute("uv");
    const shading = new Float32Array(vertices.count * 3);
    for (let index = 0; index < vertices.count; index++) {
      const height = vertices.getY(index);
      const depth = THREE.MathUtils.smoothstep(height, -1.46, cinematic ? 0.55 : -0.57);
      const shade = cinematic ? 0.42 + 0.58 * depth : 0.63 + 0.37 * depth;
      uv.setY(index, (height + 1.454) / 2.871);
      shading.fill(shade, index * 3, index * 3 + 3);
    }
    mesh.geometry.setAttribute("color", new THREE.BufferAttribute(shading, 3));
    return mesh;
  }
  const liner = makeLiner(linerSteel, back);
  const frontLiner = cinematic ? makeLiner(linerSteel.clone(), front) : undefined;
  if (frontLiner) frontLiner.castShadow = false;
  const innerJacket = cinematic ? new THREE.MeshStandardMaterial({
    color: 0x67746b, metalness: 0.7, roughness: 0.48, side: THREE.DoubleSide,
  }) : crossSection;
  // Keep the illustrative edges flush with both visible shells.
  const outerWallDepth = 0.022;
  const outerLining = lathe(cinematic ? exterior.map(([r, y]) => [r - outerWallDepth, y]) : [[0.45, -1.49], [0.451, rim - 0.025]], innerJacket, back);
  const linerEdge = cinematic ? linerSteel.clone() : undefined;
  if (linerEdge) linerEdge.vertexColors = false;
  const cut = new THREE.Group();
  cut.add(outerLining);
  for (const edge of [opening, -opening]) {
    const edgeGroup = new THREE.Group();
    edgeGroup.rotation.y = edge;
    if (linerEdge) {
      edgeGroup.add(makeCutFace(exterior, -outerWallDepth, crossSection), makeCutFace(linerProfile.slice(2), 0.014, linerEdge));
    } else {
      for (const [radius, thickness, height] of [[0.463, 0.032, 2.92], [0.4, 0.021, 2.83]]) {
        const inset = new THREE.Mesh(new THREE.BoxGeometry(0.008, height, thickness), crossSection);
        inset.position.set(0, -0.045, radius);
        edgeGroup.add(inset);
      }
    }
    cut.add(edgeGroup);
  }

  const capRim = lathe([
    [0.462, 0], [0.477, 0.012], [0.477, 0.124], [0.462, 0.150], [0.423, 0.170],
    [0.388, 0.174], [0.367, 0.154], [0.342, cinematic ? 0.071 : 0.091], [0, cinematic ? 0.063 : 0.088],
  ], cap);

  // Visible recess and tab shapes follow the top view of the physical cap.
  const capTop = new THREE.Shape();
  capTop.absarc(0, 0, 0.379, 0, Math.PI * 2, false);
  const drinkingRecess = new THREE.Path();
  drinkingRecess.moveTo(-0.222, -0.285);
  drinkingRecess.quadraticCurveTo(-0.27, -0.285, -0.27, -0.239);
  drinkingRecess.lineTo(-0.27, 0.199);
  drinkingRecess.quadraticCurveTo(-0.27, 0.245, -0.222, 0.245);
  drinkingRecess.lineTo(0.222, 0.245);
  drinkingRecess.quadraticCurveTo(0.27, 0.245, 0.27, 0.199);
  drinkingRecess.lineTo(0.27, -0.239);
  drinkingRecess.quadraticCurveTo(0.27, -0.285, 0.222, -0.285);
  drinkingRecess.closePath();
  capTop.holes.push(drinkingRecess);
  const deckGeometry = new THREE.ExtrudeGeometry(capTop, {
    depth: 0.032, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 1, curveSegments: 12,
  });
  deckGeometry.rotateX(-Math.PI / 2).translate(0, 0.116, 0);
  const indexedDeck = mergeVertices(deckGeometry);
  const capGeometry = mergeGeometries([capRim.geometry, indexedDeck]);
  indexedDeck.dispose();
  if (capGeometry) {
    const shell = new THREE.Mesh(capGeometry, cap);
    shell.castShadow = shell.receiveShadow = true;
    lid.add(shell);
    capRim.geometry.dispose();
    deckGeometry.dispose();
  } else {
    const deck = new THREE.Mesh(deckGeometry, cap);
    deck.castShadow = deck.receiveShadow = true;
    lid.add(capRim, deck);
  }

  const tabOutline = new THREE.Shape();
  tabOutline.moveTo(-0.239, -0.061);
  tabOutline.quadraticCurveTo(0, -0.082, 0.239, -0.061);
  tabOutline.lineTo(0.244, 0.045);
  tabOutline.quadraticCurveTo(0.232, 0.152, 0.143, 0.163);
  tabOutline.quadraticCurveTo(0, 0.181, -0.143, 0.163);
  tabOutline.quadraticCurveTo(-0.232, 0.152, -0.244, 0.045);
  tabOutline.closePath();
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.178, -0.37);
  const flip = new THREE.Mesh(new THREE.ExtrudeGeometry(tabOutline, {
    depth: 0.026, bevelThickness: 0.009, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10,
  }), dark);
  flip.rotation.x = -Math.PI / 2;
  flip.position.set(0, 0.01, 0.184);
  flip.castShadow = true;
  const latch = new THREE.Mesh(new RoundedBoxGeometry(0.421, 0.088, 0.294, 3, 0.022), cap);
  latch.position.set(0, 0.137, -0.071);
  latch.castShadow = true;
  latch.receiveShadow = true;
  const gasket = cinematic ? new THREE.MeshStandardMaterial({ color: 0x30342b, roughness: 0.76, metalness: 0 }) : dark;
  const seal = lathe([[0.334, -0.007], [0.338, -0.039], [0.365, -0.042], [0.38, -0.025], [0.379, 0.002]], gasket);
  const undersideRelief = cinematic ? new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.064, 0.31, 3, 0.022), cap) : undefined;
  if (undersideRelief) {
    undersideRelief.position.set(0, -0.028, 0.015);
    undersideRelief.receiveShadow = true;
    lid.add(undersideRelief);
  }
  hinge.add(flip);
  if (cinematic) {
    // Surface visible in the open lid reference. The internal channel is illustrative.
    const port = new THREE.Shape();
    port.moveTo(-0.072, -0.245);
    port.quadraticCurveTo(-0.107, -0.245, -0.107, -0.214);
    port.lineTo(-0.107, -0.183);
    port.quadraticCurveTo(-0.107, -0.15, -0.072, -0.15);
    port.lineTo(0.072, -0.15);
    port.quadraticCurveTo(0.107, -0.15, 0.107, -0.183);
    port.lineTo(0.107, -0.214);
    port.quadraticCurveTo(0.107, -0.245, 0.072, -0.245);
    port.closePath();
    const openingSurface = new THREE.Mesh(new THREE.ShapeGeometry(port, 6), new THREE.MeshBasicMaterial({ color: 0x192018 }));
    openingSurface.rotation.x = -Math.PI / 2;
    openingSurface.position.y = 0.073;
    lid.add(openingSurface);

    const hingeSupport = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.058, 0.078, 2, 0.018), cap);
    hingeSupport.position.set(0, 0.161, -0.351);
    hingeSupport.receiveShadow = true;
    lid.add(hingeSupport);

    // The raised green outline follows the black tab in the filmed opening.
    const outline = new THREE.Shape();
    outline.moveTo(-0.182, 0.028);
    outline.lineTo(-0.182, 0.214);
    outline.quadraticCurveTo(-0.182, 0.236, -0.159, 0.236);
    outline.lineTo(0.159, 0.236);
    outline.quadraticCurveTo(0.182, 0.236, 0.182, 0.214);
    outline.lineTo(0.182, 0.028);
    outline.lineTo(0.135, 0.028);
    outline.lineTo(0.135, 0.19);
    outline.lineTo(-0.135, 0.19);
    outline.lineTo(-0.135, 0.028);
    outline.closePath();
    const surround = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, {
      depth: 0.026, bevelSize: 0.007, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 4,
    }), cap);
    surround.rotation.x = Math.PI / 2;
    surround.position.y = -0.012;
    hinge.add(surround);
  }
  lid.add(hinge, latch, seal);
  body.add(jacket, removableFront, liner, cut);
  if (frontLiner) body.add(frontLiner);
  if (cinematic) product.add(body);
  product.add(lid);

  const logoMaterial = new THREE.MeshStandardMaterial({
    transparent: true, opacity: 0, roughness: cinematic ? 0.84 : 0.7, alphaTest: cinematic ? 0.025 : 0, depthWrite: false,
  });
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(cinematic ? 0.481 : 0.477, cinematic ? 0.477 : 0.473, 0.34, 28, 1, true, -0.61, 1.22), logoMaterial);
  logo.position.y = 0.786;
  removableFront.add(logo);

  let logoSource: HTMLImageElement | undefined;
  function applyLogo(texture: THREE.Texture) {
    if (disposed) {
      texture.dispose();
      return false;
    }
    texture.colorSpace = THREE.SRGBColorSpace;
    logoMaterial.map = texture;
    logoMaterial.needsUpdate = true;
    return true;
  }

  function loadLogoFromFrontPhoto() {
    if (disposed) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      const source = new Image();
      logoSource = source;
      source.decoding = "async";
      source.onerror = () => resolve(false);
      source.onload = () => {
        const textureCanvas = document.createElement("canvas");
        textureCanvas.width = 192;
        textureCanvas.height = 112;
        const context = textureCanvas.getContext("2d", { willReadFrequently: true });
        if (!context) return resolve(false);
        context.drawImage(source, 507, 284, 192, 112, 0, 0, 192, 112);
        const pixels = context.getImageData(0, 0, 192, 112);
        for (let index = 0; index < pixels.data.length; index += 4) {
          const green = pixels.data[index + 1];
          pixels.data[index] = cinematic ? 18 : 29;
          pixels.data[index + 1] = cinematic ? 22 : 34;
          pixels.data[index + 2] = cinematic ? 16 : 25;
          pixels.data[index + 3] = Math.max(0, Math.min(255, (56 - green) * 22));
        }
        context.putImageData(pixels, 0, 0);
        resolve(applyLogo(new THREE.CanvasTexture(textureCanvas)));
      };
      source.src = transit.photos[0].src;
    });
  }

  const logoLoaded = cinematic
    ? new THREE.TextureLoader().loadAsync("/produto/logo-stanley-08a.webp").then(applyLogo, loadLogoFromFrontPhoto)
    : loadLogoFromFrontPhoto();

  const frontMaterials = removableFront.children.slice(0, 3).map((object) => (object as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material);

  function setCut(interior: number, showLiner: boolean) {
    const coverage = 1 - interior;
    removableFront.visible = coverage > 0.005;
    cut.visible = interior > 0.055;
    liner.visible = showLiner || cut.visible;
    for (const material of frontMaterials) {
      material.opacity = coverage;
      material.transparent = coverage < 0.998;
      material.depthWrite = coverage >= 0.998;
    }
    logoMaterial.opacity = logoMaterial.map ? coverage : 0;
    if (frontLiner) {
      frontLiner.visible = showLiner && interior < 0.88;
      frontLiner.material.opacity = coverage;
      frontLiner.material.transparent = coverage < 0.998;
      frontLiner.material.depthWrite = coverage >= 0.998;
    }
  }

  return {
    product,
    cutMaterials: frontLiner ? [...frontMaterials, frontLiner.material] : [],
    filmParts: cinematic ? { body, lid } : undefined,
    logoLoaded,
    baseLoaded,
    position(lift: number, interior: number, tilt: number, flipAngle = 0, spread = 0) {
      setCut(interior, lift > 0.45);
      lid.visible = interior < 0.96;
      seal.visible = lift > 0.11 || interior > 0.1;
      lid.position.set(spread * 0.5, rim + lift * 0.61 + interior * 0.92, -lift * 0.043 - spread * 0.14);
      lid.rotation.set(lift * 0.28, lift * 0.13, lift * -0.074);
      hinge.rotation.x = -flipAngle;
      product.rotation.set(tilt * -0.035, tilt * -0.09, tilt * 0.034);
    },
    positionFilm(lift: number, spread: number, interior: number, flipAngle: number, underside: number, adjustment = 0) {
      setCut(interior, lift > 0.12 || flipAngle > 0.12);
      body.position.x = -spread * 0.16;
      body.rotation.y = -spread * 0.12;
      lid.position.set(spread * 0.71 + adjustment * 0.5, rim + lift * 0.59 + spread * 0.25, spread * 0.13 + underside * 0.23 - adjustment * 0.14);
      lid.rotation.set(lift * 0.22 + spread * 0.28 - underside * 0.98, spread * 0.24 + underside * 0.23, -spread * 0.13);
      hinge.rotation.x = -flipAngle;
      seal.visible = lift > 0.11;
      if (undersideRelief) undersideRelief.visible = seal.visible;
      product.rotation.set(0, 0, 0);
    },
    setEnamel(values = defaultFinish) {
      for (const material of [enamel, frontMaterials[0]]) {
        material.color.set(values.color);
        material.roughness = values.roughness;
        material.metalness = values.metalness;
      }
      cap.color.copy(enamel.color).multiply(capTint);
    },
    dispose() {
      disposed = true;
      if (logoSource) {
        logoSource.onload = logoSource.onerror = null;
        logoSource.removeAttribute("src");
      }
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
      baseMaterial?.map?.dispose();
    },
  };
}
