/**
 * Pure deterministic scroll-timeline engine for Pho Hoi Lantern Coffee.
 * Computes layer transforms, opacities, clip-paths, optical focus, and culling
 * as a pure reversible function of normalized scroll progress p in [0, 1].
 */

export const CHAPTER_STOPS = Object.freeze({
  cover: 0.0,
  scene1: 0.13,
  scene2: 0.36,
  scene3: 0.62,
  scene4: 0.92,
});

export const TRANSITIONS = Object.freeze({
  t12: Object.freeze([0.2, 0.26]),
  t23: Object.freeze([0.46, 0.52]),
  t34: Object.freeze([0.72, 0.78]),
});

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const rangeProgress = (p, start, end) => {
  if (end <= start) return p >= end ? 1 : 0;
  return clamp01((p - start) / (end - start));
};

const smoothstep = (t) => t * t * (3 - 2 * t);

const lerp = (a, b, t) => a + (b - a) * t;

const fadeWindow = (p, inStart, inEnd, outStart, outEnd) => {
  if (p < inStart || p > outEnd) return 0;
  if (p < inEnd) return smoothstep(rangeProgress(p, inStart, inEnd));
  if (p > outStart) return 1 - smoothstep(rangeProgress(p, outStart, outEnd));
  return 1;
};

/**
 * Asymmetric edge-clamp helper: prevents inward travel that exposes cut borders
 * while allowing unrestricted outward tucking past anchored outer edges.
 */
function clampEdgeOffset(tx, ty, { left = false, right = false, top = false, bottom = false }) {
  let cx = tx;
  let cy = ty;
  if (left && cx > 0) cx = 0;
  if (right && cx < 0) cx = 0;
  if (top && cy > 0) cy = 0;
  if (bottom && cy < 0) cy = 0;
  return [cx, cy];
}

function makeLayer({
  visible = false,
  opacity = 1,
  tx = 0,
  ty = 0,
  scale = 1,
  blur = 0,
  clipPath = "none",
}) {
  return {
    visible,
    opacity: Number(opacity.toFixed(4)),
    tx: Number(tx.toFixed(3)),
    ty: Number(ty.toFixed(3)),
    scale: Number(scale.toFixed(4)),
    blur: Number(blur.toFixed(2)),
    clipPath,
  };
}

/**
 * Compute full stage state at progress p.
 * Guarantees:
 * - Zero pre-wipe flash before each transition window.
 * - Active 4K layer count <= 6 at every p in [0, 1].
 * - Top chrome hidden at p = 0.
 * - Pointer parallax disabled under reducedMotion.
 */
export function computeStageState(
  rawP,
  pointer = { x: 0, y: 0 },
  { reducedMotion = false, w3SolidCenterPct = 51.35 } = {},
) {
  const p = clamp01(Number.isFinite(rawP) ? rawP : 0);
  const px = reducedMotion ? 0 : Math.max(-1, Math.min(1, pointer?.x || 0));
  const py = reducedMotion ? 0 : Math.max(-1, Math.min(1, pointer?.y || 0));

  const [t12Start, t12End] = TRANSITIONS.t12;
  const [t23Start, t23End] = TRANSITIONS.t23;
  const [t34Start, t34End] = TRANSITIONS.t34;
  const t23Mid = (t23Start + t23End) / 2; // 0.49 exact door seam

  // --- Scene 1 (Phố đèn lồng ban đêm) ---
  const s1Active = p <= t12End;
  const s1Span = rangeProgress(p, 0, t12End);
  const s1Scene = makeLayer({
    visible: s1Active,
    opacity: 1,
    tx: lerp(0.8, -3.2, s1Span) - px * 0.45,
    ty: lerp(0, -1.2, s1Span) - py * 0.3,
    scale: lerp(1.06, 1.12, s1Span),
  });

  // s1-mid (bottom-anchored lantern post on right): subtle parallax, stays grounded
  const [s1MidTx, s1MidTy] = clampEdgeOffset(
    lerp(0, -5.5, s1Span) + px * 0.85,
    lerp(0, 2.2, s1Span) + py * 0.45,
    { bottom: true },
  );
  // Cull s1-mid right before s2-near enters at end of t12 (p >= 0.25) once pillar has swept past x ~ 0%
  const s1Mid = makeLayer({
    visible: p < 0.25,
    opacity: 1,
    tx: s1MidTx,
    ty: s1MidTy,
    scale: 1.0,
  });

  // s1-near (top-left roof eave & red lantern): exits cleanly to top-left before t12 starts
  const s1NearExit = smoothstep(rangeProgress(p, 0.04, 0.195));
  const [s1NearTx, s1NearTy] = clampEdgeOffset(
    lerp(0, -34, s1NearExit) + px * 1.4,
    lerp(0, -24, s1NearExit) + py * 0.9,
    { left: true, top: true },
  );
  const s1Near = makeLayer({
    visible: p < 0.195,
    opacity: 1,
    tx: s1NearTx,
    ty: s1NearTy,
    scale: lerp(1.0, 1.08, s1NearExit),
    blur: reducedMotion ? 0 : Math.max(0, (s1NearExit - 0.15) * 4),
  });

  // --- Transition 1 -> 2: Carved Ironwood Pillar (Right -> Left sweep) ---
  const t12Prog = smoothstep(rangeProgress(p, t12Start, t12End));
  const w1Visible = p >= t12Start && p <= t12End;
  // Pillar solid band in asset is x: 33.67%..66.33% (center 50%).
  // Sweep from +70% (completely off right edge) to -70% (completely off left edge).
  const w1Tx = lerp(70, -70, t12Prog);
  const w1Pillar = makeLayer({
    visible: w1Visible,
    opacity: 1,
    tx: w1Tx,
    ty: 0,
    scale: 1.02,
  });

  // --- Scene 2 (Sông Hoài với thuyền hoa đăng) ---
  const s2Visible = p >= t12Start && p < t23Mid;
  const s2Span = rangeProgress(p, t12Start, t23Mid);
  // Lock incoming scene2 clip-path strictly inside w1-pillar's solid spine center (50 + w1Tx)%
  let s2Clip = "none";
  if (p < t12Start) {
    s2Clip = "inset(0 0 0 100%)";
  } else if (p < t12End) {
    const leftEdgePct = Math.max(0, Math.min(100, 50 + w1Tx));
    s2Clip = `inset(0 0 0 ${leftEdgePct.toFixed(2)}%)`;
  }

  const s2Scene = makeLayer({
    visible: s2Visible,
    opacity: 1,
    tx: lerp(2.5, -2.5, s2Span) - px * 0.4,
    ty: lerp(0.5, -0.8, s2Span) - py * 0.25,
    scale: lerp(1.06, 1.11, s2Span),
    clipPath: s2Clip,
  });

  const [s2MidTx, s2MidTy] = clampEdgeOffset(
    lerp(-1.5, -6.5, s2Span) + px * 0.85,
    lerp(0, 2.0, s2Span) + py * 0.4,
    { left: true, bottom: true },
  );
  const s2Mid = makeLayer({
    visible: s2Visible,
    opacity: 1,
    tx: s2MidTx,
    ty: s2MidTy,
    scale: 1.0,
    clipPath: s2Clip,
  });

  // Activate s2-near only after s1-mid is culled (p >= 0.255) and cull before t23 starts (p < 0.46)
  const s2NearVisible = p >= 0.255 && p < t23Start;
  const s2NearEnter = smoothstep(rangeProgress(p, 0.255, 0.31));
  const s2NearExit = smoothstep(rangeProgress(p, 0.4, t23Start));
  const [s2NearTx, s2NearTy] = clampEdgeOffset(
    lerp(-24, 0, s2NearEnter) + lerp(0, -28, s2NearExit) + px * 1.35,
    0,
    { left: true, top: true, bottom: true },
  );
  const s2Near = makeLayer({
    visible: s2NearVisible,
    opacity: 1,
    tx: s2NearTx,
    ty: s2NearTy,
    scale: 1.04,
    clipPath: "none",
  });

  // --- Transition 2 -> 3: Symmetrical Parting Wooden Doors ---
  const w2Visible = p >= t23Start && p <= t23End;
  let w2LeftTx = -55;
  let w2RightTx = 55;
  if (p >= t23Start && p < t23Mid) {
    const closeT = smoothstep(rangeProgress(p, t23Start, t23Mid));
    w2LeftTx = lerp(-55, 0.4, closeT);
    w2RightTx = lerp(55, -0.4, closeT);
  } else if (p >= t23Mid && p <= t23End) {
    const openT = smoothstep(rangeProgress(p, t23Mid, t23End));
    w2LeftTx = lerp(0.4, -55, openT);
    w2RightTx = lerp(-0.4, 55, openT);
  }
  const w2DoorLeft = makeLayer({ visible: w2Visible, opacity: 1, tx: w2LeftTx, scale: 1.02 });
  const w2DoorRight = makeLayer({ visible: w2Visible, opacity: 1, tx: w2RightTx, scale: 1.02 });

  // --- Scene 3 (Quầy pha cà phê muối) ---
  // Strict swap behind closed doors at p >= t23Mid (0.49)
  const s3Visible = p >= t23Mid && p <= t34End;
  const s3Span = rangeProgress(p, t23Mid, t34End);
  const s3Scene = makeLayer({
    visible: s3Visible,
    opacity: 1,
    tx: lerp(1.5, -2.2, s3Span) - px * 0.4,
    ty: lerp(1.2, -1.6, s3Span) - py * 0.3,
    scale: lerp(1.06, 1.12, s3Span),
  });

  const [s3MidTx, s3MidTy] = clampEdgeOffset(
    lerp(-1.0, -5.0, s3Span) + px * 0.85,
    lerp(0.8, 3.0, s3Span) + py * 0.45,
    { bottom: true },
  );
  // Cull s3-mid once horizontal beam passes below it at end of t34 (p < 0.77)
  const s3Mid = makeLayer({
    visible: p >= t23Mid && p < 0.77,
    opacity: 1,
    tx: s3MidTx,
    ty: s3MidTy,
    scale: 1.0,
  });

  // Activate s3-near after doors clear (p >= 0.515), cull before t34 starts (p < 0.72)
  const s3NearVisible = p >= 0.515 && p < t34Start;
  const s3NearEnter = smoothstep(rangeProgress(p, 0.515, 0.57));
  const s3NearExit = smoothstep(rangeProgress(p, 0.66, t34Start));
  const [s3NearTx, s3NearTy] = clampEdgeOffset(
    lerp(24, 0, s3NearEnter) + lerp(0, 28, s3NearExit) + px * 1.4,
    lerp(-16, 0, s3NearEnter) + lerp(0, -22, s3NearExit) + py * 0.9,
    { right: true, top: true },
  );
  const s3Near = makeLayer({
    visible: s3NearVisible,
    opacity: 1,
    tx: s3NearTx,
    ty: s3NearTy,
    scale: 1.03,
  });

  // --- Transition 3 -> 4: Horizontal Balcony Beam (Bottom -> Top tilt) ---
  const t34Prog = smoothstep(rangeProgress(p, t34Start, t34End));
  const w3Visible = p >= t34Start && p <= t34End;
  const w3Ty = lerp(70, -70, t34Prog);
  const w3Beam = makeLayer({
    visible: w3Visible,
    opacity: 1,
    tx: 0,
    ty: w3Ty,
    scale: 1.02,
  });

  // --- Scene 4 (Ban công quán với nút Đặt bàn) ---
  const s4Visible = p >= t34Start;
  const s4Span = rangeProgress(p, t34Start, 1);
  let s4Clip = "none";
  if (p < t34Start) {
    s4Clip = "inset(100% 0 0 0)";
  } else if (p < t34End) {
    const topEdgePct = Math.max(0, Math.min(100, w3SolidCenterPct + w3Ty));
    s4Clip = `inset(${topEdgePct.toFixed(2)}% 0 0 0)`;
  }

  const s4Scene = makeLayer({
    visible: s4Visible,
    opacity: 1,
    tx: lerp(1.2, -1.8, s4Span) - px * 0.4,
    ty: lerp(1.8, -1.2, s4Span) - py * 0.25,
    scale: lerp(1.06, 1.1, s4Span),
    clipPath: s4Clip,
  });

  const [s4MidTx, s4MidTy] = clampEdgeOffset(
    lerp(2.0, -2.5, s4Span) + px * 0.85,
    lerp(2.5, 0, s4Span) + py * 0.45,
    { right: true, bottom: true },
  );
  const s4Mid = makeLayer({
    visible: s4Visible,
    opacity: 1,
    tx: s4MidTx,
    ty: s4MidTy,
    scale: 1.0,
    clipPath: s4Clip,
  });

  // Activate s4-near once s3-mid is culled (p >= 0.775)
  const s4NearVisible = p >= 0.775;
  const s4NearEnter = smoothstep(rangeProgress(p, 0.775, 0.84));
  const [s4NearTx, s4NearTy] = clampEdgeOffset(
    lerp(-24, 0, s4NearEnter) + px * 1.4,
    lerp(-18, 0, s4NearEnter) + py * 0.9,
    { left: true, top: true },
  );
  const s4Near = makeLayer({
    visible: s4NearVisible,
    opacity: 1,
    tx: s4NearTx,
    ty: s4NearTy,
    scale: 1.03,
  });

  const layers = {
    s1Scene,
    s1Mid,
    s1Near,
    w1Pillar,
    s2Scene,
    s2Mid,
    s2Near,
    w2DoorLeft,
    w2DoorRight,
    s3Scene,
    s3Mid,
    s3Near,
    w3Beam,
    s4Scene,
    s4Mid,
    s4Near,
  };

  const activeLayerCount = Object.values(layers).reduce(
    (sum, layer) => sum + (layer.visible ? 1 : 0),
    0,
  );

  // --- UI Chrome, Cover Title & Story Beats ---
  const coverExit = smoothstep(rangeProgress(p, 0.025, 0.07));
  const cover = {
    visible: p < 0.075,
    opacity: 1 - coverExit,
    ty: -coverExit * 48,
    tx: px * 0.5,
  };

  const beats = {
    beat1: { opacity: fadeWindow(p, 0.075, 0.1, 0.165, 0.195) },
    beat2: { opacity: fadeWindow(p, 0.275, 0.305, 0.41, 0.45) },
    beat3: { opacity: fadeWindow(p, 0.535, 0.565, 0.67, 0.71) },
    beat4: { opacity: p >= 0.79 ? smoothstep(rangeProgress(p, 0.79, 0.84)) : 0 },
  };

  return {
    p,
    chromeVisible: p >= 0.04,
    activeLayerCount,
    layers,
    cover,
    beats,
  };
}
