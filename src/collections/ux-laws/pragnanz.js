import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  sleep,
} from "../../core/motionMath.js";

export const pragnanzDesign = {
  id: "law-pragnanz",
  kicker: { vi: "03 · Định luật Prägnanz", en: "03 · Law of Prägnanz" },
  titleHtml: { vi: "Hình đơn giản <span>đọc trước tiên.</span>", en: "Simple shapes <span>read first.</span>" },
  hint: { vi: "Bấm để chuyển kích thước 96 px ↔ 24 px và xem chi tiết biến mất.", en: "Click to toggle 96 px ↔ 24 px and watch fine details vanish." },
  explain: {
    vi: "Não bộ tự động đơn giản hóa hình phức tạp. Icon 12 nét trông đẹp ở 96 px nhưng có tới 10 nét mảnh dưới 1 px bị bệt khi thu xuống 24 px.",
    en: "The brain parses simple silhouettes fastest; 10 of 12 intricate icon details drop below 1 px and blur out at 24 px.",
  },
  tags: ["UX Laws", "SVG"],
  specPill: { vi: "2 HÌNH KHỐI · RÕ NÉT Ở 24 px", en: "2 SHAPES · CRISP AT 24 px" },
  graphLabel: "Legibility at 24px",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">2</text>
    <text x="2" y="87" class="graph-label">12</text>
    <text x="28" y="97" class="graph-label">24px Icon Legibility</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="law-icon-compare" style="cursor:pointer">
        <div class="law-icon-box">
          <div class="law-icon-frame" data-frame>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" data-svg></svg>
          </div>
          <span class="law-icon-caption" data-cap>2 shapes · 24px</span>
        </div>
      </div>
    `;

    const frame = stageEl.querySelector("[data-frame]");
    const svgIcon = stageEl.querySelector("[data-svg]");
    const cap = stageEl.querySelector("[data-cap]");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");
    let mini = true;
    let animToken = 0;

    function renderIcon() {
      const isCheap = lab.value.feel === "cheap";
      frame.classList.toggle("mini", mini);
      if (isCheap) {
        svgIcon.innerHTML = `
          <rect x="2" y="6" width="20" height="14" rx="2" stroke-width="1"/>
          <path d="M7 6l2-3h6l2 3" stroke-width="1"/>
          <circle cx="12" cy="13" r="4.5" stroke-width="0.8"/>
          <circle cx="12" cy="13" r="2.2" stroke-width="0.6"/>
          <circle cx="18" cy="9" r="0.8" stroke-width="0.6"/>
          <line x1="4" y1="9" x2="6" y2="9" stroke-width="0.6"/>
        `;
        cap.textContent = mini ? "12 shapes · 10 < 1px at 24px" : "12 shapes · 96px grid";
      } else {
        svgIcon.innerHTML = `
          <path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" stroke="var(--cyan-bright)"/>
          <circle cx="12" cy="13" r="3.5" stroke="var(--cyan-bright)"/>
        `;
        cap.textContent = mini ? "2 shapes · crisp at 24px" : "2 shapes · 96px grid";
      }
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.16 : easeOutCubic(t),
      );
      renderIcon();
    }

    async function toggle() {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      mini = !mini;
      renderIcon();
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        220 * slowFactor,
        (t) => {
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (feel === "cheap" ? 73 : 84 - easeOutCubic(t) * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 350);
    }

    stageEl.addEventListener("click", toggle);
    refreshCurve();

    return {
      replay: async () => {
        mini = false;
        renderIcon();
        await sleep(160 * lab.value.slowFactor);
        await toggle();
      },
      refreshCurve,
      destroy() {
        animToken++;
        stageEl.removeEventListener("click", toggle);
      },
    };
  },
};
