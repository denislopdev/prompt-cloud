import { t, categoryLabel, modeLabel, LANGS } from "./js/i18n.js";
import { loadJson, saveJson, loadFavorites, saveFavorites, loadSession, saveSession } from "./js/storage.js";
import { buildLibrary, tagsForView, recommendationsFor, contradictionsFor, categoriesForMode, searchLibrary, glassFamily } from "./js/library.js";
import { assembledPrompt, negativePrompt, PRESETS } from "./js/generator.js";
import { createVisualization } from "./js/visualization.js";

const TOGGLES_BY_MODE = {
  "text-to-image": ["preserveSubject", "noDistortion"],
  "text-to-video": ["noMorphing", "noFlickering", "noDistortion", "seamlessLoop"],
  "image-to-video": ["preserveSubject", "preserveFace", "preserveClothing", "preserveLogo", "noMorphing", "noFlickering", "noDistortion", "seamlessLoop"],
  "text-to-text": [],
  "image-editing": ["preserveSubject", "preserveFace", "preserveClothing", "preserveLogo", "noDistortion"],
};

const LEGACY_THEMES = new Set(["cyan", "amber", "violet", "emerald", "light", "dark"]);

const state = {
  lang: loadJson("lang", "en"),
  theme: loadJson("theme", "dark"),
  mode: "text-to-video",
  idea: "",
  detail: "detailed",
  category: "All",
  query: "",
  visual: "SPHERE",
  selected: [],
  toggles: {},
  customTags: loadJson("customTags", []),
  favorites: loadFavorites(),
  prompts: loadJson("prompts", []),
  history: loadJson("history", []),
  promptDirty: false,
  negativeDirty: false,
  autoRotate: loadJson("autoRotate", true),
  rotateSpeed: loadJson("rotateSpeed", 1),
};

if (!LANGS.includes(state.lang)) state.lang = "en";
if (!LEGACY_THEMES.has(state.theme)) state.theme = "dark";

const session = loadSession();
if (session && typeof session === "object") {
  state.mode = session.mode || state.mode;
  state.idea = session.idea || "";
  state.detail = session.detail || state.detail;
  state.category = session.category || "All";
  state.visual = session.visual || state.visual;
  state.selected = Array.isArray(session.selected) ? session.selected : [];
  state.toggles = session.toggles || {};
  if (typeof session.autoRotate === "boolean") state.autoRotate = session.autoRotate;
  if (session.rotateSpeed) state.rotateSpeed = session.rotateSpeed;
}

let library = buildLibrary(state.customTags);
state.selected = state.selected.filter((item) => item && library.byWord.has(item.word));

const undoStack = [];
const redoStack = [];
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const els = {
  app: document.getElementById("app"),
  cloud: document.getElementById("cloud"),
  searchOpen: document.getElementById("search-open"),
  menuOpen: document.getElementById("menu-open"),
  searchLayer: document.getElementById("search-layer"),
  search: document.getElementById("search"),
  searchClose: document.getElementById("search-close"),
  searchResults: document.getElementById("search-results"),
  searchCreate: document.getElementById("search-create"),
  categories: document.getElementById("categories"),
  menuLayer: document.getElementById("menu-layer"),
  collection: document.getElementById("collection"),
  track: document.getElementById("collection-track"),
  createPrompt: document.getElementById("create-prompt"),
  promptLayer: document.getElementById("prompt-layer"),
  promptWords: document.getElementById("prompt-words"),
  language: document.getElementById("language"),
  theme: document.getElementById("theme"),
  mode: document.getElementById("prompt-mode"),
  idea: document.getElementById("idea"),
  detail: document.getElementById("detail"),
  prompt: document.getElementById("prompt"),
  negative: document.getElementById("negative"),
  status: document.getElementById("status"),
  live: document.getElementById("live-status"),
  presets: document.getElementById("presets"),
  favoritesPanel: document.getElementById("favorites-panel"),
  promptsPanel: document.getElementById("prompts-panel"),
  historyPanel: document.getElementById("history-panel"),
  recommendations: document.getElementById("recommendations"),
  contradictions: document.getElementById("contradictions"),
  intensity: document.getElementById("intensity-list"),
  autoRotate: document.getElementById("auto-rotate"),
  rotateSpeed: document.getElementById("rotate-speed"),
  fly: document.getElementById("fly-layer"),
};

const viz = createVisualization(els.cloud, {
  onSelect: (word, rect) => selectFromCloud(word, rect),
  hubLabel: () => categoryLabel(state.lang, state.category),
  lookup: (word) => library.byWord.get(word),
});

function selectedWords() {
  return state.selected.map((item) => item.word);
}

function persist() {
  saveSession({
    mode: state.mode,
    idea: state.idea,
    detail: state.detail,
    category: state.category,
    visual: state.visual,
    selected: state.selected,
    toggles: state.toggles,
    autoRotate: state.autoRotate,
    rotateSpeed: state.rotateSpeed,
    prompt: els.prompt.value,
    negative: els.negative.value,
  });
}

function snapshot() {
  return JSON.stringify({
    mode: state.mode,
    idea: state.idea,
    detail: state.detail,
    selected: state.selected,
    toggles: state.toggles,
    prompt: els.prompt.value,
    negative: els.negative.value,
  });
}

function remember() {
  undoStack.push(snapshot());
  if (undoStack.length > 40) undoStack.shift();
  redoStack.length = 0;
}

function restoreSnapshot(raw) {
  const data = JSON.parse(raw);
  state.mode = data.mode;
  state.idea = data.idea;
  state.detail = data.detail;
  state.selected = data.selected;
  state.toggles = data.toggles || {};
  state.promptDirty = true;
  state.negativeDirty = true;
  syncControls();
  render();
  els.prompt.value = data.prompt || "";
  els.negative.value = data.negative || "";
  persist();
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "he" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(state.lang, node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(state.lang, node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(state.lang, node.dataset.i18nAria));
  });
  [...els.mode.options].forEach((option) => {
    option.textContent = modeLabel(state.lang, option.value);
  });
  document.title = "PromptSpace 3D";
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
}

function syncControls() {
  els.language.value = state.lang;
  els.theme.value = state.theme;
  els.mode.value = state.mode;
  els.idea.value = state.idea;
  els.detail.value = state.detail;
  els.autoRotate.checked = state.autoRotate;
  els.rotateSpeed.value = String(state.rotateSpeed);
  document.querySelectorAll("[data-toggle]").forEach((input) => {
    const key = input.dataset.toggle;
    input.checked = Boolean(state.toggles[key]);
    const allowed = TOGGLES_BY_MODE[state.mode] || [];
    input.closest("label").hidden = !allowed.includes(key);
  });
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === state.visual);
  });
}

function setStatus(key) {
  const text = t(state.lang, key);
  els.status.textContent = text;
  els.live.textContent = text;
}

function rebuildPrompt(force = false) {
  if (!state.promptDirty || force) els.prompt.value = assembledPrompt(state, library);
  if (!state.negativeDirty || force) els.negative.value = negativePrompt(state, library);
  if (force) {
    state.promptDirty = false;
    state.negativeDirty = false;
  }
}

function pushHistory() {
  const text = els.prompt.value.trim();
  if (!text) return;
  if (state.history[0] === text) return;
  state.history.unshift(text);
  state.history = state.history.slice(0, 30);
  saveJson("history", state.history);
}

function mixPool(tags) {
  const buckets = new Map();
  tags.forEach((tag) => {
    const key = tag.category || "Subject";
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(tag);
  });
  const lists = [...buckets.values()];
  const mixed = [];
  let index = 0;
  while (mixed.length < tags.length) {
    let added = false;
    lists.forEach((list) => {
      if (list[index]) {
        mixed.push(list[index]);
        added = true;
      }
    });
    if (!added) break;
    index += 1;
  }
  return mixed;
}

function currentPool() {
  const tags = tagsForView(library, { category: state.category, query: "" });
  return state.category === "All" ? mixPool(tags) : tags;
}

function renderCategories() {
  const names = categoriesForMode(library, state.mode);
  els.categories.innerHTML = "";
  names.forEach((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-btn" + (state.category === name ? " is-active" : "");
    button.textContent = categoryLabel(state.lang, name);
    button.addEventListener("click", () => {
      state.category = name;
      persist();
      renderCloud(true);
      renderCategories();
    });
    els.categories.appendChild(button);
  });
}

function renderCollection() {
  const has = state.selected.length > 0;
  els.collection.hidden = !has;
  requestAnimationFrame(() => els.collection.classList.toggle("is-on", has));
  els.track.innerHTML = "";
  state.selected.forEach((item, index) => {
    const tag = library.byWord.get(item.word);
    if (!tag) return;
    const chip = document.createElement("div");
    chip.className = "picked";
    chip.draggable = true;
    chip.dataset.index = String(index);
    chip.dataset.word = tag.word;
    chip.innerHTML = `<span></span><button type="button" aria-label="${t(state.lang, "remove")}">×</button>`;
    chip.querySelector("span").textContent = tag.label;
    chip.querySelector("button").addEventListener("click", () => removeWord(tag.word));
    chip.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", String(index));
    });
    chip.addEventListener("dragover", (event) => event.preventDefault());
    chip.addEventListener("drop", (event) => {
      event.preventDefault();
      const from = Number(event.dataTransfer.getData("text/plain"));
      reorder(from, index);
    });
    bindTouchReorder(chip, index);
    els.track.appendChild(chip);
  });
}

function bindTouchReorder(chip, index) {
  let startX = 0;
  let dragging = false;
  chip.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    startX = event.clientX;
    dragging = false;
  });
  chip.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
    if (Math.abs(event.clientX - startX) > 10) dragging = true;
  });
  chip.addEventListener("pointerup", (event) => {
    if (!dragging) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".picked");
    if (!target) return;
    reorder(index, Number(target.dataset.index));
  });
}

function reorder(from, to) {
  if (from === to || from < 0 || to < 0 || from >= state.selected.length || to >= state.selected.length) return;
  remember();
  const [item] = state.selected.splice(from, 1);
  state.selected.splice(to, 0, item);
  state.promptDirty = false;
  render();
}

function renderPromptWords() {
  els.promptWords.innerHTML = "";
  state.selected.forEach((item) => {
    const tag = library.byWord.get(item.word);
    if (!tag) return;
    const chip = document.createElement("span");
    chip.className = "word-chip";
    chip.textContent = tag.label;
    els.promptWords.appendChild(chip);
  });
}

function renderIntensity() {
  els.intensity.innerHTML = "";
  state.selected.forEach((item) => {
    const tag = library.byWord.get(item.word);
    if (!tag) return;
    const row = document.createElement("label");
    row.className = "intensity-row";
    row.innerHTML = `<span></span><input type="range" min="0" max="4" step="1" />`;
    row.querySelector("span").textContent = `${tag.label} · ${t(state.lang, "intensity")}`;
    const slider = row.querySelector("input");
    slider.value = String(item.strength);
    slider.addEventListener("change", () => {
      remember();
      item.strength = Number(slider.value);
      state.promptDirty = false;
      rebuildPrompt(true);
      persist();
      pushHistory();
    });
    const fav = document.createElement("button");
    fav.type = "button";
    fav.className = "ghost-btn";
    fav.textContent = state.favorites.includes(item.word) ? t(state.lang, "favorite") : t(state.lang, "favorite");
    fav.setAttribute("aria-pressed", state.favorites.includes(item.word) ? "true" : "false");
    fav.addEventListener("click", () => toggleFavorite(item.word));
    row.appendChild(fav);
    els.intensity.appendChild(row);
  });
}

function toggleFavorite(word) {
  if (state.favorites.includes(word)) state.favorites = state.favorites.filter((item) => item !== word);
  else state.favorites.push(word);
  saveFavorites(state.favorites);
  renderIntensity();
  renderDrawers();
}

function renderAdvice() {
  const words = selectedWords();
  const recs = recommendationsFor(words).filter((word) => library.byWord.has(word));
  els.recommendations.hidden = recs.length === 0;
  els.recommendations.innerHTML = "";
  recs.forEach((word) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = library.byWord.get(word).label;
    button.addEventListener("click", () => addWord(word));
    els.recommendations.appendChild(button);
  });
  const clashes = contradictionsFor(words);
  els.contradictions.hidden = clashes.length === 0;
  els.contradictions.textContent = clashes.length ? `${t(state.lang, "contradictions")}: ${clashes.join("; ")}` : "";
}

function fillDrawer(panel, items) {
  panel.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "status";
    empty.textContent = t(state.lang, "emptyLibrary");
    panel.appendChild(empty);
    return;
  }
  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "stack-row";
    const apply = document.createElement("button");
    apply.type = "button";
    apply.className = "ghost-btn";
    apply.textContent = item.title;
    apply.addEventListener("click", item.apply);
    row.appendChild(apply);
    if (item.remove) {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "icon-btn";
      del.setAttribute("aria-label", t(state.lang, "delete"));
      del.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>`;
      del.addEventListener("click", item.remove);
      row.appendChild(del);
    }
    panel.appendChild(row);
  });
}

function renderDrawers() {
  fillDrawer(els.favoritesPanel, state.favorites.map((word) => ({
    title: library.byWord.get(word)?.label || word,
    apply: () => addWord(word),
  })));
  fillDrawer(els.promptsPanel, state.prompts.map((item, index) => ({
    title: item.title,
    apply: () => {
      remember();
      state.idea = item.idea || "";
      state.mode = item.mode || state.mode;
      state.selected = item.selected || [];
      state.toggles = item.toggles || {};
      state.promptDirty = Boolean(item.prompt);
      syncControls();
      render();
      if (item.prompt) els.prompt.value = item.prompt;
      openPrompt();
    },
    remove: () => {
      state.prompts.splice(index, 1);
      saveJson("prompts", state.prompts);
      renderDrawers();
    },
  })));
  fillDrawer(els.historyPanel, state.history.map((text) => ({
    title: text.slice(0, 80),
    apply: () => {
      state.promptDirty = true;
      els.prompt.value = text;
      openPrompt();
    },
  })));
}

function renderPresets() {
  els.presets.innerHTML = "";
  Object.keys(PRESETS).forEach((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ghost-btn";
    button.textContent = name;
    button.addEventListener("click", () => {
      applyPreset(name);
      closeLayer("presets-layer");
    });
    els.presets.appendChild(button);
  });
}

function renderCloud(animate = false) {
  viz.setPool(currentPool(), new Set(selectedWords()), state.visual, { animate });
  applySearchFocus();
}

function render() {
  applyLanguage();
  applyTheme();
  syncControls();
  renderCategories();
  renderCollection();
  renderPromptWords();
  renderIntensity();
  renderAdvice();
  renderPresets();
  renderDrawers();
  renderCloud(false);
  rebuildPrompt();
  persist();
}

function flyBetween(from, to, label, family) {
  if (!from || !to || reduced) return Promise.resolve();
  return new Promise((resolve) => {
    const el = document.createElement("div");
    el.className = "fly-card";
    el.dataset.family = family || "subject";
    el.textContent = label;
    el.style.left = `${from.left}px`;
    el.style.top = `${from.top}px`;
    el.style.width = `${from.width}px`;
    el.style.height = `${from.height}px`;
    els.fly.appendChild(el);
    requestAnimationFrame(() => {
      el.style.left = `${to.left}px`;
      el.style.top = `${to.top}px`;
      el.style.width = `${Math.max(72, to.width)}px`;
      el.style.height = `${Math.max(36, to.height)}px`;
    });
    window.setTimeout(() => {
      el.remove();
      resolve();
    }, 600);
  });
}

async function selectFromCloud(word, rect) {
  if (state.selected.some((item) => item.word === word)) {
    removeWord(word);
    return;
  }
  await addWord(word, rect);
}

async function addWord(word, fromRect, record = true) {
  const tag = library.byWord.get(word);
  if (!tag) return;
  if (state.selected.some((item) => item.word === word)) return;
  if (record) remember();
  state.selected.push({ word, strength: 2 });
  state.promptDirty = false;
  state.negativeDirty = false;
  renderCollection();
  viz.setSelected(new Set(selectedWords()));
  rebuildPrompt();
  persist();
  pushHistory();
  const chip = els.track.querySelector(`[data-word="${CSS.escape(word)}"]`);
  const source = fromRect || viz.cardRect(word);
  if (chip && source) await flyBetween(source, chip.getBoundingClientRect(), tag.label, glassFamily(tag.category));
}

async function removeWord(word) {
  const index = state.selected.findIndex((item) => item.word === word);
  if (index < 0) return;
  remember();
  const chip = els.track.querySelector(`[data-word="${CSS.escape(word)}"]`);
  const from = chip?.getBoundingClientRect();
  const tag = library.byWord.get(word);
  state.selected.splice(index, 1);
  state.promptDirty = false;
  state.negativeDirty = false;
  const dest = viz.cardRect(word);
  renderCollection();
  viz.setSelected(new Set(selectedWords()));
  rebuildPrompt();
  persist();
  pushHistory();
  if (from && dest && tag) await flyBetween(from, dest, tag.label, glassFamily(tag.category));
}

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;
  remember();
  state.mode = preset.mode;
  state.idea = preset.idea;
  state.detail = "detailed";
  state.category = "All";
  state.toggles = { ...(preset.toggles || {}) };
  state.selected = preset.tags
    .filter((word) => library.byWord.has(word))
    .map((word) => ({ word, strength: 2 }));
  state.promptDirty = false;
  state.negativeDirty = false;
  syncControls();
  render();
  pushHistory();
}

function combination() {
  return {
    mode: state.mode,
    idea: state.idea,
    detail: state.detail,
    selected: state.selected,
    toggles: state.toggles,
    visual: state.visual,
  };
}

function applyCombination(data) {
  if (!data || typeof data !== "object") return false;
  state.mode = data.mode || state.mode;
  state.idea = data.idea || "";
  state.detail = data.detail || "detailed";
  state.selected = Array.isArray(data.selected) ? data.selected.filter((item) => item && library.byWord.has(item.word)) : [];
  state.toggles = data.toggles || {};
  state.visual = data.visual || state.visual;
  state.promptDirty = false;
  state.negativeDirty = false;
  return true;
}

function encodeShare(data) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function decodeShare(value) {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/");
  return JSON.parse(decodeURIComponent(escape(atob(padded))));
}

function download(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  setStatus("copied");
}

function openLayer(id) {
  document.getElementById(id).hidden = false;
  viz.setPaused(id === "prompt-layer");
}

function closeLayer(id) {
  const node = document.getElementById(id);
  if (node) node.hidden = true;
  if (id === "prompt-layer") viz.setPaused(false);
}

function closeAllLayers() {
  ["search-layer", "menu-layer", "shape-layer", "presets-layer", "favorites-layer", "prompts-layer", "history-layer", "settings-layer", "prompt-layer"].forEach((id) => {
    document.getElementById(id).hidden = true;
  });
  viz.setPaused(false);
  viz.setSearch(null);
  state.query = "";
  els.search.value = "";
}

function openSearch() {
  closeLayer("menu-layer");
  openLayer("search-layer");
  renderCategories();
  els.search.focus();
  renderSearchResults();
}

function openPrompt() {
  closeAllLayers();
  rebuildPrompt();
  renderPromptWords();
  renderIntensity();
  renderAdvice();
  openLayer("prompt-layer");
}

function applySearchFocus() {
  const query = state.query.trim();
  if (!query) {
    viz.setSearch(null);
    return;
  }
  const matches = new Set(searchLibrary(library, query, 40).map((tag) => tag.word));
  viz.setSearch(matches);
}

function renderSearchResults() {
  const query = els.search.value.trim();
  state.query = query;
  applySearchFocus();
  els.searchResults.innerHTML = "";
  const results = searchLibrary(library, query, 10);
  results.forEach((tag, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-hit" + (index === 0 ? " is-active" : "");
    button.textContent = tag.label;
    button.addEventListener("click", () => {
      addWord(tag.word, viz.cardRect(tag.word));
      closeAllLayers();
    });
    els.searchResults.appendChild(button);
  });
  const exact = query && library.byWord.has(query.toLowerCase());
  const showCreate = Boolean(query) && !exact;
  els.searchCreate.hidden = !showCreate;
  els.searchCreate.textContent = `${t(state.lang, "createWord")} “${query}”`;
}

function createCustom(word) {
  const key = word.trim().toLowerCase();
  if (!key) return;
  remember();
  if (!library.byWord.has(key)) {
    state.customTags.push({ word: key, category: state.category === "All" ? "Subject" : state.category });
    saveJson("customTags", state.customTags);
    library = buildLibrary(state.customTags);
  }
  addWord(key);
  closeAllLayers();
  render();
}

function surprise() {
  closeLayer("menu-layer");
  remember();
  const seeds = ["snow", "rain", "forest", "night", "cinematic", "portrait", "city"];
  const seed = seeds[Math.floor(Math.random() * seeds.length)];
  const picked = [];
  const add = (word) => {
    if (library.byWord.has(word) && !picked.includes(word)) picked.push(word);
  };
  add(seed);
  recommendationsFor([seed]).forEach(add);
  currentPool().forEach((tag) => {
    if (picked.length >= 7) return;
    if (Math.random() > 0.82) add(tag.word);
  });
  const count = 3 + Math.floor(Math.random() * 5);
  const words = picked.slice(0, Math.max(3, Math.min(7, count, picked.length)));
  viz.setSpinBoost(1.7);
  words.forEach((word, index) => {
    window.setTimeout(() => viz.highlight(word, true), 180 * index);
  });
  window.setTimeout(async () => {
    state.selected = [];
    renderCollection();
    for (const word of words) {
      viz.highlight(word, false);
      await addWord(word, viz.cardRect(word), false);
    }
    viz.setSpinBoost(1);
    viz.setSelected(new Set(selectedWords()));
  }, reduced ? 0 : 900);
}

function isTyping(target) {
  return target && (target.matches("input, textarea, select") || target.isContentEditable);
}

function bindSheetSwipe(layer) {
  const panel = layer.querySelector(".sheet, .prompt-window, .menu-panel, .search-panel");
  if (!panel) return;
  let startY = 0;
  panel.addEventListener("pointerdown", (event) => {
    startY = event.clientY;
  });
  panel.addEventListener("pointerup", (event) => {
    if (window.innerWidth > 760) return;
    if (event.clientY - startY > 80) {
      if (layer.id === "search-layer") {
        closeAllLayers();
      } else if (layer.id === "prompt-layer") {
        closeLayer("prompt-layer");
      } else {
        layer.hidden = true;
        viz.setPaused(false);
      }
    }
  });
}

function bind() {
  els.searchOpen.addEventListener("click", () => openSearch());
  els.searchClose.addEventListener("click", () => closeAllLayers());
  els.menuOpen.addEventListener("click", () => {
    const open = els.menuLayer.hidden;
    closeLayer("search-layer");
    els.menuLayer.hidden = !open;
  });
  document.getElementById("shape-open").addEventListener("click", () => {
    closeLayer("menu-layer");
    openLayer("shape-layer");
  });
  document.getElementById("presets-open").addEventListener("click", () => {
    closeLayer("menu-layer");
    renderPresets();
    openLayer("presets-layer");
  });
  document.getElementById("favorites-open").addEventListener("click", () => {
    closeLayer("menu-layer");
    renderDrawers();
    openLayer("favorites-layer");
  });
  document.getElementById("prompts-open").addEventListener("click", () => {
    closeLayer("menu-layer");
    renderDrawers();
    openLayer("prompts-layer");
  });
  document.getElementById("history-open").addEventListener("click", () => {
    closeLayer("menu-layer");
    renderDrawers();
    openLayer("history-layer");
  });
  document.getElementById("settings-open").addEventListener("click", () => {
    closeLayer("menu-layer");
    openLayer("settings-layer");
  });
  document.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => closeLayer(button.dataset.close));
  });
  document.querySelectorAll(".layer").forEach((layer) => {
    layer.addEventListener("click", (event) => {
      if (event.target === layer) {
        if (layer.id === "search-layer") closeAllLayers();
        else {
          layer.hidden = true;
          if (layer.id === "prompt-layer") viz.setPaused(false);
        }
      }
    });
    bindSheetSwipe(layer);
  });
  els.search.addEventListener("input", renderSearchResults);
  els.search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const first = els.searchResults.querySelector(".search-hit");
      if (first) first.click();
      else if (!els.searchCreate.hidden) createCustom(els.search.value);
    }
  });
  els.searchCreate.addEventListener("click", () => createCustom(els.search.value));
  els.createPrompt.addEventListener("click", () => openPrompt());
  document.getElementById("prompt-close").addEventListener("click", () => closeLayer("prompt-layer"));
  document.getElementById("collection-clear").addEventListener("click", () => {
    if (!state.selected.length) return;
    remember();
    state.selected = [];
    state.promptDirty = false;
    render();
  });
  document.getElementById("collection-undo").addEventListener("click", undo);
  document.getElementById("undo").addEventListener("click", undo);
  document.getElementById("redo").addEventListener("click", redo);
  document.getElementById("surprise").addEventListener("click", surprise);
  document.getElementById("visual-modes").addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (!button) return;
    state.visual = button.dataset.view;
    viz.morphTo(state.visual);
    persist();
    syncControls();
  });
  els.autoRotate.addEventListener("change", () => {
    state.autoRotate = els.autoRotate.checked;
    viz.setAutoRotate(state.autoRotate);
    saveJson("autoRotate", state.autoRotate);
    persist();
  });
  els.rotateSpeed.addEventListener("input", () => {
    state.rotateSpeed = Number(els.rotateSpeed.value);
    viz.setRotationSpeed(state.rotateSpeed);
    saveJson("rotateSpeed", state.rotateSpeed);
    persist();
  });
  document.getElementById("reset-view").addEventListener("click", () => {
    viz.resetView();
    closeLayer("menu-layer");
  });
  document.getElementById("fullscreen").addEventListener("click", async () => {
    closeLayer("menu-layer");
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  });
  els.language.addEventListener("change", () => {
    state.lang = els.language.value;
    saveJson("lang", state.lang);
    render();
  });
  els.theme.addEventListener("change", () => {
    state.theme = els.theme.value;
    saveJson("theme", state.theme);
    applyTheme();
  });
  els.mode.addEventListener("change", () => {
    remember();
    state.mode = els.mode.value;
    state.promptDirty = false;
    render();
  });
  els.detail.addEventListener("change", () => {
    remember();
    state.detail = els.detail.value;
    state.promptDirty = false;
    rebuildPrompt(true);
    persist();
    pushHistory();
  });
  els.idea.addEventListener("input", () => {
    state.idea = els.idea.value;
    state.promptDirty = false;
    rebuildPrompt(true);
    persist();
  });
  els.idea.addEventListener("change", () => {
    remember();
    pushHistory();
  });
  document.querySelectorAll("[data-toggle]").forEach((input) => {
    input.addEventListener("change", () => {
      remember();
      state.toggles[input.dataset.toggle] = input.checked;
      state.promptDirty = false;
      state.negativeDirty = false;
      rebuildPrompt(true);
      persist();
    });
  });
  els.prompt.addEventListener("input", () => {
    state.promptDirty = true;
    persist();
  });
  els.negative.addEventListener("input", () => {
    state.negativeDirty = true;
    persist();
  });
  document.getElementById("copy-prompt").addEventListener("click", () => copyText(els.prompt.value));
  document.getElementById("copy-negative").addEventListener("click", () => copyText(els.negative.value));
  document.getElementById("regenerate").addEventListener("click", () => {
    state.promptDirty = false;
    state.negativeDirty = false;
    rebuildPrompt(true);
    persist();
  });
  document.getElementById("save-prompt").addEventListener("click", () => {
    state.prompts.unshift({
      title: (state.idea || els.prompt.value).slice(0, 48) || "Prompt",
      idea: state.idea,
      mode: state.mode,
      selected: state.selected,
      toggles: state.toggles,
      prompt: els.prompt.value,
    });
    state.prompts = state.prompts.slice(0, 40);
    saveJson("prompts", state.prompts);
    renderDrawers();
    setStatus("saved");
  });
  document.getElementById("share").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#s=${encodeShare(combination())}`;
    history.replaceState(null, "", url);
    await copyText(url);
  });
  document.getElementById("export-txt").addEventListener("click", () => {
    download("promptspace.txt", `${els.prompt.value}\n\nNegative prompt:\n${els.negative.value}\n`, "text/plain");
  });
  document.getElementById("export-json").addEventListener("click", () => {
    download("promptspace.json", JSON.stringify({ ...combination(), prompt: els.prompt.value, negative: els.negative.value }, null, 2), "application/json");
  });
  document.getElementById("import-json").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      remember();
      if (!applyCombination(data)) throw new Error("bad");
      syncControls();
      render();
      if (data.prompt) {
        state.promptDirty = true;
        els.prompt.value = data.prompt;
      }
      setStatus("restored");
    } catch {
      setStatus("importFailed");
    }
    event.target.value = "";
  });
  document.addEventListener("pointerdown", (event) => {
    if (!els.menuLayer.hidden && !event.target.closest("#menu-layer, #menu-open")) {
      closeLayer("menu-layer");
    }
  });
  window.addEventListener("keydown", (event) => {
    const typing = isTyping(event.target);
    if (event.key === "Escape") {
      closeAllLayers();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearch();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      openPrompt();
      return;
    }
    if (typing) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && event.shiftKey) {
      event.preventDefault();
      redo();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      undo();
      return;
    }
    if (event.key === " " && (event.target === document.body || event.target === els.cloud || event.target === document.documentElement)) {
      event.preventDefault();
      state.autoRotate = !state.autoRotate;
      els.autoRotate.checked = state.autoRotate;
      viz.setAutoRotate(state.autoRotate);
      persist();
    }
    if (event.key.toLowerCase() === "f") {
      document.getElementById("fullscreen").click();
    }
    if (!typing && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && window.innerWidth >= 760) {
      event.preventDefault();
      openSearch();
      els.search.value = event.key;
      renderSearchResults();
    }
  });
  window.addEventListener("resize", () => renderCloud(false));
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
      document.documentElement.style.setProperty("--vvh", `${window.visualViewport.height}px`);
    });
  }
}

function undo() {
  if (!undoStack.length) return;
  redoStack.push(snapshot());
  restoreSnapshot(undoStack.pop());
}

function redo() {
  if (!redoStack.length) return;
  undoStack.push(snapshot());
  restoreSnapshot(redoStack.pop());
}

function restoreFromHash() {
  const match = location.hash.match(/s=([^&]+)/);
  if (!match) return;
  try {
    if (applyCombination(decodeShare(match[1]))) setStatus("restored");
  } catch {
    setStatus("importFailed");
  }
}

if (session?.prompt) {
  state.promptDirty = true;
}
if (session?.negative) {
  state.negativeDirty = true;
}

bind();
restoreFromHash();
viz.setAutoRotate(state.autoRotate);
viz.setRotationSpeed(state.rotateSpeed);
render();
if (session?.prompt) els.prompt.value = session.prompt;
if (session?.negative) els.negative.value = session.negative;
