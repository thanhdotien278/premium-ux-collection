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
    expect(gestureOnly).toHaveLength(2);
    expect(gestureOnly[0].designs.map((d) => d.id)).toEqual([
      "pull-to-refresh",
      "drag-to-reorder",
    ]);
    expect(gestureOnly[1].designs.map((d) => d.id)).toEqual(["swipe-away"]);

    const searchLisbon = filterCollections({ searchQuery: "lisbon" });
    expect(searchLisbon).toHaveLength(1);
    expect(searchLisbon[0].designs.map((d) => d.id)).toEqual(["card-expand"]);
  });
});

describe("Interactive Design Lab app", () => {
  it("renders all 12 motion cards across 2 collections and responds to controls", () => {
    const root = document.createElement("div");
    const app = mountApp(root);

    expect(root.querySelectorAll(".card")).toHaveLength(12);
    expect(root.querySelector("[data-replay-all]").textContent).toContain("(12)");

    // Filter to collection 02
    root.querySelector('[data-collection="more-smooth-details"]').click();
    expect(root.querySelectorAll(".card")).toHaveLength(6);
    expect(root.querySelector("#card-notification-bell")).not.toBeNull();

    // Reset to all collections and toggle 0.25x Slow-Mo
    root.querySelector('[data-collection="all"]').click();
    root.querySelector('[data-speed="4"]').click();
    const badges = [...root.querySelectorAll("[data-speed-badge]")];
    expect(badges.every((b) => b.textContent === "SLOW-MO ¼x")).toBe(true);

    // Toggle Cheap feel
    root.querySelector('[data-feel="cheap"]').click();
    const curves = [...root.querySelectorAll(".graph-curve")];
    expect(curves.length).toBeGreaterThan(0);
    expect(curves.every((c) => c.classList.contains("cheap"))).toBe(true);

    // Cheap Add to Cart increments badge immediately
    const cartBtn = root.querySelector("#card-add-to-cart .cart-add-btn");
    const cartBadge = root.querySelector("#card-add-to-cart .cart-badge");
    expect(cartBadge.textContent).toBe("2");
    cartBtn.click();
    expect(cartBadge.textContent).toBe("3");

    // Filter by SVG tag (1 in collection 01 + 1 in collection 02)
    root.querySelector('[data-tag="SVG"]').click();
    expect(root.querySelectorAll(".card")).toHaveLength(2);
    expect(root.querySelector("#card-success-tick")).not.toBeNull();
    expect(root.querySelector("#card-notification-bell")).not.toBeNull();
    expect(root.querySelector("[data-replay-all]").textContent).toContain("(2)");

    app.destroy();
  });
});
