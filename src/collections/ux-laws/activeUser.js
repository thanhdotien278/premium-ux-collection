import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const activeUserDesign = {
  id: "law-active-user",
  kicker: { vi: "05 · Nghịch lý người dùng chủ động", en: "05 · Paradox of the Active User" },
  titleHtml: { vi: "Hướng dẫn <span>ngay tại chỗ.</span>", en: "Teach in <span>context.</span>" },
  hint: { vi: "Bấm Export để xem gợi ý đúng lúc thay vì 5 màn hình tour bị bấm bỏ qua.", en: "Click Export to see contextual guidance vs a 5-screen onboarding tour." },
  explain: {
    vi: "Người dùng muốn làm việc ngay nên luôn bấm Skip với 5 màn hình hướng dẫn ban đầu. Chú thích nhỏ hiện đúng lúc họ chạm tính năng mới có tác dụng.",
    en: "Users skip upfront 5-screen walkthroughs to start acting; lightweight inline tips shown at the moment of use actually stick.",
  },
  tags: ["UX Laws", "Micro-interaction"],
  specPill: { vi: "GỢI Ý ĐÚNG LÚC · KHÔNG 5 MÀN TOUR", en: "IN-CONTEXT TIP · NO 5-SCREEN TOUR" },
  graphLabel: "Tip Retention Rate",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">High</text>
    <text x="2" y="87" class="graph-label">Skip</text>
    <text x="28" y="97" class="graph-label">Guidance Retention vs Style</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="law-context-box">
        <div class="bank-row-between">
          <span class="bank-label">Q4 Report.pdf</span>
          <button class="bank-icon-btn" type="button" data-export-btn>Export</button>
        </div>
        <div data-coach></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const exportBtn = stageEl.querySelector("[data-export-btn]");
    const coachEl = stageEl.querySelector("[data-coach]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");
    let open = true;
    let animToken = 0;

    function renderCoach() {
      if (lab.value.feel === "cheap") {
        coachEl.innerHTML = `<div class="law-tour-modal">Welcome Tour 1/5 — Click Next 5 times before starting... [Skip]</div>`;
        return;
      }
      coachEl.innerHTML = open
        ? `<div class="law-tooltip-bubble">Tip: Hold <strong>⇧</strong> to export high-DPI PNG</div>`
        : "";
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.12 : easeOutCubic(t),
      );
      renderCoach();
    }

    const onClick = () => {
      open = !open;
      renderCoach();
    };

    exportBtn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        const token = ++animToken;
        const { feel, slowFactor } = lab.value;
        open = false;
        renderCoach();
        showCursor(cursor, 82, 34, true);
        await sleep(120 * slowFactor);
        open = true;
        renderCoach();
        showCursor(cursor, 82, 34, false);
        dot.setAttribute("opacity", "1");
        await runTimedProgress(
          220 * slowFactor,
          (t) => {
            dot.setAttribute("cx", (28 + t * 258).toFixed(1));
            dot.setAttribute("cy", (feel === "cheap" ? 76 : 84 - easeOutCubic(t) * 68).toFixed(1));
          },
          () => token !== animToken,
        );
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 350);
      },
      refreshCurve,
      destroy() {
        animToken++;
        exportBtn.removeEventListener("click", onClick);
      },
    };
  },
};
