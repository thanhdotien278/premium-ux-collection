import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const shortcutsHintDesign = {
  id: "cmd-shortcuts",
  kicker: { vi: "05 · Phím tắt tại chỗ", en: "05 · Inline Shortcuts" },
  titleHtml: { vi: "Dạy phím tắt <span>ngay nơi bấm.</span>", en: "Show shortcuts <span>where you click.</span>" },
  hint: { vi: "Rê chuột hoặc bấm vào từng dòng để xem phím tắt đi kèm.", en: "Hover or click a row to see inline shortcuts taught in context." },
  explain: {
    vi: "Đặt phím tắt (⌘N, ⌘I) ngay bên phải dòng thao tác giúp người dùng học thuộc tự nhiên sau vài lần bấm mà không cần đọc tài liệu.",
    en: "Placing shortcuts (⌘N, ⌘I) directly inside clickable rows teaches keyboard muscle memory passively over repeated use.",
  },
  tags: ["Search UX", "Micro-interaction"],
  specPill: { vi: "PHÍM TẮT TRÊN DÒNG · ⌘N / ⌘I", en: "SHORTCUTS ON ROW · ⌘N / ⌘I" },
  graphLabel: "Shortcut Discovery",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Fast</text>
    <text x="2" y="87" class="graph-label">Click</text>
    <text x="28" y="97" class="graph-label">Keyboard Adoption Over Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    const items = [
      { label: "+ New invoice", kbd: "⌘ N" },
      { label: "Invite teammates", kbd: "⌘ I" },
      { label: "Open billing", kbd: "⌘ B" },
    ];
    let activeIdx = 0;
    let animToken = 0;

    stageEl.innerHTML = `
      <div class="cmd-shell">
        <div class="cmd-rows" data-rows></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const rowsEl = stageEl.querySelector("[data-rows]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    function renderRows() {
      const isCheap = lab.value.feel === "cheap";
      rowsEl.innerHTML = items
        .map(
          (it, idx) => `
          <div class="cmd-row ${!isCheap && idx === activeIdx ? "selected" : ""}" data-idx="${idx}">
            <span>${it.label}</span>
            ${isCheap ? "" : `<span class="cmd-kbd">${it.kbd}</span>`}
          </div>
        `,
        )
        .join("");
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.15 : easeOutCubic(t),
      );
      renderRows();
    }

    const onClick = (e) => {
      const row = e.target.closest("[data-idx]");
      if (!row) return;
      activeIdx = Number(row.dataset.idx);
      renderRows();
    };

    rowsEl.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        const token = ++animToken;
        const { slowFactor, feel } = lab.value;
        dot.setAttribute("opacity", "1");
        showCursor(cursor, 84, 34, true);
        for (let i = 0; i < items.length; i++) {
          if (token !== animToken) return;
          activeIdx = i;
          renderRows();
          showCursor(cursor, 84, 32 + i * 20, true);
          await runTimedProgress(
            180 * slowFactor,
            (t) => {
              const p = (i + t) / items.length;
              dot.setAttribute("cx", (28 + p * 258).toFixed(1));
              dot.setAttribute("cy", (feel === "cheap" ? 74 : 84 - easeOutCubic(p) * 68).toFixed(1));
            },
            () => token !== animToken,
          );
        }
        await sleep(100 * slowFactor);
        showCursor(cursor, 84, 72, false);
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
      },
      refreshCurve,
      destroy() {
        animToken++;
        rowsEl.removeEventListener("click", onClick);
      },
    };
  },
};
