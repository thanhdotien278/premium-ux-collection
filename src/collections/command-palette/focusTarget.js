import {
  drawSampledCurve,
  easeOutCubic,
  runTimedProgress,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

export const focusTargetDesign = {
  id: "cmd-focus",
  kicker: { vi: "04 · Tiêu điểm & Enter", en: "04 · Focus & Target" },
  titleHtml: { vi: "Nhấn Enter phải <span>mở ngay.</span>", en: "Enter needs a <span>target.</span>" },
  hint: { vi: "Bấm vào một dòng hoặc nhấn ↑/↓ để đổi mục được chọn sẵn.", en: "Click a row or press ↑/↓ to move the pre-selected Enter target." },
  explain: {
    vi: "Nếu chưa chọn sẵn dòng nào, nhấn Enter sẽ vô nghĩa. Nâng nổi panel và chọn sẵn dòng đầu (↵ ready) giúp mở kết quả chỉ bằng 1 phím.",
    en: "Lifting the panel off the page and pre-selecting the first row lets one Enter keystroke execute immediately.",
  },
  tags: ["Search UX", "3D & Depth"],
  specPill: { vi: "NỔI BẬT PANEL · CHỌN SẴN DÒNG ĐẦU", en: "LIFTED PANEL · 1ST RESULT ↵ READY" },
  graphLabel: "Selection Readiness",
  graphSvgInner: `
    <line x1="28" y1="16" x2="290" y2="16" class="graph-ref" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="84" x2="290" y2="84" class="graph-grid" />
    <text x="2" y="19" class="graph-label">Ready</text>
    <text x="2" y="87" class="graph-label">Idle</text>
    <text x="28" y="97" class="graph-label">Focus Lift vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="16" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    const items = ["+ New invoice", "Invite teammates", "Invoices"];
    let selectedIdx = 0;
    let animToken = 0;

    stageEl.innerHTML = `
      <div class="cmd-shell lifted" tabindex="0">
        <div class="cmd-rows" data-rows></div>
      </div>
      <div class="touch-cursor"></div>
    `;

    const shell = stageEl.querySelector(".cmd-shell");
    const rowsEl = stageEl.querySelector("[data-rows]");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    function renderRows() {
      const isCheap = lab.value.feel === "cheap";
      shell.classList.toggle("lifted", !isCheap);
      rowsEl.innerHTML = items
        .map((label, idx) => {
          const active = !isCheap && idx === selectedIdx;
          return `
            <div class="cmd-row ${active ? "selected" : ""}" data-idx="${idx}">
              <span>${label}</span>
              ${active ? `<span class="cmd-kbd">↵ ready</span>` : `<span class="cmd-row-meta">Select</span>`}
            </div>
          `;
        })
        .join("");
    }

    function refreshCurve() {
      drawSampledCurve(curve, lab.value.feel, (t, feel) =>
        feel === "cheap" ? 0 : easeOutCubic(t),
      );
      renderRows();
    }

    const onClick = (e) => {
      const row = e.target.closest("[data-idx]");
      if (!row) return;
      selectedIdx = Number(row.dataset.idx);
      renderRows();
    };

    const onKeyDown = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % items.length;
        renderRows();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + items.length) % items.length;
        renderRows();
      }
    };

    shell.addEventListener("click", onClick);
    shell.addEventListener("keydown", onKeyDown);
    refreshCurve();

    return {
      replay: async () => {
        const token = ++animToken;
        const { slowFactor, feel } = lab.value;
        selectedIdx = 0;
        renderRows();
        dot.setAttribute("opacity", "1");
        showCursor(cursor, 50, 32, true);
        await runTimedProgress(
          260 * slowFactor,
          (t) => {
            dot.setAttribute("cx", (28 + t * 258).toFixed(1));
            dot.setAttribute("cy", (feel === "cheap" ? 84 : 84 - easeOutCubic(t) * 68).toFixed(1));
          },
          () => token !== animToken,
        );
        await sleep(160 * slowFactor);
        showCursor(cursor, 50, 32, false);
        setTimeout(() => {
          if (token === animToken) dot.setAttribute("opacity", "0");
        }, 400);
      },
      refreshCurve,
      destroy() {
        animToken++;
        shell.removeEventListener("click", onClick);
        shell.removeEventListener("keydown", onKeyDown);
      },
    };
  },
};
