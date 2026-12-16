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
