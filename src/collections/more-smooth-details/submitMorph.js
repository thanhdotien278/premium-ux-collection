import {
  buildPath,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const submitMorphDesign = {
  id: "submit-morph",
  kicker: { vi: "02 · Nút gửi đơn", en: "02 · Submit Button" },
  titleHtml: { vi: "Biến hình, đừng <span>tráo khung.</span>", en: "Morph, don't <span>swap.</span>" },
  hint: { vi: "Bấm Submit Order để thu gọn 260 → 64 px thành spinner rồi dấu tích.", en: "Click Submit Order to morph one pill into a spinner, then a tick." },
  explain: {
    vi: "Giữ nguyên một khung duy nhất thu hẹp từ 260 px xuống 64 px giúp người dùng biết trạng thái đang xử lý thuộc đúng nút vừa bấm.",
    en: "Morphing one container continuously from 260 px to 64 px preserves spatial continuity so loading and completion stay anchored to your click.",
  },
  tags: ["Micro-interaction", "Morph"],
  specPill: { vi: "MỘT KHUNG · 260 → 64 px", en: "ONE SHAPE · 260 → 64 px" },
  stageClass: "",
  graphLabel: "Width vs Time 260 to 64px",
  graphSvgInner: `
    <line x1="28" y1="18" x2="290" y2="18" class="graph-ref" />
    <line x1="28" y1="51" x2="290" y2="51" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="4" y="21" class="graph-label">260</text>
    <text x="6" y="87" class="graph-label">64px</text>
    <text x="28" y="97" class="graph-label">Container Width vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="18" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <button class="morph-submit-btn" type="button">
        <span class="morph-label">Submit Order</span>
        <span class="morph-spinner" aria-hidden="true"></span>
        <span class="morph-check" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>
        </span>
      </button>
      <div class="touch-cursor"></div>
    `;

    const btn = stageEl.querySelector(".morph-submit-btn");
    const label = stageEl.querySelector(".morph-label");
    const spinner = stageEl.querySelector(".morph-spinner");
    const check = stageEl.querySelector(".morph-check");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let animToken = 0;

    function resetButton() {
      btn.style.width = "260px";
      label.style.opacity = "1";
      spinner.classList.remove("active");
      check.classList.remove("active");
    }

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        let normW = 1;
        if (feel === "cheap") {
          normW = t >= 0.12 ? 0 : 1;
        } else {
          const p = Math.min(1, t / 0.42);
          normW = 1 - easeOutCubic(p);
        }
        pts.push([28 + t * 258, 84 - normW * 66]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    async function runSequence(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      resetButton();
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(120 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }
      if (token !== animToken) return;

      if (feel === "cheap") {
        btn.style.width = "64px";
        label.style.opacity = "0";
        check.classList.add("active");
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "84");
        await sleep(850 * slowFactor);
        if (token === animToken) {
          dot.setAttribute("opacity", "0");
          resetButton();
        }
        return;
      }

      const morphMs = 280 * slowFactor;
      const spinHoldMs = 420 * slowFactor;
      const totalMs = morphMs + spinHoldMs;
      const start = performance.now();

      label.style.opacity = "0";
      spinner.classList.add("active");

      while (true) {
        if (token !== animToken) return;
        const elapsed = performance.now() - start;
        const t = Math.min(1, elapsed / totalMs);
        const morphProg = easeOutCubic(Math.min(1, elapsed / morphMs));
        const widthPx = 260 - (260 - 64) * morphProg;
        btn.style.width = `${widthPx.toFixed(1)}px`;

        const normW = 1 - easeOutCubic(Math.min(1, t / 0.42));
        dot.setAttribute("cx", (28 + t * 258).toFixed(1));
        dot.setAttribute("cy", (84 - normW * 66).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      spinner.classList.remove("active");
      check.classList.add("active");

      await sleep(950 * slowFactor);
      if (token !== animToken) return;
      dot.setAttribute("opacity", "0");
      resetButton();
    }

    const onClick = () => runSequence(false);
    btn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: () => runSequence(true),
      refreshCurve,
      destroy() {
        animToken++;
        btn.removeEventListener("click", onClick);
      },
    };
  },
};
