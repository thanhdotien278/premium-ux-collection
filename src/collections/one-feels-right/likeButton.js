import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleHeartPop(t, feel) {
  if (feel === "cheap") return t >= 0.1 ? 0.5 : 0;
  if (t < 0.25) return 0.5 - 0.18 * easeOutCubic(t / 0.25);
  const u = (t - 0.25) / 0.75;
  return 0.5 + 0.45 * Math.exp(-5.5 * u) * Math.sin(2.5 * Math.PI * u);
}

export const likeButtonDesign = {
  id: "ofr-like",
  kicker: { vi: "02 · Nút thả tim", en: "02 · Like Button" },
  titleHtml: { vi: "Nảy nhịp, <span>tỏa vòng sáng.</span>", en: "Pop, then <span>halo.</span>" },
  hint: { vi: "Bấm vào trái tim để thấy phản hồi lò xo + vòng sáng.", en: "Click the heart to see spring pop + halo burst." },
  explain: {
    vi: "Trái tim bật nảy kèm vòng tròn lan tỏa tạo cảm giác tán thưởng tức thì, khiến hành động bấm thích thú hơn hẳn việc đổi màu phẳng.",
    en: "A brief scale pop paired with an expanding halo ring rewards the tap emotionally instead of feeling like a flat color toggle.",
  },
  tags: ["A/B Choice", "Spring Physics"],
  specPill: { vi: "NẢY 130% + VÒNG SÁNG", en: "130% POP + HALO RING" },
  graphLabel: "Scale vs Time",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-ref" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">130%</text>
    <text x="2" y="53" class="graph-label">100%</text>
    <text x="28" y="97" class="graph-label">Heart Scale vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="50" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <button class="ofr-like-btn" type="button" aria-pressed="false" aria-label="Like">
        <span class="ofr-like-halo"></span>
        <svg class="ofr-like-heart" viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
      <div class="touch-cursor"></div>
    `;

    const btn = stageEl.querySelector(".ofr-like-btn");
    const heart = stageEl.querySelector(".ofr-like-heart");
    const halo = stageEl.querySelector(".ofr-like-halo");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let liked = false;
    let animToken = 0;

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, sampleHeartPop);
    }

    async function toggleLike(forceLiked = null, showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      liked = forceLiked !== null ? forceLiked : !liked;
      btn.classList.toggle("liked", liked);
      btn.setAttribute("aria-pressed", String(liked));
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 50, 50, true);
        await sleep(100 * slowFactor);
        showCursor(cursor, 50, 50, false);
      }

      if (!liked || feel === "cheap") {
        heart.style.transform = "scale(1)";
        halo.style.opacity = "0";
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "50");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
        return;
      }

      await runTimedProgress(
        420 * slowFactor,
        (t) => {
          const val = sampleHeartPop(t, feel);
          const scale = 0.72 + val * 0.58;
          heart.style.transform = `scale(${scale.toFixed(3)})`;
          const haloProg = easeOutCubic(Math.min(1, t / 0.85));
          halo.style.opacity = (1 - haloProg).toFixed(2);
          halo.style.transform = `scale(${(0.7 + haloProg * 0.75).toFixed(2)})`;
          dot.setAttribute("cx", (28 + t * 258).toFixed(1));
          dot.setAttribute("cy", (84 - val * 68).toFixed(1));
        },
        () => token !== animToken,
      );

      heart.style.transform = "scale(1)";
      halo.style.opacity = "0";
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    const onClick = () => toggleLike(null, false);
    btn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: async () => {
        btn.classList.remove("liked");
        liked = false;
        await sleep(70);
        await toggleLike(true, true);
      },
      refreshCurve,
      destroy() {
        animToken++;
        btn.removeEventListener("click", onClick);
      },
    };
  },
};
