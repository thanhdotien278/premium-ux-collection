import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleGroup(t, feel) {
  return feel === "cheap" ? 0 : easeOutCubic(t);
}

export const groupingDesign = {
  id: "cmd-grouping",
  kicker: { vi: "02 · Gom nhóm kết quả", en: "02 · Grouping" },
  titleHtml: { vi: "Xếp theo <span>mục đích.</span>", en: "Sort by what <span>it does.</span>" },
  hint: { vi: "Bấm để chuyển giữa 1 danh sách trộn lẫn và 3 nhóm rõ ràng.", en: "Click to switch between 1 flat list and 3 labeled groups." },
  explain: {
    vi: "Một danh sách trộn lẫn buộc bạn đọc từng dòng; chia 3 nhóm (Actions, Pages, Recent) giúp mắt nhảy thẳng vào nhóm cần tìm.",
    en: "A flat mixed list forces line-by-line scanning; splitting into Actions, Pages, and Recent lets eyes jump straight to intent.",
  },
  tags: ["Search UX", "Layout"],
  specPill: { vi: "1 DANH SÁCH TRỘN → 3 NHÓM", en: "1 MIXED LIST → 3 GROUPS" },
  graphLabel: "Scan Speed vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">3 Grp</text>
    <text x="2" y="87" class="graph-label">Flat</text>
    <text x="28" y="97" class="graph-label">Visual Clarity vs Mode</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="cmd-shell" style="cursor:pointer">
        <div class="cmd-rows" data-rows></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const shell = stageEl.querySelector(".cmd-shell");
    const rowsEl = stageEl.querySelector("[data-rows]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let grouped = true;
    let animToken = 0;

    function renderRows() {
      const useGrouped = grouped && lab.value.feel !== "cheap";
      if (!useGrouped) {
        rowsEl.innerHTML = `
          <div class="cmd-row"><span>+ New invoice</span><span class="cmd-row-meta">Billing</span></div>
          <div class="cmd-row"><span>Invoices</span><span class="cmd-row-meta">Billing</span></div>
          <div class="cmd-row"><span>Invoice #1042</span><span class="cmd-row-meta">2h ago</span></div>
          <div class="cmd-row"><span>Invite teammates</span><span class="cmd-row-meta">Team</span></div>
        `;
        return;
      }
      rowsEl.innerHTML = `
        <div class="cmd-group-label">Actions</div>
        <div class="cmd-row"><span>+ New invoice</span><span class="cmd-row-meta">Create</span></div>
        <div class="cmd-group-label">Pages</div>
        <div class="cmd-row"><span>Invoices</span><span class="cmd-row-meta">Billing</span></div>
        <div class="cmd-group-label">Recent</div>
        <div class="cmd-row"><span>Invoice #1042</span><span class="cmd-row-meta">2h ago</span></div>
      `;
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleGroup);
      renderRows();
    }

    async function toggle(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }
      grouped = !grouped;
      renderRows();
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        220 * slowFactor,
        (t) => {
          const v = sampleGroup(t, feel);
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - v * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 350);
    }

    const onClick = () => toggle(false);
    shell.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        grouped = false;
        renderRows();
        await sleep(90);
        await toggle(true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        shell.removeEventListener("click", onClick);
      },
    };
  },
};
