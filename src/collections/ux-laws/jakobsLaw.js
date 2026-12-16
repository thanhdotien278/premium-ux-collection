import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const jakobsLawDesign = {
  id: "law-jakob",
  kicker: { vi: "01 · Định luật Jakob", en: "01 · Jakob's Law" },
  titleHtml: { vi: "Đặt đúng nơi <span>họ quen tìm.</span>", en: "Put it where <span>they look.</span>" },
  hint: { vi: "Bấm Xem lại để xem mắt tìm giỏ hàng: 1 điểm (góc phải) vs 3 điểm.", en: "Click Replay to trace eye scan spots: 1 spot (top-right) vs 3 spots." },
  explain: {
    vi: "Người dùng dành phần lớn thời gian trên các app khác. Đặt giỏ hàng ở góc trên bên phải giúp tìm ra ngay trong 1 lần liếc thay vì dò 3 góc.",
    en: "Users spend most of their time in other apps; placing Cart top-right reduces visual search from 3 wasted glances to 1.",
  },
  tags: ["UX Laws", "Layout"],
  specPill: { vi: "GIỎ HÀNG GÓC PHẢI · 1 LẦN TÌM", en: "CART TOP-RIGHT · 1 SPOT CHECKED" },
  graphLabel: "Scan Effort vs Position",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">1 Spot</text>
    <text x="2" y="87" class="graph-label">3 Spot</text>
    <text x="28" y="97" class="graph-label">Search Efficiency</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="law-browser" style="cursor:pointer">
        <div class="law-topbar">
          <span class="law-spot" data-spot="left">☰</span>
          <span class="law-spot" data-spot="center">shop.</span>
          <span class="law-spot target" data-spot="right">🛒 Cart</span>
        </div>
        <div class="law-browser-body">
          <span data-status>1 spot checked to find Cart</span>
          <span class="cmd-kbd">✓ Jakob</span>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const leftEl = stageEl.querySelector('[data-spot="left"]');
    const centerEl = stageEl.querySelector('[data-spot="center"]');
    const rightEl = stageEl.querySelector('[data-spot="right"]');
    const statusEl = stageEl.querySelector("[data-status]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");
    let animToken = 0;

    function syncLayout() {
      const isCheap = lab.value.feel === "cheap";
      leftEl.textContent = isCheap ? "🛒 Cart" : "☰";
      rightEl.textContent = isCheap ? "☰" : "🛒 Cart";
      leftEl.classList.toggle("target", isCheap);
      rightEl.classList.toggle("target", !isCheap);
      statusEl.textContent = isCheap
        ? "3 spots checked to find Cart"
        : "1 spot checked to find Cart";
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.12 : easeOutCubic(t),
      );
      syncLayout();
    }

    async function replay() {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      syncLayout();
      [leftEl, centerEl, rightEl].forEach((el) => el.classList.remove("scanned"));
      dot.setAttribute("opacity", "1");

      if (feel === "cheap") {
        const spots = [
          { el: rightEl, x: 82 },
          { el: centerEl, x: 50 },
          { el: leftEl, x: 18 },
        ];
        for (let i = 0; i < spots.length; i++) {
          if (token !== animToken) return;
          spots[i].el.classList.add("scanned");
          showCursor(cursor, spots[i].x, 30, true);
          dot.setAttribute("cx", (28 + ((i + 1) / 3) * 258).toFixed(1));
          dot.setAttribute("cy", "76");
          await sleep(220 * slowFactor);
        }
        showCursor(cursor, 18, 30, false);
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
        return;
      }

      showCursor(cursor, 82, 30, true);
      await runTimedProgress(
        280 * slowFactor,
        (t) => {
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - easeOutCubic(t) * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      showCursor(cursor, 82, 30, false);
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
