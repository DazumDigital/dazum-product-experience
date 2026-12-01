"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { transit } from "@/lib/product";
import { finishOptions, inspectionZoom, productHotspots, wrapAngle, type Finish, type InspectionView } from "./exploration-state";
import type { createInspection } from "./inspection-motion";

type Point = (typeof productHotspots)[number]["id"];
type Drag = { id: number; x: number; y: number; yaw: number; turning: boolean };
const finishes = Object.keys(finishOptions) as Finish[];

function syncIndicator(input: HTMLInputElement | null, output: HTMLOutputElement | null, value: number, unit: string) {
  if (input && input.valueAsNumber !== value) input.valueAsNumber = value;
  const label = `${value}${unit}`;
  if (output && output.textContent !== label) output.textContent = label;
}

export function ProductExplorer() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rotation = useRef<HTMLInputElement>(null);
  const zoom = useRef<HTMLInputElement>(null);
  const angleLabel = useRef<HTMLOutputElement>(null);
  const zoomLabel = useRef<HTMLOutputElement>(null);
  const inspection = useRef<ReturnType<typeof createInspection>>(undefined);
  const drag = useRef<Drag | null>(null);
  const autoWanted = useRef(true);
  const [status, setStatus] = useState<"pending" | "ready" | "unavailable">("pending");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [auto, setAuto] = useState(true);
  const [finish, setFinish] = useState<Finish>("olive");
  const [hotspot, setHotspot] = useState<Point>("body");
  const [lidOpen, setLidOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const photo = transit.photos[photoIndex];
  const selected = productHotspots.find((point) => point.id === hotspot);
  const ready = status === "ready";

  useEffect(() => {
    const element = stage.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    let disposed = false;
    let booting = false;
    let failed = false;
    let cancelBoot: (() => void) | undefined;

    function motionPreference() {
      setReduced(preference.matches);
      if (preference.matches) {
        autoWanted.current = false;
        setAuto(false);
        inspection.current?.setAutomatic(false);
      }
      inspection.current?.setReduced(preference.matches);
    }

    function unavailable() {
      failed = true;
      autoWanted.current = false;
      setAuto(false);
      setStatus("unavailable");
    }

    function onDraw(view: InspectionView) {
      syncIndicator(rotation.current, angleLabel.current, Math.floor(wrapAngle(view.yaw)), "°");
      syncIndicator(zoom.current, zoomLabel.current, Math.round(view.zoom * 100), "%");
    }

    const visible = () => inView && !document.hidden;
    function synchronize() {
      const active = visible();
      inspection.current?.setVisible(active);
      if (!active && cancelBoot) {
        cancelBoot();
        cancelBoot = undefined;
        booting = false;
      }
      if (!active || inspection.current || booting || failed) return;
      booting = true;
      void import("./inspection-motion").then(({ createInspection, prepareStudio }) => {
        if (disposed || !visible()) {
          booting = false;
          return;
        }
        cancelBoot = prepareStudio(() => {
          cancelBoot = undefined;
          booting = false;
          inspection.current = createInspection(surface!, {
            onDraw,
            onReady: () => setStatus("ready"),
            onUnavailable: unavailable,
          });
          if (!inspection.current) {
            unavailable();
            return;
          }
          inspection.current.setReduced(preference.matches);
          inspection.current.setAutomatic(autoWanted.current);
          inspection.current.setVisible(true);
        });
      }).catch(() => { if (!disposed) unavailable(); });
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.14;
      synchronize();
    }, { threshold: 0.14 });
    observer.observe(element);
    document.addEventListener("visibilitychange", synchronize);
    preference.addEventListener("change", motionPreference);
    motionPreference();

    return () => {
      disposed = true;
      observer.disconnect();
      cancelBoot?.();
      document.removeEventListener("visibilitychange", synchronize);
      preference.removeEventListener("change", motionPreference);
      inspection.current?.dispose();
      inspection.current = undefined;
    };
  }, []);

  function automatic(value: boolean) {
    autoWanted.current = value;
    inspection.current?.setAutomatic(value);
    setAuto(value);
  }

  function pause() {
    if (autoWanted.current) automatic(false);
  }

  function change(view: Partial<InspectionView>, animate = true) {
    pause();
    inspection.current?.update(view, animate);
  }

  function selectPoint(point: Point) {
    pause();
    setHotspot(point);
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!inspection.current || !ready || event.button !== 0 || !event.isPrimary) return;
    pause();
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: inspection.current.getYaw(), turning: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.turning && event.pointerType === "touch" && Math.abs(dx) < Math.max(6, Math.abs(dy))) return;
    pointer.turning = true;
    inspection.current?.update({ yaw: pointer.yaw + dx * 0.78 });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return (
    <section id="exploracao-360" className="product-explorer px-gutter" aria-labelledby="exploration-title" tabIndex={-1} data-viewer-status={status}>
      <div className="explorer-layout">
        <header className="explorer-heading">
          <p className="eyebrow">Stanley Transit <span aria-hidden="true">·</span> {transit.capacity}</p>
          <h2 id="exploration-title">Explore em 360°</h2>
        </header>
        <figure className="explorer-showcase">
          <div className="explorer-stage" ref={stage}>
            <div className="explorer-poster" data-view={photo?.id} aria-hidden={ready}>
              {photo ? (
                <Image key={photo.src} src={photo.src} alt={photo.alt} width={1200} height={1200}
                  unoptimized onError={() => setPhotoIndex((index) => index + 1)} />
              ) : <p>Fotografias temporariamente indisponíveis.</p>}
            </div>
            <canvas ref={canvas} className="explorer-canvas" data-inspection-canvas aria-hidden="true" />
            <div className="explorer-drag" aria-hidden="true" onPointerDown={beginDrag} onPointerMove={moveDrag}
              onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} />
            <div className="explorer-markers" role="group" aria-label="Pontos no modelo">
              {productHotspots.map((point) => (
                <button key={point.id} data-product-marker={point.id} type="button" aria-label={point.label} aria-pressed={hotspot === point.id}
                  onFocus={pause} onClick={() => selectPoint(point.id)}><span aria-hidden="true">+</span></button>
              ))}
            </div>
          </div>
          <figcaption className="explorer-instruction">
            {status === "unavailable"
              ? "Visor 3D indisponível neste dispositivo. Use a fotografia e os detalhes do produto."
              : "Arraste para girar ou use o controle de rotação."}
          </figcaption>
        </figure>
        <div className="explorer-controls">
          <fieldset className="explorer-pose" disabled={!ready}>
            <legend className="sr-only">Vista do produto</legend>
            <label htmlFor="explorer-rotation">Rotação <output ref={angleLabel} htmlFor="explorer-rotation" aria-hidden="true">0°</output></label>
            <input id="explorer-rotation" ref={rotation} type="range" min={0} max={359} defaultValue={0}
              onFocus={pause} onPointerDown={pause} onChange={(event) => change({ yaw: event.target.valueAsNumber }, false)} />
            <label htmlFor="explorer-zoom">Zoom <output ref={zoomLabel} htmlFor="explorer-zoom" aria-hidden="true">100%</output></label>
            <input id="explorer-zoom" ref={zoom} type="range" min={inspectionZoom.min * 100} max={inspectionZoom.max * 100}
              step={inspectionZoom.step * 100} defaultValue={100} onFocus={pause} onPointerDown={pause}
              onChange={(event) => change({ zoom: event.target.valueAsNumber / 100 }, false)} />
            <div className="explorer-actions">
              <button type="button" onFocus={pause} aria-pressed={lidOpen} onClick={() => {
                setLidOpen(!lidOpen);
                change({ flip: lidOpen ? 0 : 105 });
              }}>{lidOpen ? "Fechar Flip Top" : "Abrir Flip Top"}</button>
              <button type="button" onFocus={pause} aria-pressed={raised} onClick={() => {
                setRaised(!raised);
                change({ rise: raised ? 0 : 2.65 });
              }}>Vista da tampa</button>
              <button type="button" onFocus={pause} onClick={() => {
                pause();
                setRaised(false);
                inspection.current?.reset();
              }}>Restaurar vista</button>
              {!reduced && <button type="button" className="explorer-auto" aria-pressed={auto} onClick={() => automatic(!auto)}>
                <span aria-hidden="true" /> Rotação automática
              </button>}
            </div>
          </fieldset>
          <fieldset className="explorer-finishes" disabled={!ready}>
            <legend>Acabamento</legend>
            <div className="explorer-swatches">
              {finishes.map((key) => (
                <button key={key} type="button" aria-label={finishOptions[key].label} aria-pressed={finish === key} onFocus={pause} onClick={() => {
                  setFinish(key);
                  change({ color: finishOptions[key].color });
                }}><span style={{ backgroundColor: finishOptions[key].color }} aria-hidden="true" /></button>
              ))}
              <p aria-live="polite">{finishOptions[finish].label}</p>
            </div>
          </fieldset>
          <div className="explorer-details">
            <div className="explorer-actions" role="group" aria-label="Detalhes da garrafa">
              {productHotspots.map((point) => (
                <button key={point.id} type="button" aria-pressed={hotspot === point.id} onFocus={pause}
                  onClick={() => selectPoint(point.id)}>{point.short}</button>
              ))}
            </div>
            <div aria-live="polite" className="explorer-detail-text"><strong>{selected?.label}</strong><p>{selected?.text}</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
