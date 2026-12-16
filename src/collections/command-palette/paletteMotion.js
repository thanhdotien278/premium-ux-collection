import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleOpen(t, feel) {
  return feel === "cheap" ? (t >= 0.05 ? 1 : 0) : easeOutCubic(t);
}

export const paletteMotionDesign = {
  id: "cmd-motion",
  kicker: { vi: "06 · Tốc độ mở 150 ms", en: "06 · Palette Motion" },
  titleHtml: { vi: "Mở trong <span>150 ms.</span>", en: "Open in <span>150 ms.</span>" },
  hint: { vi: "Bấm Toggle ⌘K để xem bảng lệnh mở mượt từ scale 96% → 100%.", en: "Click Toggle ⌘K to watch the palette open smoothly in 150 ms." },
  explain: {
    vi: "Bảng lệnh phải mở gọn trong 150 ms (scale 0.96 → 1) — đủ mượt để không giật mắt nhưng đủ nhanh để không cản nhịp gõ phím.",
    en: "A 150 ms 0.96 → 1 scale-in feels crisp without ever delaying a keyboard-first workflow.",
  },
  tags: ["Search UX", "Easing"],
  specPill: { vi: "MỞ 150 ms · SCALE 0.96 → 1", en: "OPEN 150 ms · SCALE 0.96 → 1" },
  stageClass: "cmd-motion-stage",
  graphLabel: "Open Scale vs Time 150ms",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">100%</text>
    <text x="4" y="87" class="graph-label">96%</text>
    <text x="28" y="97" class="graph-label">Scale vs Time · 150 ms</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <button class="cmd-stage-btn" type="button">Toggle ⌘K</button>
      <div class="cmd-shell lifted">
        <div class="cmd-rows">
          <div class="cmd-row selected"><span>+ New invoice</span><span class="cmd-kbd">150 ms</span></div>
          <div class="cmd-row"><span>Filter on every key</span><span class="cmd-row-meta">Instant</span></div>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const toggleBtn = stageEl.querySelector(".cmd-stage-btn");
    const shell = stageEl.querySelector(".cmd-shell");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let isOpen = true;
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleOpen);
    }

    async function setOpen(nextOpen, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      isOpen = nextOpen;
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 50, 20, true);
        await sleep(90 * slowFactor);
        showCursor(cursor, 50, 20, false);
      }

      const dur = feel === "cheap" ? 0 : 150 * slowFactor;
      await runTimedProgress(
        dur,
        (t) => {
          const p = nextOpen ? sampleOpen(t, feel) : 1 - sampleOpen(t, feel);
          const s = 0.96 + 0.04 * p;
          shell.style.transform = `scale(${s.toFixed(3)})`;
          shell.style.opacity = p.toFixed(2);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - sampleOpen(t, feel) * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    const onClick = () => setOpen(!isOpen, false);
    toggleBtn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        shell.style.opacity = "0";
        shell.style.transform = "scale(0.96)";
        await sleep(70);
        await setOpen(true, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        toggleBtn.removeEventListener("click", onClick);
      },
    };
  },
};
