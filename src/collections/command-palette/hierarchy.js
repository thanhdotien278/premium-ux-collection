import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleScaleUp(t, feel) {
  return feel === "cheap" ? (t >= 0.1 ? 0 : 1) : easeOutCubic(t);
}

export const hierarchyDesign = {
  id: "cmd-hierarchy",
  kicker: { vi: "01 · Phân cấp thị giác", en: "01 · Hierarchy" },
  titleHtml: { vi: "Ô tìm kiếm phải <span>nổi bật nhất.</span>", en: "The input comes <span>first.</span>" },
  hint: { vi: "Bấm vào bảng lệnh (hoặc Xem lại) để phóng ô nhập 44 → 68 px.", en: "Click the palette (or Replay) to scale the input 44 → 68 px." },
  explain: {
    vi: "Làm ô nhập liệu lớn và đậm nhất (chữ 26 px, dòng phụ mờ đi) ép mắt đọc theo đúng trật tự: Truy vấn → Kết quả → Chi tiết.",
    en: "Enlarging the query input while dimming secondary metadata locks the visual scan order: Query → Results → Details.",
  },
  tags: ["Search UX", "Layout"],
  specPill: { vi: "Ô NHẬP 44 → 68 px · ĐỌC THEO TẦNG", en: "INPUT 44 → 68 px · QUERY FIRST" },
  graphLabel: "Input Prominence vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">68px</text>
    <text x="2" y="87" class="graph-label">44px</text>
    <text x="28" y="97" class="graph-label">Input Height vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="cmd-shell" style="cursor:pointer">
        <div class="cmd-input-row loud">
          <span class="cmd-search-icon">⌘</span>
          <span class="cmd-query-text">inv</span>
        </div>
        <div class="cmd-rows">
          <div class="cmd-row"><span>Invoices</span><span class="cmd-row-meta">Billing</span></div>
          <div class="cmd-row"><span>Invite teammates</span><span class="cmd-row-meta">Team</span></div>
          <div class="cmd-row"><span>Invoice #1042</span><span class="cmd-row-meta">2h ago</span></div>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const shell = stageEl.querySelector(".cmd-shell");
    const inputRow = stageEl.querySelector(".cmd-input-row");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let isLoud = true;
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleScaleUp);
    }

    async function toggle(nextLoud, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      isLoud = nextLoud;
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 35, 25, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 35, 25, false);
      }

      if (feel === "cheap") {
        inputRow.classList.remove("loud");
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "84");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 350);
        return;
      }

      inputRow.classList.toggle("loud", nextLoud);
      await runTimedProgress(
        260 * slowFactor,
        (t) => {
          const p = nextLoud ? easeOutCubic(t) : 1 - easeOutCubic(t);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - p * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    const onClick = () => toggle(!isLoud, false);
    shell.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        inputRow.classList.remove("loud");
        await sleep(80);
        await toggle(true, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        shell.removeEventListener("click", onClick);
      },
    };
  },
};
