import { CHAPTER_STOPS, computeStageState } from "./timeline.js";

const params = new URLSearchParams(window.location.search);
const isScreenshotMode = params.get("screenshot") === "1";
const forcedP = params.has("p") ? Number(params.get("p")) : null;
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const isReducedMotion =
  params.get("reducedMotion") === "1" || reducedMotionQuery.matches;
const isFinePointer = window.matchMedia("(pointer: fine)").matches;

const loader = document.getElementById("stage-loader");
const chrome = document.getElementById("corner-chrome");
const coverTitle = document.getElementById("cover-title");
const scrollTrack = document.getElementById("top");

const layerEls = {
  s1Scene: document.getElementById("layer-s1-scene"),
  s1Mid: document.getElementById("layer-s1-mid"),
  s1Near: document.getElementById("layer-s1-near"),
  w1Pillar: document.getElementById("layer-w1-pillar"),
  s2Scene: document.getElementById("layer-s2-scene"),
  s2Mid: document.getElementById("layer-s2-mid"),
  s2Near: document.getElementById("layer-s2-near"),
  w2DoorLeft: document.getElementById("layer-w2-door-left"),
  w2DoorRight: document.getElementById("layer-w2-door-right"),
  s3Scene: document.getElementById("layer-s3-scene"),
  s3Mid: document.getElementById("layer-s3-mid"),
  s3Near: document.getElementById("layer-s3-near"),
  w3Beam: document.getElementById("layer-w3-beam"),
  s4Scene: document.getElementById("layer-s4-scene"),
  s4Mid: document.getElementById("layer-s4-mid"),
  s4Near: document.getElementById("layer-s4-near"),
};

const sceneGroupEls = {
  scene1: document.getElementById("scene-1"),
  scene2: document.getElementById("scene-2"),
  scene3: document.getElementById("scene-3"),
  scene4: document.getElementById("scene-4"),
};

const beatEls = {
  beat1: document.getElementById("beat-1"),
  beat2: document.getElementById("beat-2"),
  beat3: document.getElementById("beat-3"),
  beat4: document.getElementById("beat-4"),
};

let pointerTarget = { x: 0, y: 0 };
let pointerCurrent = { x: 0, y: 0 };
let rafId = 0;

function getScrollProgress() {
  if (forcedP !== null && Number.isFinite(forcedP)) {
    return Math.max(0, Math.min(1, forcedP));
  }
  const maxScroll = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
  return Math.max(0, Math.min(1, window.scrollY / maxScroll));
}

function applyLayerState(el, state) {
  if (!el) return;
  if (!state.visible) {
    el.style.visibility = "hidden";
    el.style.willChange = "auto";
    el.style.filter = "none";
    return;
  }
  el.style.visibility = "visible";
  el.style.willChange = "transform";
  el.style.opacity = String(state.opacity);
  el.style.transform = `translate3d(${state.tx}%, ${state.ty}%, 0) scale(${state.scale})`;
  el.style.clipPath = state.clipPath === "none" ? "" : state.clipPath;
  el.style.filter = state.blur > 0.08 ? `blur(${state.blur}px)` : "none";
}

function applyBeatState(el, opacity) {
  if (!el) return;
  const active = opacity > 0.02;
  el.classList.toggle("is-active", active);
  el.style.opacity = String(Number(opacity.toFixed(3)));
  el.style.pointerEvents = active && el.id === "beat-4" ? "auto" : "none";
}

function renderFrame() {
  const p = getScrollProgress();
  if (!isReducedMotion && isFinePointer && !isScreenshotMode) {
    pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.1;
    pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.1;
  } else {
    pointerCurrent.x = 0;
    pointerCurrent.y = 0;
  }

  const state = computeStageState(p, pointerCurrent, {
    reducedMotion: isReducedMotion,
  });

  // Top chrome visibility & inert guard
  chrome.classList.toggle("is-visible", state.chromeVisible);
  chrome.inert = !state.chromeVisible;

  // Z-sandwiched cover title
  if (!state.cover.visible) {
    coverTitle.style.visibility = "hidden";
  } else {
    coverTitle.style.visibility = "visible";
    coverTitle.style.opacity = String(state.cover.opacity);
    coverTitle.style.transform = `translate3d(calc(-50% + ${state.cover.tx}%), ${state.cover.ty}px, 0)`;
  }

  // Scene groups visibility
  sceneGroupEls.scene1.style.visibility =
    state.layers.s1Scene.visible || state.layers.s1Mid.visible ? "visible" : "hidden";
  sceneGroupEls.scene2.style.visibility = state.layers.s2Scene.visible ? "visible" : "hidden";
  sceneGroupEls.scene3.style.visibility =
    state.layers.s3Scene.visible || state.layers.s3Mid.visible ? "visible" : "hidden";
  sceneGroupEls.scene4.style.visibility = state.layers.s4Scene.visible ? "visible" : "hidden";

  for (const [key, el] of Object.entries(layerEls)) {
    applyLayerState(el, state.layers[key]);
  }

  for (const [key, el] of Object.entries(beatEls)) {
    applyBeatState(el, state.beats[key].opacity);
  }
}

function tick() {
  renderFrame();
  if (!isScreenshotMode && !isReducedMotion && isFinePointer) {
    const dx = Math.abs(pointerTarget.x - pointerCurrent.x);
    const dy = Math.abs(pointerTarget.y - pointerCurrent.y);
    if (dx > 0.001 || dy > 0.001) {
      rafId = window.requestAnimationFrame(tick);
      return;
    }
    pointerCurrent.x = pointerTarget.x;
    pointerCurrent.y = pointerTarget.y;
  }
  rafId = 0;
}

function scheduleRender() {
  if (!rafId) {
    rafId = window.requestAnimationFrame(tick);
  }
}

// Pointer parallax (desktop fine pointer only)
if (isFinePointer && !isReducedMotion && !isScreenshotMode) {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
      scheduleRender();
    },
    { passive: true },
  );
}

window.addEventListener("scroll", scheduleRender, { passive: true });
window.addEventListener("resize", scheduleRender, { passive: true });

// Modals & Navigation
const dialogBooking = document.getElementById("dialog-booking");
const dialogMenu = document.getElementById("dialog-menu");
const bookingForm = document.getElementById("booking-form");
const bookingDateInput = bookingForm.querySelector('input[name="date"]');
if (bookingDateInput && !bookingDateInput.value) {
  bookingDateInput.value = new Date().toISOString().slice(0, 10);
}
const bookingSuccess = document.getElementById("booking-success");
const bookingCode = document.getElementById("booking-code");
const bookingSummary = document.getElementById("booking-summary");

function openBookingDialog() {
  if (dialogMenu.open) dialogMenu.close();
  dialogBooking.showModal();
}

document.getElementById("btn-open-booking").addEventListener("click", openBookingDialog);
document.getElementById("btn-finale-booking").addEventListener("click", openBookingDialog);
document.getElementById("btn-open-menu").addEventListener("click", () => dialogMenu.showModal());
document.getElementById("btn-finale-menu").addEventListener("click", () => dialogMenu.showModal());
document.getElementById("btn-menu-to-booking").addEventListener("click", openBookingDialog);

document.getElementById("brand-home").addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({
    top: CHAPTER_STOPS.cover,
    behavior: isReducedMotion ? "auto" : "smooth",
  });
});

document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
  btn.addEventListener("click", () => btn.closest("dialog")?.close());
});

[dialogBooking, dialogMenu].forEach((dlg) => {
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
});

bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(bookingForm);
  const code = `PH-${Math.floor(1000 + Math.random() * 9000)}`;
  bookingCode.textContent = code;
  bookingSummary.textContent = `Cảm ơn ${data.get("name")}, bàn cho ${data.get("guests")} khách tại ${data.get("area")} lúc ${data.get("time")} ngày ${data.get("date")} đã được ghi nhận.`;
  bookingForm.hidden = true;
  bookingSuccess.hidden = false;
});

document.getElementById("btn-booking-reset").addEventListener("click", () => {
  bookingForm.reset();
  bookingSuccess.hidden = true;
  bookingForm.hidden = false;
});

// Boot Loader & Deterministic QA Readiness
function waitImgReady(img, timeoutMs = 4500) {
  if (!img || (img.complete && img.naturalWidth > 0)) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      img.removeEventListener("load", finish);
      img.removeEventListener("error", finish);
      resolve();
    };
    img.addEventListener("load", finish, { once: true });
    img.addEventListener("error", finish, { once: true });
    window.setTimeout(finish, timeoutMs);
  });
}

async function boot() {
  renderFrame();

  if (isScreenshotMode) {
    loader.style.display = "none";
    const visibleImgs = Object.values(layerEls).filter(
      (el) => el && el.style.visibility !== "hidden",
    );
    await Promise.all([
      ...visibleImgs.map((img) => waitImgReady(img, 8000)),
      document.fonts.ready,
    ]);
    renderFrame();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.body.id = "screenshot-ready";
      });
    });
    return;
  }

  await Promise.all([
    waitImgReady(layerEls.s1Scene),
    waitImgReady(layerEls.s1Mid),
    waitImgReady(layerEls.s1Near),
    document.fonts.ready,
  ]);
  loader.classList.add("is-ready");

  // Warm-decode offscreen 4K layers quietly after Beat 0 boots
  for (const img of Object.values(layerEls)) {
    if (img && img !== layerEls.s1Scene && img !== layerEls.s1Mid && img !== layerEls.s1Near) {
      img.decode().catch(() => {});
    }
  }
}

boot();
