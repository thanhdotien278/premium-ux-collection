import {
  buildPath,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
} from "../../core/motionMath.js";

const MAX_FINGER_PX = 140;

function pullRatio(x, feel) {
  const clamped = Math.max(0, Math.min(1, x));
  if (feel === "cheap") return clamped;
  return 0.35 * (2 * clamped - clamped * clamped);
}

export const pullToRefreshDesign = {
  id: "pull-to-refresh",
  kicker: { vi: "02 · Kéo để làm mới", en: "02 · Pull to Refresh" },
  titleHtml: { vi: "Có lực <span>cản dây thun.</span>", en: "Resist the <span>pull.</span>" },
  hint: { vi: "Kéo danh sách xuống dưới để cảm nhận lực cản phi tuyến.", en: "Drag the list downward to feel rubber-band resistance." },
  explain: {
    vi: "Kéo 1:1 khiến danh sách trượt lỏng lẻo; hàm cản phi tuyến (ngón tay 100% → list 35%) tạo cảm giác giới hạn vật lý tự nhiên.",
    en: "Linear 1:1 pulling feels loose and broken; progressive rubber-band damping (100% finger → 35% list) signals you've hit the scroll boundary.",
  },
  tags: ["Gesture", "Physics"],
  specPill: { vi: "TAY 100% → LIST 35%", en: "FINGER 100% → LIST 35%" },
  stageClass: "ptr-stage",
  graphLabel: "List vs Finger curve",
  graphSvgInner: `
    <line x1="28" y1="15" x2="290" y2="15" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <line x1="28" y1="84" x2="280" y2="14" class="graph-ref" />
    <text x="195" y="24" class="graph-label">Finger 1:1</text>
    <text x="28" y="97" class="graph-label">List vs Finger</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="ptr-spinner-wrap">
        <div class="ptr-spinner"></div>
      </div>
      <div class="ptr-list">
        <div class="skel-item">
          <div class="skel-avatar cyan"></div>
          <div class="skel-lines">
            <div class="skel-line w-70"></div>
            <div class="skel-line w-45"></div>
          </div>
        </div>
        <div class="skel-item">
          <div class="skel-avatar"></div>
          <div class="skel-lines">
            <div class="skel-line w-70"></div>
            <div class="skel-line w-45"></div>
          </div>
        </div>
        <div class="skel-item">
          <div class="skel-avatar"></div>
          <div class="skel-lines">
            <div class="skel-line w-70"></div>
            <div class="skel-line w-45"></div>
          </div>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const ptrList = stageEl.querySelector(".ptr-list");
    const ptrWrap = stageEl.querySelector(".ptr-spinner-wrap");
    const ptrSpinner = stageEl.querySelector(".ptr-spinner");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let dragging = false;
    let startY = 0;
    let replayToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const x = i / 40;
        const y = pullRatio(x, feel);
        pts.push([28 + x * 252, 84 - y * 70]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    function applyPullProgress(fingerNorm) {
      const clamped = Math.max(0, Math.min(1, fingerNorm));
      const listNorm = pullRatio(clamped, lab.value.feel);
      const translatePx = listNorm * MAX_FINGER_PX;
      ptrList.style.transition = "none";
      ptrList.style.transform = `translateY(${translatePx.toFixed(1)}px)`;

      const spinAlpha = Math.min(1, clamped * 1.4);
      ptrWrap.style.opacity = spinAlpha.toFixed(2);
      ptrWrap.style.transform = `translateX(-50%) scale(${(0.5 + 0.5 * spinAlpha).toFixed(2)})`;
      ptrSpinner.style.transform = `rotate(${(clamped * 280).toFixed(0)}deg)`;

      dot.setAttribute("opacity", clamped > 0.01 ? "1" : "0");
      dot.setAttribute("cx", (28 + clamped * 252).toFixed(1));
      dot.setAttribute("cy", (84 - listNorm * 70).toFixed(1));
    }

    function releasePull() {
      const { feel, slowFactor } = lab.value;
      const dur = (feel === "cheap" ? 0 : 280) * slowFactor;
      ptrSpinner.classList.add("spinning");
      setTimeout(() => {
        ptrSpinner.classList.remove("spinning");
        ptrList.style.transition = dur
          ? `transform ${dur}ms cubic-bezier(0.22, 1, 0.36, 1)`
          : "none";
        ptrList.style.transform = "translateY(0px)";
        ptrWrap.style.opacity = "0";
        dot.setAttribute("opacity", "0");
      }, 320 * slowFactor);
    }

    const onPointerDown = (e) => {
      dragging = true;
      startY = e.clientY;
      stageEl.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e) => {
      if (!dragging) return;
      const dy = Math.max(0, e.clientY - startY);
      applyPullProgress(dy / MAX_FINGER_PX);
    };
    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      releasePull();
    };

    stageEl.addEventListener("pointerdown", onPointerDown);
    stageEl.addEventListener("pointermove", onPointerMove);
    stageEl.addEventListener("pointerup", onPointerUp);

    async function replay() {
      const token = ++replayToken;
      refreshCurve();
      const pullMs = 750 * lab.value.slowFactor;
      const start = performance.now();

      while (true) {
        if (token !== replayToken) return;
        const t = Math.min(1, (performance.now() - start) / pullMs);
        const eased = easeOutCubic(t);
        applyPullProgress(eased);
        showCursor(cursor, 76, 22 + eased * 56, true);
        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      showCursor(cursor, 76, 78, false);
      releasePull();
    }

    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        replayToken++;
        stageEl.removeEventListener("pointerdown", onPointerDown);
        stageEl.removeEventListener("pointermove", onPointerMove);
        stageEl.removeEventListener("pointerup", onPointerUp);
      },
    };
  },
};
