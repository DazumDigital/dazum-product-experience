import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createFramePlayer, type FrameSequence } from "@/components/product-hero/frame-sequence";
import { transitChapters } from "@/lib/transit-chapters";
import { sampleDirection } from "./cinematic-direction";
import { readStudioSettings, subscribeStudioSettings } from "./webgl/studio-settings";
import { nextStudioFrame, prepareStudio } from "./webgl/studio-timing";
import type { createTransitStudio } from "./webgl/transit-studio";

const INSIDE_START = transitChapters[4].start;
const INSIDE_END = transitChapters[5].start;

const directionVariables = {
  macro: "--macro", detailCamera: "--detail-camera", lift: "--lift", interior: "--interior", dive: "--dive",
  warm: "--warm", cold: "--cold", closing: "--closing",
} as const;
const directionKeys = Object.keys(directionVariables) as (keyof typeof directionVariables)[];

function composeChapters(timeline: gsap.core.Timeline, panels: HTMLElement[]) {
  for (const [index, panel] of panels.entries()) {
    const { id, start } = transitChapters[index];
    timeline.addLabel(id, start);
    const next = transitChapters[index + 1]?.start;
    if (next !== undefined) timeline.to(panel, { opacity: 0, duration: 0.027, ease: "sine.inOut" }, next - 0.029);
    if (index > 0) timeline.to(panel, { opacity: 1, duration: 0.032, ease: "sine.inOut" }, start);

    const title = panel.querySelectorAll(".chapter-title [data-text-unit]");
    const details = panel.querySelectorAll("[data-film-detail], .chapter-description [data-text-unit]");
    timeline.fromTo(title, { yPercent: index === 0 ? 10 : 38, opacity: index === 0 ? 0.96 : 0 }, {
      yPercent: 0, opacity: 1, duration: 0.043, stagger: 0.003, ease: "power2.out",
    }, start + (index === 0 ? 0 : 0.004));
    if (index > 0) {
      timeline.fromTo(details, { y: 10, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.033, stagger: 0.004, ease: "power2.out",
      }, start + 0.019);
    }
  }
}

export function activateCinematic(scene: HTMLElement, insideSequence?: FrameSequence) {
  const panels = [...scene.querySelectorAll<HTMLElement>("[data-film-panel]")];
  const progressBar = scene.querySelector<HTMLElement>("[data-film-track]");
  const chapterNumber = scene.querySelector<HTMLElement>("[data-film-number]");
  const canvas = scene.querySelector<HTMLCanvasElement>("[data-inside-canvas]");
  const asset = scene.querySelector<HTMLElement>("[data-inside-asset]");
  const studioCanvas = scene.querySelector<HTMLCanvasElement>("[data-transit-studio]");
  const art = scene.querySelector<HTMLElement>(".cinematic-art");
  const specification = document.getElementById("ficha-tecnica");
  const onSpecAnchor = location.hash === "#ficha-tecnica" && (specification?.getBoundingClientRect().top ?? Infinity) < innerHeight;
  if (!art || !progressBar || panels.length !== transitChapters.length) return;

  gsap.registerPlugin(ScrollTrigger);
  let player: ReturnType<typeof createFramePlayer>;
  let playerInitialized = false;
  let studio: ReturnType<typeof createTransitStudio>;
  let studioRequested = false;
  let cancelPreparation: (() => void) | undefined;
  const studioModule = studioCanvas ? import("./webgl/transit-studio").catch(() => undefined) : undefined;
  let settings = process.env.NODE_ENV === "development" ? readStudioSettings() : null;
  let unsubscribeSettings: (() => void) | undefined;
  let disposed = false;
  const mobile = matchMedia("(max-width: 767px) and (orientation: portrait)");
  scene.dataset.filmActive = "";

  const context = gsap.context(() => {
    const callbacks: { onToggle?: () => void } = {};
    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: scene,
        start: "top top",
        end: () => `+=${Math.round(scene.clientHeight * (mobile.matches ? 5.35 : 5.8))}`,
        pin: true,
        scrub: mobile.matches ? 0.17 : 0.19,
        refreshPriority: -1,
        invalidateOnRefresh: true,
        onToggle: () => callbacks.onToggle?.(),
      },
    });

    timeline.to(progressBar, { scaleX: 1, duration: 1 }, 0);

    composeChapters(timeline, panels);

    let lastChapter = -1;
    const previous: Partial<Record<keyof typeof directionVariables, number>> = {};
    const update = () => {
      const progress = timeline.progress();
      const visible = timeline.scrollTrigger?.isActive === true;
      scene.toggleAttribute("data-film-visible", visible);
      const index = transitChapters.findLastIndex(({ start }) => progress >= start);
      const direction = sampleDirection(progress);
      if (settings) {
        if (settings.lift >= 0) direction.lift = settings.lift;
        if (settings.cut >= 0) direction.interior = settings.cut;
        if (settings.warm >= 0) direction.warm = settings.warm;
        if (settings.cold >= 0) direction.cold = settings.cold;
      }
      for (const key of directionKeys) {
        const value = Math.round(direction[key] * 10000) / 10000;
        if (previous[key] === value) continue;
        previous[key] = value;
        art.style.setProperty(directionVariables[key], String(value));
      }
      if (studioCanvas && !studioRequested && visible) {
        studioRequested = true;
        cancelPreparation = prepareStudio(() => {
          void studioModule?.then((module) => {
            if (disposed) return;
            if (!timeline.scrollTrigger?.isActive) {
              studioRequested = false;
              return;
            }
            studio = module?.createTransitStudio(studioCanvas, nextStudioFrame);
            if (settings) studio?.setSettings(settings);
            update();
          }).catch(() => undefined);
        });
      }
      studio?.render(direction, progress, visible);
      if (index !== lastChapter) {
        lastChapter = index;
        scene.dataset.filmChapter = panels[index].dataset.filmPanel;
        if (chapterNumber) chapterNumber.textContent = String(index + 1).padStart(2, "0");
      }
      const active = progress >= INSIDE_START && progress < INSIDE_END;
      const localProgress = gsap.utils.clamp(0, 1, (progress - INSIDE_START) / (INSIDE_END - INSIDE_START));
      if (!playerInitialized && canvas && insideSequence && progress >= INSIDE_START - 0.06) {
        playerInitialized = true;
        player = createFramePlayer(canvas, insideSequence);
      }
      player?.seek(localProgress, active);
      asset?.dispatchEvent(new CustomEvent("transit:inside-progress", { detail: { progress: localProgress, active } }));
    };
    callbacks.onToggle = update;
    if (process.env.NODE_ENV === "development") {
      unsubscribeSettings = subscribeStudioSettings((value) => {
        settings = value;
        studio?.setSettings(value);
        update();
      });
    }
    timeline.eventCallback("onUpdate", update);
    update();
  }, scene);

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  if (onSpecAnchor) specification?.scrollIntoView();

  return () => {
    disposed = true;
    unsubscribeSettings?.();
    cancelPreparation?.();
    context.revert();
    player?.destroy();
    studio?.dispose();
    for (const key of directionKeys) art.style.removeProperty(directionVariables[key]);
    asset?.dispatchEvent(new CustomEvent("transit:inside-progress", { detail: { progress: 0, active: false } }));
    delete scene.dataset.filmActive;
    delete scene.dataset.filmVisible;
    delete scene.dataset.filmChapter;
  };
}
