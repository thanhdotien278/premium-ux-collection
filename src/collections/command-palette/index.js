import "./command-palette.css";
import { hierarchyDesign } from "./hierarchy.js";
import { groupingDesign } from "./grouping.js";
import { matchHighlightDesign } from "./matchHighlight.js";
import { focusTargetDesign } from "./focusTarget.js";
import { shortcutsHintDesign } from "./shortcutsHint.js";
import { paletteMotionDesign } from "./paletteMotion.js";

export const commandPaletteCollection = {
  id: "command-palette",
  title: { vi: "04 · Bảng lệnh ⌘K", en: "04 · Command Palette ⌘K" },
  description: {
    vi: "6 quyết định thiết kế giúp bảng tìm kiếm ⌘K cho cảm giác phản hồi tức thì.",
    en: "Same results, 6 design decisions that make a ⌘K command palette feel instant.",
  },
  designs: [
    hierarchyDesign,
    groupingDesign,
    matchHighlightDesign,
    focusTargetDesign,
    shortcutsHintDesign,
    paletteMotionDesign,
  ],
};
