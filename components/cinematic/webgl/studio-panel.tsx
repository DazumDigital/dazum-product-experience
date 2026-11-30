"use client";

import { useEffect, useState } from "react";
import { publishStudioSettings, studioDefaults, studioGroups, studioPresets, type StudioSettings } from "./studio-settings";

const actionStyle = "rounded-sm border border-[#a8b09880] px-2.5 py-1.5 text-xs font-semibold hover:bg-[#293329]";

export function StudioPanel() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [settings, setSettings] = useState<StudioSettings>(studioDefaults);
  const [preset, setPreset] = useState<keyof typeof studioPresets | "custom">("Studio Neutral");

  useEffect(() => {
    publishStudioSettings(enabled ? settings : null);
  }, [enabled, settings]);
  useEffect(() => () => publishStudioSettings(null), []);

  function setField<Key extends keyof StudioSettings>(key: Key, value: StudioSettings[Key]) {
    setSettings((previous) => ({ ...previous, [key]: value }));
    setPreset("custom");
    setEnabled(true);
  }

  function applyPreset(name: keyof typeof studioPresets) {
    setSettings({ ...studioDefaults, ...studioPresets[name] });
    setPreset(name);
    setEnabled(true);
  }

  function saveJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(settings, null, 2) + "\n"], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "transit-studio.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <aside data-studio-panel className="fixed right-3 bottom-3 z-50 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2" aria-label="Ajustes de desenvolvimento">
      {open && (
        <section id="transit-studio-panel" className="max-h-[75svh] w-[21rem] max-w-full overflow-y-auto overscroll-contain rounded-sm border border-[#a8b09880] bg-[#101410] p-4 text-[#f3f2ed] shadow-lg" aria-labelledby="transit-studio-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="transit-studio-title" className="text-base font-semibold">Cinematic Studio</h2>
            <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /> Ativar ajustes</label>
          </div>
          <p className="my-2 text-xs text-[#c0c9b6]">Role até a cena após o Hero para ver os ajustes. Nos controles de cena, use −1 para seguir a rolagem.</p>
          <label className="mb-2 flex items-center justify-between gap-2 text-xs">
            Preset
            <select className="rounded-sm border border-[#626c50] bg-[#171e17] px-2 py-1.5" value={preset} onChange={(event) => applyPreset(event.target.value as keyof typeof studioPresets)}>
              {preset === "custom" && <option value="custom">Personalizado</option>}
              {Object.keys(studioPresets).map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          {studioGroups.map((group) => (
            <details key={group.title} className="border-t border-[#626c50] py-2">
              <summary className="cursor-pointer text-sm font-semibold">{group.title}</summary>
              <div className="mt-2 grid gap-2">
                {group.sliders.map(([key, label, min, max, step]) => (
                  <label key={key} className="grid grid-cols-[1fr_6rem_2.5rem] items-center gap-2 text-xs">
                    <span>{label}</span>
                    <input aria-label={label} className="w-full accent-[#a8b098]" type="range" min={min} max={max} step={step} value={settings[key]} onChange={(event) => setField(key, event.target.valueAsNumber)} />
                    <output className="text-right tabular-nums">{settings[key]}</output>
                  </label>
                ))}
                {group.title === "Iluminação" && <label className="flex justify-between text-xs">Sombras<input type="checkbox" checked={settings.shadows} onChange={(event) => setField("shadows", event.target.checked)} /></label>}
                {group.title === "Materiais" && <label className="flex items-center justify-between text-xs">Cor<input type="color" value={settings.color} onChange={(event) => setField("color", event.target.value)} /></label>}
              </div>
            </details>
          ))}
          <div className="mt-3 flex justify-between gap-2">
            <button type="button" className={actionStyle} onClick={() => { setSettings(studioDefaults); setPreset("Studio Neutral"); setEnabled(false); }}>Restaurar</button>
            <button type="button" className={actionStyle} onClick={saveJson}>Exportar JSON</button>
          </div>
        </section>
      )}
      <button type="button" className={`${actionStyle} bg-[#101410] text-[#f3f2ed]`} aria-expanded={open} aria-controls="transit-studio-panel" onClick={() => setOpen((value) => !value)}>Cinematic Studio</button>
    </aside>
  );
}
