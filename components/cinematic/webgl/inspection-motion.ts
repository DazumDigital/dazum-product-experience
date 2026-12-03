import { initialCamera, initialInspection, inspectionOrbit, inspectionZoom, type InspectionCamera, type InspectionView } from "./exploration-state";
import { createTransitStudio } from "./transit-studio";
import { nextStudioFrame, prepareStudio } from "./studio-timing";

export { prepareStudio } from "./studio-timing";

const AUTO_SPEED = 0.015;
const ZOOM_DAMPING_MS = 46;
const INERTIA_MS = 115;
const RELEASE_AFTER_MS = 12_000;

export function createInspection(canvas: HTMLCanvasElement, callbacks: {
  onPose: (view: InspectionView, requestedZoom: number) => void;
  onReady: () => void;
  onSuspend: () => void;
  onUnavailable: () => void;
}) {
  const view = { ...initialInspection };
  let zoomTarget = view.zoom;
  let travel: { from: InspectionCamera; to: InspectionCamera; start: number; duration: number } | undefined;
  let velocity = 0;
  let runningFrame: number | undefined;
  let previousTime: number | undefined;
  let releaseTimer: number | undefined;
  let cancelResume: (() => void) | undefined;
  let visible = false;
  let automatic = false;
  let reduced = false;
  let unavailable = false;
  let contextLost = false;
  let disposed = false;
  let studio: ReturnType<typeof createTransitStudio>;

  function stopFrame() {
    if (runningFrame !== undefined) cancelAnimationFrame(runningFrame);
    runningFrame = undefined;
    previousTime = undefined;
  }

  function clearRelease() {
    if (releaseTimer !== undefined) window.clearTimeout(releaseTimer);
    releaseTimer = undefined;
  }

  function releaseStudio() {
    studio?.dispose();
    studio = undefined;
  }

  function openStudio() {
    try {
      studio = createTransitStudio(canvas, nextStudioFrame, {
        inspection: true,
        onReady: callbacks.onReady,
        onLost() {
          contextLost = true;
          unavailable = true;
          automatic = false;
          stopFrame();
          stopCamera();
          zoomTarget = view.zoom;
          clearRelease();
          releaseStudio();
          callbacks.onUnavailable();
        },
      });
    } catch {
      studio = undefined;
    }
    if (!studio) {
      unavailable = true;
      callbacks.onUnavailable();
    }
  }

  function requestFrame() {
    if (!visible || unavailable || disposed || !studio || runningFrame !== undefined) return;
    runningFrame = requestAnimationFrame(drawFrame);
  }

  function reportPose() {
    callbacks.onPose(view, zoomTarget);
  }

  function drawFrame(now: number) {
    runningFrame = undefined;
    if (!visible || unavailable || disposed || !studio) return;

    const interval = previousTime === undefined ? 0 : now - previousTime;
    const elapsed = Math.min(100, interval || 1000 / 60);
    previousTime = now;
    if (travel) {
      const progress = Math.min(1, (now - travel.start) / travel.duration);
      const ease = 1 - (1 - progress) ** 3;
      for (const key of ["yaw", "elevation", "target"] as const) {
        view[key] = progress === 1 ? travel.to[key] : travel.from[key] + (travel.to[key] - travel.from[key]) * ease;
      }
      if (progress >= 1) travel = undefined;
    } else if (automatic && !reduced) {
      view.yaw += AUTO_SPEED * elapsed;
    } else if (velocity) {
      const decay = Math.exp(-elapsed / INERTIA_MS);
      view.yaw += velocity * INERTIA_MS * (1 - decay);
      velocity *= decay;
      if (Math.abs(velocity) < 0.012) velocity = 0;
    }

    const zoomDelta = zoomTarget - view.zoom;
    view.zoom = reduced || Math.abs(zoomDelta) < 0.0007
      ? zoomTarget
      : view.zoom + zoomDelta * (1 - Math.exp(-elapsed / ZOOM_DAMPING_MS));

    if (studio.renderInspection(view, true, interval)) reportPose();
    if (automatic && !reduced || travel || velocity || view.zoom !== zoomTarget) requestFrame();
    else previousTime = undefined;
  }

  function stopCamera() {
    travel = undefined;
    velocity = 0;
  }

  function aim(camera: InspectionCamera, duration: number) {
    stopCamera();
    zoomTarget = camera.zoom;
    const revolutions = Math.round((view.yaw - camera.yaw) / 360);
    const to = { ...camera, yaw: camera.yaw + revolutions * 360 };
    if (visible && !reduced) travel = { from: { ...view }, to, start: performance.now(), duration };
    else {
      Object.assign(view, to);
      reportPose();
    }
    requestFrame();
  }

  function resumeStudio() {
    cancelResume = prepareStudio(() => {
      cancelResume = undefined;
      if (!visible || unavailable || disposed) return;
      openStudio();
      requestFrame();
    });
  }

  function restoreContext() {
    if (!contextLost || disposed) return;
    contextLost = false;
    unavailable = false;
    callbacks.onSuspend();
    if (visible) resumeStudio();
  }

  canvas.addEventListener("webglcontextrestored", restoreContext);
  openStudio();

  return {
    interruptCamera() {
      stopCamera();
      zoomTarget = view.zoom;
      requestFrame();
      return { yaw: view.yaw, elevation: view.elevation, zoom: view.zoom };
    },
    setOrbit(yaw?: number, elevation?: number) {
      stopCamera();
      if (yaw !== undefined) view.yaw = yaw;
      if (elevation !== undefined) view.elevation = Math.max(inspectionOrbit.min, Math.min(inspectionOrbit.max, elevation));
      if (!visible) reportPose();
      requestFrame();
    },
    releaseOrbit(speed: number) {
      if (reduced || !visible) return;
      velocity = Math.max(-0.24, Math.min(0.24, speed));
      if (Math.abs(velocity) < 0.028) velocity = 0;
      requestFrame();
    },
    setZoom(zoom: number, direct = false) {
      zoomTarget = Math.max(inspectionZoom.min, Math.min(inspectionZoom.max, zoom));
      if (direct || !visible) view.zoom = zoomTarget;
      if (!visible) reportPose();
      requestFrame();
    },
    focus(camera: InspectionCamera) { aim(camera, 360); },
    reset() { aim(initialCamera, 300); },
    setVisible(value: boolean) {
      if (visible === value || disposed) return;
      visible = value;
      clearRelease();
      if (visible && studio) requestFrame();
      else if (visible && !unavailable) resumeStudio();
      else {
        cancelResume?.();
        cancelResume = undefined;
        stopFrame();
        if (travel) Object.assign(view, travel.to);
        stopCamera();
        view.zoom = zoomTarget;
        reportPose();
        studio?.renderInspection(view, false);
        if (studio) releaseTimer = window.setTimeout(() => {
          releaseTimer = undefined;
          releaseStudio();
          callbacks.onSuspend();
        }, RELEASE_AFTER_MS);
      }
    },
    setAutomatic(value: boolean) {
      if (automatic === value) return;
      automatic = value;
      if (value) stopCamera();
      requestFrame();
    },
    setReduced(value: boolean) {
      reduced = value;
      if (reduced) {
        if (travel) Object.assign(view, travel.to);
        stopCamera();
        view.zoom = zoomTarget;
      }
      requestFrame();
    },
    dispose() {
      disposed = true;
      canvas.removeEventListener("webglcontextrestored", restoreContext);
      stopFrame();
      clearRelease();
      cancelResume?.();
      releaseStudio();
    },
  };
}
