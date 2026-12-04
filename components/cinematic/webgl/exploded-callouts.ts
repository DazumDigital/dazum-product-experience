import { Vector3, type Group, type PerspectiveCamera } from "three";
import { filmCallouts } from "@/lib/transit-chapters";

type FilmParts = { body: Group; lid: Group };

export function createExplodedCallouts(stage: HTMLElement | null, parts: FilmParts | undefined) {
  const overlay = stage?.querySelector<SVGSVGElement>("[data-film-callouts]");
  if (!overlay || !parts) return;

  const anchors = {
    lid: { part: parts.lid, point: new Vector3(0.35, 0.13, 0.24), offset: -10, section: false },
    rim: { part: parts.body, point: new Vector3(0.43, 1.4, 0.21), offset: 10, section: false },
    body: { part: parts.body, point: new Vector3(0.43, -0.37, 0.18), offset: 10, section: false },
    liner: { part: parts.body, point: new Vector3(-0.055, 0.83, -0.39), offset: -10, section: true },
    vacuum: { part: parts.body, point: new Vector3(0.422, -0.34, 0.1), offset: 10, section: true },
  };
  const leaders = filmCallouts.flatMap(({ id }) => {
    const group = overlay.querySelector<SVGGElement>(`[data-film-callout="${id}"]`);
    const line = group?.querySelector("path");
    const dot = group?.querySelector("circle");
    const label = group?.querySelector("text");
    line?.setAttribute("pathLength", "1");
    return group && line && dot && label ? [{ ...anchors[id], group, line, dot, label }] : [];
  });
  const point = new Vector3();
  let viewport = "";

  return (camera: PerspectiveCamera, width: number, height: number, partsOpacity: number, sectionOpacity: number) => {
    const viewBox = `0 0 ${width} ${height}`;
    if (viewport !== viewBox) {
      overlay.setAttribute("viewBox", viewBox);
      viewport = viewBox;
    }

    const rail = Math.round(width - Math.min(width * 0.305, 145));
    for (const { part, point: local, offset, section, group, line, dot, label } of leaders) {
      const opacity = section ? sectionOpacity : partsOpacity;
      const visible = opacity > 0.008;
      group.toggleAttribute("data-callout-visible", visible);
      if (!visible) continue;

      part.localToWorld(point.copy(local)).project(camera);
      const x = Math.round((point.x * 0.5 + 0.5) * width * 4) / 4;
      const y = Math.round((0.5 - point.y * 0.5) * height * 4) / 4;
      const labelY = Math.max(16, Math.min(height - 18, y + offset));
      const labelX = Math.max(rail, Math.min(x + 11, width - 104));
      const elbow = x + Math.max(0, Math.min(14, (labelX - 5 - x) * 0.5));

      group.style.opacity = opacity.toFixed(2);
      line.style.strokeDashoffset = (1 - opacity).toFixed(2);
      line.setAttribute("d", `M ${x} ${y} H ${elbow} L ${labelX - 5} ${labelY}`);
      dot.setAttribute("cx", String(x));
      dot.setAttribute("cy", String(y));
      label.setAttribute("x", String(labelX));
      label.setAttribute("y", String(labelY));
    }
  };
}
