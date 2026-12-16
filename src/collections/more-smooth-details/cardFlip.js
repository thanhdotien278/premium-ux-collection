import {
  buildPath,
  easeInOutCubic,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleMidLift(t, feel) {
  if (feel === "cheap") return 1;
  return 1 + 0.08 * Math.sin(Math.PI * t);
}

export const cardFlipDesign = {
  id: "card-flip",
  kicker: { vi: "05 · Lật thẻ 3D", en: "05 · Card Flip" },
  titleHtml: { vi: "Nhô lên khi <span>đang xoay.</span>", en: "Lift while it <span>turns.</span>" },
  hint: { vi: "Bấm vào thẻ để lật 180° với độ nhô +8% ở điểm giữa.", en: "Click the card to flip 180° with an 8% mid-transition lift." },
  explain: {
    vi: "Phóng nhẹ +8% khi thẻ xoay qua góc 90° mô phỏng việc nhấc thẻ khỏi mặt bàn để lật, giúp chuyển động 3D có chiều sâu thay vì phẳng lì.",
    en: "Scaling up 8% at the 90° midpoint mimics lifting a physical card off a surface to turn it over, adding tangible depth.",
  },
  tags: ["3D & Depth", "Physics"],
  specPill: { vi: "XOAY 180° · NHÔ 8% GIỮA VÒNG", en: "TURNS 180° · LIFTS 8% HALFWAY" },
  stageClass: "flip-stage",
  graphLabel: "Scale Lift vs Flip Progress",
  graphSvgInner: `
    <line x1="28" y1="20" x2="290" y2="20" class="graph-grid" />
    <line x1="28" y1="52" x2="290" y2="52" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-ref" />
    <text x="2" y="23" class="graph-label">108%</text>
    <text x="2" y="87" class="graph-label">100%</text>
    <text x="28" y="97" class="graph-label">Scale Lift vs Flip (90° peak)</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.setAttribute("role", "button");
    stageEl.setAttribute("tabindex", "0");
    stageEl.setAttribute("aria-label", "Flip virtual card");
    stageEl.innerHTML = `
      <div class="flip-card-wrap">
        <div class="flip-face flip-front">
          <span class="flip-kicker">Virtual Card</span>
          <span class="flip-main">•••• 4829</span>
          <span class="flip-sub">Tap to reveal CVC</span>
        </div>
        <div class="flip-face flip-back">
          <span class="flip-kicker">Security Code</span>
          <span class="flip-main">CVC 842</span>
          <span class="flip-sub">Tap to hide</span>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const cardWrap = stageEl.querySelector(".flip-card-wrap");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let flipped = false;
    let animToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        const lift = sampleMidLift(t, feel);
        const y = 84 - ((lift - 1) / 0.08) * 64;
        pts.push([28 + t * 258, y]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    async function flipTo(targetFlipped, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      flipped = targetFlipped;
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(110 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }

      if (feel === "cheap") {
        const deg = targetFlipped ? 180 : 0;
        cardWrap.style.transform = `rotateY(${deg}deg) scale(1)`;
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "84");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
        return;
      }

      const startDeg = targetFlipped ? 0 : 180;
      const endDeg = targetFlipped ? 180 : 0;
      const dur = 560 * slowFactor;
      const start = performance.now();

      while (true) {
        if (token !== animToken) return;
        const t = Math.min(1, (performance.now() - start) / dur);
        const eased = easeInOutCubic(t);
        const deg = startDeg + (endDeg - startDeg) * eased;
        const lift = sampleMidLift(t, feel);

        cardWrap.style.transform = `rotateY(${deg.toFixed(1)}deg) scale(${lift.toFixed(4)})`;
        dot.setAttribute("cx", (28 + t * 258).toFixed(1));
        dot.setAttribute("cy", (84 - ((lift - 1) / 0.08) * 64).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    const onClick = () => flipTo(!flipped, false);
    const onKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flipTo(!flipped, false);
      }
    };

    stageEl.addEventListener("click", onClick);
    stageEl.addEventListener("keydown", onKeyDown);
    refreshCurve();

    return {
      replay: async () => {
        flipped = false;
        cardWrap.style.transform = "rotateY(0deg) scale(1)";
        await sleep(60);
        await flipTo(true, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        stageEl.removeEventListener("click", onClick);
        stageEl.removeEventListener("keydown", onKeyDown);
      },
    };
  },
};
