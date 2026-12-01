import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createFramePlayer, type FrameSequence } from "@/components/product-hero/frame-sequence";
import { chapterTimes, sampleDirection } from "./cinematic-direction";
import { finishOptions, readExploration, setExploration, studioFromExploration, subscribeExploration } from "./webgl/exploration-state";
import { readStudioSettings, subscribeStudioSettings } from "./webgl/studio-settings";
import type { createTransitStudio } from "./webgl/transit-studio";

const INSIDE_START = chapterTimes[2];
const INSIDE_END = chapterTimes[3];

const directionVariables = {
  camera: "--camera", macro: "--macro", detailCamera: "--detail-camera", lift: "--lift", interior: "--interior", dive: "--dive",
  warm: "--warm", cold: "--cold", closing: "--closing", modelMix: "--model-mix",
} as const;
const directionKeys = Object.keys(directionVariables) as (keyof typeof directionVariables)[];

function nextGsapFrame(callback: () => void) {
  const scheduled = gsap.ticker.add(callback, true);
  return () => gsap.ticker.remove(scheduled);
}

function schedulePreparation(callback: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const idle = window.requestIdleCallback(callback, { timeout: 780 });
    return () => window.cancelIdleCallback(idle);
  }
  const timer = window.setTimeout(callback, 80);
  return () => window.clearTimeout(timer);
}

function composeChapters(timeline: gsap.core.Timeline, panels: HTMLElement[]) {
  for (const [index, panel] of panels.entries()) {
    const start = chapterTimes[index];
    const chapter = panel.dataset.filmPanel;
    if (chapter) timeline.addLabel(chapter, start);
    const next = chapterTimes[index + 1];
    const exitDuration = panel.dataset.filmPanel === "termica" ? 0.025 : 0.04;
    if (next !== undefined) timeline.to(panel, { opacity: 0, duration: exitDuration, ease: "sine.inOut" }, next - exitDuration + 0.009);
    if (index > 0) timeline.to(panel, { opacity: 1, duration: 0.049, ease: "sine.inOut" }, start - 0.008);

    const title = panel.querySelectorAll(".chapter-title [data-text-unit]");
    const details = panel.querySelectorAll("[data-film-detail], .chapter-description [data-text-unit]");
    timeline.fromTo(title, { yPercent: index === 0 ? 16 : 78, opacity: index === 0 ? 0.8 : 0 }, {
      yPercent: 0, opacity: 1, duration: 0.055, stagger: 0.003, ease: "power2.out",
    }, start + (index === 0 ? 0 : 0.004));
    if (index > 0) {
      timeline.fromTo(details, { y: 15, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.043, stagger: 0.005, ease: "power2.out",
      }, start + 0.027);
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
  const thermalCue = scene.querySelector<HTMLElement>(".thermal-cue");
  const specification = document.getElementById("ficha-tecnica");
  const onSpecAnchor = location.hash === "#ficha-tecnica" && (specification?.getBoundingClientRect().top ?? Infinity) < innerHeight;
  if (!art || !progressBar || panels.length !== chapterTimes.length) return;

  gsap.registerPlugin(ScrollTrigger);
  let player: ReturnType<typeof createFramePlayer>;
  let playerInitialized = false;
  let studio: ReturnType<typeof createTransitStudio>;
  let studioRequested = false;
  let cancelPreparation: (() => void) | undefined;
  const studioModule = studioCanvas ? import("./webgl/transit-studio").catch(() => undefined) : undefined;
  let studioControls = process.env.NODE_ENV === "development" ? readStudioSettings() : null;
  let settings = studioControls;
  let unsubscribeSettings: (() => void) | undefined;
  let unsubscribeExplorer: (() => void) | undefined;
  let exploration = readExploration();
  const explorerMotion = { flip: 0, color: finishOptions.olive.color };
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
        end: () => `+=${Math.round(scene.clientHeight * (mobile.matches ? 4.15 : 4.7))}`,
        pin: true,
        scrub: mobile.matches ? 0.18 : 0.21,
        refreshPriority: -1,
        invalidateOnRefresh: true,
        onToggle: () => callbacks.onToggle?.(),
      },
    });

    timeline.to(progressBar, { scaleX: 1, duration: 1 }, 0);

    composeChapters(timeline, panels);

    let lastChapter = -1;
    let lastThermalPosition = 47;
    const previous: Partial<Record<keyof typeof directionVariables, number>> = {};
    const update = () => {
      const progress = timeline.progress();
      const visible = timeline.scrollTrigger?.isActive === true;
      const canExplore = visible && progress >= chapterTimes[4];
      scene.toggleAttribute("data-film-visible", visible);
      if (exploration && !canExplore) {
        setExploration(null);
        return;
      }
      const index = chapterTimes.findLastIndex((start) => progress >= start);
      const direction = sampleDirection(progress);
      if (settings) {
        direction.modelMix = 1;
        if (settings.lift >= 0) direction.lift = settings.lift;
        if (settings.cut >= 0) direction.interior = settings.cut;
        if (settings.warm >= 0) direction.warm = settings.warm;
        if (settings.cold >= 0) direction.cold = settings.cold;
      }
      if (exploration && !studioControls) direction.dive = direction.closing = 0;
      for (const key of directionKeys) {
        const value = Math.round(direction[key] * 10000) / 10000;
        if (previous[key] === value) continue;
        previous[key] = value;
        art.style.setProperty(directionVariables[key], String(value));
      }
      const thermalPosition = Math.round((47 - direction.warm * 43 + direction.cold * 48) * 10) / 10;
      if (thermalPosition !== lastThermalPosition) {
        thermalCue?.style.setProperty("--thermal-position", `${thermalPosition}%`);
        lastThermalPosition = thermalPosition;
      }
      if (studioCanvas && !studioRequested && visible && progress < 0.99) {
        studioRequested = true;
        cancelPreparation = schedulePreparation(() => {
          void studioModule?.then((module) => {
            if (disposed) return;
            if (!timeline.scrollTrigger?.isActive) {
              studioRequested = false;
              return;
            }
            studio = module?.createTransitStudio(studioCanvas, nextGsapFrame);
            if (settings) studio?.setSettings(settings, !!exploration);
            update();
          }).catch(() => undefined);
        });
      }
      studio?.render(direction, progress, visible);
      if (index !== lastChapter) {
        lastChapter = index;
        scene.dataset.filmChapter = panels[index].dataset.filmPanel;
        if (chapterNumber) chapterNumber.textContent = String(index + 2).padStart(2, "0");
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
    const applySettings = () => {
      settings = studioControls ?? (exploration ? { ...studioFromExploration(exploration), ...explorerMotion } : null);
      studio?.setSettings(settings, !!exploration && !studioControls);
      update();
    };
    if (studioCanvas) {
      unsubscribeExplorer = subscribeExploration(() => {
        const next = readExploration();
        const previous = exploration;
        exploration = next;
        if (!next || !previous) {
          gsap.killTweensOf(explorerMotion);
          Object.assign(explorerMotion, next ? { flip: next.lidOpen ? 105 : 0, color: finishOptions[next.finish].color } : { flip: 0, color: finishOptions.olive.color });
        } else if (next.lidOpen !== previous.lidOpen || next.finish !== previous.finish) {
          gsap.to(explorerMotion, {
            flip: next.lidOpen ? 105 : 0, color: finishOptions[next.finish].color,
            duration: 0.35, ease: "power2.out", overwrite: true, onUpdate: applySettings,
          });
        }
        applySettings();
      });
    }
    if (process.env.NODE_ENV === "development") {
      unsubscribeSettings = subscribeStudioSettings((value) => {
        studioControls = value;
        applySettings();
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
    unsubscribeExplorer?.();
    gsap.killTweensOf(explorerMotion);
    if (studioCanvas) setExploration(null);
    cancelPreparation?.();
    context.revert();
    player?.destroy();
    studio?.dispose();
    for (const key of directionKeys) art.style.removeProperty(directionVariables[key]);
    thermalCue?.style.removeProperty("--thermal-position");
    asset?.dispatchEvent(new CustomEvent("transit:inside-progress", { detail: { progress: 0, active: false } }));
    delete scene.dataset.filmActive;
    delete scene.dataset.filmVisible;
    delete scene.dataset.filmChapter;
  };
}
