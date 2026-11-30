"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { FrameSequence } from "@/components/product-hero/frame-sequence";

export function CinematicScroller({ children, insideSequence }: { children: ReactNode; insideSequence?: FrameSequence }) {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isNear = !("IntersectionObserver" in window);
    let disposed = false;
    let stop: (() => void) | undefined;

    const sync = async () => {
      if (preference.matches) {
        stop?.();
        stop = undefined;
        return;
      }
      if (!isNear || stop) return;
      try {
        const { activateCinematic } = await import("./cinematic-timeline");
        if (!disposed && !preference.matches && !stop) stop = activateCinematic(scene, insideSequence);
      } catch {
        // The server-rendered chapters remain available when the motion chunk fails.
      }
    };

    const observer = isNear ? undefined : new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      isNear = true;
      observer?.disconnect();
      void sync();
    }, { rootMargin: "125% 0px" });

    observer?.observe(scene);
    preference.addEventListener("change", sync);
    void sync();
    return () => {
      disposed = true;
      observer?.disconnect();
      preference.removeEventListener("change", sync);
      stop?.();
    };
  }, [insideSequence]);

  return <div className="cinematic-scene" ref={sceneRef} data-cinematic-scene>{children}</div>;
}
