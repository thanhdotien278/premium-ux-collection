import {
  buildPath,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

const ITEMS = [
  { w: "68%", tag: "Design" },
  { w: "54%", tag: "Physics" },
  { w: "76%", tag: "Motion" },
  { w: "48%", tag: "Polish" },
];

export const listLoadDesign = {
  id: "list-load",
  kicker: { vi: "03 · Tải danh sách", en: "03 · List Load" },
  titleHtml: { vi: "Vào nhịp <span>lệch pha.</span>", en: "Stagger the <span>arrival.</span>" },
  hint: { vi: "Bấm vào danh sách (hoặc Xem lại) để xem 4 hàng vào cách nhau 70 ms.", en: "Click the list (or Replay) to stagger rows 70 ms apart." },
  explain: {
    vi: "Độ trễ 70 ms mỗi dòng tạo nhịp đọc tự nhiên từ trên xuống dưới, tránh cảm giác màn hình bị giật cục khi cả khối đập vào mắt cùng lúc.",
    en: "A crisp 70 ms stagger creates a directional scan path from top to bottom without slowing down perceived load speed.",
  },
  tags: ["Stagger", "Layout"],
  specPill: { vi: "4 DÒNG · LỆCH PHA 70 ms", en: "4 ROWS · 70 ms STAGGER" },
  stageClass: "list-load-stage",
  graphLabel: "Row Progress vs Time 70ms stagger",
  graphSvgInner: `
    <line x1="28" y1="18" x2="290" y2="18" class="graph-ref" />
    <line x1="28" y1="51" x2="290" y2="51" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="4" y="21" class="graph-label">Show</text>
    <text x="28" y="97" class="graph-label">Row Opacity vs Time (70 ms apart)</text>
    <path class="graph-curve" style="opacity:0.3" d="" data-curve-3 />
    <path class="graph-curve" style="opacity:0.5" d="" data-curve-2 />
    <path class="graph-curve" style="opacity:0.75" d="" data-curve-1 />
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.setAttribute("role", "button");
    stageEl.setAttribute("tabindex", "0");
    stageEl.setAttribute("aria-label", "Replay staggered list load");
    stageEl.innerHTML = `
      <div class="stagger-feed">
        ${ITEMS.map(
          (item) => `
          <div class="stagger-row">
            <div class="stagger-row-left" style="flex:1">
              <span class="stagger-dot"></span>
              <span class="stagger-bar" style="width:${item.w}"></span>
            </div>
            <span class="stagger-tag">${item.tag}</span>
          </div>
        `,
        ).join("")}
      </div>
      <div class="touch-cursor"></div>
    `;

    const rows = [...stageEl.querySelectorAll(".stagger-row")];
    const cursor = stageEl.querySelector(".touch-cursor");
    const curves = [
      svgEl.querySelector("[data-curve]"),
      svgEl.querySelector("[data-curve-1]"),
      svgEl.querySelector("[data-curve-2]"),
      svgEl.querySelector("[data-curve-3]"),
    ];
    const dot = svgEl.querySelector("[data-dot]");

    let animToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      curves.forEach((c) => setCurveModeClass(c, feel));
      curves.forEach((curveEl, idx) => {
        const delayRatio = idx * 0.14;
        const pts = [];
        for (let i = 0; i <= 40; i++) {
          const t = i / 40;
          let y = 0;
          if (feel === "cheap") {
            y = t >= 0.08 ? 1 : 0;
          } else {
            const localT = Math.max(0, Math.min(1, (t - delayRatio) / 0.56));
            y = easeOutCubic(localT);
          }
          pts.push([28 + t * 258, 84 - y * 66]);
        }
        curveEl.setAttribute("d", buildPath(pts));
      });
    }

    async function replay(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 50, 25, true);
        await sleep(110 * slowFactor);
        showCursor(cursor, 50, 25, false);
      }

      if (feel === "cheap") {
        rows.forEach((row) => {
          row.style.opacity = "1";
          row.style.transform = "translateY(0px)";
        });
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "18");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
        return;
      }

      const rowDur = 280 * slowFactor;
      const stagger = 70 * slowFactor;
      const totalMs = rowDur + stagger * (rows.length - 1);
      const start = performance.now();

      while (true) {
        if (token !== animToken) return;
        const elapsed = performance.now() - start;
        const t = Math.min(1, elapsed / totalMs);

        rows.forEach((row, idx) => {
          const p = Math.max(0, Math.min(1, (elapsed - idx * stagger) / rowDur));
          const eased = easeOutCubic(p);
          row.style.opacity = eased.toFixed(3);
          row.style.transform = `translateY(${((1 - eased) * 16).toFixed(1)}px)`;
        });

        const leadY = easeOutCubic(Math.min(1, t / 0.56));
        dot.setAttribute("cx", (28 + t * 258).toFixed(1));
        dot.setAttribute("cy", (84 - leadY * 66).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    const onClick = () => replay(false);
    const onKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        replay(false);
      }
    };

    stageEl.addEventListener("click", onClick);
    stageEl.addEventListener("keydown", onKeyDown);
    refreshCurve();

    return {
      replay: () => replay(true),
      refreshCurve,
      destroy() {
        animToken++;
        stageEl.removeEventListener("click", onClick);
        stageEl.removeEventListener("keydown", onKeyDown);
      },
    };
  },
};
