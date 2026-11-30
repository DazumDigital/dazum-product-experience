"use client";

import { useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { finishOptions, productHotspots, readExploration, readServerExploration, setExploration, subscribeExploration, type ExploratoryPose } from "./exploration-state";

const wrap = (angle: number) => ((angle + 180) % 360 + 360) % 360 - 180;

export function ProductExplorer() {
  const pose = useSyncExternalStore(subscribeExploration, readExploration, readServerExploration);
  const [hotspot, setHotspot] = useState<(typeof productHotspots)[number]["id"]>("lid");
  const launcher = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; start: number; yaw: number } | null>(null);
  const selected = productHotspots.find((item) => item.id === hotspot);

  function change(value: Partial<ExploratoryPose>) {
    const current = readExploration();
    if (current) setExploration({ ...current, ...value });
  }

  function dismiss() {
    setExploration(null);
    requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    const current = readExploration();
    if (!current || event.button !== 0) return;
    drag.current = { id: event.pointerId, start: event.clientX, yaw: current.yaw };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    change({ yaw: Math.round(wrap(drag.current.yaw + (event.clientX - drag.current.start) * 0.78)) });
  }

  return (
    <div className="product-explorer" role="group" aria-label="Visor interativo da Transit" data-explorer-open={pose ? "" : undefined} onKeyDown={(event) => {
      if (event.key === "Escape" && pose) dismiss();
    }}>
      <button ref={launcher} className="product-explorer-launch" type="button" onClick={() => {
        setExploration({ yaw: 0, lidOpen: false, finish: "olive" });
        requestAnimationFrame(() => close.current?.focus({ preventScroll: true }));
      }}>
        Explorar em 3D
      </button>
      <div className="product-explorer-drag" aria-hidden="true" onPointerDown={startDrag} onPointerMove={moveDrag} onLostPointerCapture={() => { drag.current = null; }} />
      <div className="product-explorer-points" aria-label="Detalhes do produto">
        {productHotspots.map((point) => (
          <button key={point.id} data-product-marker={point.id} type="button" aria-label={point.label} aria-pressed={hotspot === point.id} onClick={() => setHotspot(point.id)}>
            <span aria-hidden="true">+</span>
          </button>
        ))}
      </div>
      {pose && <div className="product-explorer-controls">
        <div className="product-explorer-heading">
          <p className="eyebrow">Exploração 360°</p>
          <button ref={close} type="button" className="film-link" onClick={dismiss}>Fechar</button>
        </div>
        <label className="product-explorer-rotation">
          Girar garrafa
          <input type="range" min="-180" max="180" value={pose.yaw} onChange={(event) => change({ yaw: event.target.valueAsNumber })} />
        </label>
        <div className="product-explorer-options">
          <button type="button" className="product-explorer-cap" aria-pressed={pose.lidOpen} onClick={() => change({ lidOpen: !pose.lidOpen })}>
            {pose.lidOpen ? "Fechar Flip Top" : "Abrir Flip Top"}
          </button>
          <label className="product-explorer-finish">
            Acabamento
            <select value={pose.finish} onChange={(event) => change({ finish: event.target.value as ExploratoryPose["finish"] })}>
              {Object.entries(finishOptions).map(([key, finish]) => <option key={key} value={key}>{finish.label}</option>)}
            </select>
          </label>
        </div>
        <div aria-live="polite" className="product-explorer-detail"><strong>{selected?.label}</strong><p>{selected?.text}</p></div>
      </div>}
    </div>
  );
}
