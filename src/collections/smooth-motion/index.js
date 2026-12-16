import "./smooth-motion.css";
import { buttonPressDesign } from "./buttonPress.js";
import { pullToRefreshDesign } from "./pullToRefresh.js";
import { rollingNumberDesign } from "./rollingNumber.js";
import { dragToReorderDesign } from "./dragToReorder.js";
import { cardExpandDesign } from "./cardExpand.js";
import { successTickDesign } from "./successTick.js";

export const smoothMotionCollection = {
  id: "smooth-motion",
  title: "01 · Smooth Motion",
  description: "6 interactive physics, gesture & timing details — inspired by @motion_ui_interface.",
  designs: [
    buttonPressDesign,
    pullToRefreshDesign,
    rollingNumberDesign,
    dragToReorderDesign,
    cardExpandDesign,
    successTickDesign,
  ],
};
