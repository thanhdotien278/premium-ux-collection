import {
  buildPath,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const cardExpandDesign = {
  id: "card-expand",
  kicker: { vi: "05 · Mở rộng thẻ", en: "05 · Card Expand" },
  titleHtml: { vi: "Nhanh lúc đầu, <span>chậm khi dừng.</span>", en: "Fast, then <span>slow.</span>" },
  hint: { vi: "Bấm vào thẻ Lisbon nights để mở rộng hoặc thu gọn.", en: "Click the Lisbon nights card to expand or collapse." },
  explain: {
    vi: "Đường cong Ease-out khởi đầu nhanh tạo cảm giác phản hồi tức thì rồi hãm nhẹ khi chạm đích, trái ngược sự cứng nhắc của Linear.",
    en: "Ease-out accelerates immediately on tap so the UI feels instant, then decelerates gently into place instead of slamming to a linear stop.",
  },
  tags: ["Layout", "Easing"],
  specPill: { vi: "EASE-OUT · 350 ms", en: "EASE-OUT · 350 ms" },
  stageClass: "expand-stage",
  graphLabel: "Size vs Time 350ms",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <line x1="28" y1="84" x2="286" y2="16" class="graph-ref" />
    <text x="175" y="64" class="graph-label">Linear</text>
    <text x="28" y="97" class="graph-label">Size vs Time · 350 ms</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="expand-track">
        <div class="expand-slot"></div>
        <div class="expand-slot"></div>
        <div class="expand-slot"></div>
        <div class="lisbon-card" role="button" tabindex="0" aria-expanded="false">
          <div class="lisbon-title">Lisbon nights</div>
          <div class="lisbon-sub">3 nights · Alfama rooftop</div>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const lisbonCard = stageEl.querySelector(".lisbon-card");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let isExpanded = false;
    let expandToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        const y = feel === "cheap" ? t : easeOutCubic(t);
        pts.push([28 + t * 258, 84 - y * 68]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    async function setExpanded(expand, showTouch = false) {
      const token = ++expandToken;
      const { feel, slowFactor } = lab.value;
      isExpanded = expand;
      lisbonCard.setAttribute("aria-expanded", String(expand));
      lisbonCard.classList.toggle("expanded", expand);

      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 22, 55, true);
        await sleep(140 * slowFactor);
        showCursor(cursor, 22, 55, false);
      }

      const dur = (feel === "cheap" ? 80 : 350) * slowFactor;
      const start = performance.now();
      const fromW = expand ? 0 : 1;
      const toW = expand ? 1 : 0;

      while (true) {
        if (token !== expandToken) return;
        const t = Math.min(1, (performance.now() - start) / dur);
        const eased = feel === "cheap" ? t : easeOutCubic(t);
        const prog = fromW + (toW - fromW) * eased;

        lisbonCard.style.width = `calc((100% - 20px) / 3 + (100% - (100% - 20px) / 3) * ${prog.toFixed(4)})`;

        const curveT = expand ? t : 1 - t;
        const curveY = expand ? eased : 1 - eased;
        dot.setAttribute("cx", (28 + curveT * 258).toFixed(1));
        dot.setAttribute("cy", (84 - curveY * 68).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      setTimeout(() => {
        if (token === expandToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    const onClick = () => setExpanded(!isExpanded, false);
    const onKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setExpanded(!isExpanded, false);
      }
    };

    lisbonCard.addEventListener("click", onClick);
    lisbonCard.addEventListener("keydown", onKeyDown);

    async function replay() {
      lisbonCard.classList.remove("expanded");
      lisbonCard.style.width = "calc((100% - 20px) / 3)";
      isExpanded = false;
      await sleep(100);
      await setExpanded(true, true);
    }

    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        expandToken++;
        lisbonCard.removeEventListener("click", onClick);
        lisbonCard.removeEventListener("keydown", onKeyDown);
      },
    };
  },
};
