import {
  collections as defaultCollections,
  filterCollections,
  getAllTags,
} from "./collections/registry.js";
import { createCardShell } from "./core/cardShell.js";
import { getTagLabel, getUiText, pickText } from "./core/i18n.js";
import { createLabState } from "./core/labState.js";
import { sleep } from "./core/motionMath.js";

export function mountApp(rootEl, sourceCollections = defaultCollections) {
  const totalDesigns = sourceCollections.reduce(
    (sum, col) => sum + col.designs.length,
    0,
  );
  const allTags = getAllTags(sourceCollections);
  const lab = createLabState();

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    rootEl.setAttribute("data-theme", theme);
  }

  let mountedCards = [];
  let replayAllToken = 0;

  function destroyMountedCards() {
    mountedCards.forEach((entry) => entry.destroy());
    mountedCards = [];
  }

  function renderScaffold() {
    const { lang, theme, slowFactor, feel, activeCollection, activeTag, searchQuery } =
      lab.value;
    const ui = getUiText(lang);

    rootEl.innerHTML = `
      <div class="container">
        <header class="hero">
          <div class="eyebrow" data-eyebrow>${totalDesigns} ${ui.eyebrowSuffix}</div>
          <h1>${ui.heroTitle}</h1>
          <p>${ui.heroSubtitle}</p>
        </header>

        <div class="collection-bar" aria-label="Filter collections and tags">
          <div class="collection-row">
            <div class="collection-tabs" data-collection-tabs>
              <button class="collection-tab ${activeCollection === "all" ? "active" : ""}" type="button" data-collection="all">
                ${ui.allCollections} <span class="tab-count">${totalDesigns}</span>
              </button>
              ${sourceCollections
                .map(
                  (col) => `
                <button class="collection-tab ${activeCollection === col.id ? "active" : ""}" type="button" data-collection="${col.id}">
                  ${pickText(col.title, lang)} <span class="tab-count">${col.designs.length}</span>
                </button>
              `,
                )
                .join("")}
            </div>
            <div class="search-box">
              <input
                class="search-input"
                type="search"
                value="${searchQuery.replace(/"/g, "&quot;")}"
                placeholder="${ui.searchPlaceholder}"
                aria-label="Search designs"
                data-search-input
              />
            </div>
          </div>
          <div class="tag-pills" data-tag-pills>
            <button class="tag-pill ${activeTag === "all" ? "active" : ""}" type="button" data-tag="all">${ui.allTags}</button>
            ${allTags
              .map(
                (tag) =>
                  `<button class="tag-pill ${activeTag === tag ? "active" : ""}" type="button" data-tag="${tag}">${getTagLabel(tag, lang)}</button>`,
              )
              .join("")}
          </div>
        </div>

        <div class="toolbar" role="toolbar" aria-label="Motion playback controls">
          <div class="control-group">
            <span class="control-label">${ui.speedLabel}</span>
            <div class="segmented" data-speed-toggle>
              <button class="seg-btn ${slowFactor === 1 ? "active" : ""}" type="button" data-speed="1">${ui.speed1x}</button>
              <button class="seg-btn ${slowFactor === 4 ? "active" : ""}" type="button" data-speed="4">${ui.speedSlow}</button>
            </div>
          </div>

          <div class="control-group">
            <span class="control-label">${ui.feelLabel}</span>
            <div class="segmented" data-feel-toggle>
              <button class="seg-btn ${feel === "premium" ? "active" : ""}" type="button" data-feel="premium">${ui.feelPremium}</button>
              <button class="seg-btn ${feel === "cheap" ? "active-cheap" : ""}" type="button" data-feel="cheap">${ui.feelCheap}</button>
            </div>
          </div>

          <div class="control-group">
            <span class="control-label">${ui.langLabel}</span>
            <div class="segmented" data-lang-toggle>
              <button class="seg-btn ${lang === "vi" ? "active" : ""}" type="button" data-lang="vi">VI</button>
              <button class="seg-btn ${lang === "en" ? "active" : ""}" type="button" data-lang="en">EN</button>
            </div>
          </div>

          <div class="control-group">
            <span class="control-label">${ui.themeLabel}</span>
            <div class="segmented" data-theme-toggle>
              <button class="seg-btn ${theme === "dark" ? "active" : ""}" type="button" data-theme-choice="dark">☾ ${ui.themeDark}</button>
              <button class="seg-btn ${theme === "light" ? "active" : ""}" type="button" data-theme-choice="light">☀ ${ui.themeLight}</button>
            </div>
          </div>

          <button class="btn-action" type="button" data-replay-all>${ui.replayAll} (${totalDesigns})</button>
        </div>

        <main class="collections-stack" data-collections-stack></main>

        <p class="footer-note">${ui.footerNote}</p>
      </div>
    `;
  }

  function syncSpeedBadges() {
    const ui = getUiText(lab.value.lang);
    const isSlow = lab.value.slowFactor === 4;
    mountedCards.forEach(({ speedBadge }) => {
      speedBadge.textContent = isSlow ? ui.slowBadge : "1x";
      speedBadge.classList.toggle("slow", isSlow);
    });
  }

  function renderCollections() {
    destroyMountedCards();
    const { lang, slowFactor } = lab.value;
    const ui = getUiText(lang);
    const replayAllBtn = rootEl.querySelector("[data-replay-all]");
    const stackEl = rootEl.querySelector("[data-collections-stack]");

    const visibleCollections = filterCollections(lab.value, sourceCollections);
    const visibleCount = visibleCollections.reduce(
      (sum, col) => sum + col.designs.length,
      0,
    );
    replayAllBtn.textContent = `${ui.replayAll} (${visibleCount})`;

    stackEl.innerHTML = "";
    if (!visibleCollections.length) {
      stackEl.innerHTML = `<div class="empty-state">${ui.emptyState}</div>`;
      return;
    }

    for (const col of visibleCollections) {
      const sectionWrap = document.createElement("section");
      sectionWrap.className = "collection-section";
      sectionWrap.dataset.collectionId = col.id;
      sectionWrap.innerHTML = `
        <div class="collection-section-header">
          <h2 class="collection-section-title">${pickText(col.title, lang)}</h2>
          <p class="collection-section-desc">${pickText(col.description, lang)}</p>
        </div>
        <div class="grid"></div>
      `;

      const gridEl = sectionWrap.querySelector(".grid");
      col.designs.forEach((design, idx) => {
        const shell = createCardShell(design, {
          stepIndex: idx,
          totalSteps: col.designs.length,
          slowFactor,
          lang,
        });
        gridEl.appendChild(shell.cardEl);

        const controller = design.mount({
          stageEl: shell.stageEl,
          svgEl: shell.svgEl,
          lab,
        });

        const onReplayClick = () => controller.replay();
        shell.replayBtn.addEventListener("click", onReplayClick);

        mountedCards.push({
          id: design.id,
          speedBadge: shell.speedBadge,
          replay: controller.replay,
          refreshCurve: controller.refreshCurve,
          destroy: () => {
            shell.replayBtn.removeEventListener("click", onReplayClick);
            controller.destroy?.();
          },
        });
      });

      stackEl.appendChild(sectionWrap);
    }
  }

  const onRootClick = async (e) => {
    const colBtn = e.target.closest("[data-collection]");
    if (colBtn) {
      lab.setCollection(colBtn.dataset.collection);
      rootEl
        .querySelectorAll("[data-collection]")
        .forEach((b) => b.classList.toggle("active", b === colBtn));
      return;
    }

    const tagBtn = e.target.closest("[data-tag]");
    if (tagBtn) {
      lab.setTag(tagBtn.dataset.tag);
      rootEl
        .querySelectorAll("[data-tag]")
        .forEach((b) => b.classList.toggle("active", b === tagBtn));
      return;
    }

    const speedBtn = e.target.closest("[data-speed]");
    if (speedBtn) {
      lab.setSlowFactor(Number(speedBtn.dataset.speed));
      rootEl
        .querySelectorAll("[data-speed]")
        .forEach((b) => b.classList.toggle("active", b === speedBtn));
      return;
    }

    const feelBtn = e.target.closest("[data-feel]");
    if (feelBtn) {
      const feel = feelBtn.dataset.feel;
      lab.setFeel(feel);
      rootEl.querySelectorAll("[data-feel]").forEach((b) => {
        b.classList.remove("active", "active-cheap");
        if (b === feelBtn) {
          b.classList.add(feel === "cheap" ? "active-cheap" : "active");
        }
      });
      return;
    }

    const langBtn = e.target.closest("[data-lang]");
    if (langBtn) {
      lab.setLang(langBtn.dataset.lang);
      return;
    }

    const themeBtn = e.target.closest("[data-theme-choice]");
    if (themeBtn) {
      const nextTheme = themeBtn.dataset.themeChoice;
      lab.setTheme(nextTheme);
      rootEl
        .querySelectorAll("[data-theme-choice]")
        .forEach((b) => b.classList.toggle("active", b === themeBtn));
      return;
    }

    const replayAllBtn = e.target.closest("[data-replay-all]");
    if (replayAllBtn) {
      const token = ++replayAllToken;
      for (const card of [...mountedCards]) {
        if (token !== replayAllToken) return;
        card.replay();
        await sleep(380 * lab.value.slowFactor);
      }
    }
  };

  const onRootInput = (e) => {
    if (e.target.matches("[data-search-input]")) {
      lab.setSearchQuery(e.target.value);
    }
  };

  rootEl.addEventListener("click", onRootClick);
  rootEl.addEventListener("input", onRootInput);

  const unsubscribe = lab.subscribe((_, key) => {
    if (key === "slowFactor") {
      syncSpeedBadges();
    } else if (key === "feel") {
      mountedCards.forEach((c) => c.refreshCurve?.());
    } else if (key === "theme") {
      applyTheme(lab.value.theme);
    } else if (key === "lang") {
      destroyMountedCards();
      renderScaffold();
      renderCollections();
    } else {
      renderCollections();
    }
  });

  applyTheme(lab.value.theme);
  renderScaffold();
  renderCollections();

  return {
    lab,
    destroy() {
      replayAllToken++;
      unsubscribe();
      destroyMountedCards();
      rootEl.removeEventListener("click", onRootClick);
      rootEl.removeEventListener("input", onRootInput);
    },
  };
}
