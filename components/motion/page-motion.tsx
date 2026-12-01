"use client";

import { useEffect } from "react";
import { attachMicrointeractions } from "./microinteractions";
import { attachScrollReveal } from "./scroll-reveal";

function keepInitialSectionAnchor() {
  if (!["#exploracao-360", "#ficha-tecnica"].includes(location.hash) || !("ResizeObserver" in window)) return;
  const section = document.getElementById(location.hash.slice(1));
  const main = section?.closest("main");
  if (!section || !main) return;

  // The two pinned scenes change the document height after a direct hash has already scrolled.
  const observer = new ResizeObserver(() => section.scrollIntoView({ block: "start" }));
  const releaseOn = ["wheel", "pointerdown", "keydown", "hashchange"];
  function release() {
    observer.disconnect();
    for (const event of releaseOn) window.removeEventListener(event, release);
  }

  observer.observe(main);
  for (const event of releaseOn) window.addEventListener(event, release, { passive: true });
  return release;
}

export function PageMotion() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const releaseAnchor = keepInitialSectionAnchor();
    let cleanup: (() => void) | undefined;

    function sync() {
      cleanup?.();
      cleanup = undefined;
      if (preference.matches) return;
      const releaseReveal = attachScrollReveal();
      const releaseMicrointeractions = attachMicrointeractions();
      cleanup = () => {
        releaseReveal?.();
        releaseMicrointeractions();
      };
    }

    sync();
    preference.addEventListener("change", sync);
    return () => {
      releaseAnchor?.();
      cleanup?.();
      preference.removeEventListener("change", sync);
    };
  }, []);

  return null;
}
