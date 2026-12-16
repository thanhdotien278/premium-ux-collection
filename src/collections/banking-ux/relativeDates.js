import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const relativeDatesDesign = {
  id: "bank-relative-dates",
  kicker: { vi: "04 · Ngày tương đối & đầy đủ", en: "04 · Relative Dates" },
  titleHtml: { vi: "Gần thì <span>tương đối,</span> xa thì đầy đủ.", en: "Relative for recent, <span>full for old.</span>" },
  hint: { vi: "Bấm danh sách để đổi giữa định dạng thân thiện và timestamp thô.", en: "Click the list to toggle human dates vs raw timestamps." },
  explain: {
    vi: "Giao dịch mới hiển thị '2 giờ trước' giúp kiểm tra nhanh vừa quẹt thẻ xong; giao dịch cũ ghi '14 Th10, 2026' để tra cứu chính xác.",
    en: "Recent charges read fastest as '2h ago', while older entries need exact calendar dates like 'Oct 14, 2026' for reconciliation.",
  },
  tags: ["Fintech UX", "Layout"],
  specPill: { vi: "MỚI: 2H AGO · CŨ: OCT 14, 2026", en: "RECENT: 2H AGO · OLD: OCT 14, 2026" },
  graphLabel: "Readability vs Format",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Human</text>
    <text x="2" y="87" class="graph-label">ISO</text>
    <text x="28" y="97" class="graph-label">Date Readability vs Mode</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="bank-card" style="cursor:pointer">
        <div class="bank-tx-list" data-list></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const card = stageEl.querySelector(".bank-card");
    const listEl = stageEl.querySelector("[data-list]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let smart = true;
    let animToken = 0;

    function render() {
      const useSmart = smart && lab.value.feel !== "cheap";
      const rows = useSmart
        ? [
            { name: "Spotify", date: "2h ago", amt: "-$11.99" },
            { name: "Whole Foods", date: "Yesterday", amt: "-$64.20" },
            { name: "Apple Store", date: "Oct 14, 2026", amt: "-$199.00" },
          ]
        : [
            { name: "Spotify", date: "2026-12-16 20:55:04", amt: "-$11.99" },
            { name: "Whole Foods", date: "2026-12-15 14:12:39", amt: "-$64.20" },
            { name: "Apple Store", date: "2026-10-14 09:41:00", amt: "-$199.00" },
          ];
      listEl.innerHTML = rows
        .map(
          (r) => `
          <div class="bank-tx-item">
            <div>
              <div class="bank-tx-title">${r.name}</div>
              <div class="bank-tx-sub">${r.date}</div>
            </div>
            <span class="bank-tx-title">${r.amt}</span>
          </div>
        `,
        )
        .join("");
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0.1 : easeOutCubic(t),
      );
      render();
    }

    async function toggle(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }
      smart = !smart;
      render();
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        200 * slowFactor,
        (t) => {
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (feel === "cheap" ? 78 : 84 - easeOutCubic(t) * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 350);
    }

    card.addEventListener("click", () => toggle(false));
    refreshCurve();

    return {
      replay: async () => {
        smart = false;
        render();
        await sleep(120 * lab.value.slowFactor);
        await toggle(true);
      },
      refreshCurve,
      destroy() {
        animToken++;
      },
    };
  },
};
