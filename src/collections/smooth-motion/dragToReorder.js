import {
  buildPath,
  easeInOutCubic,
  easeOutCubic,
  setCurveModeClass,
  showCursor,
  sleep,
} from "../../core/motionMath.js";

const ROW_H = 50;

function sampleLift(t, feel) {
  if (feel === "cheap") return 1;
  if (t < 0.12) return 1;
  if (t < 0.24) return 1 + 0.05 * easeOutCubic((t - 0.12) / 0.12);
  if (t < 0.72) return 1.05;
  if (t < 0.86) return 1.05 - 0.056 * easeInOutCubic((t - 0.72) / 0.14);
  return 0.994 + 0.006 * easeOutCubic((t - 0.86) / 0.14);
}

export const dragToReorderDesign = {
  id: "drag-to-reorder",
  kicker: { vi: "04 · Kéo sắp xếp", en: "04 · Drag to Reorder" },
  titleHtml: { vi: "Nhấc lên, rồi <span>nhường chỗ.</span>", en: "Lift, then make <span>room.</span>" },
  hint: { vi: "Kéo bất kỳ dòng nào lên hoặc xuống để đổi vị trí.", en: "Drag any task up or down to reorder the list." },
  explain: {
    vi: "Phóng nhẹ 105% và đổ bóng khi nhấc tách thẻ khỏi nền, còn các dòng khác trượt 200 ms nhường chỗ để người dùng thấy rõ điểm thả.",
    en: "Lifting the active item to 105% with elevation separates it from the list while 200 ms sibling slides clearly telegraph the drop slot.",
  },
  tags: ["Gesture", "Layout"],
  specPill: { vi: "NHẤC 105% · DÒNG KHÁC TRƯỢT 200 ms", en: "LIFT 105% · OTHERS SLIDE 200 ms" },
  stageClass: "",
  graphLabel: "Lift vs Time curve",
  graphSvgInner: `
    <line x1="28" y1="22" x2="290" y2="22" class="graph-grid" />
    <line x1="28" y1="50" x2="290" y2="50" class="graph-grid" />
    <line x1="28" y1="78" x2="290" y2="78" class="graph-ref" />
    <text x="2" y="25" class="graph-label">105%</text>
    <text x="2" y="81" class="graph-label">100%</text>
    <text x="28" y="97" class="graph-label">Lift vs Time</text>
    <path class="graph-curve" d="" data-curve />
    <circle class="graph-dot" cx="28" cy="78" r="4" opacity="0" data-dot />
  `,
  mount({ stageEl, svgEl, lab }) {
    stageEl.innerHTML = `
      <div class="reorder-list"></div>
      <div class="touch-cursor"></div>
    `;

    const reorderListEl = stageEl.querySelector(".reorder-list");
    const cursor = stageEl.querySelector(".touch-cursor");
    const curve = svgEl.querySelector("[data-curve]");
    const dot = svgEl.querySelector("[data-dot]");

    const tasks = [
      { id: "a", label: "Groceries", checked: false },
      { id: "b", label: "Gym at 7", checked: false },
      { id: "c", label: "Read 20 pages", checked: false },
    ];
    let order = ["a", "b", "c"];
    const rowEls = new Map();
    let activeDrag = null;
    let replayToken = 0;

    function refreshCurve() {
      const { feel } = lab.value;
      setCurveModeClass(curve, feel);
      const pts = [];
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        const lift = sampleLift(t, feel);
        const y = 78 - ((lift - 1) / 0.05) * 56;
        pts.push([28 + t * 256, y]);
      }
      curve.setAttribute("d", buildPath(pts));
    }

    function positionRows(skipId = null, instant = false) {
      const { feel, slowFactor } = lab.value;
      const dur = instant || feel === "cheap" ? 0 : 200 * slowFactor;
      order.forEach((id, idx) => {
        if (id === skipId) return;
        const el = rowEls.get(id);
        el.style.transition = dur
          ? `transform ${dur}ms cubic-bezier(0.2, 0.8, 0.2, 1)`
          : "none";
        el.style.transform = `translateY(${idx * ROW_H}px) scale(1)`;
      });
    }

    function startRowDrag(e, id, row) {
      const { feel, slowFactor } = lab.value;
      const startIdx = order.indexOf(id);
      const startY = e.clientY;
      const baseTop = startIdx * ROW_H;
      const liftScale = feel === "cheap" ? 1 : 1.05;
      row.classList.add("lifted");
      row.style.transition =
        feel === "cheap"
          ? "none"
          : `transform ${140 * slowFactor}ms ease-out, box-shadow 150ms ease`;
      row.style.transform = `translateY(${baseTop}px) scale(${liftScale})`;
      row.setPointerCapture?.(e.pointerId);
      activeDrag = { id, row, startY, baseTop };
    }

    function initReorderList() {
      reorderListEl.innerHTML = "";
      tasks.forEach((task) => {
        const row = document.createElement("div");
        row.className = "reorder-row";
        row.dataset.id = task.id;
        row.innerHTML = `
          <div class="row-left">
            <span class="row-check" role="checkbox" aria-checked="false"></span>
            <span>${task.label}</span>
          </div>
          <div class="drag-handle" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
        `;
        const check = row.querySelector(".row-check");
        check.addEventListener("pointerdown", (e) => e.stopPropagation());
        check.addEventListener("click", (e) => {
          e.stopPropagation();
          task.checked = !task.checked;
          check.classList.toggle("checked", task.checked);
          check.setAttribute("aria-checked", String(task.checked));
          check.textContent = task.checked ? "✓" : "";
        });

        row.addEventListener("pointerdown", (e) => startRowDrag(e, task.id, row));
        rowEls.set(task.id, row);
        reorderListEl.appendChild(row);
      });
      positionRows();
    }

    const onWindowMove = (e) => {
      if (!activeDrag) return;
      const { id, row, startY, baseTop } = activeDrag;
      const dy = e.clientY - startY;
      const nextY = Math.max(-6, Math.min(2 * ROW_H + 6, baseTop + dy));
      const liftScale = lab.value.feel === "cheap" ? 1 : 1.05;
      row.style.transition = "none";
      row.style.transform = `translateY(${nextY}px) scale(${liftScale})`;

      const targetIdx = Math.max(0, Math.min(2, Math.round(nextY / ROW_H)));
      const curIdx = order.indexOf(id);
      if (targetIdx !== curIdx) {
        order.splice(curIdx, 1);
        order.splice(targetIdx, 0, id);
        positionRows(id);
      }
    };

    const onWindowUp = () => {
      if (!activeDrag) return;
      const { row } = activeDrag;
      activeDrag = null;
      row.classList.remove("lifted");
      positionRows();
    };

    window.addEventListener("pointermove", onWindowMove);
    window.addEventListener("pointerup", onWindowUp);

    async function replay() {
      const token = ++replayToken;
      const { feel, slowFactor } = lab.value;
      refreshCurve();
      order = ["a", "b", "c"];
      positionRows(null, true);
      await sleep(80);
      if (token !== replayToken) return;

      const rowA = rowEls.get("a");
      const liftScale = feel === "cheap" ? 1 : 1.05;
      dot.setAttribute("opacity", "1");
      showCursor(cursor, 82, 24, true);

      rowA.classList.add("lifted");
      rowA.style.transition =
        feel === "cheap" ? "none" : `transform ${150 * slowFactor}ms ease-out`;
      rowA.style.transform = `translateY(0px) scale(${liftScale})`;

      const totalMs = 950 * slowFactor;
      const start = performance.now();
      let swapped = false;

      while (true) {
        if (token !== replayToken) return;
        const t = Math.min(1, (performance.now() - start) / totalMs);

        if (t > 0.25 && t < 0.72) {
          const dragP = easeInOutCubic((t - 0.25) / 0.47);
          const yPx = dragP * ROW_H;
          rowA.style.transition = "none";
          rowA.style.transform = `translateY(${yPx.toFixed(1)}px) scale(${liftScale})`;
          showCursor(cursor, 82, 24 + dragP * 28, true);

          if (dragP > 0.48 && !swapped) {
            swapped = true;
            order = ["b", "a", "c"];
            positionRows("a");
          }
        }

        if (t >= 0.72 && rowA.classList.contains("lifted")) {
          rowA.classList.remove("lifted");
          positionRows();
          showCursor(cursor, 82, 52, false);
        }

        const lift = sampleLift(t, feel);
        dot.setAttribute("cx", (28 + t * 256).toFixed(1));
        dot.setAttribute("cy", (78 - ((lift - 1) / 0.05) * 56).toFixed(1));

        if (t >= 1) break;
        await new Promise((r) => requestAnimationFrame(r));
      }

      setTimeout(() => {
        if (token === replayToken) dot.setAttribute("opacity", "0");
      }, 450);
    }

    initReorderList();
    refreshCurve();

    return {
      replay,
      refreshCurve,
      destroy() {
        replayToken++;
        window.removeEventListener("pointermove", onWindowMove);
        window.removeEventListener("pointerup", onWindowUp);
      },
    };
  },
};
