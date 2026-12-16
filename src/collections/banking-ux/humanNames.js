import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const humanNamesDesign = {
  id: "bank-human-names",
  kicker: { vi: "05 · Tên dễ hiểu cho người dùng", en: "05 · Human Merchant Names" },
  titleHtml: { vi: "Dịch mã hệ thống sang <span>ngôn ngữ đời thường.</span>", en: "Translate codes to <span>human words.</span>" },
  hint: { vi: "Bấm vào giao dịch để xem chuỗi POS thô được chuẩn hóa.", en: "Click the row to toggle clean merchant names vs raw POS codes." },
  explain: {
    vi: "Dịch mã thẻ 'POS *SQ *BLUEBOTTLE 94103' thành 'Blue Bottle Coffee · Dining' giúp người dùng nhận ra khoản chi ngay lập tức mà không hoảng hốt.",
    en: "Translating cryptic strings like 'POS *SQ *BLUEBOTTLE' into 'Blue Bottle Coffee' builds trust and eliminates false fraud panic.",
  },
  tags: ["Fintech UX", "Micro-interaction"],
  specPill: { vi: "MÃ MÁY POS → TÊN THƯƠNG HIỆU", en: "NETWORK CODE → HUMAN NAME" },
  graphLabel: "Recognition Speed",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Clear</text>
    <text x="2" y="87" class="graph-label">Code</text>
    <text x="28" y="97" class="graph-label">Merchant Recognition vs Time</text>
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

    let human = true;
    let animToken = 0;

    function render() {
      const useHuman = human && lab.value.feel !== "cheap";
      const rows = useHuman
        ? [
            { title: "Blue Bottle Coffee", sub: "Dining · Card ••4829", amt: "-$6.50" },
            { title: "Uber Trip", sub: "Transport · San Francisco", amt: "-$18.40" },
          ]
        : [
            { title: "POS *SQ *BLUEBOTTLE 94103", sub: "MCC 5814 · AUTH 88421", amt: "-$6.50" },
            { title: "UBER *TRIP HELP.UBER.COM", sub: "MCC 4121 · AUTH 19204", amt: "-$18.40" },
          ];
      listEl.innerHTML = rows
        .map(
          (r) => `
          <div class="bank-tx-item">
            <div>
              <div class="bank-tx-title">${r.title}</div>
              <div class="bank-tx-sub">${r.sub}</div>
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
      human = !human;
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
        human = false;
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
