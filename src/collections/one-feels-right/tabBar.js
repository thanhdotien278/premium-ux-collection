import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleTabSlide(t, feel) {
  return feel === "cheap" ? (t >= 0.1 ? 1 : 0) : easeOutCubic(t);
}

export const tabBarDesign = {
  id: "ofr-tab-bar",
  kicker: { vi: "05 · Thanh điều hướng", en: "05 · Tab Bar" },
  titleHtml: { vi: "Viên thuốc <span>trượt dẫn mắt.</span>", en: "Sliding pill, <span>zero jump.</span>" },
  hint: { vi: "Bấm chuyển giữa các tab để thấy thanh nền trượt theo.", en: "Click any tab to watch the indicator pill glide across." },
  explain: {
    vi: "Khối nền trượt mượt từ tab cũ sang tab mới giúp mắt bám theo hướng di chuyển liên tục thay vì phải tìm lại điểm sáng vừa nhảy cóc.",
    en: "Gliding the active pill across tabs creates visual continuity so your eye tracks the destination effortlessly.",
  },
  tags: ["A/B Choice", "Easing"],
  specPill: { vi: "LIÊN TỤC KHÔNG GIAN · TRƯỢT PILL", en: "CONTINUITY · SLIDING PILL" },
  graphLabel: "Indicator X vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Target</text>
    <text x="4" y="87" class="graph-label">Start</text>
    <text x="28" y="97" class="graph-label">Pill X Position vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    const labels = ["Home", "Search", "Likes", "Profile"];
    stageEl.innerHTML = `
      <div class="ofr-tabbar">
        <div class="ofr-tab-pill"></div>
        ${labels
          .map(
            (name, idx) =>
              `<button class="ofr-tab-btn ${idx === 0 ? "active" : ""}" type="button" data-tab-idx="${idx}">${name}</button>`,
          )
          .join("")}
      </div>
      <div class="touch-cursor"></div>
    `;

    const tabBtns = [...stageEl.querySelectorAll(".ofr-tab-btn")];
    const pill = stageEl.querySelector(".ofr-tab-pill");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let activeIdx = 0;
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleTabSlide);
    }

    async function selectTab(nextIdx, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      const prevIdx = activeIdx;
      activeIdx = nextIdx;
      tabBtns.forEach((b, i) => b.classList.toggle("active", i === nextIdx));
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        const pct = 18 + nextIdx * 21;
        showCursor(cursor, pct, 50, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, pct, 50, false);
      }

      const dur = feel === "cheap" ? 0 : 260 * slowFactor;
      await runTimedProgress(
        dur,
        (t) => {
          const eased = feel === "cheap" ? 1 : easeOutCubic(t);
          const posPct = (prevIdx + (nextIdx - prevIdx) * eased) * 100;
          pill.style.transform = `translateX(${posPct.toFixed(1)}%)`;
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - sampleTabSlide(t, feel) * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    const onClick = (e) => {
      const btn = e.target.closest("[data-tab-idx]");
      if (!btn) return;
      selectTab(Number(btn.dataset.tabIdx), false);
    };

    stageEl.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        activeIdx = 0;
        pill.style.transform = "translateX(0%)";
        tabBtns.forEach((b, i) => b.classList.toggle("active", i === 0));
        await sleep(70);
        await selectTab(2, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        stageEl.removeEventListener("click", onClick);
      },
    };
  },
};
