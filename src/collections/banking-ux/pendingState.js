import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const pendingStateDesign = {
  id: "bank-pending",
  kicker: { vi: "06 · Trạng thái chờ xử lý", en: "06 · Pending State" },
  titleHtml: { vi: "Đừng biến khoản chờ thành <span>đã chốt.</span>", en: "Never show pending as <span>final.</span>" },
  hint: { vi: "Bấm vào giao dịch để chuyển đổi trạng thái Chờ (Pending) vs Đã chốt.", en: "Click the card to toggle Pending hold vs Settled styling." },
  explain: {
    vi: "Viền nét đứt cùng nhãn 'Pending' tách biệt khoản tạm giữ (tiền cọc, tip) khỏi khoản đã trừ thật, tránh hiểu nhầm bị trừ tiền oan.",
    en: "Dashed borders and an amber Pending badge distinguish temporary holds from settled charges, preventing unnecessary support calls.",
  },
  tags: ["Fintech UX", "Layout"],
  specPill: { vi: "VIỀN NÉT ĐỨT + NHÃN PENDING", en: "DASHED HOLD + PENDING BADGE" },
  graphLabel: "State Clarity vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Clear</text>
    <text x="2" y="87" class="graph-label">Same</text>
    <text x="28" y="97" class="graph-label">Hold Distinction vs Time</text>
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

    let isPending = true;
    let animToken = 0;

    function render() {
      const showPendingStyle = isPending && lab.value.feel !== "cheap";
      listEl.innerHTML = `
        <div class="bank-tx-item ${showPendingStyle ? "pending" : ""}">
          <div>
            <div class="bank-tx-title">Hotel Deposit</div>
            <div class="bank-tx-sub">${showPendingStyle ? "Temporary authorization" : "Today · Card ••4829"}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            ${showPendingStyle ? `<span class="bank-pending-tag">Pending</span>` : ""}
            <span class="bank-tx-title">-$150.00</span>
          </div>
        </div>
        <div class="bank-tx-item">
          <div>
            <div class="bank-tx-title">Grocery Market</div>
            <div class="bank-tx-sub">Settled · Yesterday</div>
          </div>
          <span class="bank-tx-title">-$42.10</span>
        </div>
      `;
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
        showCursor(cursor, 50, 38, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 50, 38, false);
      }
      isPending = !isPending;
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
        isPending = false;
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
