export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function buildPath(points) {
  if (!points.length) return "";
  return points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
}

export function setCurveModeClass(curveEl, feel) {
  if (!curveEl) return;
  curveEl.classList.toggle("cheap", feel === "cheap");
}

export function showCursor(el, xPct, yPct, visible = true) {
  if (!el) return;
  el.style.left = `${xPct}%`;
  el.style.top = `${yPct}%`;
  el.classList.toggle("visible", visible);
}

/**
 * Samples a normalized curve function f(t, feel) -> [0..1] onto SVG coordinates.
 */
export function drawSampledCurve(
  curveEl,
  feel,
  sampleFn,
  { steps = 50, x0 = 28, xSpan = 258, yBase = 84, ySpan = 68 } = {},
) {
  setCurveModeClass(curveEl, feel);
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = sampleFn(t, feel);
    pts.push([x0 + t * xSpan, yBase - v * ySpan]);
  }
  curveEl.setAttribute("d", buildPath(pts));
}

/**
 * Runs a rAF loop for `durMs`, invoking `onTick(t)` with t in [0..1],
 * stopping cleanly if `isCancelled()` returns true.
 */
export async function runTimedProgress(durMs, onTick, isCancelled) {
  if (durMs <= 0) {
    onTick(1);
    return true;
  }
  const start = performance.now();
  while (true) {
    if (isCancelled?.()) return false;
    const t = Math.min(1, (performance.now() - start) / durMs);
    onTick(t);
    if (t >= 1) return true;
    await new Promise((r) => requestAnimationFrame(r));
  }
}
