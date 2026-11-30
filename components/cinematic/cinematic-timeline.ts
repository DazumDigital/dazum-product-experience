import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createFramePlayer, type FrameSequence } from "@/components/product-hero/frame-sequence";
import { chapterTimes, sampleDirection } from "./cinematic-direction";
import type { createTransitStudio } from "./webgl/transit-studio";

const INSIDE_START = chapterTimes[2];
const INSIDE_END = chapterTimes[3];

const directionVariables = {
  camera: "--camera", macro: "--macro", lift: "--lift", interior: "--interior", dive: "--dive",
  warm: "--warm", cold: "--cold", closing: "--closing", modelMix: "--model-mix",
} as const;
const directionKeys = Object.keys(directionVariables) as (keyof typeof directionVariables)[];

function composeChapters(timeline: gsap.core.Timeline, panels: HTMLElement[]) {
  for (const [index, panel] of panels.entries()) {
    const start = chapterTimes[index];
    const next = chapterTimes[index + 1];
    const exitDuration = panel.dataset.filmPanel === "termica" ? 0.025 : 0.04;
    if (next !== undefined) timeline.to(panel, { opacity: 0, duration: exitDuration, ease: "sine.inOut" }, next - exitDuration + 0.009);
    if (index > 0) timeline.to(panel, { opacity: 1, duration: 0.049, ease: "sine.inOut" }, start - 0.008);

    const title = panel.querySelectorAll(".chapter-title [data-text-unit]");
    const details = panel.querySelectorAll("[data-film-detail], .chapter-description [data-text-unit]");
    timeline.fromTo(title, { yPercent: index === 0 ? 16 : 106, opacity: index === 0 ? 0.8 : 0 }, {
      yPercent: 0, opacity: 1, duration: 0.053, stagger: 0.004, ease: "power3.out",
    }, start + (index === 0 ? 0 : 0.009));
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
  const specification = document.getElementById("ficha-tecnica");
  const onSpecAnchor = location.hash === "#ficha-tecnica" && (specification?.getBoundingClientRect().top ?? Infinity) < innerHeight;
  if (!progressBar || panels.length !== chapterTimes.length) return;

  gsap.registerPlugin(ScrollTrigger);
  let player: ReturnType<typeof createFramePlayer>;
  let playerInitialized = false;
  let studio: ReturnType<typeof createTransitStudio>;
  let studioRequested = false;
  let disposed = false;
  const mobile = matchMedia("(max-width: 767px) and (orientation: portrait)");
  scene.dataset.filmActive = "";

  const context = gsap.context(() => {
    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: scene,
        start: "top top",
        end: () => `+=${Math.round(scene.clientHeight * (mobile.matches ? 4.15 : 4.7))}`,
        pin: true,
        scrub: mobile.matches ? 0.28 : 0.4,
        refreshPriority: -1,
        invalidateOnRefresh: true,
      },
    });

    timeline.to(progressBar, { scaleX: 1, duration: 1 }, 0);

    composeChapters(timeline, panels);

    let lastChapter = -1;
    const update = () => {
      const progress = timeline.progress();
      const index = chapterTimes.findLastIndex((start) => progress >= start);
      const direction = sampleDirection(progress);
      for (const key of directionKeys) scene.style.setProperty(directionVariables[key], direction[key].toFixed(4));
      if (studioCanvas && !studioRequested && progress >= 0.06 && progress < 0.98) {
        studioRequested = true;
        void import("./webgl/transit-studio").then(({ createTransitStudio }) => {
          if (disposed) return;
          studio = createTransitStudio(studioCanvas);
          update();
        }).catch(() => undefined);
      }
      studio?.render(direction, progress);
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
    timeline.eventCallback("onUpdate", update);
    update();
  }, scene);

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  if (onSpecAnchor) specification?.scrollIntoView();

  return () => {
    disposed = true;
    context.revert();
    player?.destroy();
    studio?.dispose();
    for (const key of directionKeys) scene.style.removeProperty(directionVariables[key]);
    asset?.dispatchEvent(new CustomEvent("transit:inside-progress", { detail: { progress: 0, active: false } }));
    delete scene.dataset.filmActive;
    delete scene.dataset.filmChapter;
  };
}
