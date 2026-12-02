"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { transit } from "@/lib/product";
import { finishOptions, inspectionZoom, productHotspots, wrapAngle, type InspectionView } from "./exploration-state";
import type { createInspection } from "./inspection-motion";

type Hotspot = (typeof productHotspots)[number];
type Drag = { id: number; x: number; y: number; yaw: number; turning: boolean; lastX: number; lastTime: number; velocity: number };
const DEGREES_PER_PIXEL = 0.52;

function syncIndicator(input: HTMLInputElement | null, output: HTMLOutputElement | null, value: number, unit: string) {
  if (input && input.valueAsNumber !== value) input.value = String(value);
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
  const [hotspot, setHotspot] = useState<Hotspot["id"]>("body");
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
      clearDrag();
      autoWanted.current = false;
      setAuto(false);
      setStatus("unavailable");
    }

    function onDraw(view: InspectionView, requestedZoom: number) {
      syncIndicator(rotation.current, angleLabel.current, Math.floor(wrapAngle(view.yaw)), "°");
      syncIndicator(zoom.current, zoomLabel.current, Math.round(requestedZoom * 100), "%");
    }

    const visible = () => inView && !document.hidden;
    function synchronize() {
      const active = visible();
      const pointer = drag.current;
      if (!active && pointer) {
        drag.current = null;
        delete element!.dataset.dragging;
        if (element!.hasPointerCapture(pointer.id)) element!.releasePointerCapture(pointer.id);
      }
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
            onSuspend: () => setStatus("pending"),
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
    if (value) clearDrag();
    autoWanted.current = value;
    inspection.current?.setAutomatic(value);
    setAuto(value);
  }

  function pause() {
    if (autoWanted.current) automatic(false);
  }

  function rotate(yaw: number) {
    pause();
    clearDrag();
    inspection.current?.setYaw(yaw);
  }

  function selectPoint(point: Hotspot) {
    pause();
    clearDrag();
    setHotspot(point.id);
    inspection.current?.focus(point.camera);
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!inspection.current || !ready || event.button !== 0 || !event.isPrimary) return;
    pause();
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: inspection.current.interruptCamera(), turning: false,
      lastX: event.clientX, lastTime: event.timeStamp, velocity: 0 };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.turning) {
      if (Math.abs(dx) < (event.pointerType === "touch" ? Math.max(6, Math.abs(dy)) : 2)) return;
      pointer.turning = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    const elapsed = event.timeStamp - pointer.lastTime;
    if (elapsed > 0) {
      pointer.velocity = elapsed < 80
        ? pointer.velocity * 0.25 + (event.clientX - pointer.lastX) * DEGREES_PER_PIXEL / elapsed * 0.75
        : 0;
    }
    pointer.lastX = event.clientX;
    pointer.lastTime = event.timeStamp;
    inspection.current?.setYaw(pointer.yaw + dx * DEGREES_PER_PIXEL);
  }

  function clearDrag() {
    const pointer = drag.current;
    const element = stage.current;
    drag.current = null;
    if (!pointer || !element) return;
    delete element.dataset.dragging;
    if (element.hasPointerCapture(pointer.id)) element.releasePointerCapture(pointer.id);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    if (event.type === "pointerup" && pointer.turning && event.timeStamp - pointer.lastTime < 75) {
      inspection.current?.releaseOrbit(pointer.velocity);
    }
    clearDrag();
  }

  return (
    <section id="exploracao-360" className="product-explorer px-gutter" aria-labelledby="exploration-title" tabIndex={-1} data-viewer-status={status}>
      <div className="explorer-layout">
        <header className="explorer-heading">
          <p className="eyebrow">Stanley Transit <span aria-hidden="true">·</span> {transit.capacity}</p>
          <h2 id="exploration-title">Explore em 360°</h2>
        </header>
        <figure className="explorer-showcase">
          <div className="explorer-stage" ref={stage} onPointerDown={beginDrag} onPointerMove={moveDrag}
            onPointerUp={endDrag} onPointerCancel={endDrag}
            onPointerLeave={(event) => { if (!drag.current?.turning) endDrag(event); }}
            onLostPointerCapture={(event) => { if (event.target === event.currentTarget) endDrag(event); }}>
            <div className="explorer-poster" data-view={photo?.id} aria-hidden={ready}>
              {photo ? (
                <Image key={photo.src} src={photo.src} alt={photo.alt} width={1200} height={1200}
                  unoptimized onError={() => setPhotoIndex((index) => index + 1)} />
              ) : <p>Fotografias temporariamente indisponíveis.</p>}
            </div>
            <canvas ref={canvas} className="explorer-canvas" data-inspection-canvas aria-hidden="true" />
            <div className="explorer-markers" role="group" aria-label="Pontos no modelo">
              {productHotspots.map((point) => (
                <button key={point.id} data-product-marker={point.id} type="button" aria-label={point.label} aria-pressed={hotspot === point.id}
                  onClick={() => selectPoint(point)}><span aria-hidden="true">+</span></button>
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
              onChange={(event) => rotate(event.target.valueAsNumber)} />
            <label htmlFor="explorer-zoom">Zoom <output ref={zoomLabel} htmlFor="explorer-zoom" aria-hidden="true">100%</output></label>
            <input id="explorer-zoom" ref={zoom} type="range" min={inspectionZoom.min * 100} max={inspectionZoom.max * 100}
              step={inspectionZoom.step * 100} defaultValue={100}
              onChange={(event) => inspection.current?.setZoom(event.target.valueAsNumber / 100)} />
            <div className="explorer-actions">
              <button type="button" onClick={() => {
                pause();
                clearDrag();
                setHotspot("body");
                inspection.current?.reset();
              }}>Restaurar vista</button>
              {!reduced && <button type="button" className="explorer-auto" aria-pressed={auto} onClick={() => automatic(!autoWanted.current)}>
                <span aria-hidden="true" /> Rotação automática
              </button>}
            </div>
          </fieldset>
          <p className="explorer-finish"><span style={{ backgroundColor: finishOptions.olive.color }} aria-hidden="true" />{finishOptions.olive.label}</p>
          <div className="explorer-details">
            <div className="explorer-actions" role="group" aria-label="Detalhes da garrafa">
              {productHotspots.map((point) => (
                <button key={point.id} type="button" aria-pressed={hotspot === point.id}
                  onClick={() => selectPoint(point)}>{point.short}</button>
              ))}
            </div>
            <div aria-live="polite" className="explorer-detail-text"><strong>{selected?.label}</strong><p>{selected?.text}</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
