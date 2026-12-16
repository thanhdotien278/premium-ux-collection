import {
  buildPath,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const rollingNumberDesign = {
  id: "rolling-number",
  kicker: { vi: "03 · Số cuộn", en: "03 · Rolling Number" },
  titleHtml: { vi: "Cuộn mượt, đừng <span>nhảy cóc.</span>", en: "Roll, don't <span>jump.</span>" },
  hint: { vi: "Bấm + $43 để xem từng chữ số cuộn lệch pha.", en: "Click + $43 to roll the digits into place." },
  explain: {
    vi: "Cuộn từng chữ số lệch nhau 100 ms giúp mắt theo dõi được sự thay đổi giá trị thay vì giật số đột ngột khiến người dùng bỏ lỡ.",
    en: "Rolling digits with a 100 ms stagger lets the eye track magnitude changes effortlessly instead of blinking past an abrupt text swap.",
  },
  tags: ["Micro-interaction", "Stagger"],
  specPill: { vi: "CUỘN SỐ · LỆCH PHA 100 ms", en: "DIGITS ROLL · 100 ms APART" },
  stageClass: "",
  graphLabel: "Digit Position vs Time curve",
  graphSvgInner: `
    <line x1="28" y1="18" x2="290" y2="18" class="graph-ref" />
    <line x1="28" y1="51" x2="290" y2="51" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="4" y="21" class="graph-label">End</text>
    <text x="28" y="97" class="graph-label">Digit Position vs Time (100 ms stagger)</text>
    <path class="graph-curve" style="opacity:0.35" d="" data-curve-a />
    <path class="graph-curve" style="opacity:0.6" d="" data-curve-b />
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="84" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="metric-card">
        <div class="metric-left">
          <span class="metric-label">Total</span>
          <button class="add-pill" type="button">+ $43</button>
        </div>
        <div class="odometer" aria-live="polite"></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const odometerEl = stageEl.querySelector(".odometer");
    const btnAdd43 = stageEl.querySelector(".add-pill");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const curveA = svgEl.querySelector("[data-curve-a]");
    const curveB = svgEl.querySelector("[data-curve-b]");
    const dot = svgEl.querySelector("[data-dot]");

    let currentTotal = 529;
    let dotToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      [curve, curveA, curveB].forEach((c) => setCurveModeClass(c, feel));
      const makeStaggered = (delayRatio) => {
        const pts = [];
        for (let i = 0; i <= 50; i++) {
          const t = i / 50;
          let y = 0;
          if (feel === "cheap") {
            y = t >= 0.15 ? 1 : 0;
          } else {
            const localT = Math.max(0, Math.min(1, (t - delayRatio) / (1 - 0.36)));
            y =
              localT === 0
                ? 0
                : 1 - Math.exp(-6.5 * localT) * Math.cos(6.5 * localT);
          }
          pts.push([28 + t * 256, 84 - y * 66]);
        }
        return buildPath(pts);
      };
      curve.setAttribute("d", makeStaggered(0.05));
      curveA.setAttribute("d", makeStaggered(0.2));
      curveB.setAttribute("d", makeStaggered(0.35));
    }

    function initOdometer(value) {
      const str = `$${value}`;
      odometerEl.innerHTML = "";
      [...str].forEach((ch) => {
        if (ch === "$") {
          const sym = document.createElement("span");
          sym.textContent = "$";
          sym.style.marginRight = "2px";
          odometerEl.appendChild(sym);
          return;
        }
        const slot = document.createElement("span");
        slot.className = "digit-slot";
        const reel = document.createElement("span");
        reel.className = "digit-reel";
        for (let d = 0; d <= 9; d++) {
          const cell = document.createElement("span");
          cell.textContent = d;
          reel.appendChild(cell);
        }
        reel.style.transform = `translateY(-${Number(ch) * 1.05}em)`;
        slot.appendChild(reel);
        odometerEl.appendChild(slot);
      });
    }

    async function animateDot() {
      const token = ++dotToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      dot.setAttribute("opacity", "1");
      const dur = 760 * slowFactor;
      const start = performance.now();
      while (true) {
        if (token !== dotToken) return;
        const t = Math.min(1, (performance.now() - start) / dur);
        let y = 0;
        if (feel === "cheap") {
          y = t >= 0.15 ? 1 : 0;
        } else {
          const localT = Math.max(0, Math.min(1, (t - 0.05) / 0.64));
          y =
            localT === 0
              ? 0
              : 1 - Math.exp(-6.5 * localT) * Math.cos(6.5 * localT);
        }
        dot.setAttribute("cx", (28 + t * 256).toFixed(1));
        dot.setAttribute("cy", (84 - y * 66).toFixed(1));
        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }
      setTimeout(() => {
        if (token === dotToken) dot.setAttribute("opacity", "0");
      }, 400);
    }

    function updateOdometer(newVal) {
      const oldStr = String(currentTotal);
      const newStr = String(newVal);
      currentTotal = newVal;

      if (oldStr.length !== newStr.length) {
        initOdometer(newVal);
        return;
      }

      const { feel, slowFactor } = lab.value;
      const reels = odometerEl.querySelectorAll(".digit-reel");
      const digits = [...newStr].map(Number);

      digits.forEach((d, idx) => {
        const reel = reels[idx];
        if (!reel) return;
        if (feel === "cheap") {
          reel.style.transition = "none";
        } else {
          const delay = idx * 100 * slowFactor;
          const dur = 480 * slowFactor;
          reel.style.transition = `transform ${dur}ms cubic-bezier(0.22, 1.16, 0.36, 1) ${delay}ms`;
        }
        reel.style.transform = `translateY(-${d * 1.05}em)`;
      });

      animateDot();
    }

    const onAddClick = () => updateOdometer(currentTotal + 43);
    btnAdd43.addEventListener("click", onAddClick);

    async function replay() {
      const { slowFactor } = lab.value;
      initOdometer(486);
      currentTotal = 486;
      cursor.style.transform = "translate(-50%, -50%) scale(0.75)";
      showCursor(cursor, 22, 58, true);
      await sleep(160 * slowFactor);
      cursor.style.transform = "translate(-50%, -50%) scale(0.95)";
      await sleep(90 * slowFactor);
      showCursor(cursor, 22, 58, false);
      cursor.style.transform = "translate(-50%, -50%) scale(0.75)";
      updateOdometer(529);
    }

    initOdometer(529);
    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        dotToken++;
        btnAdd43.removeEventListener("click", onAddClick);
      },
    };
  },
};
