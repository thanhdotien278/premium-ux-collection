import {
  buildPath,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleBellAngle(t, feel) {
  if (feel === "cheap") return 0;
  return 24 * Math.exp(-5.2 * t) * Math.sin(5.5 * Math.PI * t);
}

export const notificationBellDesign = {
  id: "notification-bell",
  kicker: { vi: "06 · Chuông thông báo", en: "06 · Notification Bell" },
  titleHtml: { vi: "Lắc mạnh, rồi <span>tắt dần.</span>", en: "Swing, then <span>settle.</span>" },
  hint: { vi: "Bấm vào quả chuông (hoặc Xem lại) để xem dao động tắt dần ±24°.", en: "Click the bell (or Replay) to watch damped ±24° oscillation." },
  explain: {
    vi: "Dao động tắt dần từ ±24° về 0° trong 760 ms (kèm quả lắc trễ pha) thu hút sự chú ý ngay lập tức mà không gây rối mắt kéo dài.",
    en: "Damped harmonic oscillation from ±24° to rest in 760 ms catches peripheral attention quickly and settles cleanly like a real bell.",
  },
  tags: ["SVG", "Physics"],
  specPill: { vi: "LẮC ±24° · ỔN ĐỊNH 760 ms", en: "SWINGS ±24° · SETTLES IN 760 ms" },
  stageClass: "bell-stage",
  graphLabel: "Bell Angle vs Time 760ms",
  graphSvgInner: `
    <line x1="28" y1="18" x2="290" y2="18" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-ref" />
    <line x1="28" y1="82" x2="290" y2="82" class="graph-grid" />
    <text x="2" y="21" class="graph-label">+24°</text>
    <text x="8" y="53" class="graph-label">0°</text>
    <text x="2" y="85" class="graph-label">-24°</text>
    <text x="28" y="97" class="graph-label">Angle vs Time · 760 ms</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="50" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.setAttribute("role", "button");
    stageEl.setAttribute("tabindex", "0");
    stageEl.setAttribute("aria-label", "Ring notification bell");
    stageEl.innerHTML = `
      <div class="bell-wrap">
        <svg class="bell-svg" viewBox="0 0 44 44">
          <path class="bell-body" d="M33 17a11 11 0 0 0-22 0c0 10.5-4.5 13.5-4.5 13.5h31S33 27.5 33 17" />
          <path class="bell-clapper" d="M18.8 34.5a3.6 3.6 0 0 0 6.4 0" />
        </svg>
        <span class="bell-unread"></span>
      </div>
      <div class="touch-cursor"></div>
    `;

    const bellSvg = stageEl.querySelector(".bell-svg");
    const clapper = stageEl.querySelector(".bell-clapper");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let animToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 70; i++) {
        const t = i / 70;
        const angle = sampleBellAngle(t, feel);
        const y = 50 - (angle / 24) * 32;
        pts.push([28 + t * 258, y]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    async function ring(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(110 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }

      if (feel === "cheap") {
        bellSvg.style.transform = "rotate(0deg)";
        clapper.style.transform = "rotate(0deg)";
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "50");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
        return;
      }

      const dur = 760 * slowFactor;
      const start = performance.now();

      while (true) {
        if (token !== animToken) return;
        const t = Math.min(1, (performance.now() - start) / dur);
        const angle = sampleBellAngle(t, feel);
        const clapperLag = sampleBellAngle(Math.max(0, t - 0.045), feel) * 0.45;

        bellSvg.style.transform = `rotate(${angle.toFixed(2)}deg)`;
        clapper.style.transform = `rotate(${clapperLag.toFixed(2)}deg)`;
        dot.setAttribute("cx", (28 + t * 258).toFixed(1));
        dot.setAttribute("cy", (50 - (angle / 24) * 32).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      bellSvg.style.transform = "rotate(0deg)";
      clapper.style.transform = "rotate(0deg)";
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    const onClick = () => ring(false);
    const onKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        ring(false);
      }
    };

    stageEl.addEventListener("click", onClick);
    stageEl.addEventListener("keydown", onKeyDown);
    refreshCurve();

    return {
      replay: () => ring(true),
      refreshCurve,
      destroy() {
        animToken++;
        stageEl.removeEventListener("click", onClick);
        stageEl.removeEventListener("keydown", onKeyDown);
      },
    };
  },
};
