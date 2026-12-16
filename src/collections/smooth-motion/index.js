import "./smooth-motion.css";
import { buttonPressDesign } from "./buttonPress.js";
import { pullToRefreshDesign } from "./pullToRefresh.js";
import { rollingNumberDesign } from "./rollingNumber.js";
import { dragToReorderDesign } from "./dragToReorder.js";
import { cardExpandDesign } from "./cardExpand.js";
import { successTickDesign } from "./successTick.js";

export const smoothMotionCollection = {
  id: "smooth-motion",
  title: { vi: "01 · Chuyển động mượt", en: "01 · Smooth Motion" },
  description: {
    vi: "6 chi tiết vật lý, cử chỉ và nhịp độ giúp giao diện có cảm giác phản hồi tức thì.",
    en: "6 interactive physics, gesture & timing details — inspired by @motion_ui_interface.",
  },
  designs: [
    buttonPressDesign,
    pullToRefreshDesign,
    rollingNumberDesign,
    dragToReorderDesign,
    cardExpandDesign,
    successTickDesign,
  ],
};
