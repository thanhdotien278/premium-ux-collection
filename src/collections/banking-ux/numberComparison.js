import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const numberComparisonDesign = {
  id: "bank-comparison",
  kicker: { vi: "03 · Con số kèm đối chiếu", en: "03 · Context Comparison" },
  titleHtml: { vi: "Đừng để con số <span>đứng một mình.</span>", en: "Give numbers a <span>comparison.</span>" },
  hint: { vi: "Bấm thẻ chi tiêu để chuyển tháng và xem nhãn so sánh.", en: "Click the spend card to cycle months and compare context." },
  explain: {
    vi: "Một con số thô '$2,140' không nói lên bạn tiêu nhiều hay ít. Thêm nhãn '↓ 12% so với tháng trước' giúp người dùng hiểu ngay tình hình tài chính.",
    en: "A raw '$2,140' leaves users guessing if that's good or bad; adding '↓ 12% vs last month' turns data into instant insight.",
  },
  tags: ["Fintech UX", "Micro-interaction"],
  specPill: { vi: "SỐ LIỆU + SO SÁNH · HIỂU NGAY", en: "NUMBER + DELTA · INSTANT MEANING" },
  graphLabel: "Comprehension vs Context",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Clear</text>
    <text x="2" y="87" class="graph-label">Raw</text>
    <text x="28" y="97" class="graph-label">Insight Speed vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    const months = [
      { label: "Dec Spend", val: "$2,140", delta: "↓ 12% vs Nov" },
      { label: "Nov Spend", val: "$2,430", delta: "↑ 6% vs Oct" },
    ];
    let idx = 0;
    let animToken = 0;

    stageEl.innerHTML = `
      <div class="bank-card" style="cursor:pointer">
        <span class="bank-label" data-m-label></span>
        <div class="bank-row-between">
          <span class="bank-amount" data-m-val></span>
          <span class="bank-trend-badge" data-m-delta></span>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const card = stageEl.querySelector(".bank-card");
    const mLabel = stageEl.querySelector("[data-m-label]");
    const mVal = stageEl.querySelector("[data-m-val]");
    const mDelta = stageEl.querySelector("[data-m-delta]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    function render() {
      const m = months[idx];
      mLabel.textContent = m.label;
      mVal.textContent = m.val;
      mDelta.textContent = m.delta;
      mDelta.style.display = lab.value.feel === "cheap" ? "none" : "inline-flex";
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.1 : easeOutCubic(t),
      );
      render();
    }

    async function cycle(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }
      idx = (idx + 1) % months.length;
      render();
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        220 * slowFactor,
        (t) => {
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (feel === "cheap" ? 78 : 84 - easeOutCubic(t) * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 350);
    }

    const onClick = () => cycle(false);
    card.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: () => cycle(true),
      refreshCurve,
      destroy() {
        animToken++;
        card.removeEventListener("click", onClick);
      },
    };
  },
};
