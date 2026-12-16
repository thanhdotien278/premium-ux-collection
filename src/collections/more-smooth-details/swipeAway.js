import {
  buildPath,
  easeInOutCubic,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleCardX(t, feel) {
  if (feel === "cheap") return t >= 0.15 ? 1 : 0;
  if (t < 0.45) return 0.35 * easeInOutCubic(t / 0.45);
  return 0.35 + 0.65 * easeOutCubic((t - 0.45) / 0.55);
}

export const swipeAwayDesign = {
  id: "swipe-away",
  kicker: { vi: "04 · Vuốt để bỏ", en: "04 · Swipe Away" },
  titleHtml: { vi: "Theo ngón tay, rồi <span>hất đi.</span>", en: "Follow, then <span>fling.</span>" },
  hint: { vi: "Kéo thẻ sang ngang quá 55 px (hoặc Xem lại) để hất bỏ.", en: "Drag the card horizontally past 55 px (or tap Replay)." },
  explain: {
    vi: "Thẻ bám sát tay kèm góc nghiêng nhẹ 12° tạo cảm giác có trọng lượng thật, giúp phân biệt rõ hành động kéo bỏ với cuộn dọc.",
    en: "Coupling horizontal drag with a subtle 12° rotational tilt gives the card physical weight and confirms dismiss intent before release.",
  },
  tags: ["Gesture", "Physics"],
  specPill: { vi: "NGHIÊNG 12° · HẤT VĂNG", en: "TILTS 12° · FLICKS OFF" },
  stageClass: "swipe-stage",
  graphLabel: "Card X vs Time 767ms",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-ref" />
    <text x="4" y="19" class="graph-label">Out</text>
    <text x="4" y="87" class="graph-label">0 px</text>
    <text x="28" y="97" class="graph-label">Card X vs Time · 767 ms</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="swipe-card">
        <div>
          <div class="swipe-card-title">Design Review</div>
          <div class="swipe-card-sub">Drag left or right to dismiss</div>
        </div>
        <span class="swipe-pill">Swipe →</span>
      </div>
      <div class="touch-cursor"></div>
    `;

    const card = stageEl.querySelector(".swipe-card");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let dragging = false;
    let startX = 0;
    let currentDx = 0;
    let animToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        const xNorm = sampleCardX(t, feel);
        pts.push([28 + t * 258, 84 - xNorm * 68]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    function applyDrag(dx) {
      const { feel } = lab.value;
      currentDx = dx;
      const clampedNorm = Math.max(-1, Math.min(1, dx / 120));
      const tilt = feel === "cheap" ? 0 : clampedNorm * 12;
      const alpha = Math.max(0.25, 1 - Math.abs(dx) / 260);
      card.style.transition = "none";
      card.style.transform = `translateX(${dx.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
      card.style.opacity = alpha.toFixed(2);

      const xGraph = Math.min(1, Math.abs(dx) / 240);
      dot.setAttribute("opacity", Math.abs(dx) > 2 ? "1" : "0");
      dot.setAttribute("cx", (28 + xGraph * 258).toFixed(1));
      dot.setAttribute("cy", (84 - xGraph * 68).toFixed(1));
    }

    async function snapBack() {
      const { feel, slowFactor } = lab.value;
      const dur = (feel === "cheap" ? 0 : 240) * slowFactor;
      card.style.transition = dur
        ? `transform ${dur}ms cubic-bezier(0.22, 1.15, 0.36, 1), opacity ${dur}ms ease`
        : "none";
      card.style.transform = "translateX(0px) rotate(0deg)";
      card.style.opacity = "1";
      dot.setAttribute("opacity", "0");
    }

    async function flingOff(dir = 1) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      const dur = (feel === "cheap" ? 0 : 280) * slowFactor;
      card.style.transition = dur
        ? `transform ${dur}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${dur}ms ease`
        : "none";
      card.style.transform = `translateX(${dir * 320}px) rotate(${feel === "cheap" ? 0 : dir * 12}deg)`;
      card.style.opacity = "0";
      await sleep(Math.max(220, dur) + 260 * slowFactor);
      if (token !== animToken) return;
      card.style.transition = "none";
      card.style.transform = "translateX(0px) rotate(0deg) scale(0.95)";
      await sleep(30);
      if (token !== animToken) return;
      card.style.transition = `transform ${220 * slowFactor}ms ease-out, opacity ${220 * slowFactor}ms ease-out`;
      card.style.transform = "translateX(0px) rotate(0deg) scale(1)";
      card.style.opacity = "1";
      dot.setAttribute("opacity", "0");
    }

    const onPointerDown = (e) => {
      dragging = true;
      startX = e.clientX;
      currentDx = 0;
      card.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      applyDrag(e.clientX - startX);
    };

    const onPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(currentDx) > 55) {
        flingOff(currentDx >= 0 ? 1 : -1);
      } else {
        snapBack();
      }
    };

    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerup", onPointerUp);

    async function replay() {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      card.style.transition = "none";
      card.style.transform = "translateX(0px) rotate(0deg)";
      card.style.opacity = "1";
      dot.setAttribute("opacity", "1");

      const dur = 767 * slowFactor;
      const start = performance.now();

      while (true) {
        if (token !== animToken) return;
        const t = Math.min(1, (performance.now() - start) / dur);
        const xNorm = sampleCardX(t, feel);
        const dx = xNorm * 290;
        const tilt = feel === "cheap" ? 0 : Math.min(12, (dx / 120) * 12);
        const alpha = Math.max(0, 1 - Math.max(0, (xNorm - 0.55) / 0.45));

        card.style.transform = `translateX(${dx.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
        card.style.opacity = alpha.toFixed(2);
        if (t < 0.5) {
          showCursor(cursor, 46 + xNorm * 65, 52, true);
        } else {
          showCursor(cursor, 75, 52, false);
        }

        dot.setAttribute("cx", (28 + t * 258).toFixed(1));
        dot.setAttribute("cy", (84 - xNorm * 68).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      await sleep(240 * slowFactor);
      if (token !== animToken) return;
      card.style.transition = "none";
      card.style.transform = "translateX(0px) rotate(0deg) scale(0.95)";
      await sleep(30);
      if (token !== animToken) return;
      card.style.transition = `transform ${220 * slowFactor}ms ease-out, opacity ${220 * slowFactor}ms ease-out`;
      card.style.transform = "translateX(0px) rotate(0deg) scale(1)";
      card.style.opacity = "1";
      dot.setAttribute("opacity", "0");
    }

    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        animToken++;
        card.removeEventListener("pointerdown", onPointerDown);
        card.removeEventListener("pointermove", onPointerMove);
        card.removeEventListener("pointerup", onPointerUp);
      },
    };
  },
};
