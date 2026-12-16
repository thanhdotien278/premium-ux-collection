import { describe, expect, it } from "vitest";
import { mountApp } from "../src/app.js";
import {
  collections,
  filterCollections,
  getAllTags,
} from "../src/collections/registry.js";

describe("Collection registry & filtering", () => {
  it("lists all unique sorted tags from collections", () => {
    const tags = getAllTags(collections);
    expect(tags).toContain("Micro-interaction");
    expect(tags).toContain("Gesture");
    expect(tags).toContain("SVG");
    expect(tags).toEqual([...tags].sort((a, b) => a.localeCompare(b)));
  });

  it("filters designs by tag and search query", () => {
    const gestureOnly = filterCollections({ activeTag: "Gesture" });
    expect(gestureOnly).toHaveLength(1);
    expect(gestureOnly[0].designs.map((d) => d.id)).toEqual([
      "pull-to-refresh",
      "drag-to-reorder",
    ]);

    const searchLisbon = filterCollections({ searchQuery: "lisbon" });
    expect(searchLisbon).toHaveLength(1);
    expect(searchLisbon[0].designs.map((d) => d.id)).toEqual(["card-expand"]);
  });
});

describe("Interactive Design Lab app", () => {
  it("renders all 6 motion cards and responds to speed, feel, and tag controls", () => {
    const root = document.createElement("div");
    const app = mountApp(root);

    expect(root.querySelectorAll(".card")).toHaveLength(6);
    expect(root.querySelector("[data-replay-all]").textContent).toContain("(6)");

    // Toggle 0.25x Slow-Mo
    root.querySelector('[data-speed="4"]').click();
    const badges = [...root.querySelectorAll("[data-speed-badge]")];
    expect(badges.every((b) => b.textContent === "SLOW-MO ¼x")).toBe(true);

    // Toggle Cheap feel
    root.querySelector('[data-feel="cheap"]').click();
    const curves = [...root.querySelectorAll(".graph-curve")];
    expect(curves.length).toBeGreaterThan(0);
    expect(curves.every((c) => c.classList.contains("cheap"))).toBe(true);

    // Filter by SVG tag
    root.querySelector('[data-tag="SVG"]').click();
    expect(root.querySelectorAll(".card")).toHaveLength(1);
    expect(root.querySelector("#card-success-tick")).not.toBeNull();
    expect(root.querySelector("[data-replay-all]").textContent).toContain("(1)");

    app.destroy();
  });
});
