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
      varying float strength, type;
      void main() {
        type = particle.x;
        vec3 offset = position;
        float phase = fract(particle.y + playhead * (type < 0.5 ? 1.15 : 0.48));
        if (type < 0.5) {
          offset.x += sin(phase * 5.0 + particle.y * 7.0) * 0.11;
          offset.y = 0.52 + phase * 1.12;
          strength = warmth * sin(phase * 3.14159) * 0.108;
        } else if (type < 1.5) {
          offset.y -= phase * 0.28;
          strength = frost * (0.24 + particle.y * 0.26);
        } else {
          strength = frost * (0.14 + particle.y * 0.31);
        }
        vec4 eye = modelViewMatrix * vec4(offset, 1.0);
        gl_Position = projectionMatrix * eye;
        float size = type < 0.5 ? 36.0 + phase * 25.0 : type < 1.5 ? 4.0 + particle.y * 6.0 : 2.6;
        gl_PointSize = max(1.0, size * rasterScale * (5.5 / max(1.0, -eye.z)));
      }`,
    fragmentShader: `
      varying float strength, type;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float radius = length(p) * 2.0;
        float edge = type < 0.5 ? exp(-4.6 * radius * radius) : 1.0 - smoothstep(0.28, 1.0, radius);
        if (radius > 1.0) discard;
        vec3 tint = type < 0.5 ? vec3(0.91, 0.74, 0.55) : vec3(0.69, 0.88, 0.94);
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
