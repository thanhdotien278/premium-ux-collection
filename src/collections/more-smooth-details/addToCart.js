import {
  buildPath,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

function sampleArcHeight(t, feel) {
  if (feel === "cheap") return t >= 0.1 ? 1 : 0;
  // Parabolic arc height + secondary bump peak near end
  if (t <= 0.78) {
    const u = t / 0.78;
    return Math.sin(Math.PI * u);
  }
  const b = (t - 0.78) / 0.22;
  return 0.28 * Math.sin(Math.PI * b);
}

export const addToCartDesign = {
  id: "add-to-cart",
  kicker: { vi: "01 · Thêm vào giỏ", en: "01 · Add to Cart" },
  titleHtml: { vi: "Bay vòng cung, rồi <span>nảy số.</span>", en: "Arc in, then <span>bump.</span>" },
  hint: { vi: "Bấm + Add to cart để xem vật phẩm bay theo đường cong.", en: "Click Add to Cart to launch the item along a parabolic arc." },
  explain: {
    vi: "Đường bay parabol dẫn ánh mắt từ nút bấm tới biểu tượng giỏ hàng, và cú nảy badge xác nhận giỏ đã nhận hàng mà không cần popup.",
    en: "A parabolic arc guides the eye from button to cart, and the reactive badge bump confirms delivery without needing an intrusive toast.",
  },
  tags: ["Micro-interaction", "Physics"],
  specPill: { vi: "QUỸ ĐẠO CONG · NẢY BADGE 500 ms", en: "FLIES AN ARC · BADGE BUMPS 500 ms" },
  stageClass: "cart-stage",
  graphLabel: "Arc Height vs Time 500ms",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-ref" />
    <text x="4" y="19" class="graph-label">Peak</text>
    <text x="4" y="87" class="graph-label">Base</text>
    <text x="28" y="97" class="graph-label">Arc Height vs Time · 500 ms</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="product-pill-card">
        <div>
          <div class="product-title">Motion Kit Pro</div>
          <div class="product-price">$49 · Digital</div>
        </div>
        <button class="cart-add-btn" type="button">+ Add to cart</button>
      </div>
      <div class="cart-target" aria-label="Shopping cart">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <span class="cart-badge">2</span>
      </div>
      <div class="cart-orb"></div>
      <div class="touch-cursor"></div>
    `;

    const addBtn = stageEl.querySelector(".cart-add-btn");
    const cartTarget = stageEl.querySelector(".cart-target");
    const badge = stageEl.querySelector(".cart-badge");
    const orb = stageEl.querySelector(".cart-orb");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    let count = 2;
    let animToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        const h = sampleArcHeight(t, feel);
        pts.push([28 + t * 258, 84 - h * 64]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    async function triggerAdd(showTouch = false) {
      const token = ++animToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      dot.setAttribute("opacity", "1");

      if (showTouch) {
        showCursor(cursor, 28, 66, true);
        await sleep(120 * slowFactor);
        showCursor(cursor, 28, 66, false);
      }

      if (feel === "cheap") {
        count += 1;
        badge.textContent = String(count);
        dot.setAttribute("cx", "286");
        dot.setAttribute("cy", "20");
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
        return;
      }

      const stageRect = stageEl.getBoundingClientRect();
      const btnRect = addBtn.getBoundingClientRect();
      const cartRect = cartTarget.getBoundingClientRect();

      const startX = btnRect.width ? btnRect.left - stageRect.left + btnRect.width * 0.5 : 105;
      const startY = btnRect.height ? btnRect.top - stageRect.top + btnRect.height * 0.5 : 112;
      const endX = cartRect.width ? cartRect.left - stageRect.left + cartRect.width * 0.5 : 285;
      const endY = cartRect.height ? cartRect.top - stageRect.top + cartRect.height * 0.3 : 76;
      const ctrlX = (startX + endX) * 0.5;
      const ctrlY = Math.min(startY, endY) - 72;

      orb.style.opacity = "1";
      const dur = 500 * slowFactor;
      const start = performance.now();
      let bumped = false;

      while (true) {
        if (token !== animToken) return;
        const t = Math.min(1, (performance.now() - start) / dur);

        if (t <= 0.78) {
          const u = easeOutCubic(t / 0.78);
          const inv = 1 - u;
          const x = inv * inv * startX + 2 * inv * u * ctrlX + u * u * endX;
          const y = inv * inv * startY + 2 * inv * u * ctrlY + u * u * endY;
          orb.style.left = `${x.toFixed(1)}px`;
          orb.style.top = `${y.toFixed(1)}px`;
          orb.style.transform = `translate(-50%, -50%) scale(${(1 - 0.35 * u).toFixed(2)})`;
        } else {
          orb.style.opacity = "0";
          if (!bumped) {
            bumped = true;
            count += 1;
            badge.textContent = String(count);
          }
          const b = (t - 0.78) / 0.22;
          const bumpScale = 1 + 0.32 * Math.sin(Math.PI * b);
          badge.style.transform = `scale(${bumpScale.toFixed(3)})`;
        }

        const h = sampleArcHeight(t, feel);
        dot.setAttribute("cx", (28 + t * 258).toFixed(1));
        dot.setAttribute("cy", (84 - h * 64).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      badge.style.transform = "scale(1)";
      orb.style.opacity = "0";
      setTimeout(() => {
        if (token === animToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    const onClick = () => triggerAdd(false);
    addBtn.addEventListener("click", onClick);
    refreshCurve();

    return {
      replay: () => triggerAdd(true),
      refreshCurve,
      destroy() {
        animToken++;
        addBtn.removeEventListener("click", onClick);
      },
    };
  },
};
