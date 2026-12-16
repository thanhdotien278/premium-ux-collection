import "./banking-ux.css";
import { privacyMaskDesign } from "./privacyMask.js";
import { fourActionsDesign } from "./fourActions.js";
import { numberComparisonDesign } from "./numberComparison.js";
import { relativeDatesDesign } from "./relativeDates.js";
import { humanNamesDesign } from "./humanNames.js";
import { pendingStateDesign } from "./pendingState.js";

export const bankingUxCollection = {
  id: "banking-ux",
  title: { vi: "05 · UX App Ngân hàng", en: "05 · Banking App UX" },
  description: {
    vi: "6 chi tiết giúp ứng dụng tài chính trở nên an tâm, rõ ràng và dễ hiểu khi mở hàng ngày.",
    en: "6 details that make a banking app feel calm, clear, and safe to open.",
  },
  designs: [
    privacyMaskDesign,
    fourActionsDesign,
    numberComparisonDesign,
    relativeDatesDesign,
    humanNamesDesign,
    pendingStateDesign,
  ],
};
