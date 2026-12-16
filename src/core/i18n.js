export const UI_STRINGS = {
  vi: {
    eyebrowSuffix: "Chi tiết · Phòng Lab UX Tương tác",
    heroTitle: 'Vì sao app xịn <span class="accent">lướt mượt.</span>',
    heroSubtitle:
      "App cao cấp không hẳn chạy nhanh hơn — chúng <strong>chuyển động có chủ đích</strong>. Hãy tương tác trực tiếp bên dưới, so sánh <strong>Premium</strong> với <strong>Cheap</strong>, hoặc bật <strong>0.25x</strong> để soi từng đường cong.",
    allCollections: "Tất cả bộ sưu tập",
    allTags: "Tất cả",
    searchPlaceholder: "Tìm hiệu ứng, quy luật, tag...",
    speedLabel: "Tốc độ",
    speed1x: "1x Thực",
    speedSlow: "0.25x Chậm",
    feelLabel: "Cảm giác",
    feelPremium: "Premium",
    feelCheap: "Cheap",
    replayAll: "▶ Chạy lại",
    replayBtn: "↻ Xem lại",
    slowBadge: "CHẬM ¼x",
    explainLabel: "Vì sao hiệu quả",
    langLabel: "Ngôn ngữ",
    themeLabel: "Giao diện",
    themeDark: "Tối",
    themeLight: "Sáng",
    emptyState:
      "Không tìm thấy mẫu thiết kế nào khớp bộ lọc. Hãy thử xóa từ khóa hoặc chọn tag khác.",
    footerNote:
      "Tổng hợp từ <strong>@motion_ui_interface</strong> · Bộ sưu tập tương tác giải thích cơ chế UX &amp; Motion.",
  },
  en: {
    eyebrowSuffix: "Details · Interactive UX Lab",
    heroTitle: 'Why premium apps <span class="accent">feel smooth.</span>',
    heroSubtitle:
      "Premium apps aren't faster — they <strong>move with intent</strong>. Interact directly with each component below, compare <strong>Premium</strong> vs <strong>Cheap</strong>, and slow time to <strong>0.25x</strong> to watch the curves trace live.",
    allCollections: "All Collections",
    allTags: "All",
    searchPlaceholder: "Search patterns, laws, tags...",
    speedLabel: "Speed",
    speed1x: "1x Real-time",
    speedSlow: "0.25x Slow-Mo",
    feelLabel: "Feel",
    feelPremium: "Premium",
    feelCheap: "Cheap",
    replayAll: "▶ Replay All",
    replayBtn: "↻ Replay",
    slowBadge: "SLOW-MO ¼x",
    explainLabel: "Why it works",
    langLabel: "Lang",
    themeLabel: "Theme",
    themeDark: "Dark",
    themeLight: "Light",
    emptyState:
      "No designs match your current filter. Try clearing the search or selecting another tag.",
    footerNote:
      "Inspired by <strong>@motion_ui_interface</strong> · Interactive UX &amp; Motion principles collection.",
  },
};

export const TAG_LABELS = {
  "Micro-interaction": { vi: "Vi tương tác", en: "Micro-interaction" },
  "Spring Physics": { vi: "Lò xo vật lý", en: "Spring Physics" },
  Gesture: { vi: "Cử chỉ", en: "Gesture" },
  Physics: { vi: "Vật lý", en: "Physics" },
  Stagger: { vi: "Lệch pha", en: "Stagger" },
  Layout: { vi: "Bố cục", en: "Layout" },
  Easing: { vi: "Gia tốc", en: "Easing" },
  SVG: { vi: "SVG", en: "SVG" },
  Morph: { vi: "Biến hình", en: "Morph" },
  "3D & Depth": { vi: "3D & Chiều sâu", en: "3D & Depth" },
  "A/B Choice": { vi: "So sánh A/B", en: "A/B Choice" },
  "Search UX": { vi: "Tìm kiếm ⌘K", en: "Search UX" },
  "Fintech UX": { vi: "Fintech UX", en: "Fintech UX" },
  "UX Laws": { vi: "Quy luật UX", en: "UX Laws" },
};

export function pickText(value, lang = "vi") {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return value[lang] ?? value.en ?? value.vi ?? "";
}

export function getTagLabel(tag, lang = "vi") {
  const entry = TAG_LABELS[tag];
  return entry ? pickText(entry, lang) : tag;
}

export function getUiText(lang = "vi") {
  return UI_STRINGS[lang] || UI_STRINGS.vi;
}
