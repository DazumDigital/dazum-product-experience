import { gsap } from "gsap";

export function nextStudioFrame(callback: () => void) {
  const scheduled = gsap.ticker.add(callback, true);
  return () => gsap.ticker.remove(scheduled);
}

export function prepareStudio(callback: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const idle = window.requestIdleCallback(callback, { timeout: 780 });
    return () => window.cancelIdleCallback(idle);
  }
  const timer = window.setTimeout(callback, 80);
  return () => window.clearTimeout(timer);
}
