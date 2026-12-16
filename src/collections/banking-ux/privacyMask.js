import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const privacyMaskDesign = {
  id: "bank-privacy",
  kicker: { vi: "01 · Ẩn số dư riêng tư", en: "01 · Privacy Mask" },
  titleHtml: { vi: "Che số dư khi <span>mở nơi đông người.</span>", en: "Hide balances in <span>public.</span>" },
  hint: { vi: "Bấm nút Hide/Show để làm mờ hoặc hiện số dư ngay tức thì.", en: "Click Hide/Show to smoothly mask or reveal the balance." },
  explain: {
    vi: "Cho phép làm mờ số tiền chỉ bằng 1 chạm giúp người dùng yên tâm mở app ngân hàng ở quán cà phê hay trên xe buýt.",
    en: "One-tap balance masking lets people open their banking app in public spaces without shoulder-surfing anxiety.",
  },
  tags: ["Fintech UX", "Micro-interaction"],
  specPill: { vi: "CHẠM ĐỂ CHE · BLUR 220 ms", en: "TAP TO MASK · 220 ms BLUR" },
  graphLabel: "Privacy Protection Level",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Safe</text>
    <text x="2" y="87" class="graph-label">Open</text>
    <text x="28" y="97" class="graph-label">Blur Mask vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="bank-card">
        <div class="bank-row-between">
          <span class="bank-label">Checking Balance</span>
          <button class="bank-icon-btn" type="button">Hide</button>
        </div>
        <div class="bank-amount">$12,480.50</div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const btn = stageEl.querySelector(".bank-icon-btn");
    const amount = stageEl.querySelector(".bank-amount");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let hidden = false;
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0 : easeOutCubic(t),
      );
      if (lab.value.feel === "cheap") {
        amount.classList.remove("masked");
        hidden = false;
        btn.textContent = "No mask";
      } else {
        btn.textContent = hidden ? "Show" : "Hide";
      }
    }

    async function setMasked(nextHidden, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      if (showTouch) {
        showCursor(cursor, 80, 36, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 80, 36, false);
      }
      hidden = feel === "cheap" ? false : nextHidden;
      amount.classList.toggle("masked", hidden);
      btn.textContent = feel === "cheap" ? "No mask" : hidden ? "Show" : "Hide";
      dot.setAttribute("opacity", "1");
      await runTimedProgress(
        220 * slowFactor,
        (t) => {
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (feel === "cheap" ? 84 : 84 - easeOutCubic(t) * 68).toFixed(1));
        },
        () => token !== animToken,
      );
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 350);
    }

    const onClick = () => setMasked(!hidden, false);
    btn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        hidden = false;
        amount.classList.remove("masked");
        await sleep(70);
        await setMasked(true, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        btn.removeEventListener("click", onClick);
      },
    };
  },
};
