import { getUiText, pickText } from "./i18n.js";

/**
 * Builds the shared interactive UX Lab card shell, including stage mount,
 * SVG telemetry graph, concise "Why it works" explanation, and spec pill.
 */
export function createCardShell(
  design,
  { stepIndex = 0, totalSteps = 1, slowFactor = 1, lang = "vi" } = {},
) {
  const ui = getUiText(lang);
  const section = document.createElement("section");
  section.className = "card";
  section.id = `card-${design.id}`;

  const segmentsHtml = Array.from({ length: totalSteps }, (_, idx) => {
    const cls = idx < stepIndex ? "done" : idx === stepIndex ? "current" : "";
    return `<span class="step-seg ${cls}"></span>`;
  }).join("");

  const badgeText = slowFactor === 4 ? ui.slowBadge : "1x";
  const badgeSlowClass = slowFactor === 4 ? " slow" : "";

  const kicker = pickText(design.kicker, lang);
  const titleHtml = pickText(design.titleHtml, lang);
  const hint = pickText(design.hint, lang);
  const explain = pickText(design.explain, lang);
  const specPill = pickText(design.specPill, lang);
  const graphLabel = pickText(design.graphLabel, lang) || kicker;
  const graphSvgInner =
    typeof design.graphSvgInner === "function"
      ? design.graphSvgInner(lang)
      : design.graphSvgInner;

  section.innerHTML = `
    <div class="card-top-bar">
      <div class="step-segments">${segmentsHtml}</div>
      <div class="card-badges">
        <span class="speed-badge${badgeSlowClass}" data-speed-badge>${badgeText}</span>
        <button class="replay-btn" type="button">${ui.replayBtn}</button>
      </div>
    </div>
    <div class="card-header">
      <div class="kicker">${kicker}</div>
      <h2>${titleHtml}</h2>
      <p class="card-hint">${hint}</p>
    </div>
    <div class="stage ${design.stageClass || ""}" data-stage></div>
    <div class="graph-box">
      <svg class="graph-svg" viewBox="0 0 300 100" aria-label="${graphLabel}">
        ${graphSvgInner}
      </svg>
    </div>
    ${
      explain
        ? `<div class="explain-box">
            <span class="explain-label">${ui.explainLabel}</span>
            <p class="explain-text">${explain}</p>
          </div>`
        : ""
    }
    <div class="spec-pill">${specPill}</div>
  `;

  return {
    cardEl: section,
    stageEl: section.querySelector("[data-stage]"),
    svgEl: section.querySelector(".graph-svg"),
    replayBtn: section.querySelector(".replay-btn"),
    speedBadge: section.querySelector("[data-speed-badge]"),
  };
}
