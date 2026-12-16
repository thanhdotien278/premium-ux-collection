import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleMenuScale(t, feel) {
  if (feel === "cheap") return t >= 0.08 ? 1 : 0;
  return easeOutCubic(t);
}

export const spatialMenuDesign = {
  id: "ofr-spatial-menu",
  kicker: { vi: "03 · Mở menu từ nút bấm", en: "03 · Spatial Menu" },
  titleHtml: { vi: "Mọc ra từ <span>điểm chạm.</span>", en: "Grow from the <span>trigger.</span>" },
  hint: { vi: "Bấm nút + ở góc để xem menu nở từ đúng vị trí nút.", en: "Click the + button to grow the menu from its tap origin." },
  explain: {
    vi: "Đặt transform-origin ngay tại nút vừa bấm giúp menu như mọc tự nhiên từ ngón tay, giữ nguyên ngữ cảnh không gian cho người dùng.",
    en: "Anchoring scale from the tapped trigger connects cause and effect spatially instead of appearing out of thin air.",
  },
  tags: ["A/B Choice", "Layout"],
  specPill: { vi: "NGUỒN GỐC KHÔNG GIAN · ORIGIN GÓC PHẢI", en: "SPATIAL ORIGIN · BOTTOM RIGHT" },
  stageClass: "ofr-menu-stage",
  graphLabel: "Menu Scale vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">100%</text>
    <text x="4" y="87" class="graph-label">0%</text>
    <text x="28" y="97" class="graph-label">Scale from Origin vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="ofr-menu-anchor">
        <div class="ofr-menu-pop">
          <div class="ofr-menu-item">Share</div>
          <div class="ofr-menu-item">Edit</div>
          <div class="ofr-menu-item danger">Delete</div>
        </div>
        <button class="ofr-fab" type="button" aria-expanded="false" aria-label="Toggle menu">+</button>
      </div>
      <div class="touch-cursor"></div>
    `;

    const fab = stageEl.querySelector(".ofr-fab");
    const pop = stageEl.querySelector(".ofr-menu-pop");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let isOpen = false;
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleMenuScale);
    }

    async function setOpen(nextOpen, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      isOpen = nextOpen;
      fab.setAttribute("aria-expanded", String(nextOpen));
      pop.classList.toggle("open", nextOpen);
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 88, 76, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 88, 76, false);
      }

      if (feel === "cheap") {
        pop.style.transformOrigin = "center center";
        pop.style.transform = nextOpen ? "scale(1)" : "scale(0.9)";
        pop.style.opacity = nextOpen ? "1" : "0";
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "16");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 350);
        return;
      }

      pop.style.transformOrigin = "bottom right";
      await runTimedProgress(
        240 * slowFactor,
        (t) => {
          const p = nextOpen ? easeOutCubic(t) : 1 - easeOutCubic(t);
          const s = 0.4 + 0.6 * p;
          pop.style.transform = `scale(${s.toFixed(3)})`;
          pop.style.opacity = p.toFixed(2);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - p * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    const onClick = () => setOpen(!isOpen, false);
    fab.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        isOpen = false;
        pop.classList.remove("open");
        pop.style.opacity = "0";
        await sleep(80);
        await setOpen(true, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        fab.removeEventListener("click", onClick);
      },
    };
  },
};
