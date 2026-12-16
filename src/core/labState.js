function safeReadStorage(key, fallback) {
  try {
    return window.localStorage?.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key, val) {
  try {
    window.localStorage?.setItem(key, val);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function createLabState(initial = {}) {
  const state = {
    slowFactor: 1, // 1 = 1x, 4 = 0.25x
    feel: "premium", // "premium" | "cheap"
    lang: safeReadStorage("pux_lang", "vi"), // "vi" | "en"
    theme: safeReadStorage("pux_theme", "dark"), // "dark" | "light"
    activeCollection: "all",
    activeTag: "all",
    searchQuery: "",
    ...initial,
  };

  const listeners = new Set();

  function notify(changedKey) {
    listeners.forEach((fn) => fn(state, changedKey));
  }

  return {
    get value() {
      return state;
    },
    setSlowFactor(slowFactor) {
      if (state.slowFactor === slowFactor) return;
      state.slowFactor = slowFactor;
      notify("slowFactor");
    },
    setFeel(feel) {
      if (state.feel === feel) return;
      state.feel = feel;
      notify("feel");
    },
    setLang(lang) {
      if (state.lang === lang) return;
      state.lang = lang;
      safeWriteStorage("pux_lang", lang);
      notify("lang");
    },
    setTheme(theme) {
      if (state.theme === theme) return;
      state.theme = theme;
      safeWriteStorage("pux_theme", theme);
      notify("theme");
    },
    setCollection(collectionId) {
      if (state.activeCollection === collectionId) return;
      state.activeCollection = collectionId;
      notify("activeCollection");
    },
    setTag(tag) {
      if (state.activeTag === tag) return;
      state.activeTag = tag;
      notify("activeTag");
    },
    setSearchQuery(query) {
      if (state.searchQuery === query) return;
      state.searchQuery = query;
      notify("searchQuery");
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
