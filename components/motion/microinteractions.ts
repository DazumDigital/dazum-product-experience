const MAX_TILT = 1.35;

export function attachMicrointeractions() {
  const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const targets = [...document.querySelectorAll<HTMLElement>("[data-micro-surface]")];
  let unbind: (() => void) | undefined;

  function syncHover() {
    unbind?.();
    unbind = undefined;
    if (!hover.matches) return;

    const cleanup = targets.map((target) => {
      let frame = 0;
      let pointer: PointerEvent | undefined;

      function update() {
        frame = 0;
        if (!pointer) return;
        const { left, top, width, height } = target.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (pointer.clientX - left) / width));
        const y = Math.max(0, Math.min(1, (pointer.clientY - top) / height));
        target.style.setProperty("--pointer-x", `${x * 100}%`);
        target.style.setProperty("--pointer-y", `${y * 100}%`);
        target.style.setProperty("--tilt-x", `${(0.5 - y) * 2 * MAX_TILT}deg`);
        target.style.setProperty("--tilt-y", `${(x - 0.5) * 2 * MAX_TILT}deg`);
        target.dataset.microActive = "";
      }

      function move(event: PointerEvent) {
        if (event.pointerType !== "mouse") return;
        pointer = event;
        if (!frame) frame = requestAnimationFrame(update);
      }

      function reset() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        pointer = undefined;
        delete target.dataset.microActive;
      }

      target.addEventListener("pointermove", move, { passive: true });
      target.addEventListener("pointerleave", reset);
      return () => {
        reset();
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerleave", reset);
      };
    });
    unbind = () => cleanup.forEach((release) => release());
  }

  syncHover();
  hover.addEventListener("change", syncHover);
  return () => {
    unbind?.();
    hover.removeEventListener("change", syncHover);
  };
}
