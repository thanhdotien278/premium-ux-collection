import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const fourActionsDesign = {
  id: "bank-four-actions",
  kicker: { vi: "02 · Tối đa 4 thao tác chính", en: "02 · Four Actions" },
  titleHtml: { vi: "Giữ 4 nút chính, <span>còn lại vào More.</span>", en: "Top four visible, <span>rest in More.</span>" },
  hint: { vi: "Bấm More để xem cách gom nhóm thay vì bày 8 nút rối mắt.", en: "Click More to toggle focused 4 actions vs an 8-button wall." },
  explain: {
    vi: "Đưa 8 nút ra cùng lúc làm tăng thời gian chọn (Luật Hick). Giữ 4 tác vụ hay dùng nhất và cất phần ít dùng sau nút More giúp màn hình thoáng ngay.",
    en: "Showing 4 primary actions and tucking rare tools behind More cuts visual noise and speeds up selection (Hick's Law).",
  },
  tags: ["Fintech UX", "Layout"],
  specPill: { vi: "4 NÚT CHÍNH + MORE · GIẢM NHIỄU", en: "4 PRIMARY ACTIONS + MORE" },
  graphLabel: "Decision Speed vs Action Count",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">4</text>
    <text x="2" y="87" class="graph-label">8</text>
    <text x="28" y="97" class="graph-label">Clarity vs Action Density</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="bank-card" style="cursor:pointer">
        <div class="bank-row-between">
          <span class="bank-label">Quick Actions</span>
          <span class="bank-icon-btn" data-toggle-more>More ▾</span>
        </div>
        <div class="bank-actions-grid" data-grid></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const card = stageEl.querySelector(".bank-card");
    const grid = stageEl.querySelector("[data-grid]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let expanded = false;
    let animToken = 0;

    function renderActions() {
      const showEight = expanded || lab.value.feel === "cheap";
      const items = showEight
        ? ["Send", "Request", "Pay", "Cards", "Top up", "Split", "FX", "Limits"]
        : ["Send", "Request", "Pay", "More ⋯"];
      grid.innerHTML = items
        .map(
          (name, idx) =>
            `<div class="bank-action-pill ${!showEight && idx < 3 ? "primary" : ""}">${name}</div>`,
        )
        .join("");
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.15 : easeOutCubic(t),
      );
      renderActions();
    }

    async function toggle(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      if (showTouch) {
        showCursor(cursor, 82, 32, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 82, 32, false);
      }
      expanded = !expanded;
      renderActions();
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        220 * slowFactor,
        (t) => {
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (feel === "cheap" ? 74 : 84 - easeOutCubic(t) * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 350);
    }

    const onClick = () => toggle(false);
    card.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        expanded = true;
        renderActions();
        await sleep(140 * lab.value.slowFactor);
        await toggle(true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        card.removeEventListener("click", onClick);
      },
    };
  },
};
