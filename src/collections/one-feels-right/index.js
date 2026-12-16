import "./one-feels-right.css";
import { toggleSwitchDesign } from "./toggleSwitch.js";
import { likeButtonDesign } from "./likeButton.js";
import { spatialMenuDesign } from "./spatialMenu.js";
import { wrongPasswordDesign } from "./wrongPassword.js";
import { tabBarDesign } from "./tabBar.js";
import { deleteRowDesign } from "./deleteRow.js";

export const oneFeelsRightCollection = {
  id: "one-feels-right",
  title: { vi: "03 · Một đúng, một sai (A/B)", en: "03 · One Feels Right" },
  description: {
    vi: "6 cặp so sánh A/B: chuyển đổi Premium (mượt & có chủ đích) so với Cheap (giật & mất ngữ cảnh).",
    en: "6 A/B micro-interaction rounds comparing intentional motion vs cheap abrupt swaps.",
  },
  designs: [
    toggleSwitchDesign,
    likeButtonDesign,
    spatialMenuDesign,
    wrongPasswordDesign,
    tabBarDesign,
    deleteRowDesign,
  ],
};
