import { gsap } from "gsap";
import { initialCamera, initialInspection, wrapAngle, type InspectionCamera, type InspectionView } from "./exploration-state";
import { createTransitStudio } from "./transit-studio";
import { nextStudioFrame } from "./studio-timing";

export { prepareStudio } from "./studio-timing";

export function createInspection(canvas: HTMLCanvasElement, callbacks: {
  onDraw: (view: InspectionView) => void;
  onReady: () => void;
  onUnavailable: () => void;
}) {
  const view = { ...initialInspection };
  const goal = { ...initialInspection };
  let visible = false;
  let automatic = false;
  let reduced = false;
  let ready = false;
  let unavailable = false;
  let spinning = false;

  const studio = createTransitStudio(canvas, nextStudioFrame, {
    onReady() {
      ready = true;
      callbacks.onReady();
      syncSpin();
    },
    onLost() {
      unavailable = true;
      syncSpin();
      gsap.killTweensOf(view);
      callbacks.onUnavailable();
    },
  });
  if (!studio) return;

  function render() {
    if (visible && !unavailable) studio?.renderInspection(view, true);
  }

  function spin(_time: number, delta: number) {
    view.yaw = goal.yaw = wrapAngle(view.yaw + Math.min(delta, 34) * 0.015);
    render();
    callbacks.onDraw(view);
  }

  function syncSpin() {
    const next = visible && ready && !unavailable && automatic && !reduced;
    if (next === spinning) return;
    spinning = next;
    if (next) gsap.ticker.add(spin);
    else gsap.ticker.remove(spin);
  }

  function update(changes: Partial<InspectionView>, duration = 0) {
    gsap.killTweensOf(view, Object.keys(changes).join(","));
    Object.assign(goal, changes);
    if (visible && !reduced && duration > 0 && !unavailable) {
      gsap.to(view, {
        ...changes, duration, ease: "power2.out",
        onUpdate() { render(); callbacks.onDraw(view); },
      });
    } else {
      Object.assign(view, changes);
      render();
      callbacks.onDraw(view);
    }
  }

  function aim(camera: InspectionCamera, duration: number) {
    const turn = wrapAngle(camera.yaw - view.yaw + 180) - 180;
    update({ ...camera, yaw: view.yaw + turn }, duration);
  }

  return {
    update,
    interruptCamera() {
      gsap.killTweensOf(view, "yaw,zoom,rise,target");
      const { yaw, zoom, rise, target } = view;
      Object.assign(goal, { yaw, zoom, rise, target });
      return yaw;
    },
    focus(camera: InspectionCamera) { aim(camera, 0.46); },
    reset() { aim(initialCamera, 0.32); },
    setVisible(value: boolean) {
      if (visible === value) return;
      visible = value;
      if (visible) render();
      else {
        gsap.killTweensOf(view);
        Object.assign(view, goal);
        studio.renderInspection(view, false);
        callbacks.onDraw(view);
      }
      syncSpin();
    },
    setAutomatic(value: boolean) {
      if (value && !automatic) {
        gsap.killTweensOf(view, "yaw");
        goal.yaw = view.yaw;
      }
      automatic = value;
      syncSpin();
    },
    setReduced(value: boolean) {
      reduced = value;
      if (reduced) {
        gsap.killTweensOf(view);
        Object.assign(view, goal);
        render();
        callbacks.onDraw(view);
      }
      syncSpin();
    },
    dispose() {
      visible = false;
      syncSpin();
      gsap.killTweensOf(view);
      studio.dispose();
    },
  };
}
