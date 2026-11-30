import * as THREE from "three";
import { transition, type FilmDirection } from "../cinematic-direction";
import { createStudioEnvironment } from "./studio-environment";
import { createTransitModel } from "./transit-model";

export type StudioSchedule = (callback: () => void) => () => void;

export function createTransitStudio(canvas: HTMLCanvasElement, schedule: StudioSchedule) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
  if (!context) return;
  const debug = context.getExtension("WEBGL_debug_renderer_info");
  const software = !!debug && /SwiftShader|llvmpipe|Software Rasterizer/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)));
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.08, 45);
  const environment = createStudioEnvironment(renderer);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.92;

  const key = new THREE.DirectionalLight(0xf0f2dc, 2.4);
  key.position.set(3.8, 5.2, 4.4);
  key.castShadow = true;
  key.shadow.mapSize.set(256, 256);
  key.shadow.camera.left = key.shadow.camera.bottom = -3;
  key.shadow.camera.right = key.shadow.camera.top = 3;
  key.shadow.bias = -0.0006;
  const fill = new THREE.DirectionalLight(0xc0d0bd, 1.05);
  fill.position.set(-4, 1.4, 2.5);
  const rim = new THREE.DirectionalLight(0xe3eccd, 2.7);
  rim.position.set(0.5, 3.7, -4);
  const insideLight = new THREE.PointLight(0xc6d8bb, 0, 4, 2);
  insideLight.position.set(0, 0.91, 0.44);
  const hemisphere = new THREE.HemisphereLight(0xe2ebd3, 0x374035, 0.77);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShadowMaterial({ opacity: 0.23 }));
  floor.receiveShadow = true;
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.593;
  const model = createTransitModel();
  scene.add(model.product, key, fill, rim, insideLight, hemisphere, floor);

  const neutral = new THREE.Color(0xe3eccd);
  const amber = new THREE.Color(0xffad6f);
  const ice = new THREE.Color(0x9ce1f5);
  let frame: FilmDirection | undefined;
  let progress = 0;
  let width = 0;
  let height = 0;
  let lost = false;
  let disposed = false;
  let active = false;
  let drawnProgress = -1;
  let dirty = true;
  let shadowPose = -1;
  let cancelDraw: (() => void) | undefined;

  function draw() {
    cancelDraw = undefined;
    if (lost || disposed || !active || !width || !height || !frame) return;
    if (!dirty && Math.abs(drawnProgress - progress) < 0.00045) return;
    if (frame.modelMix < 0.001 && !dirty && drawnProgress >= 0) return;
    const { dive, lift, interior, warm, cold, closing } = frame;
    model.position(lift, interior, transition(progress, 0.19, 0.40) * (1 - closing));
    const opening = dive * (1 - transition(progress, 0.444, 0.54));
    const angle = 0.12 + lift * 0.13 - dive * 0.15;
    const distance = 7.2 - dive * 0.72 - opening * 1.12 + closing * 0.57;
    camera.position.set(Math.sin(angle) * distance, 0.67 + lift * 0.38 + opening * 1.18 + dive * 0.17, Math.cos(angle) * distance);
    camera.fov = 32 + dive * 6 - opening * 3;
    camera.updateProjectionMatrix();
    camera.lookAt(0, lift * 0.25 + opening * 0.57 - closing * 0.16, 0);
    insideLight.intensity = interior * (1.05 + (warm + cold) * 2.4);
    insideLight.color.copy(neutral).lerp(amber, warm).lerp(ice, cold);
    rim.color.copy(neutral).lerp(amber, warm * 0.74).lerp(ice, cold * 0.78);
    key.intensity = 2.4 - interior * 0.62;
    const currentShadowPose = lift + interior * 2;
    if (renderer.shadowMap.enabled && (dirty || Math.abs(currentShadowPose - shadowPose) > 0.065)) {
      renderer.shadowMap.needsUpdate = true;
      shadowPose = currentShadowPose;
    }
    renderer.render(scene, camera);
    drawnProgress = progress;
    dirty = false;
    canvas.dataset.studioReady = "";
  }

  function queueDraw() {
    if (!cancelDraw && active && !lost && !disposed) cancelDraw = schedule(draw);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height || lost) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25, (software ? 470 : 960) / Math.max(width, height)));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    dirty = true;
    queueDraw();
  }

  function loseContext() {
    lost = true;
    cancelDraw?.();
    cancelDraw = undefined;
    delete canvas.dataset.studioReady;
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("webglcontextlost", loseContext);
  void model.logoLoaded.then(() => {
    dirty = true;
    queueDraw();
  });
  resize();

  return {
    render(direction: FilmDirection, position: number, visible: boolean) {
      frame = direction;
      progress = position;
      active = visible;
      if (active) queueDraw();
    },
    dispose() {
      disposed = true;
      cancelDraw?.();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", loseContext);
      model.dispose();
      key.shadow.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      environment.dispose();
      renderer.dispose();
      delete canvas.dataset.studioReady;
    },
  };
}
