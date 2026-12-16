import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const workingMemoryDesign = {
  id: "law-memory",
  kicker: { vi: "04 · Trí nhớ ngắn hạn", en: "04 · Working Memory" },
  titleHtml: { vi: "27 phím gõ thành <span>1 chạm.</span>", en: "27 keys becomes <span>one tap.</span>" },
  hint: { vi: "Bấm vào một mục gần đây để điền ngay mà không cần nhớ gõ lại.", en: "Click a recent chip to fill instantly without retyping." },
  explain: {
    vi: "Hiển thị sẵn các mục vừa dùng dựa trên nguyên lý nhận diện dễ hơn nhớ lại (Recognition > Recall), rút ngắn 27 lần gõ phím xuống chỉ 1 cú chạm.",
    en: "Surfacing recent items relies on recognition over recall—turning 27 remembered keystrokes into a single effortless tap.",
  },
  tags: ["UX Laws", "Search UX"],
  specPill: { vi: "NHẬN DIỆN > GHI NHỚ · 1 CHẠM", en: "RECOGNITION > RECALL · 1 TAP" },
  graphLabel: "Keystrokes Saved",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">1 Tap</text>
    <text x="2" y="87" class="graph-label">27x</text>
    <text x="28" y="97" class="graph-label">Interaction Cost</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="law-memory-box">
        <div class="law-input-preview" data-preview>Destination: (empty)</div>
        <div class="law-chips" data-chips>
          <button class="law-chip" type="button" data-val="Lisbon · Alfama">Lisbon · Alfama</button>
          <button class="law-chip" type="button" data-val="Invoice #1042">Invoice #1042</button>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const preview = stageEl.querySelector("[data-preview]");
    const chipsWrap = stageEl.querySelector("[data-chips]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");
    let animToken = 0;

    function syncMode() {
      chipsWrap.style.display = lab.value.feel === "cheap" ? "none" : "flex";
      if (lab.value.feel === "cheap") {
        preview.textContent = "Type all 27 characters manually...";
      }
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.08 : easeOutCubic(t),
      );
      syncMode();
    }

    const onClick = (e) => {
      const chip = e.target.closest("[data-val]");
      if (!chip) return;
      preview.textContent = `Selected: ${chip.dataset.val} (1 tap)`;
    };

    chipsWrap.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        const token = ++animToken;
        const { feel, slowFactor } = lab.value;
        syncMode();
        dot.setAttribute("opacity", "1");
        if (feel !== "cheap") {
          preview.textContent = "Destination: (empty)";
          showCursor(cursor, 28, 66, true);
          await sleep(140 * slowFactor);
          preview.textContent = "Selected: Lisbon · Alfama (1 tap)";
          showCursor(cursor, 28, 66, false);
        }
        await runTimedProgress(
          220 * slowFactor,
          (t) => {
            dot.setAttribute("cx", (28 + t * 258).toFixed(1));
            dot.setAttribute("cy", (feel === "cheap" ? 78 : 84 - easeOutCubic(t) * 68).toFixed(1));
          },
          () => token !== animToken,
        );
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 350);
      },
      refreshCurve,
      destroy() {
        animToken++;
        chipsWrap.removeEventListener("click", onClick);
      },
    };
  },
};
