import * as THREE from "three";
import { sampleDirection, type FilmDirection } from "../cinematic-direction";
import { inspectionOrbit, type InspectionView } from "./exploration-state";
import { createExplodedCallouts } from "./exploded-callouts";
import { createStudioEnvironment } from "./studio-environment";
import { createTransitModel } from "./transit-model";
import { referenceEnamel, type StudioSettings } from "./studio-settings";
import { prepareStudio } from "./studio-timing";
import { createContactShadow, createTransitAtmosphere } from "./transit-atmosphere";

export type StudioSchedule = (callback: () => void) => () => void;
type StudioEvents = { inspection?: boolean; onReady?: () => void; onLost?: () => void };
const inspectionDirection = sampleDirection(0);

function studioWhite(kelvin: number, color: THREE.Color) {
  const t = kelvin / 100;
  const channel = (value: number) => THREE.MathUtils.clamp(value / 255, 0, 1);
  const red = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const green = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
  const blue = t >= 66 ? 255 : 138.52 * Math.log(t - 10) - 305.04;
  return color.setRGB(channel(red), channel(green), channel(blue), THREE.SRGBColorSpace);
}

export function createTransitStudio(canvas: HTMLCanvasElement, schedule: StudioSchedule, events: StudioEvents = {}) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
  if (!context) return;
  const debug = context.getExtension("WEBGL_debug_renderer_info");
  const software = !!debug && /SwiftShader|llvmpipe|Software Rasterizer/i.test(String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)));
  const parallelCompile = !software && context.getExtension("KHR_parallel_shader_compile") !== null;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.08, 45);
  let environment = createStudioEnvironment(renderer);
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
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShadowMaterial({ opacity: events.inspection ? 0.23 : 0.115 }));
  floor.receiveShadow = true;
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.593;
  const model = createTransitModel(!events.inspection);
  const drawCallouts = createExplodedCallouts(canvas.parentElement, model.filmParts);
  const atmosphere = events.inspection ? undefined : createTransitAtmosphere();
  const contact = createContactShadow();
  if (atmosphere) {
    key.position.set(3.3, 6.1, 4.8);
    fill.position.set(-3.6, -1.15, 3.1);
    fill.color.set(0xe1e7dd);
    rim.position.set(2.6, 3.4, -4);
    model.product.add(atmosphere.particles);
    scene.add(insideLight);
  }
  if (events.inspection) {
    const bounce = new THREE.DirectionalLight(0xe8edd9, 1.15);
    bounce.position.set(-0.8, -4, 1.2);
    scene.add(bounce);
  }
  scene.add(model.product, key, fill, rim, hemisphere, floor, contact.shadow);

  const neutral = new THREE.Color(0xe3eccd);
  const keyColor = new THREE.Color(0xf0f2dc);
  const whiteBalance = new THREE.Color();
  const amber = new THREE.Color(0xffad6f);
  const ice = new THREE.Color(0x9ce1f5);
  const thermalTint = new THREE.Color();
  let frame: FilmDirection | undefined;
  let progress = 0;
  let width = 0;
  let height = 0;
  let lost = false;
  let disposed = false;
  let active = false;
  let ready = false;
  let drawnProgress = -1;
  let dirty = true;
  let shadowPose = -1;
  let lastShadowAt = -Infinity;
  let cancelDraw: (() => void) | undefined;
  let cancelWarmup: (() => void) | undefined;
  let settings: StudioSettings | null = null;
  let inspection: InspectionView | undefined;
  let appliedColor = referenceEnamel.color;
  let shadowYaw = Infinity;
  let shadowFlip = Infinity;
  let quality = 1;
  let slowDraws = 0;
  let quickDraws = 0;
  let lastResizeAt = 0;
  let lastDrawCost = 0;
  let inspectionInterval = 0;
  const radians = THREE.MathUtils.degToRad;
  const markers = events.inspection ? [
    { id: "lid", position: new THREE.Vector3(-0.26, 1.595, 0.31), normal: new THREE.Vector3(-0.25, 0.92, 0.3) },
    { id: "rim", position: new THREE.Vector3(0.31, 1.394, 0.37), normal: new THREE.Vector3(0.64, 0, 0.77) },
    { id: "body", position: new THREE.Vector3(-0.35, -0.13, 0.308), normal: new THREE.Vector3(-0.75, 0, 0.66) },
    { id: "base", position: new THREE.Vector3(0.24, -1.59, 0.29), normal: new THREE.Vector3(0, -1, 0) },
  ].map((marker) => ({ ...marker, element: canvas.parentElement?.querySelector<HTMLButtonElement>(`[data-product-marker="${marker.id}"]`) })) : [];
  const projected = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const towardCamera = new THREE.Vector3();

  function fitBuffer() {
    const denseFilm = !events.inspection && !software;
    const pixelRatio = denseFilm ? 1.65 : 1.25;
    const longestSide = software ? 470 : denseFilm ? 1240 : 960;
    const ratio = Math.min(devicePixelRatio || 1, pixelRatio, longestSide / Math.max(width, height));
    renderer.setDrawingBufferSize(width, height, ratio * quality);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function adaptResolution(time: number) {
    if (events.inspection) {
      if (inspectionInterval <= 0 || inspectionInterval >= 90) return;
      slowDraws = inspectionInterval > 22 || lastDrawCost > 22 ? slowDraws + 1 : Math.max(0, slowDraws - 1);
      quickDraws = inspectionInterval < 19 && lastDrawCost < 10 ? quickDraws + 1 : 0;
    } else {
      slowDraws = lastDrawCost > 22 ? slowDraws + 1 : 0;
      quickDraws = lastDrawCost > 0 && lastDrawCost < 10 ? quickDraws + 1 : 0;
    }
    if (time - lastResizeAt < 1800) return;
    const next = slowDraws >= (events.inspection ? 8 : 5) ? Math.max(0.65, quality - 0.12) : quickDraws >= (events.inspection ? 180 : 48) ? Math.min(1, quality + 0.08) : quality;
    if (next === quality) return;
    quality = next;
    slowDraws = quickDraws = 0;
    lastResizeAt = time;
    fitBuffer();
  }

  function precompileFilm() {
    cancelWarmup = undefined;
    if (lost || disposed || !active || progress >= 0.584) return;
    const previous = model.cutMaterials.map(material => material.transparent);
    try {
      void renderer.compileAsync(scene, camera).catch(() => undefined);
      // The front shell changes shader variants as it fades to reveal the liner.
      for (const material of model.cutMaterials) material.transparent = true;
      void renderer.compileAsync(model.product, camera, scene).catch(() => undefined);
    } catch {
      // The renderer can still compile on demand if idle preparation fails.
    } finally {
      model.cutMaterials.forEach((material, index) => {
        material.transparent = previous[index];
        material.needsUpdate = true;
      });
    }
  }

  function draw() {
    cancelDraw = undefined;
    if (lost || disposed || !active || !width || !height || !frame) return;
    if (!dirty && Math.abs(drawnProgress - progress) < 0.00045) return;
    const started = performance.now();
    adaptResolution(started);
    const { dive, lift, spread, interior, warm, cold } = frame;
    const flip = inspection?.flip ?? settings?.flip ?? frame.flip;
    if (inspection) model.position(0, 0, 0, radians(flip));
    else model.positionFilm(lift, spread, interior, radians(flip), frame.underside, settings?.spread);
    model.product.position.set(settings?.x ?? 0, settings?.y ?? 0, settings?.z ?? 0);
    if (inspection) {
      model.product.rotateY(radians(inspection.yaw));
      if (inspection.color !== appliedColor) {
        appliedColor = inspection.color;
        model.setEnamel({ ...referenceEnamel, color: appliedColor });
      }
    }
    if (settings) {
      model.product.rotateX(radians(settings.rotateX));
      model.product.rotateY(radians(settings.rotateY));
      model.product.rotateZ(radians(settings.rotateZ));
    }
    let targetHeight = frame.targetY;
    if (inspection) {
      const elevation = radians(inspection.elevation);
      const radial = Math.cos(elevation) * inspectionOrbit.radius;
      // Ease off the component's vertical offset as the view approaches the side.
      const towardDetail = inspection.elevation * Math.sign(inspection.target);
      targetHeight = inspection.target * THREE.MathUtils.smoothstep(towardDetail, 15, 48);
      camera.position.set(Math.sin(0.035) * radial, targetHeight + Math.sin(elevation) * inspectionOrbit.radius, Math.cos(0.035) * radial);
      const ground = THREE.MathUtils.smoothstep(inspection.elevation, -12, 9);
      floor.visible = contact.shadow.visible = ground > 0;
      floor.material.opacity = 0.16 * ground;
      contact.shadow.material.opacity = 0.3 * ground;
    } else {
      const angle = frame.orbit + radians(settings?.orbit ?? 0);
      const distance = frame.distance + (settings?.dolly ?? 0);
      camera.position.set(
        Math.sin(angle) * distance + (settings?.cameraX ?? 0),
        frame.elevation + (settings?.cameraY ?? 0),
        Math.cos(angle) * distance + (settings?.cameraZ ?? 0),
      );
    }
    const fov = 32 + dive * 1.8 + (settings?.fov ?? 0);
    const zoom = inspection?.zoom ?? settings?.zoom ?? 1;
    if (camera.fov !== fov || camera.zoom !== zoom) {
      camera.fov = fov;
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
    const targetX = inspection ? 0 : frame.targetX;
    camera.lookAt(targetX + (settings?.targetX ?? 0), targetHeight + (settings?.targetY ?? 0), settings?.targetZ ?? 0);
    if (settings) {
      camera.rotateX(radians(settings.pitch));
      camera.rotateY(radians(settings.yaw));
      camera.rotateZ(radians(settings.roll));
    }
    const thermalWeight = Math.min(1, warm + cold);
    const coldShare = cold / (warm + cold || 1);
    thermalTint.copy(amber).lerp(ice, coldShare);
    insideLight.position.set(-0.19 + dive * 0.38, 0.94 - dive * 0.19 + cold * 0.13, 0.32 - cold * 0.16);
    insideLight.intensity = interior * (0.82 + warm * 1.28 + cold * 1.32);
    insideLight.color.copy(neutral).lerp(thermalTint, thermalWeight);
    rim.color.copy(neutral).lerp(thermalTint, thermalWeight * (0.74 + coldShare * 0.14));
    key.intensity = (2.4 - interior * 0.46 + frame.underside * 0.18) * (settings?.key ?? 1);
    fill.intensity = (inspection ? 1.27 : 1.09 + frame.underside * 0.62) * (settings?.fill ?? 1);
    rim.intensity = (inspection ? 2.7 : 3.04 + frame.underside * 0.4) * (settings?.rim ?? 1);
    atmosphere?.update((progress - 0.57) / 0.24, warm, cold, renderer.getPixelRatio());
    if (renderer.shadowMap.enabled) {
      if (inspection) {
        if (floor.visible && started - lastShadowAt > 48 && (Math.abs(inspection.yaw - shadowYaw) > 3.5 || Math.abs(flip - shadowFlip) > 2)) {
          renderer.shadowMap.needsUpdate = true;
          lastShadowAt = started;
          shadowYaw = inspection.yaw;
          shadowFlip = flip;
        }
      } else {
        const currentShadowPose = progress;
        if (dirty || (started - lastShadowAt > 46 && Math.abs(currentShadowPose - shadowPose) > 0.008)) {
          renderer.shadowMap.needsUpdate = true;
          lastShadowAt = started;
          shadowPose = currentShadowPose;
        }
      }
    }
    renderer.render(scene, camera);
    lastDrawCost = performance.now() - started;
    if (inspection) {
      for (const marker of markers) {
        const { element } = marker;
        if (!element) continue;
        projected.copy(marker.position).applyMatrix4(model.product.matrixWorld);
        towardCamera.subVectors(camera.position, projected).normalize();
        normal.copy(marker.normal).transformDirection(model.product.matrixWorld);
        const facing = towardCamera.dot(normal) > 0.17;
        projected.project(camera);
        const x = Math.round((projected.x * 0.5 + 0.5) * width);
        const y = Math.round((0.5 - projected.y * 0.5) * height);
        const hidden = !facing || projected.z < -1 || projected.z > 1 || x < 22 || y < 22 || x > width - 22 || y > height - 22;
        if (element.hidden !== hidden) element.hidden = hidden;
        if (hidden) continue;
        const transform = `translate3d(${x}px, ${y}px, 0px)`;
        if (element.style.transform !== transform) element.style.transform = transform;
      }
    } else drawCallouts?.(camera, width, height, frame.partLabels, frame.sectionLabels);
    drawnProgress = progress;
    dirty = false;
    if (!ready) {
      ready = true;
      canvas.dataset.studioReady = "";
      events.onReady?.();
      if (!inspection && parallelCompile && progress < 0.584) {
        cancelWarmup = prepareStudio(precompileFilm);
      }
    }
  }

  function queueDraw() {
    if (cancelDraw || !active || lost || disposed || !frame) return;
    if (dirty || Math.abs(drawnProgress - progress) >= 0.00045) cancelDraw = schedule(draw);
  }

  function resize() {
    if (events.inspection && !active) return;
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    if (!width || !height || lost) return;
    fitBuffer();
    dirty = true;
    queueDraw();
  }

  function loseContext() {
    lost = true;
    cancelWarmup?.();
    cancelDraw?.();
    cancelDraw = undefined;
    delete canvas.dataset.studioReady;
    events.onLost?.();
  }

  function restoreContext() {
    try {
      // The convolved reflection map is a render target, so its pixels are lost with the context.
      const restoredEnvironment = createStudioEnvironment(renderer);
      environment.dispose();
      environment = restoredEnvironment;
      scene.environment = restoredEnvironment.texture;
    } catch {
      return;
    }
    lost = false;
    ready = false;
    dirty = true;
    if (width && height) fitBuffer();
    queueDraw();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener("webglcontextlost", loseContext);
  if (!events.inspection) canvas.addEventListener("webglcontextrestored", restoreContext);
  function redrawAfterAsset() {
    dirty = true;
    queueDraw();
  }
  void model.logoLoaded.then(redrawAfterAsset);
  void model.baseLoaded?.then(redrawAfterAsset);
  resize();

  return {
    render(direction: FilmDirection, position: number, visible: boolean) {
      frame = direction;
      progress = position;
      active = visible;
      if (active) queueDraw();
    },
    renderInspection(view: InspectionView, visible: boolean, interval = 0) {
      if (!inspection) {
        key.position.set(3.1, 6.2, 3.7);
        key.shadow.radius = 2.4;
      }
      inspection = view;
      frame = inspectionDirection;
      const waking = visible && !active;
      active = visible;
      inspectionInterval = interval;
      dirty = true;
      if (waking) resize();
      cancelDraw?.();
      cancelDraw = undefined;
      if (active) draw();
      return active && ready && !lost && !!width && !!height;
    },
    setSettings(value: StudioSettings | null) {
      settings = value;
      model.setEnamel(value ?? undefined);
      key.color.copy(value ? studioWhite(value.kelvin, whiteBalance) : keyColor);
      hemisphere.intensity = 0.77 * (value?.ambient ?? 1);
      scene.environmentIntensity = 0.92 * (value?.reflections ?? 1);
      renderer.toneMappingExposure = value?.exposure ?? 1.03;
      renderer.shadowMap.enabled = !software && (value?.shadows ?? true);
      contact.shadow.visible = value?.shadows ?? true;
      dirty = true;
      queueDraw();
    },
    dispose() {
      disposed = true;
      cancelWarmup?.();
      cancelDraw?.();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", loseContext);
      if (!events.inspection) canvas.removeEventListener("webglcontextrestored", restoreContext);
      model.dispose();
      atmosphere?.dispose();
      contact.dispose();
      key.shadow.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      environment.dispose();
      renderer.dispose();
      delete canvas.dataset.studioReady;
    },
  };
}
