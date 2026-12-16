import "./ux-laws.css";
import { jakobsLawDesign } from "./jakobsLaw.js";
import { steeringLawDesign } from "./steeringLaw.js";
import { pragnanzDesign } from "./pragnanz.js";
import { workingMemoryDesign } from "./workingMemory.js";
import { activeUserDesign } from "./activeUser.js";
import { defaultEffectDesign } from "./defaultEffect.js";

export const uxLawsCollection = {
  id: "ux-laws",
  title: { vi: "06 · 6 Quy luật UX", en: "06 · Six UX Laws" },
  description: {
    vi: "6 quy luật tâm lý học nhận thức thường bị app bỏ quên: Jakob, Steering, Prägnanz, Trí nhớ, Active User, Default Effect.",
    en: "6 cognitive UX laws tested side-by-side: Jakob, Steering, Prägnanz, Working Memory, Active User, Default Effect.",
  },
  designs: [
    jakobsLawDesign,
    steeringLawDesign,
    pragnanzDesign,
    workingMemoryDesign,
    activeUserDesign,
    defaultEffectDesign,
  ],
};
