/**
 * Builds the shared interactive Motion Lab card shell and returns mount targets
 * for the design's interactive stage and SVG physics graph.
 */
export function createCardShell(design, { stepIndex = 0, totalSteps = 1, slowFactor = 1 } = {}) {
  const section = document.createElement("section");
  section.className = "card";
  section.id = `card-${design.id}`;

  const segmentsHtml = Array.from({ length: totalSteps }, (_, idx) => {
    const cls = idx < stepIndex ? "done" : idx === stepIndex ? "current" : "";
    return `<span class="step-seg ${cls}"></span>`;
  }).join("");

  const badgeText = slowFactor === 4 ? "SLOW-MO ¼x" : "1x";
  const badgeSlowClass = slowFactor === 4 ? " slow" : "";

  section.innerHTML = `
    <div class="card-top-bar">
      <div class="step-segments">${segmentsHtml}</div>
      <div class="card-badges">
        <span class="speed-badge${badgeSlowClass}" data-speed-badge>${badgeText}</span>
        <button class="replay-btn" type="button">↻ Replay</button>
      </div>
    </div>
    <div class="card-header">
      <div class="kicker">${design.kicker}</div>
      <h2>${design.titleHtml}</h2>
      <p class="card-hint">${design.hint}</p>
    </div>
    <div class="stage ${design.stageClass || ""}" data-stage></div>
    <div class="graph-box">
      <svg class="graph-svg" viewBox="0 0 300 100" aria-label="${design.graphLabel || design.kicker}">
        ${design.graphSvgInner}
      </svg>
    </div>
    <div class="spec-pill">${design.specPill}</div>
  `;

  return {
    cardEl: section,
    stageEl: section.querySelector("[data-stage]"),
    svgEl: section.querySelector(".graph-svg"),
    replayBtn: section.querySelector(".replay-btn"),
    speedBadge: section.querySelector("[data-speed-badge]"),
  };
}
