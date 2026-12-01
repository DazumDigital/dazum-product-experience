import * as THREE from "three";

export function createTransitAtmosphere() {
  const count = 54;
  const positions = new Float32Array(count * 3);
  const attributes = new Float32Array(count * 2);
  for (let index = 0; index < count; index++) {
    const angle = index * 2.399963;
    const kind = index < 22 ? 0 : index < 40 ? 1 : 2;
    const radius = kind === 2 ? 0.365 : 0.12 + ((index * 13) % 9) * 0.02;
    positions.set([Math.sin(angle) * radius, -1.28 + ((index * 17) % 51) / 20, Math.cos(angle) * radius], index * 3);
    attributes.set([kind, ((index * 37) % 53) / 53], index * 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("particle", new THREE.BufferAttribute(attributes, 2));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { playhead: { value: 0 }, warmth: { value: 0 }, frost: { value: 0 }, rasterScale: { value: 1 } },
    vertexShader: `
      uniform float playhead, warmth, frost, rasterScale;
      attribute vec2 particle;
      varying float strength, type, seed;
      void main() {
        type = particle.x;
        seed = particle.y;
        vec3 offset = position;
        float phase = fract(seed + playhead * (type < 0.5 ? 1.15 : 0.48));
        if (type < 0.5) {
          offset.x += sin(phase * 5.4 + seed * 8.0) * (0.045 + phase * 0.16);
          offset.y = 0.52 + phase * 1.22;
          offset.z *= 1.0 + phase * 0.65;
          strength = warmth * sin(phase * 3.14159) * 0.13;
        } else if (type < 1.5) {
          offset.x += (seed - 0.5) * phase * 0.18;
          offset.y -= phase * (0.16 + seed * 0.26);
          strength = frost * (0.29 + seed * 0.33);
        } else {
          strength = frost * (0.14 + seed * 0.31);
        }
        vec4 eye = modelViewMatrix * vec4(offset, 1.0);
        gl_Position = projectionMatrix * eye;
        float size = type < 0.5 ? 36.0 + phase * 25.0 : type < 1.5 ? 4.0 + seed * 6.0 : 3.1;
        gl_PointSize = max(1.0, size * rasterScale * (5.5 / max(1.0, -eye.z)));
      }`,
    fragmentShader: `
      varying float strength, type, seed;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        vec3 tint = vec3(0.72, 0.89, 0.95);
        float edge;
        if (type < 0.5) {
          vec2 plume = vec2(p.x * 1.24 + p.y * (seed - 0.5) * 0.48, p.y);
          edge = exp(-17.0 * dot(plume, plume)) * (1.0 - smoothstep(0.34, 0.5, length(p)));
          tint = vec3(0.92, 0.79, 0.64);
        } else if (type < 1.5) {
          vec2 flake = vec2(p.x + (seed - 0.5) * p.y, p.y - p.x * 0.27);
          edge = 1.0 - smoothstep(0.21, 0.43, abs(flake.x) + abs(flake.y) * 0.91);
        } else {
          float glint = 1.0 - smoothstep(0.08, 0.41, length(p - vec2(-0.12, 0.14)));
          edge = (1.0 - smoothstep(0.24, 0.49, length(p))) * (0.38 + glint * 0.62);
        }
        gl_FragColor = vec4(tint, strength * edge);
      }`,
  });
  const particles = new THREE.Points(geometry, material);
  particles.frustumCulled = false;
  particles.visible = false;
  return {
    particles,
    update(progress: number, warm: number, cold: number, pixelRatio: number) {
      particles.visible = warm + cold > 0.003;
      if (!particles.visible) return;
      material.uniforms.playhead.value = progress;
      material.uniforms.warmth.value = warm;
      material.uniforms.frost.value = cold;
      material.uniforms.rasterScale.value = pixelRatio;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

export function createContactShadow() {
  const size = 32;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const radius = ((x + 0.5) / size * 2 - 1) ** 2 + ((y + 0.5) / size * 2 - 1) ** 2;
      const value = 255 * Math.max(0, 1 - radius) ** 2;
      data.set([value, value, value, 255], (y * size + x) * 4);
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.95), new THREE.MeshBasicMaterial({
    color: 0x10140f, alphaMap: texture, transparent: true, depthWrite: false, opacity: 0.3,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(-0.19, -1.592, -0.19);
  return {
    shadow,
    dispose() {
      texture.dispose();
      shadow.geometry.dispose();
      shadow.material.dispose();
    },
  };
}
