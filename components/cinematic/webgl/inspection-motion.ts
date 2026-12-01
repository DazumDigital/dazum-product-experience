import { gsap } from "gsap";
import { initialInspection, wrapAngle, type InspectionView } from "./exploration-state";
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
    view.yaw = goal.yaw = wrapAngle(view.yaw + Math.min(delta, 34) * 0.012);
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

  function update(changes: Partial<InspectionView>, animate = false) {
    Object.assign(goal, changes);
    if (visible && !reduced && animate && !unavailable) {
      gsap.to(view, {
        ...changes, duration: 0.29, ease: "power2.out", overwrite: "auto",
        onUpdate() { render(); callbacks.onDraw(view); },
      });
    } else {
      gsap.killTweensOf(view, Object.keys(changes).join(","));
      Object.assign(view, changes);
      render();
      callbacks.onDraw(view);
    }
  }

  function stopYaw() {
    gsap.killTweensOf(view, "yaw");
    goal.yaw = view.yaw;
    return view.yaw;
  }

  return {
    stopYaw,
    update,
    reset() {
      const turn = wrapAngle(-view.yaw + 180) - 180;
      update({ yaw: view.yaw + turn, zoom: initialInspection.zoom, rise: initialInspection.rise }, true);
    },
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
      if (value && !automatic) stopYaw();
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
