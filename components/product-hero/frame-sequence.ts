export type FrameSequence = {
  directory: `/${string}`;
  frameCount: number;
  digits?: number;
};

const LOOK_AHEAD = 5;
const CACHE_LIMIT = 15;
const MAX_REQUESTS = 3;

export function createFramePlayer(canvas: HTMLCanvasElement, sequence: FrameSequence) {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context || !Number.isSafeInteger(sequence.frameCount) || sequence.frameCount < 1) return;

  const { frameCount, digits = 4 } = sequence;
  const directory = sequence.directory.replace(/\/$/, "");
  const cache = new Map<number, HTMLImageElement>();
  const requests = new Map<number, HTMLImageElement>();
  const failed = new Set<number>();
  let target = 0;
  let direction = 1;
  let lastDrawn = -1;
  let visible = false;

  function neighbors() {
    const indices = [target];
    for (let offset = 1; offset <= LOOK_AHEAD; offset++) {
      indices.push(target + offset * direction, target - offset * direction);
    }
    return indices.filter((index) => index >= 0 && index < frameCount);
  }

  function draw() {
    const index = visible ? neighbors().find((candidate) => cache.has(candidate)) : undefined;
    if (index === undefined || !context) {
      delete canvas.dataset.visible;
      return;
    }
    if (index === lastDrawn) {
      canvas.dataset.visible = "true";
      return;
    }

    const frame = cache.get(index);
    if (!frame) return;

    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const resolution = Math.min(window.devicePixelRatio || 1, 1.5, 1600 / Math.max(clientWidth, clientHeight));
    const width = Math.max(1, Math.round(clientWidth * resolution));
    const height = Math.max(1, Math.round(clientHeight * resolution));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const scale = Math.max(width / frame.naturalWidth, height / frame.naturalHeight);
    const imageWidth = frame.naturalWidth * scale;
    const imageHeight = frame.naturalHeight * scale;
    context.drawImage(frame, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
    lastDrawn = index;
    canvas.dataset.visible = "true";
  }

  function loadNearby() {
    for (const index of neighbors()) {
      if (requests.size >= MAX_REQUESTS) break;
      if (requests.has(index) || cache.has(index) || failed.has(index)) continue;

      const image = new window.Image();
      image.decoding = "async";
      requests.set(index, image);
      const finish = (loaded: boolean) => {
        requests.delete(index);
        if (loaded && image.naturalWidth > 0) {
          cache.set(index, image);
          if (cache.size > CACHE_LIMIT) {
            const farthest = [...cache.keys()].reduce((left, right) => (
              Math.abs(left - target) >= Math.abs(right - target) ? left : right
            ));
            cache.delete(farthest);
          }
        } else {
          failed.add(index);
        }
        draw();
        loadNearby();
      };
      image.onload = () => finish(true);
      image.onerror = () => finish(false);
      image.src = `${directory}/${String(index + 1).padStart(digits, "0")}.webp`;
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    lastDrawn = -1;
    draw();
  });
  resizeObserver.observe(canvas);

  return {
    seek(progress: number, active: boolean) {
      const next = Math.round(Math.min(1, Math.max(0, progress)) * (frameCount - 1));
      if (next !== target) direction = Math.sign(next - target);
      target = next;
      visible = active;
      draw();
      loadNearby();
    },
    destroy() {
      resizeObserver.disconnect();
      for (const image of requests.values()) {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute("src");
      }
      requests.clear();
      cache.clear();
      delete canvas.dataset.visible;
      canvas.width = 1;
      canvas.height = 1;
    },
  };
}
