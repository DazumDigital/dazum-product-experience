"use client";

import { useEffect, type RefObject } from "react";
import { createFramePlayer, type FrameSequence } from "./frame-sequence";

const IMMERSION_START = 0.29;
const IMMERSION_END = 0.88;

export function useHeroMotion(
  sceneRef: RefObject<HTMLDivElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  sequence: FrameSequence | undefined,
  requestDetail: () => void,
) {
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let stop: (() => void) | undefined;

    const setup = async () => {
      if (preference.matches || stop) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed || preference.matches || stop) return;

      gsap.registerPlugin(ScrollTrigger);
      const canvas = canvasRef.current;
      const player = canvas && sequence ? createFramePlayer(canvas, sequence) : undefined;
      const media = gsap.matchMedia(scene);

      media.add({ mobile: "(max-width: 767px)", desktop: "(min-width: 768px)" }, ({ conditions }) => {
        const { mobile } = conditions ?? {};
        scene.dataset.motion = "active";

        const scrub = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scene,
            pin: true,
            start: "top top",
            end: () => `+=${Math.round(scene.clientHeight * (mobile ? 1.55 : 2.1))}`,
            scrub: mobile ? 0.16 : 0.19,
            invalidateOnRefresh: true,
          },
        });

        scrub
          .to("[data-stage]", { "--reveal": 1, duration: 0.32, ease: "power2.inOut" }, 0)
          .to("[data-copy-left]", { x: mobile ? "-12vw" : "-16vw", opacity: 0, duration: 0.24, ease: "sine.inOut" }, 0.02)
          .to("[data-copy-right]", { x: mobile ? "13vw" : "18vw", opacity: 0, duration: 0.24, ease: "sine.inOut" }, 0.036)
          .to("[data-intro]", { opacity: 0, duration: 0.15 }, 0.01)
          .to("[data-scroll-guide]", { opacity: 0, duration: 0.1 }, 0)
          .to("[data-immersion]", { opacity: 1, duration: 0.09 }, 0.29)
          .call(requestDetail, [], 0.12)
          .to("[data-stage-photos]", { "--angle": 1, duration: 0.155, ease: "sine.inOut" }, 0.26)
          .to("[data-stage-photos]", { "--detail": 1, duration: 0.068, ease: "sine.inOut" }, 0.414)
          .to("[data-stage-photos]", { "--detail": 0, duration: 0.065, ease: "sine.inOut" }, 0.547)
          .to("[data-stage-photos]", { "--close-travel": 1, duration: 0.155, ease: "sine.inOut" }, 0.619)
          .to("[data-stage-photos]", { "--close": 1, duration: 0.108, ease: "sine.inOut" }, 0.624)
          .to("[data-stage-photos]", { "--close": 0, "--close-travel": 0, duration: 0.112, ease: "sine.inOut" }, 0.794)
          .to("[data-stage-photos]", { "--angle": 0, duration: 0.12, ease: "sine.inOut" }, 0.836)
          .to("[data-immersion]", { opacity: 0, duration: 0.093, ease: "sine.inOut" }, 0.862)
          .to("[data-stage]", { "--exit": 1, duration: 0.176, ease: "sine.inOut" }, 0.824)
          .to("[data-scroll-progress]", { scaleX: 1, duration: 1 }, 0);

        const caption = scene.querySelector<HTMLElement>("[data-immersion]");
        const syncProgress = () => {
          const progress = scrub.progress();
          scene.classList.toggle("is-immersed", progress >= 0.25);
          player?.seek((progress - IMMERSION_START) / (IMMERSION_END - IMMERSION_START), progress >= IMMERSION_START);
          if (caption) {
            const current = progress < 0.33 || progress > 0.89 ? "frente"
              : progress >= 0.45 && progress < 0.58 ? "acabamento"
              : progress >= 0.665 && progress < 0.86 ? "tampa" : "perfil";
            if (caption.dataset.current !== current) caption.dataset.current = current;
          }
        };
        scrub.eventCallback("onUpdate", syncProgress);
        syncProgress();

        return () => {
          delete scene.dataset.motion;
          scene.classList.remove("is-immersed");
        };
      });

      stop = () => {
        media.revert();
        player?.destroy();
      };
    };

    function syncPreference() {
      if (preference.matches) {
        stop?.();
        stop = undefined;
      } else {
        // The server-rendered composition remains usable if the motion bundle cannot load.
        void setup().catch(() => undefined);
      }
    }

    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => {
      disposed = true;
      stop?.();
      preference.removeEventListener("change", syncPreference);
    };
  }, [sceneRef, canvasRef, sequence, requestDetail]);
}
