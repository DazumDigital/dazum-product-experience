"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { transit } from "@/lib/product";
import { finishOptions, initialCamera, inspectionOrbit, inspectionZoom, productHotspots, wrapAngle, type InspectionView } from "./exploration-state";
import type { createInspection } from "./inspection-motion";

type Hotspot = (typeof productHotspots)[number];
type Contact = { id: number; x: number; y: number };
type Drag = {
  first: Contact;
  pinch?: { second: Contact; distance: number; zoom: number };
  x: number; y: number; yaw: number; elevation: number;
  touch: boolean; horizontalOnly: boolean; turning: boolean; lastTime: number; velocity: number;
};
const DEGREES_PER_PIXEL = 0.52;
const ELEVATION_PER_PIXEL = 0.62;

function touchDistance(first: Contact, second: Contact) {
  return Math.max(1, Math.hypot(first.x - second.x, first.y - second.y));
}

function syncIndicator(input: HTMLInputElement | null, output: HTMLOutputElement | null, value: number, unit: string) {
  if (input && input.valueAsNumber !== value) input.value = String(value);
  const label = `${value}${unit}`;
  if (output && output.textContent !== label) output.textContent = label;
}

export function ProductExplorer() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rotation = useRef<HTMLInputElement>(null);
  const elevation = useRef<HTMLInputElement>(null);
  const zoom = useRef<HTMLInputElement>(null);
  const angleLabel = useRef<HTMLOutputElement>(null);
  const elevationLabel = useRef<HTMLOutputElement>(null);
  const zoomLabel = useRef<HTMLOutputElement>(null);
  const inspection = useRef<ReturnType<typeof createInspection>>(undefined);
  const pendingFocus = useRef<Hotspot["camera"]>(undefined);
  const drag = useRef<Drag | null>(null);
  const autoWanted = useRef(true);
  const [status, setStatus] = useState<"pending" | "ready" | "unavailable">("pending");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [auto, setAuto] = useState(true);
  const [touchOrbit, setTouchOrbit] = useState(false);
  const [hotspot, setHotspot] = useState<Hotspot["id"]>("body");
  const photo = transit.photos[photoIndex];
  const selected = productHotspots.find((point) => point.id === hotspot);
  const ready = status === "ready";

  const clearDrag = useCallback(() => {
    const pointer = drag.current;
    const element = stage.current;
    drag.current = null;
    if (!pointer || !element) return;
    delete element.dataset.dragging;
    for (const point of [pointer.first, pointer.pinch?.second]) {
      if (point && element.hasPointerCapture(point.id)) element.releasePointerCapture(point.id);
    }
  }, []);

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
      setTouchOrbit(false);
      setStatus("unavailable");
    }

    function onPose(view: InspectionView, requestedZoom: number) {
      syncIndicator(rotation.current, angleLabel.current, Math.floor(wrapAngle(view.yaw)), "°");
      syncIndicator(elevation.current, elevationLabel.current, Math.round(view.elevation), "°");
      syncIndicator(zoom.current, zoomLabel.current, Math.round(requestedZoom * 100), "%");
    }

    const visible = () => inView && !document.hidden;
    function synchronize() {
      const active = visible();
      if (!active) {
        clearDrag();
        setTouchOrbit(false);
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
            onPose,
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
          if (pendingFocus.current) {
            inspection.current.focus(pendingFocus.current);
            pendingFocus.current = undefined;
          }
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
  }, [clearDrag]);

  function automatic(value: boolean) {
    if (value) clearDrag();
    autoWanted.current = value;
    inspection.current?.setAutomatic(value);
    setAuto(value);
  }

  function pause() {
    if (autoWanted.current) automatic(false);
  }

  function orbit(yaw?: number, tilt?: number) {
    pause();
    clearDrag();
    inspection.current?.setOrbit(yaw, tilt);
  }

  function selectPoint(point: Hotspot) {
    pause();
    clearDrag();
    setHotspot(point.id);
    if (inspection.current) inspection.current.focus(point.camera);
    else pendingFocus.current = point.camera;
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    const controls = inspection.current;
    if (!controls || !ready || event.button !== 0) return;
    const point = { id: event.pointerId, x: event.clientX, y: event.clientY };
    const touch = event.pointerType === "touch";
    const current = drag.current;
    if (current) {
      if (!touch || !current.touch || current.horizontalOnly || current.pinch) return;
      const { zoom } = controls.interruptCamera();
      drag.current = {
        ...current,
        pinch: { second: point, distance: touchDistance(current.first, point), zoom },
        turning: true,
        velocity: 0,
      };
      event.currentTarget.setPointerCapture(current.first.id);
      event.currentTarget.setPointerCapture(point.id);
      event.currentTarget.dataset.dragging = "";
      return;
    }
    if (!event.isPrimary) return;
    pause();
    const { yaw, elevation } = controls.interruptCamera();
    drag.current = { first: point, x: point.x, y: point.y, yaw, elevation, touch,
      horizontalOnly: touch && !touchOrbit, turning: false, lastTime: event.timeStamp, velocity: 0 };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer) return;
    const isFirst = pointer.first.id === event.pointerId;
    const point = isFirst ? pointer.first : pointer.pinch?.second;
    if (point?.id !== event.pointerId) return;
    const next = { id: point.id, x: event.clientX, y: event.clientY };
    if (pointer.pinch) {
      const first = isFirst ? next : pointer.first;
      const pinch = { ...pointer.pinch, second: isFirst ? pointer.pinch.second : next };
      drag.current = { ...pointer, first, pinch };
      inspection.current?.setZoom(pinch.zoom * touchDistance(first, pinch.second) / pinch.distance, true);
      return;
    }

    const dx = next.x - pointer.x;
    const dy = next.y - pointer.y;
    const verticalDelta = pointer.turning ? next.y - point.y : dy;
    if (!pointer.turning) {
      const moved = pointer.horizontalOnly ? Math.abs(dx) >= Math.max(6, Math.abs(dy)) : Math.hypot(dx, dy) >= (pointer.touch ? 4 : 2);
      if (!moved) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    const elapsed = event.timeStamp - pointer.lastTime;
    const velocity = elapsed > 0 && elapsed < 80
      ? pointer.velocity * 0.25 + (next.x - point.x) * DEGREES_PER_PIXEL / elapsed * 0.75
      : 0;
    const tilt = Math.max(inspectionOrbit.min, Math.min(inspectionOrbit.max, pointer.elevation + verticalDelta * ELEVATION_PER_PIXEL));
    drag.current = { ...pointer, first: next, turning: true, lastTime: event.timeStamp, velocity, elevation: tilt };
    inspection.current?.setOrbit(pointer.yaw + dx * DEGREES_PER_PIXEL,
      pointer.horizontalOnly ? undefined : tilt);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || (pointer.first.id !== event.pointerId && pointer.pinch?.second.id !== event.pointerId)) return;
    if (pointer.pinch && event.type === "pointerup" && inspection.current) {
      const first = event.pointerId === pointer.first.id ? pointer.pinch.second : pointer.first;
      const { yaw, elevation } = inspection.current.interruptCamera();
      drag.current = { ...pointer, first, pinch: undefined, x: first.x, y: first.y, yaw, elevation, velocity: 0, lastTime: event.timeStamp };
      return;
    }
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
          <div className="explorer-stage" id="explorer-stage" data-touch-orbit={touchOrbit || undefined} ref={stage} onPointerDown={beginDrag} onPointerMove={moveDrag}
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
                <button key={point.id} data-product-marker={point.id} hidden type="button" aria-label={point.label} aria-pressed={hotspot === point.id}
                  onFocus={pause} onClick={() => selectPoint(point)}><span aria-hidden="true">+</span></button>
              ))}
            </div>
          </div>
          <figcaption className="explorer-instruction">
            {status === "unavailable"
              ? "Visor 3D indisponível neste dispositivo. Use a fotografia e os detalhes do produto."
              : <>
                <span className="explorer-mouse-hint">Arraste em qualquer direção ou use os controles de vista.</span>
                <span className="explorer-touch-hint">{touchOrbit ? "Arraste para girar e use dois dedos para aproximar." : "Ative a exploração por toque para ver a tampa e a base."}</span>
              </>}
            {ready && <div className="explorer-actions explorer-touch-action">
              <button type="button" aria-pressed={touchOrbit} aria-controls="explorer-stage" onClick={() => {
                clearDrag();
                pause();
                setTouchOrbit(!touchOrbit);
              }}>Explorar por toque</button>
            </div>}
          </figcaption>
        </figure>
        <div className="explorer-controls">
          <fieldset className="explorer-pose" disabled={!ready}>
            <legend className="sr-only">Vista do produto</legend>
            <label htmlFor="explorer-rotation">Rotação <output ref={angleLabel} htmlFor="explorer-rotation" aria-hidden="true">0°</output></label>
            <input id="explorer-rotation" ref={rotation} type="range" min={0} max={359} defaultValue={0}
              onChange={(event) => orbit(event.target.valueAsNumber)} />
            <label htmlFor="explorer-elevation">Inclinação <output ref={elevationLabel} htmlFor="explorer-elevation" aria-hidden="true">{Math.round(initialCamera.elevation)}°</output></label>
            <input id="explorer-elevation" ref={elevation} type="range" min={inspectionOrbit.min} max={inspectionOrbit.max}
              defaultValue={Math.round(initialCamera.elevation)} onChange={(event) => orbit(undefined, event.target.valueAsNumber)} />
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
