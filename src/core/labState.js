export function createLabState(initial = {}) {
  const state = {
    slowFactor: 1, // 1 = 1x, 4 = 0.25x
    feel: "premium", // "premium" | "cheap"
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
