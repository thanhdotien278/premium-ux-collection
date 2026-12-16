import "./more-smooth-details.css";
import { addToCartDesign } from "./addToCart.js";
import { submitMorphDesign } from "./submitMorph.js";
import { listLoadDesign } from "./listLoad.js";
import { swipeAwayDesign } from "./swipeAway.js";
import { cardFlipDesign } from "./cardFlip.js";
import { notificationBellDesign } from "./notificationBell.js";

export const moreSmoothDetailsCollection = {
  id: "more-smooth-details",
  title: { vi: "02 · Thêm chi tiết mượt", en: "02 · More Smooth Details" },
  description: {
    vi: "6 vi tương tác quay chậm: bay vòng cung, biến hình nút, lệch pha, vuốt nghiêng, lật 3D và rung chuông.",
    en: "6 more micro-interactions in slow-mo (arc, morph, stagger, swipe tilt, 3D flip, bell swing) — @motion_ui_interface.",
  },
  designs: [
    addToCartDesign,
    submitMorphDesign,
    listLoadDesign,
    swipeAwayDesign,
    cardFlipDesign,
    notificationBellDesign,
  ],
};
