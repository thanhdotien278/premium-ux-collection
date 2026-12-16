import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleCollapse(t, feel) {
  return feel === "cheap" ? (t >= 0.1 ? 0 : 1) : 1 - easeOutCubic(t);
}

export const deleteRowDesign = {
  id: "ofr-delete-row",
  kicker: { vi: "06 · Xóa một dòng", en: "06 · Deleting a Row" },
  titleHtml: { vi: "Thu gọn êm, <span>không giật cục.</span>", en: "Collapse smoothly, <span>no jumps.</span>" },
  hint: { vi: "Bấm Delete ở dòng giữa để xem các dòng khác trượt lên êm.", en: "Click Delete on the middle row so siblings glide without jumping." },
  explain: {
    vi: "Trượt mờ và thu chiều cao dòng bị xóa dần về 0 trong 260 ms giúp các dòng dưới trôi lên tự nhiên, tránh làm mắt mất dấu vị trí.",
    en: "Collapsing height smoothly instead of removing a row instantaneously keeps surrounding items anchored so you never lose your place.",
  },
  tags: ["A/B Choice", "Layout"],
  specPill: { vi: "KHÔNG NHẢY KHUNG · THU GỌN 260 ms", en: "NO JUMPS · 260 ms COLLAPSE" },
  graphLabel: "Row Height vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">44px</text>
    <text x="4" y="87" class="graph-label">0px</text>
    <text x="28" y="97" class="graph-label">Deleted Row Height vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    const rowsData = [
      { id: "mia", name: "Mia", sub: "See you at 8" },
      { id: "leo", name: "Leo", sub: "Sent you the file" },
      { id: "noor", name: "Noor", sub: "Love it" },
    ];

    function renderRows() {
      stageEl.innerHTML = `
        <div class="ofr-msg-list">
          ${rowsData
            .map(
              (r) => `
            <div class="ofr-msg-row" data-row-id="${r.id}">
              <div>
                <div class="ofr-msg-name">${r.name}</div>
                <div class="ofr-msg-sub">${r.sub}</div>
              </div>
              <button class="ofr-del-btn" type="button" data-del="${r.id}">Delete</button>
            </div>
          `,
            )
            .join("")}
        </div>
        <div class="touch-cursor"></div>
      `;
    }

    renderRows();
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleCollapse);
    }

    async function deleteRow(rowId, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      const row = stageEl.querySelector(`[data-row-id="${rowId}"]`);
      const cursor = stageEl.querySelector(".touch-cursor");
      if (!row) return;

      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 84, 50, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 84, 50, false);
      }

      const dur = feel === "cheap" ? 0 : 260 * slowFactor;
      await runTimedProgress(
        dur,
        (t) => {
          const rem = sampleCollapse(t, feel);
          row.style.opacity = rem.toFixed(2);
          row.style.maxHeight = `${(44 * rem).toFixed(1)}px`;
          row.style.paddingTop = `${(8 * rem).toFixed(1)}px`;
          row.style.paddingBottom = `${(8 * rem).toFixed(1)}px`;
          row.style.transform = `translateX(${((1 - rem) * 18).toFixed(1)}px)`;
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - rem * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      await sleep(550 * slowFactor);
      if (token !== animToken) return;
      renderRows();
      dot.setAttribute("opacity", "0");
    }

    const onClick = (e) => {
      const btn = e.target.closest("[data-del]");
      if (!btn) return;
      deleteRow(btn.dataset.del, false);
    };

    stageEl.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        renderRows();
        await sleep(70);
        await deleteRow("leo", true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        stageEl.removeEventListener("click", onClick);
      },
    };
  },
};
