import {
  buildPath,
  easeInOutCubic,
  easeOutCubic,
  setCurveModeClass,
} from "../../core/motionMath.js";

const CIRCLE_LEN = 2 * Math.PI * 34;

export const successTickDesign = {
  id: "success-tick",
  kicker: { vi: "06 · Dấu tích thành công", en: "06 · Success Tick" },
  titleHtml: { vi: "Vẽ nét <span>chiến thắng.</span>", en: "Draw the <span>win.</span>" },
  hint: { vi: "Bấm vào vòng tròn (hoặc Xem lại) để xem 2 nhịp vẽ nét.", en: "Click the icon (or Replay) to watch the 2-stage stroke." },
  explain: {
    vi: "Vẽ vòng tròn trước rồi mới kéo nét tích ở nhịp 2 biến trạng thái xong việc thành một khoảnh khắc hoàn tất rõ ràng trong 470 ms.",
    en: "Drawing the outer ring first and staging the checkmark second turns a static status icon into a rewarding 470 ms completion beat.",
  },
  tags: ["SVG", "Micro-interaction"],
  specPill: { vi: "VÒNG TRÒN RỒI TÍCH · 470 ms", en: "CIRCLE, THEN TICK · 470 ms" },
  stageClass: "tick-stage",
  graphLabel: "Tick Drawn vs Time 470ms",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <line x1="158" y1="14" x2="158" y2="84" class="graph-ref" />
    <text x="64" y="75" class="graph-label">Circle</text>
    <text x="166" y="75" class="graph-label">Tick</text>
    <text x="28" y="97" class="graph-label">Tick Drawn vs Time · 470 ms</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.setAttribute("role", "button");
    stageEl.setAttribute("tabindex", "0");
    stageEl.setAttribute("aria-label", "Replay success tick animation");
    stageEl.innerHTML = `
      <div class="tick-halo">
        <svg class="tick-svg" viewBox="0 0 88 88">
          <circle class="tick-circle-bg" cx="44" cy="44" r="34" />
          <circle class="tick-circle" cx="44" cy="44" r="34" />
          <path class="tick-check" d="M29 45 L39.5 55.5 L60 34" />
        </svg>
      </div>
      <div class="touch-cursor"></div>
    `;

    const tickCircle = stageEl.querySelector(".tick-circle");
    const tickCheck = stageEl.querySelector(".tick-check");
    const tickHalo = stageEl.querySelector(".tick-halo");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    const checkLen =
      typeof tickCheck.getTotalLength === "function"
        ? tickCheck.getTotalLength() || 44.56
        : 44.56;

    tickCircle.style.strokeDasharray = String(CIRCLE_LEN);
    tickCheck.style.strokeDasharray = String(checkLen);
    tickCircle.style.strokeDashoffset = "0";
    tickCheck.style.strokeDashoffset = "0";
    tickHalo.classList.add("glow");

    let replayToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        let y = 0;
        if (feel === "cheap") {
          y = t >= 0.05 ? 1 : 0;
        } else {
          y = t <= 0.5 ? 0 : easeInOutCubic((t - 0.5) / 0.5);
        }
        pts.push([28 + t * 258, 84 - y * 68]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    async function replay() {
      const token = ++replayToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      tickHalo.classList.remove("glow");
      dot.setAttribute("opacity", "1");

      if (feel === "cheap") {
        tickCircle.style.strokeDashoffset = "0";
        tickCheck.style.strokeDashoffset = "0";
        tickHalo.classList.add("glow");
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "16");
        setTimeout(() => {
          if (token === replayToken) dot.setAttribute("opacity", "0");
        }, 450);
        return;
      }

      tickCircle.style.strokeDashoffset = String(CIRCLE_LEN);
      tickCheck.style.strokeDashoffset = String(checkLen);

      const dur = 470 * slowFactor;
      const start = performance.now();

      while (true) {
        if (token !== replayToken) return;
        const t = Math.min(1, (performance.now() - start) / dur);

        if (t <= 0.5) {
          const cProg = easeOutCubic(t / 0.5);
          tickCircle.style.strokeDashoffset = (CIRCLE_LEN * (1 - cProg)).toFixed(2);
          tickCheck.style.strokeDashoffset = String(checkLen);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", "84");
        } else {
          tickCircle.style.strokeDashoffset = "0";
          const kProg = easeInOutCubic((t - 0.5) / 0.5);
          tickCheck.style.strokeDashoffset = (checkLen * (1 - kProg)).toFixed(2);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - kProg * 68).toFixed(1));
          if (kProg > 0.4) tickHalo.classList.add("glow");
        }

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      setTimeout(() => {
        if (token === replayToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    const onKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        replay();
      }
    };

    stageEl.addEventListener("click", replay);
    stageEl.addEventListener("keydown", onKeyDown);

    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        replayToken++;
        stageEl.removeEventListener("click", replay);
        stageEl.removeEventListener("keydown", onKeyDown);
      },
    };
  },
};
