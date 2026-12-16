import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const defaultEffectDesign = {
  id: "law-default",
  kicker: { vi: "06 · Hiệu ứng mặc định", en: "06 · Default Effect" },
  titleHtml: { vi: "Chọn sẵn phương án <span>an toàn.</span>", en: "Pre-select the <span>safe choice.</span>" },
  hint: { vi: "Bấm để chuyển giữa chọn sẵn an toàn (82%) vs tự tick (42%).", en: "Click to compare pre-selected safe default (82%) vs manual opt-in (42%)." },
  explain: {
    vi: "Đa số người dùng giữ nguyên cài đặt mặc định. Chọn sẵn phương án có lợi cho họ (như bật sao lưu tự động) nâng tỷ lệ an toàn từ 42% lên 82%.",
    en: "Most users stick with defaults; pre-selecting the beneficial safe option lifts protective adoption from 42% to 82%.",
  },
  tags: ["UX Laws", "Layout"],
  specPill: { vi: "TỶ LỆ BẢO VỆ: 82% VS 42%", en: "SAFE ADOPTION: 82% VS 42%" },
  graphLabel: "Adoption Rate 82% vs 42%",
  graphSvgInner: `
    <line x1="28" y1="22" x2="290" y2="22" class="graph-ref" />
    <line x1="28" y1="53" x2="290" y2="53" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="25" class="graph-label">82%</text>
    <text x="2" y="56" class="graph-label">42%</text>
    <text x="28" y="97" class="graph-label">Users Protected by Default</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="22" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="law-default-card">
        <div class="law-check-row">
          <span>Auto-backup encrypted keys</span>
          <span class="cmd-kbd" data-state>✓ On (82%)</span>
        </div>
        <div class="law-stat-bar">
          <div class="law-stat-fill" data-fill style="width:82%"></div>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const card = stageEl.querySelector(".law-default-card");
    const stateEl = stageEl.querySelector("[data-state]");
    const fillEl = stageEl.querySelector("[data-fill]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let preselected = true;
    let animToken = 0;

    function render() {
      const safe = preselected && lab.value.feel !== "cheap";
      stateEl.textContent = safe ? "✓ On (82%)" : "Off (42%)";
      fillEl.style.width = safe ? "82%" : "42%";
      fillEl.style.background = safe ? "var(--cyan-bright)" : "var(--amber)";
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.42 * easeOutCubic(t) : 0.82 * easeOutCubic(t),
      );
      render();
    }

    async function toggle(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      if (showTouch) {
        showCursor(cursor, 50, 45, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 50, 45, false);
      }
      preselected = !preselected;
      render();
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        240 * slowFactor,
        (t) => {
          const v = (feel === "cheap" ? 0.42 : 0.82) * easeOutCubic(t);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - v * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 350);
    }

    card.addEventListener("click", () => toggle(false));
    refreshCurve();

    return {
      replay: async () => {
        preselected = false;
        render();
        await sleep(120 * lab.value.slowFactor);
        await toggle(true);
      },
      refreshCurve,
      destroy() {
        animToken++;
      },
    };
  },
};
