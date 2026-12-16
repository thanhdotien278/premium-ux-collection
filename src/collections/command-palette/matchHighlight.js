import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

const ALL_ITEMS = [
  { label: "New invoice", meta: "Action" },
  { label: "Invite teammates", meta: "Team" },
  { label: "Invoices", meta: "Billing" },
  { label: "Inventory", meta: "Products" },
];

export const matchHighlightDesign = {
  id: "cmd-match",
  kicker: { vi: "03 · Tô sáng từ khóa", en: "03 · Match Highlight" },
  titleHtml: { vi: "Chỉ rõ <span>vì sao khớp.</span>", en: "Show why <span>it matched.</span>" },
  hint: { vi: "Gõ thử vào ô tìm kiếm (mặc định 'inv') để xem tô sáng tức thì.", en: "Type in the query input (default 'inv') to see live match highlights." },
  explain: {
    vi: "Tô sáng đúng các ký tự người dùng vừa gõ giúp não xác nhận ngay kết quả đúng ý mà không cần đọc hết cả tên dòng.",
    en: "Highlighting the exact typed substring confirms relevance instantly so users don't have to parse every full label.",
  },
  tags: ["Search UX", "Micro-interaction"],
  specPill: { vi: "TÔ SÁNG KÝ TỰ GÕ · 0 ms TRỄ", en: "HIGHLIGHT TYPED CHARS · 0 ms" },
  graphLabel: "Match Clarity vs Keystroke",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Clear</text>
    <text x="2" y="87" class="graph-label">Plain</text>
    <text x="28" y="97" class="graph-label">Highlight Response vs Keystroke</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="cmd-shell">
        <div class="cmd-input-row">
          <span class="cmd-search-icon">Q</span>
          <input class="cmd-live-input" type="text" value="inv" aria-label="Filter command palette" />
        </div>
        <div class="cmd-rows" data-rows></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const input = stageEl.querySelector(".cmd-live-input");
    const rowsEl = stageEl.querySelector("[data-rows]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");
    let animToken = 0;

    function highlightMatch(text, query) {
      if (!query || lab.value.feel === "cheap") return text;
      const idx = text.toLowerCase().indexOf(query.toLowerCase());
      if (idx === -1) return text;
      const before = text.slice(0, idx);
      const match = text.slice(idx, idx + query.length);
      const after = text.slice(idx + query.length);
      return `${before}<span class="cmd-hl">${match}</span>${after}`;
    }

    function renderList() {
      const q = input.value.trim();
      const filtered = ALL_ITEMS.filter(
        (it) => !q || it.label.toLowerCase().includes(q.toLowerCase()),
      );
      rowsEl.innerHTML = filtered.length
        ? filtered
            .map(
              (it) =>
                `<div class="cmd-row"><span>${highlightMatch(it.label, q)}</span><span class="cmd-row-meta">${it.meta}</span></div>`,
            )
            .join("")
        : `<div class="cmd-row"><span class="cmd-row-meta">No results</span></div>`;
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0 : easeOutCubic(t),
      );
      renderList();
    }

    const onInput = () => renderList();
    input.addEventListener("input", onInput);
    refreshCurve();

    return {
      replay: async () => {
        const token = ++animToken;
        const { slowFactor, feel } = lab.value;
        showCursor(cursor, 35, 22, true);
        const word = "inv";
        input.value = "";
        renderList();
        dot.setAttribute("opacity", "1");
        for (let i = 1; i <= word.length; i++) {
          if (token !== animToken) return;
          await sleep(120 * slowFactor);
          input.value = word.slice(0, i);
          renderList();
          const p = i / word.length;
          dot.setAttribute("cx", (28 + p * 258).toFixed(1));
          dot.setAttribute("cy", (feel === "cheap" ? 84 : 84 - easeOutCubic(p) * 68).toFixed(1));
        }
        showCursor(cursor, 35, 22, false);
        await runTimedProgress(100, () => {}, () => token !== animToken);
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
      },
      refreshCurve,
      destroy() {
        animToken++;
        input.removeEventListener("input", onInput);
      },
    };
  },
};
