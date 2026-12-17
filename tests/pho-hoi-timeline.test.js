import { describe, it, expect } from "vitest";
import { computeStageState } from "../pho-hoi-lantern-coffee/timeline.js";

describe("Phố Hội Lantern Coffee — Scroll Timeline Engine", () => {
  it("hides top chrome at p = 0 and reveals it once scrolling starts", () => {
    const atStart = computeStageState(0);
    expect(atStart.chromeVisible).toBe(false);
    expect(atStart.cover.visible).toBe(true);
    expect(atStart.cover.opacity).toBe(1);

    const scrolled = computeStageState(0.05);
    expect(scrolled.chromeVisible).toBe(true);
  });

  it("prevents pre-wipe flashes before every transition boundary", () => {
    const beforeT12 = computeStageState(0.199);
    expect(beforeT12.layers.s2Scene.visible).toBe(false);
    expect(beforeT12.layers.s2Mid.visible).toBe(false);
    expect(beforeT12.layers.w1Pillar.visible).toBe(false);

    const beforeDoorSeam = computeStageState(0.489);
    expect(beforeDoorSeam.layers.s3Scene.visible).toBe(false);
    expect(beforeDoorSeam.layers.s3Mid.visible).toBe(false);
    expect(beforeDoorSeam.layers.s2Scene.visible).toBe(true);

    const beforeT34 = computeStageState(0.719);
    expect(beforeT34.layers.s4Scene.visible).toBe(false);
    expect(beforeT34.layers.s4Mid.visible).toBe(false);
    expect(beforeT34.layers.w3Beam.visible).toBe(false);
  });

  it("swaps Scene 2 to Scene 3 strictly behind closed parting doors at p = 0.49", () => {
    const atSeam = computeStageState(0.49);
    expect(atSeam.layers.w2DoorLeft.visible).toBe(true);
    expect(atSeam.layers.w2DoorRight.visible).toBe(true);
    expect(atSeam.layers.w2DoorLeft.tx).toBeGreaterThanOrEqual(0);
    expect(atSeam.layers.w2DoorRight.tx).toBeLessThanOrEqual(0);
    expect(atSeam.layers.s2Scene.visible).toBe(false);
    expect(atSeam.layers.s3Scene.visible).toBe(true);
  });

  it("keeps active 4K layer count <= 6 across all 1001 samples in [0, 1]", () => {
    let maxActive = 0;
    for (let i = 0; i <= 1000; i++) {
      const p = i / 1000;
      const state = computeStageState(p);
      if (state.activeLayerCount > maxActive) {
        maxActive = state.activeLayerCount;
      }
      expect(state.activeLayerCount).toBeLessThanOrEqual(6);
    }
    expect(maxActive).toBeGreaterThanOrEqual(3);
  });

  it("is purely reversible and suppresses pointer parallax under reducedMotion", () => {
    const forward = computeStageState(0.36, { x: 0.4, y: -0.3 });
    const revisited = computeStageState(0.36, { x: 0.4, y: -0.3 });
    expect(revisited).toEqual(forward);

    const reducedA = computeStageState(0.36, { x: 1, y: -1 }, { reducedMotion: true });
    const reducedB = computeStageState(0.36, { x: -1, y: 1 }, { reducedMotion: true });
    expect(reducedA).toEqual(reducedB);
    expect(reducedA.layers.s1Near.blur).toBe(0);
  });
});
