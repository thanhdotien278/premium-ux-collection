import { smoothMotionCollection } from "./smooth-motion/index.js";
import { moreSmoothDetailsCollection } from "./more-smooth-details/index.js";
import { oneFeelsRightCollection } from "./one-feels-right/index.js";
import { commandPaletteCollection } from "./command-palette/index.js";
import { bankingUxCollection } from "./banking-ux/index.js";
import { uxLawsCollection } from "./ux-laws/index.js";

/**
 * Central collection manifest — 36 interactive UX & Motion principles across 6 series.
 */
export const collections = [
  smoothMotionCollection,
  moreSmoothDetailsCollection,
  oneFeelsRightCollection,
  commandPaletteCollection,
  bankingUxCollection,
  uxLawsCollection,
];

function flattenText(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  return `${val.vi || ""} ${val.en || ""}`;
}

export function getAllTags(sourceCollections = collections) {
  const tags = new Set();
  for (const col of sourceCollections) {
    for (const design of col.designs) {
      for (const tag of design.tags || []) {
        tags.add(tag);
      }
    }
  }
  return Array.from(tags).sort((a, b) => a.localeCompare(b));
}

export function filterCollections(
  { activeCollection = "all", activeTag = "all", searchQuery = "" } = {},
  sourceCollections = collections,
) {
  const query = searchQuery.trim().toLowerCase();

  return sourceCollections
    .filter((col) => activeCollection === "all" || col.id === activeCollection)
    .map((col) => {
      const designs = col.designs.filter((design) => {
        const matchesTag =
          activeTag === "all" || (design.tags || []).includes(activeTag);
        if (!matchesTag) return false;
        if (!query) return true;

        const searchable = [
          flattenText(design.kicker),
          flattenText(design.titleHtml).replace(/<[^>]+>/g, ""),
          flattenText(design.hint),
          flattenText(design.explain),
          flattenText(design.specPill),
          ...(design.tags || []),
        ]
          .join(" ")
          .toLowerCase();

        return searchable.includes(query);
      });

      return { ...col, designs };
    })
    .filter((col) => col.designs.length > 0);
}
