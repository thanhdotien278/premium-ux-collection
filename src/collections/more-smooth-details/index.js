import "./more-smooth-details.css";
import { addToCartDesign } from "./addToCart.js";
import { submitMorphDesign } from "./submitMorph.js";
import { listLoadDesign } from "./listLoad.js";
import { swipeAwayDesign } from "./swipeAway.js";
import { cardFlipDesign } from "./cardFlip.js";
import { notificationBellDesign } from "./notificationBell.js";

export const moreSmoothDetailsCollection = {
  id: "more-smooth-details",
  title: "02 · More Smooth Details",
  description:
    "6 more micro-interactions in slow-mo (arc, morph, stagger, swipe tilt, 3D flip, bell swing) — @motion_ui_interface.",
  designs: [
    addToCartDesign,
    submitMorphDesign,
    listLoadDesign,
    swipeAwayDesign,
    cardFlipDesign,
    notificationBellDesign,
  ],
};
