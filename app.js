import { t, categoryLabel, modeLabel, LANGS } from "./js/i18n.js";
import { loadJson, saveJson, loadFavorites, saveFavorites } from "./js/storage.js";
import { buildLibrary, tagsForView, pageOf, recommendationsFor, contradictionsFor, categoriesForMode } from "./js/library.js";
import { assembledPrompt, negativePrompt, PRESETS } from "./js/generator.js";
import { createVisualization } from "./js/visualization.js";

const TOGGLES_BY_MODE = {
  "text-to-image": ["preserveSubject", "noDistortion"],
  "text-to-video": ["noMorphing", "noFlickering", "noDistortion", "seamlessLoop"],
  "image-to-video": ["preserveSubject", "preserveFace", "preserveClothing", "preserveLogo", "noMorphing", "noFlickering", "noDistortion", "seamlessLoop"],
  "text-to-text": [],
  "image-editing": ["preserveSubject", "preserveFace", "preserveClothing", "preserveLogo", "noDistortion"],
};

const state = {
  lang: loadJson("lang", "en"),
  theme: loadJson("theme", "cyan"),
  mode: "text-to-video",
  idea: "",
  detail: "detailed",
  category: "All",
  query: "",
  page: 0,
  visual: "SPHERE",
  selected: [],
  toggles: {},
  customTags: loadJson("customTags", []),
  favorites: loadFavorites(),
  prompts: loadJson("prompts", []),
  history: loadJson("history", []),
  promptDirty: false,
  negativeDirty: false,
};

if (!LANGS.includes(state.lang)) state.lang = "en";

let library = buildLibrary(state.customTags);
const undoStack = [];
const redoStack = [];

const els = {
  language: document.getElementById("language"),
  theme: document.getElementById("theme"),
  mode: document.getElementById("prompt-mode"),
  idea: document.getElementById("idea"),
  detail: document.getElementById("detail"),
  search: document.getElementById("search"),
  customForm: document.getElementById("custom-form"),
  customTag: document.getElementById("custom-tag"),
  categories: document.getElementById("categories"),
  cloud: document.getElementById("cloud"),
  pageLabel: document.getElementById("page-label"),
  selected: document.getElementById("selected-list"),
  empty: document.getElementById("selected-empty"),
  recommendations: document.getElementById("recommendations"),
  contradictions: document.getElementById("contradictions"),
  prompt: document.getElementById("prompt"),
  negative: document.getElementById("negative"),
  status: document.getElementById("status"),
  tooltip: document.getElementById("tooltip"),
  presets: document.getElementById("presets"),
  favoritesPanel: document.getElementById("favorites-panel"),
  promptsPanel: document.getElementById("prompts-panel"),
  historyPanel: document.getElementById("history-panel"),
  stage: document.getElementById("stage"),
};

const viz = createVisualization(els.cloud, {
  onSelect: (word) => toggleTag(word),
  onHover: showTooltip,
});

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
}

function pageSize() {
  return window.innerWidth < 640 ? 6 : window.innerWidth < 760 ? 8 : 12;
}

function selectedWords() {
  return state.selected.map((item) => item.word);
}

function visiblePage() {
  const items = tagsForView(library, { category: state.category, query: state.query });
  return pageOf(items, state.page, pageSize());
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
  els.status.textContent = t(state.lang, key);
}

function showTooltip(tag, event) {
  if (!tag) {
    els.tooltip.hidden = true;
    return;
  }
  els.tooltip.hidden = false;
  els.tooltip.innerHTML = `<strong></strong><span class="tip-meaning"></span><span class="tip-example"></span>`;
  els.tooltip.querySelector("strong").textContent = tag.label;
  els.tooltip.querySelector(".tip-meaning").textContent = `${t(state.lang, "meaning")}: ${tag.meaning}`;
  els.tooltip.querySelector(".tip-example").textContent = `${t(state.lang, "example")}: ${tag.example}`;
  const pane = els.stage.getBoundingClientRect();
  const x = Math.min(pane.width - 240, Math.max(12, (event?.clientX || pane.left + 24) - pane.left + 12));
  const y = Math.min(pane.height - 120, Math.max(12, (event?.clientY || pane.top + 24) - pane.top + 12));
  els.tooltip.style.left = `${x}px`;
  els.tooltip.style.top = `${y}px`;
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
      state.page = 0;
      render();
    });
    els.categories.appendChild(button);
  });
}

function renderSelected() {
  els.selected.innerHTML = "";
  els.empty.hidden = state.selected.length > 0;
  state.selected.forEach((item) => {
    const tag = library.byWord.get(item.word);
    if (!tag) return;
    const li = document.createElement("li");
    li.className = "selected-item";
    li.innerHTML = `
      <div class="selected-head">
        <strong></strong>
        <button type="button" class="icon-btn fav-btn"></button>
        <button type="button" class="icon-btn remove-btn"></button>
      </div>
      <label class="intensity-row">
        <span></span>
        <input type="range" min="0" max="4" step="1" />
      </label>`;
    li.querySelector("strong").textContent = tag.label;
    li.querySelector(".intensity-row span").textContent = t(state.lang, "intensity");
    const slider = li.querySelector("input");
    slider.value = String(item.strength);
    slider.setAttribute("aria-label", `${t(state.lang, "intensity")} ${tag.label}`);
    slider.addEventListener("change", () => {
      remember();
      item.strength = Number(slider.value);
      state.promptDirty = false;
      render();
      pushHistory();
    });
    const fav = li.querySelector(".fav-btn");
    fav.textContent = state.favorites.includes(item.word) ? "♥" : "♡";
    fav.setAttribute("aria-label", t(state.lang, "favorite"));
    fav.addEventListener("click", () => {
      if (state.favorites.includes(item.word)) state.favorites = state.favorites.filter((word) => word !== item.word);
      else state.favorites.push(item.word);
      saveFavorites(state.favorites);
      renderSelected();
    });
    const remove = li.querySelector(".remove-btn");
    remove.textContent = "×";
    remove.setAttribute("aria-label", t(state.lang, "remove"));
    remove.addEventListener("click", () => toggleTag(item.word));
    els.selected.appendChild(li);
  });
}

function renderAdvice() {
  const words = selectedWords();
  const recs = recommendationsFor(words).filter((word) => library.byWord.has(word));
  els.recommendations.hidden = recs.length === 0;
  els.recommendations.innerHTML = "";
  if (recs.length) {
    const label = document.createElement("span");
    label.className = "chip-label";
    label.textContent = t(state.lang, "recommendations");
    els.recommendations.appendChild(label);
    recs.forEach((word) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.textContent = library.byWord.get(word).label;
      button.addEventListener("click", () => toggleTag(word));
      els.recommendations.appendChild(button);
    });
  }
  const clashes = contradictionsFor(words);
  els.contradictions.hidden = clashes.length === 0;
  els.contradictions.textContent = clashes.length ? `${t(state.lang, "contradictions")}: ${clashes.join("; ")}` : "";
}

function renderDrawers() {
  fillDrawer(els.favoritesPanel, state.favorites.map((word) => ({ title: word, apply: () => toggleTag(word) })));
  fillDrawer(els.promptsPanel, state.prompts.map((item, index) => ({
    title: item.title,
    apply: () => {
      remember();
      state.idea = item.idea || "";
      state.mode = item.mode || state.mode;
      state.selected = item.selected || [];
      state.toggles = item.toggles || {};
      state.promptDirty = false;
      syncControls();
      render();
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
    },
  })));
}

function fillDrawer(panel, items) {
  panel.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = t(state.lang, "emptyLibrary");
    panel.appendChild(empty);
    return;
  }
  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "drawer-row";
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
      del.textContent = "×";
      del.setAttribute("aria-label", t(state.lang, "delete"));
      del.addEventListener("click", item.remove);
      row.appendChild(del);
    }
    panel.appendChild(row);
  });
}

function renderPresets() {
  els.presets.innerHTML = "";
  Object.keys(PRESETS).forEach((name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = name;
    button.addEventListener("click", () => applyPreset(name));
    els.presets.appendChild(button);
  });
}

function renderCloud() {
  const page = visiblePage();
  state.page = page.page;
  els.pageLabel.textContent = `${page.page + 1} / ${page.pages}`;
  const selected = new Set(selectedWords());
  viz.setCards(page.items, selected, categoryLabel(state.lang, state.category), state.visual);
  if (!page.items.length) els.pageLabel.textContent = t(state.lang, "noResults");
}

function render() {
  applyLanguage();
  applyTheme();
  syncControls();
  renderCategories();
  renderSelected();
  renderAdvice();
  renderPresets();
  renderDrawers();
  renderCloud();
  rebuildPrompt();
}

function toggleTag(word) {
  const tag = library.byWord.get(word);
  if (!tag) return;
  remember();
  const index = state.selected.findIndex((item) => item.word === word);
  if (index >= 0) state.selected.splice(index, 1);
  else state.selected.push({ word, strength: 2 });
  state.promptDirty = false;
  state.negativeDirty = false;
  render();
  pushHistory();
}

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;
  remember();
  state.mode = preset.mode;
  state.idea = preset.idea;
  state.detail = "detailed";
  state.category = "All";
  state.page = 0;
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

function bind() {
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
    state.page = 0;
    state.promptDirty = false;
    render();
  });
  els.detail.addEventListener("change", () => {
    remember();
    state.detail = els.detail.value;
    state.promptDirty = false;
    rebuildPrompt(true);
    pushHistory();
  });
  els.idea.addEventListener("input", () => {
    state.idea = els.idea.value;
    state.promptDirty = false;
    rebuildPrompt(true);
  });
  els.idea.addEventListener("change", () => {
    remember();
    pushHistory();
  });
  els.search.addEventListener("input", () => {
    state.query = els.search.value;
    state.page = 0;
    renderCloud();
  });
  els.customForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const word = els.customTag.value.trim().toLowerCase();
    if (!word) return;
    remember();
    if (!library.byWord.has(word)) {
      state.customTags.push({ word, category: state.category === "All" ? "Subject" : state.category });
      saveJson("customTags", state.customTags);
      library = buildLibrary(state.customTags);
    }
    els.customTag.value = "";
    state.query = word;
    els.search.value = word;
    state.page = 0;
    if (!state.selected.some((item) => item.word === word)) state.selected.push({ word, strength: 2 });
    state.promptDirty = false;
    render();
  });
  document.getElementById("prev-page").addEventListener("click", () => {
    state.page = Math.max(0, state.page - 1);
    renderCloud();
  });
  document.getElementById("next-page").addEventListener("click", () => {
    state.page += 1;
    renderCloud();
  });
  document.getElementById("visual-modes").addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (!button) return;
    state.visual = button.dataset.view;
    viz.setMode(state.visual);
    syncControls();
    renderCloud();
  });
  const auto = document.getElementById("auto-rotate");
  auto.addEventListener("click", () => {
    const on = !auto.classList.contains("is-on");
    auto.classList.toggle("is-on", on);
    viz.setAutoRotate(on);
  });
  document.getElementById("reset-view").addEventListener("click", () => viz.resetView());
  document.getElementById("fullscreen").addEventListener("click", async () => {
    if (!document.fullscreenElement) await els.stage.requestFullscreen?.();
    else await document.exitFullscreen?.();
  });
  document.querySelectorAll("[data-toggle]").forEach((input) => {
    input.addEventListener("change", () => {
      remember();
      state.toggles[input.dataset.toggle] = input.checked;
      state.promptDirty = false;
      state.negativeDirty = false;
      rebuildPrompt(true);
    });
  });
  els.prompt.addEventListener("input", () => {
    state.promptDirty = true;
  });
  els.negative.addEventListener("input", () => {
    state.negativeDirty = true;
  });
  document.getElementById("copy-prompt").addEventListener("click", () => copyText(els.prompt.value));
  document.getElementById("copy-negative").addEventListener("click", () => copyText(els.negative.value));
  document.getElementById("surprise").addEventListener("click", () => {
    const names = Object.keys(PRESETS);
    applyPreset(names[Math.floor(Math.random() * names.length)]);
  });
  document.getElementById("undo").addEventListener("click", () => {
    if (!undoStack.length) return;
    redoStack.push(snapshot());
    restoreSnapshot(undoStack.pop());
  });
  document.getElementById("redo").addEventListener("click", () => {
    if (!redoStack.length) return;
    undoStack.push(snapshot());
    restoreSnapshot(redoStack.pop());
  });
  document.getElementById("favorites-toggle").addEventListener("click", () => {
    els.favoritesPanel.hidden = !els.favoritesPanel.hidden;
  });
  document.getElementById("prompts-toggle").addEventListener("click", () => {
    els.promptsPanel.hidden = !els.promptsPanel.hidden;
  });
  document.getElementById("history-toggle").addEventListener("click", () => {
    els.historyPanel.hidden = !els.historyPanel.hidden;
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
  window.addEventListener("resize", () => renderCloud());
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

bind();
restoreFromHash();
render();
