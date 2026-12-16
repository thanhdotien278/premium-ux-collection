import { smoothMotionCollection } from "./smooth-motion/index.js";
import { moreSmoothDetailsCollection } from "./more-smooth-details/index.js";

/**
 * Add future collections here. Each collection appears automatically
 * in the collection tabs, tag filters, and replay controls.
 */
export const collections = [
  smoothMotionCollection,
  moreSmoothDetailsCollection,
];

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
          design.kicker,
          design.titleHtml.replace(/<[^>]+>/g, ""),
          design.hint,
          design.specPill,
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
