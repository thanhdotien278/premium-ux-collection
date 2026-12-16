import {
  drawSampledCurve,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleShake(t, feel) {
  if (feel === "cheap") return 0.5;
  const wave = Math.exp(-5.5 * t) * Math.sin(6 * Math.PI * t);
  return 0.5 + 0.45 * wave;
}

export const wrongPasswordDesign = {
  id: "ofr-wrong-password",
  kicker: { vi: "04 · Sai mật khẩu", en: "04 · Wrong Password" },
  titleHtml: { vi: "Lắc đầu thay <span>lời báo lỗi.</span>", en: "Shake means <span>no.</span>" },
  hint: { vi: "Bấm Log in để xem rung ngang báo lỗi trước cả khi đọc chữ.", en: "Click Log in to feel horizontal shake before reading the text." },
  explain: {
    vi: "Chuyển động lắc ngang mô phỏng cái lắc đầu trực quan — não hiểu ngay là sai trước cả khi mắt đọc dòng chữ Wrong password.",
    en: "A horizontal damped shake mimics a physical head-shake, communicating rejection before the user reads a single word.",
  },
  tags: ["A/B Choice", "Physics"],
  specPill: { vi: "CHUYỂN ĐỘNG MANG NGHĨA · LẮC ±8 px", en: "MOTION AS MEANING · ±8 px SHAKE" },
  graphLabel: "Horizontal Shake vs Time",
  graphSvgInner: `
    <line x1="28" y1="18" x2="290" y2="18" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-ref" />
    <line x1="28" y1="82" x2="290" y2="82" class="graph-grid" />
    <text x="2" y="21" class="graph-label">+8px</text>
    <text x="4" y="53" class="graph-label">0</text>
    <text x="2" y="85" class="graph-label">-8px</text>
    <text x="28" y="97" class="graph-label">Shake Offset vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="50" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="ofr-auth-card">
        <div class="ofr-pass-box">••••••••</div>
        <div class="ofr-auth-foot">
          <span class="ofr-err-msg">Wrong password</span>
          <button class="ofr-login-btn" type="button">Log in</button>
        </div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const passBox = stageEl.querySelector(".ofr-pass-box");
    const errMsg = stageEl.querySelector(".ofr-err-msg");
    const loginBtn = stageEl.querySelector(".ofr-login-btn");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleShake);
    }

    async function triggerError(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 80, 66, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 80, 66, false);
      }

      errMsg.classList.add("visible");
      if (feel === "cheap") {
        passBox.classList.remove("error");
        errMsg.classList.remove("accent-err");
        passBox.style.transform = "translateX(0px)";
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "50");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
        return;
      }

      passBox.classList.add("error");
      errMsg.classList.add("accent-err");
      await runTimedProgress(
        420 * slowFactor,
        (t) => {
          const val = sampleShake(t, feel);
          const dx = ((val - 0.5) / 0.45) * 8;
          passBox.style.transform = `translateX(${dx.toFixed(1)}px)`;
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - val * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      passBox.style.transform = "translateX(0px)";
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    const onClick = () => triggerError(false);
    loginBtn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        passBox.classList.remove("error");
        errMsg.classList.remove("visible", "accent-err");
        await sleep(70);
        await triggerError(true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        loginBtn.removeEventListener("click", onClick);
      },
    };
  },
};
