import { describe, expect, it } from "vitest";
import { mountApp } from "../src/app.js";
import {
  collections,
  filterCollections,
  getAllTags,
} from "../src/collections/registry.js";

describe("Collection registry & filtering", () => {
  it("contains 6 collections and 36 designs, all with bilingual explanations", () => {
    expect(collections).toHaveLength(6);
    const allDesigns = collections.flatMap((c) => c.designs);
    expect(allDesigns).toHaveLength(36);
    for (const design of allDesigns) {
      expect(design.explain?.vi).toBeTruthy();
      expect(design.explain?.en).toBeTruthy();
    }
  });

  it("lists all unique sorted tags and filters across languages", () => {
    const tags = getAllTags(collections);
    expect(tags).toContain("UX Laws");
    expect(tags).toContain("Search UX");
    expect(tags).toContain("Fintech UX");
    expect(tags).toEqual([...tags].sort((a, b) => a.localeCompare(b)));

    const jakob = filterCollections({ searchQuery: "jakob" });
    expect(jakob).toHaveLength(1);
    expect(jakob[0].designs.map((d) => d.id)).toEqual(["law-jakob"]);

    const searchLisbon = filterCollections({ searchQuery: "lisbon" });
    expect(searchLisbon).toHaveLength(1);
    expect(searchLisbon[0].designs.map((d) => d.id)).toEqual(["card-expand"]);
  });
});

describe("Interactive Design Lab app", () => {
  it("renders all 36 cards, switches Vi/En and Light/Dark, and filters collections", () => {
    window.localStorage.clear();
    const root = document.createElement("div");
    const app = mountApp(root);

    expect(root.querySelectorAll(".card")).toHaveLength(36);
    expect(root.querySelectorAll(".explain-box")).toHaveLength(36);
    expect(root.querySelector("[data-replay-all]").textContent).toContain("(36)");

    // Default theme dark & language vi
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(root.querySelector(".explain-label").textContent).toBe("Vì sao hiệu quả");

    // Switch to Light theme
    root.querySelector('[data-theme-choice="light"]').click();
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(root.getAttribute("data-theme")).toBe("light");

    // Switch to English
    root.querySelector('[data-lang="en"]').click();
    expect(root.querySelector(".explain-label").textContent).toBe("Why it works");
    expect(root.querySelector('[data-replay-all]').textContent).toContain("Replay All (36)");

    // Filter to collection 05 Banking UX
    root.querySelector('[data-collection="banking-ux"]').click();
    expect(root.querySelectorAll(".card")).toHaveLength(6);
    expect(root.querySelector("#card-bank-privacy")).not.toBeNull();

    // Test interactive Privacy Mask in Premium vs Cheap
    const maskBtn = root.querySelector("#card-bank-privacy .bank-icon-btn");
    const balanceEl = root.querySelector("#card-bank-privacy .bank-amount");
    maskBtn.click();
    expect(balanceEl.classList.contains("masked")).toBe(true);

    // Toggle Cheap feel
    root.querySelector('[data-feel="cheap"]').click();
    expect(balanceEl.classList.contains("masked")).toBe(false);
    const curves = [...root.querySelectorAll(".graph-curve")];
    expect(curves.every((c) => c.classList.contains("cheap"))).toBe(true);

    // Toggle 0.25x Slow-Mo
    root.querySelector('[data-speed="4"]').click();
    const badges = [...root.querySelectorAll("[data-speed-badge]")];
    expect(badges.every((b) => b.textContent === "SLOW-MO ¼x")).toBe(true);

    app.destroy();
  });
});
