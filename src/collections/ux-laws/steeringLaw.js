import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const steeringLawDesign = {
  id: "law-steering",
  kicker: { vi: "02 · Định luật Steering", en: "02 · Steering Law" },
  titleHtml: { vi: "Hành lang hẹp thì <span>rất dễ trượt.</span>", en: "Narrow paths <span>slip.</span>" },
  hint: { vi: "Rê qua mục Share → Copy link (hoặc Xem lại) để thấy độ rộng 48 px.", en: "Hover Share → Copy link (or Replay) to compare 48px vs 24px rows." },
  explain: {
    vi: "Thời gian rê chuột qua một đường hầm tỷ lệ nghịch với độ rộng của nó. Hàng cao 48 px giúp đưa chuột sang menu phụ với 0 lần trượt.",
    en: "Steering through narrow tunnels causes frequent off-path slips; generous 48 px menu rows keep submenu navigation error-free.",
  },
  tags: ["UX Laws", "Gesture"],
  specPill: { vi: "HÀNG 48 px · 0 LẦN TRƯỢT", en: "48 px ROWS · ZERO SLIPS" },
  graphLabel: "Steering Accuracy",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">48px</text>
    <text x="2" y="87" class="graph-label">24px</text>
    <text x="28" y="97" class="graph-label">Path Reliability vs Row Height</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="law-menu-wrap">
        <div class="law-menu-col" data-main-menu>
          <div class="law-menu-row tall">Open</div>
          <div class="law-menu-row tall active" data-share>Share →</div>
          <div class="law-menu-row tall" data-export>Export</div>
        </div>
        <div class="law-menu-col" data-sub-menu>
          <div class="law-menu-row tall">Duplicate</div>
          <div class="law-menu-row tall active" data-copy>Copy link</div>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const rows = [...stageEl.querySelectorAll(".law-menu-row")];
    const exportRow = stageEl.querySelector("[data-export]");
    const copyRow = stageEl.querySelector("[data-copy]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");
    let animToken = 0;

    function syncRows() {
      const isCheap = lab.value.feel === "cheap";
      rows.forEach((r) => {
        r.classList.toggle("narrow", isCheap);
        r.classList.toggle("tall", !isCheap);
      });
      exportRow.classList.toggle("slip", isCheap);
      copyRow.classList.toggle("active", !isCheap);
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.15 : easeOutCubic(t),
      );
      syncRows();
    }

    async function replay() {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      syncRows();
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        420 * slowFactor,
        (t) => {
          const x = 35 + t * 32;
          const y = feel === "cheap" ? 50 + Math.sin(t * Math.PI) * 14 : 50;
          showCursor(cursor, x, y, true);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (feel === "cheap" ? 76 : 84 - easeOutCubic(t) * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      showCursor(cursor, 67, 50, false);
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    stageEl.addEventListener("click", replay);
    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        animToken++;
        stageEl.removeEventListener("click", replay);
      },
    };
  },
};
