import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleToggle(t, feel) {
  if (feel === "cheap") return t >= 0.12 ? 1 : 0;
  return 1 - Math.exp(-7 * t) * Math.cos(6 * t);
}

export const toggleSwitchDesign = {
  id: "ofr-toggle",
  kicker: { vi: "01 · Công tắc bật/tắt", en: "01 · Toggle Switch" },
  titleHtml: { vi: "Trượt mượt, <span>nảy nhẹ.</span>", en: "Slide, don't <span>snap.</span>" },
  hint: { vi: "Bấm vào công tắc (hoặc Xem lại) để so sánh A/B.", en: "Click the toggle (or Replay) to compare sliding vs snapping." },
  explain: {
    vi: "Núm trượt có gia tốc và nảy nhẹ cuối hành trình giúp mắt nối liền trạng thái Tắt → Bật thay vì nhấp nháy đột ngột.",
    en: "Sliding the thumb with slight overshoot links Off → On spatially so your brain registers the state change smoothly.",
  },
  tags: ["A/B Choice", "Micro-interaction"],
  specPill: { vi: "TRƯỢT CÓ QUÁN TÍNH · 220 ms", en: "SPRING SLIDE · 220 ms" },
  graphLabel: "Thumb X vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="4" y="19" class="graph-label">On</text>
    <text x="4" y="87" class="graph-label">Off</text>
    <text x="28" y="97" class="graph-label">Thumb Position vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <button class="ofr-toggle-btn" type="button" role="switch" aria-checked="false" aria-label="Toggle switch">
        <span class="ofr-toggle-thumb"></span>
      </button>
      <div class="touch-cursor"></div>
    `;

    const btn = stageEl.querySelector(".ofr-toggle-btn");
    const thumb = stageEl.querySelector(".ofr-toggle-thumb");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let isOn = false;
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleToggle);
    }

    async function setToggle(nextOn, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      isOn = nextOn;
      btn.setAttribute("aria-checked", String(nextOn));
      btn.classList.toggle("on", nextOn);
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }

      const fromX = nextOn ? 0 : 34;
      const toX = nextOn ? 34 : 0;
      const dur = feel === "cheap" ? 0 : 220 * slowFactor;

      await runTimedProgress(
        dur,
        (t) => {
          const eased = feel === "cheap" ? 1 : easeOutCubic(t);
          const x = fromX + (toX - fromX) * eased;
          thumb.style.transform = `translateX(${x.toFixed(1)}px)`;
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - sampleToggle(t, feel) * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    const onClick = () => setToggle(!isOn, false);
    btn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        isOn = false;
        btn.classList.remove("on");
        thumb.style.transform = "translateX(0px)";
        await sleep(80);
        await setToggle(true, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        btn.removeEventListener("click", onClick);
      },
    };
  },
};
