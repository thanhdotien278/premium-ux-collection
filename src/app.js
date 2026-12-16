import {
  collections as defaultCollections,
  filterCollections,
  getAllTags,
} from "./collections/registry.js";
import { createCardShell } from "./core/cardShell.js";
import { createLabState } from "./core/labState.js";
import { sleep } from "./core/motionMath.js";

export function mountApp(rootEl, sourceCollections = defaultCollections) {
  const totalDesigns = sourceCollections.reduce(
    (sum, col) => sum + col.designs.length,
    0,
  );
  const allTags = getAllTags(sourceCollections);
  const lab = createLabState();

  rootEl.innerHTML = `
    <div class="container">
      <header class="hero">
        <div class="eyebrow" data-eyebrow>${totalDesigns} Details · Interactive Design Lab</div>
        <h1>Why premium apps <span class="accent">feel smooth.</span></h1>
        <p>
          Premium apps aren't faster — they move better. Interact directly with each component below,
          compare <strong>Premium</strong> vs <strong>Cheap</strong> motion, and slow time down to <strong>0.25x</strong>
          to watch the physics curves trace in real time.
        </p>
      </header>

      <div class="collection-bar" aria-label="Filter collections and tags">
        <div class="collection-row">
          <div class="collection-tabs" data-collection-tabs>
            <button class="collection-tab active" type="button" data-collection="all">
              All Collections <span class="tab-count">${totalDesigns}</span>
            </button>
            ${sourceCollections
              .map(
                (col) => `
              <button class="collection-tab" type="button" data-collection="${col.id}">
                ${col.title} <span class="tab-count">${col.designs.length}</span>
              </button>
            `,
              )
              .join("")}
          </div>
          <div class="search-box">
            <input
              class="search-input"
              type="search"
              placeholder="Search patterns or tags..."
              aria-label="Search designs"
              data-search-input
            />
          </div>
        </div>
        <div class="tag-pills" data-tag-pills>
          <button class="tag-pill active" type="button" data-tag="all">All</button>
          ${allTags
            .map(
              (tag) =>
                `<button class="tag-pill" type="button" data-tag="${tag}">${tag}</button>`,
            )
            .join("")}
        </div>
      </div>

      <div class="toolbar" role="toolbar" aria-label="Motion playback controls">
        <div class="control-group">
          <span class="control-label">Speed</span>
          <div class="segmented" data-speed-toggle>
            <button class="seg-btn active" type="button" data-speed="1">1x Real-time</button>
            <button class="seg-btn" type="button" data-speed="4">0.25x Slow-Mo</button>
          </div>
        </div>

        <div class="control-group">
          <span class="control-label">Feel</span>
          <div class="segmented" data-feel-toggle>
            <button class="seg-btn active" type="button" data-feel="premium">Premium</button>
            <button class="seg-btn" type="button" data-feel="cheap">Cheap</button>
          </div>
        </div>

        <button class="btn-action" type="button" data-replay-all>▶ Replay All (${totalDesigns})</button>
      </div>

      <main class="collections-stack" data-collections-stack></main>

      <p class="footer-note">
        Inspired by <strong>@motion_ui_interface</strong> · Built as an extensible interactive design &amp; physics collection.
      </p>
    </div>
  `;

  const collectionTabsEl = rootEl.querySelector("[data-collection-tabs]");
  const searchInputEl = rootEl.querySelector("[data-search-input]");
  const tagPillsEl = rootEl.querySelector("[data-tag-pills]");
  const speedToggleEl = rootEl.querySelector("[data-speed-toggle]");
  const feelToggleEl = rootEl.querySelector("[data-feel-toggle]");
  const replayAllBtn = rootEl.querySelector("[data-replay-all]");
  const stackEl = rootEl.querySelector("[data-collections-stack]");

  let mountedCards = [];
  let replayAllToken = 0;

  function destroyMountedCards() {
    mountedCards.forEach((entry) => entry.destroy());
    mountedCards = [];
  }

  function syncSpeedBadges() {
    const isSlow = lab.value.slowFactor === 4;
    mountedCards.forEach(({ speedBadge }) => {
      speedBadge.textContent = isSlow ? "SLOW-MO ¼x" : "1x";
      speedBadge.classList.toggle("slow", isSlow);
    });
  }

  function renderCollections() {
    destroyMountedCards();
    const visibleCollections = filterCollections(lab.value, sourceCollections);
    const visibleCount = visibleCollections.reduce(
      (sum, col) => sum + col.designs.length,
      0,
    );
    replayAllBtn.textContent = `▶ Replay All (${visibleCount})`;

    stackEl.innerHTML = "";
    if (!visibleCollections.length) {
      stackEl.innerHTML = `
        <div class="empty-state">
          No designs match your current filter. Try clearing the search or selecting another tag.
        </div>
      `;
      return;
    }

    for (const col of visibleCollections) {
      const sectionWrap = document.createElement("section");
      sectionWrap.className = "collection-section";
      sectionWrap.dataset.collectionId = col.id;
      sectionWrap.innerHTML = `
        <div class="collection-section-header">
          <h2 class="collection-section-title">${col.title}</h2>
          <p class="collection-section-desc">${col.description}</p>
        </div>
        <div class="grid"></div>
      `;

      const gridEl = sectionWrap.querySelector(".grid");
      col.designs.forEach((design, idx) => {
        const shell = createCardShell(design, {
          stepIndex: idx,
          totalSteps: col.designs.length,
          slowFactor: lab.value.slowFactor,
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

  const onCollectionClick = (e) => {
    const btn = e.target.closest("[data-collection]");
    if (!btn) return;
    lab.setCollection(btn.dataset.collection);
    collectionTabsEl
      .querySelectorAll(".collection-tab")
      .forEach((b) => b.classList.toggle("active", b === btn));
  };

  const onTagClick = (e) => {
    const btn = e.target.closest("[data-tag]");
    if (!btn) return;
    lab.setTag(btn.dataset.tag);
    tagPillsEl
      .querySelectorAll(".tag-pill")
      .forEach((b) => b.classList.toggle("active", b === btn));
  };

  const onSearchInput = (e) => {
    lab.setSearchQuery(e.target.value);
  };

  const onSpeedClick = (e) => {
    const btn = e.target.closest("[data-speed]");
    if (!btn) return;
    lab.setSlowFactor(Number(btn.dataset.speed));
    speedToggleEl
      .querySelectorAll(".seg-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
  };

  const onFeelClick = (e) => {
    const btn = e.target.closest("[data-feel]");
    if (!btn) return;
    const feel = btn.dataset.feel;
    lab.setFeel(feel);
    feelToggleEl.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.remove("active", "active-cheap");
      if (b === btn) {
        b.classList.add(feel === "cheap" ? "active-cheap" : "active");
      }
    });
  };

  const onReplayAll = async () => {
    const token = ++replayAllToken;
    for (const card of [...mountedCards]) {
      if (token !== replayAllToken) return;
      card.replay();
      await sleep(380 * lab.value.slowFactor);
    }
  };

  collectionTabsEl.addEventListener("click", onCollectionClick);
  tagPillsEl.addEventListener("click", onTagClick);
  searchInputEl.addEventListener("input", onSearchInput);
  speedToggleEl.addEventListener("click", onSpeedClick);
  feelToggleEl.addEventListener("click", onFeelClick);
  replayAllBtn.addEventListener("click", onReplayAll);

  const unsubscribe = lab.subscribe((_, key) => {
    if (key === "slowFactor") {
      syncSpeedBadges();
    } else if (key === "feel") {
      mountedCards.forEach((c) => c.refreshCurve?.());
    } else {
      renderCollections();
    }
  });

  renderCollections();

  return {
    lab,
    destroy() {
      replayAllToken++;
      unsubscribe();
      destroyMountedCards();
      collectionTabsEl.removeEventListener("click", onCollectionClick);
      tagPillsEl.removeEventListener("click", onTagClick);
      searchInputEl.removeEventListener("input", onSearchInput);
      speedToggleEl.removeEventListener("click", onSpeedClick);
      feelToggleEl.removeEventListener("click", onFeelClick);
      replayAllBtn.removeEventListener("click", onReplayAll);
    },
  };
}
