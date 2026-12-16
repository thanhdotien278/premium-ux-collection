import {
  buildPath,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
} from "../../core/motionMath.js";

function mapScaleToY(scale) {
  return 38 + (1 - scale) * 840;
}

function samplePressScale(t, feel) {
  if (feel === "cheap") {
    return t >= 0.15 && t <= 0.48 ? 0.95 : 1;
  }
  if (t < 0.15) return 1;
  if (t < 0.24) return 1 - 0.05 * easeOutCubic((t - 0.15) / 0.09);
  if (t < 0.5) return 0.95;
  const u = (t - 0.5) / 0.5;
  return 1 - 0.05 * Math.exp(-7.5 * u) * Math.cos(14 * u);
}

export const buttonPressDesign = {
  id: "button-press",
  kicker: { vi: "01 · Nhấn nút", en: "01 · Button Press" },
  titleHtml: { vi: "Lún xuống, rồi <span>nảy lên.</span>", en: "Sink, then <span>spring.</span>" },
  hint: { vi: "Nhấn giữ nút Continue (hoặc bấm Xem lại).", en: "Press & hold the button (or tap Replay)." },
  explain: {
    vi: "Nút lún nhẹ 95% khi chạm để xác nhận lực nhấn, rồi bật nảy bằng lò xo có độ vượt nhẹ (overshoot) thay vì giật cứng về 100%.",
    en: "Sinking to 95% gives tactile weight on touch; a damped spring bounce on release makes the tap feel alive instead of mechanical.",
  },
  tags: ["Micro-interaction", "Spring Physics"],
  specPill: { vi: "CO 95% · NẢY LÒ XO", en: "SCALE 95% · SPRINGS BACK" },
  stageClass: "",
  graphLabel: "Scale vs Time curve",
  graphSvgInner: `
    <line x1="28" y1="15" x2="290" y2="15" class="graph-grid" />
    <line x1="28" y1="38" x2="290" y2="38" class="graph-ref" />
    <line x1="28" y1="62" x2="290" y2="62" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="4" y="41" class="graph-label">100%</text>
    <text x="8" y="83" class="graph-label">95%</text>
    <text x="28" y="97" class="graph-label">Scale vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="38" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <button class="demo-btn" type="button">Continue</button>
      <div class="touch-cursor"></div>
    `;

    const btn = stageEl.querySelector(".demo-btn");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let scale = 1;
    let vel = 0;
    let pressing = false;
    let rafId = null;
    let replayToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        pts.push([28 + t * 258, mapScaleToY(samplePressScale(t, feel))]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    function stepPhysics() {
      const { feel, slowFactor } = lab.value;
      const target = pressing ? 0.95 : 1.0;
      if (feel === "cheap") {
        scale = target;
        vel = 0;
      } else {
        const dt = 1 / 60 / slowFactor;
        const stiffness = pressing ? 380 : 280;
        const damping = pressing ? 34 : 14;
        const force = (target - scale) * stiffness;
        vel = (vel + force * dt) * Math.max(0, 1 - damping * dt);
        scale += vel * dt;
      }
      btn.style.transform = `scale(${scale.toFixed(4)})`;

      if (Math.abs(target - scale) > 0.0005 || Math.abs(vel) > 0.002) {
        rafId = requestAnimationFrame(stepPhysics);
      } else {
        scale = target;
        vel = 0;
        btn.style.transform = `scale(${target})`;
        rafId = null;
      }
    }

    function startPhysics() {
      if (!rafId) rafId = requestAnimationFrame(stepPhysics);
    }

    const onPointerDown = () => {
      pressing = true;
      startPhysics();
    };
    const onPointerUp = () => {
      if (pressing) {
        pressing = false;
        startPhysics();
      }
    };

    btn.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    async function replay() {
      const token = ++replayToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      dot.setAttribute("opacity", "1");
      showCursor(cursor, 50, 50, true);

      const totalMs = 1100 * slowFactor;
      const start = performance.now();

      while (true) {
        if (token !== replayToken) return;
        const t = Math.min(1, (performance.now() - start) / totalMs);
        const s = samplePressScale(t, feel);
        btn.style.transform = `scale(${s.toFixed(4)})`;
        cursor.style.transform = `translate(-50%, -50%) scale(${t >= 0.15 && t < 0.5 ? 0.95 : 0.7})`;
        dot.setAttribute("cx", (28 + t * 258).toFixed(1));
        dot.setAttribute("cy", mapScaleToY(s).toFixed(1));
        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      btn.style.transform = "scale(1)";
      showCursor(cursor, 50, 50, false);
      setTimeout(() => {
        if (token === replayToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        replayToken++;
        if (rafId) cancelAnimationFrame(rafId);
        btn.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerup", onPointerUp);
      },
    };
  },
};
