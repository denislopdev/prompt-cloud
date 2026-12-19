import * as THREE from "three";
import { CSS3DRenderer, CSS3DSprite } from "three/addons/renderers/CSS3DRenderer.js";

const TAGS = [
  tag("sun", "Sets warm daylight and a clear sky.", [
    "A faint warmth barely touches the scene.",
    "Soft sunlight rests on the subject.",
    "Warm daylight shapes a clear day.",
    "Strong sunlight floods the frame.",
    "Harsh, brilliant sun dominates the shot.",
  ]),
  tag("snow", "Adds snow around the scene and in the air.", [
    "A few flakes drift through the air.",
    "Light snow dusts the ground.",
    "Snow lies around the scene.",
    "Heavy snow covers the landscape.",
    "Deep snow swallows the ground and fills the air.",
  ]),
  tag("winter", "Moves the scene into winter.", [
    "A faint winter chill touches the air.",
    "The day leans toward winter.",
    "The season reads clearly as winter.",
    "A hard winter holds the landscape.",
    "Deep winter locks the entire scene in cold.",
  ]),
  tag("wind", "Adds moving air across the scene.", [
    "The air barely stirs.",
    "A light wind moves loose fabric.",
    "Wind travels through the frame.",
    "Strong wind drives the scene.",
    "Violent wind tears across everything in view.",
  ]),
  tag("fog", "Adds haze and muted distance.", [
    "A faint haze barely touches the distance.",
    "A light fog softens the far edges.",
    "Fog hangs in the scene.",
    "Dense fog closes in around the subject.",
    "The frame is filled with very heavy fog.",
  ]),
  tag("autumn", "Turns the scene toward autumn.", [
    "A hint of autumn color appears.",
    "The day leans into early autumn.",
    "Autumn settles over the landscape.",
    "Rich autumn color fills the frame.",
    "Late autumn saturates every surface.",
  ]),
  tag("rain", "Adds rain and wet surfaces.", [
    "A few drops mark the air.",
    "Light rain dampens the scene.",
    "Rain falls through the frame.",
    "Heavy rain soaks the landscape.",
    "A downpour overwhelms the shot.",
  ]),
  tag("leaves", "Uses foliage as scene texture.", [
    "A few leaves rest in the foreground.",
    "Leaves gather at the edges.",
    "Fallen leaves cover the ground.",
    "Falling leaves fill the air.",
    "A storm of falling leaves surrounds the subject.",
  ]),
  tag("sunset", "Uses a low warm sun and long shadows.", [
    "A faint warm glow touches the horizon.",
    "Soft sunset light warms the edges.",
    "Sunset light stretches across the scene.",
    "A vivid sunset dominates the sky.",
    "A blazing sunset floods the entire frame.",
  ]),
  tag("storm", "Adds a heavy sky and unsettled weather.", [
    "The sky darkens only slightly.",
    "Unsettled weather gathers at the horizon.",
    "Bad weather moves through the scene.",
    "A strong storm closes in.",
    "A violent storm overwhelms the frame.",
  ]),
  mk("night", "Dark hours and sparse light."),
  mk("dawn", "First light and long cold shadows."),
  mk("spring", "Meltwater and fresh green."),
  mk("summer", "Bright light and saturated color."),
  mk("forest", "Trees, needles, and depth of woods."),
  mk("sea", "A water horizon and salt air."),
  mk("mountains", "Ridges and a high horizon."),
  mk("city", "Streets, facades, and urban rhythm."),
  mk("street", "Sidewalk, signs, and passersby."),
  mk("fire", "Warm living light of flame."),
  mk("ice", "A shining crust and cold gleam."),
  mk("moon", "Cold night light."),
  mk("stars", "Clear sky and point light."),
  mk("clouds", "Soft sky and changing light."),
  mk("river", "Current and reflections on water."),
  mk("field", "Open space and a low horizon."),
  mk("desert", "Sand, heat, and an empty horizon."),
  mk("twilight", "The blue hour between day and night."),
  mk("noon", "High sun and short shadows."),
  mk("morning", "Fresh light at the start of day."),
  mk("evening", "Soft light at the end of day."),
  mk("silence", "Little motion and a calm rhythm."),
  mk("crowd", "Many people and a lively background."),
  mk("speed", "Fast motion of camera or subject."),
  mk("macro", "A large detail and shallow depth."),
  mk("portrait", "A person as the main subject."),
  mk("landscape", "Space matters more than the figure."),
  mk("neon", "Colored artificial light."),
  mk("pastel", "A soft muted palette."),
  mk("contrast", "A sharp split of light and shadow."),
  mk("smoke", "Translucent clouds in the air."),
  mk("steam", "Warm vapor over a surface."),
  mk("dust", "Particles hanging in light beams."),
  mk("flowers", "Color and living detail."),
  mk("grass", "Low green in the foreground."),
  mk("sand", "Loose earth texture."),
  mk("stones", "A hard uneven surface."),
  mk("glass", "Reflections and transparent planes."),
  mk("metal", "Cold shine and hard highlights."),
  mk("wood", "Warm wood texture."),
  mk("water", "Highlights and a moving surface."),
  mk("wave", "Rhythm of water and shore motion."),
  mk("birds", "Living motion in the sky."),
  mk("horse", "An animal as the scene direction."),
  mk("car", "Vehicle and road."),
  mk("train", "Rails and long motion."),
  mk("bridge", "A crossing over space."),
  mk("castle", "Stone, towers, and an old silhouette."),
  mk("market", "Stalls, color, and noise."),
  mk("cafe", "Tables and a warm interior."),
  mk("window", "A frame of light and a view out."),
  mk("door", "A threshold between places."),
  mk("stairs", "Steps and vertical rhythm."),
  mk("roof", "Height and the city from above."),
  mk("balcony", "The edge of a house and a view out."),
  mk("beach", "Sand by the water."),
  mk("island", "Land surrounded by water."),
  mk("waterfall", "Falling water and spray."),
  mk("cave", "Stone and low light."),
  mk("path", "A narrow way through space."),
  mk("frost", "Rime, cold, and sharp air."),
  mk("rime", "A white crust on surfaces."),
  mk("blizzard", "Snow and wind together."),
  mk("heat", "Haze and heavy light."),
  mk("light", "A clear source of illumination."),
  mk("shadow", "Dark planes and depth."),
  mk("highlight", "A short bright glint."),
  mk("silhouette", "A figure against the light."),
  mk("motion", "Camera or subject does not stay still."),
  mk("calm", "Slow rhythm and steadiness."),
  mk("close", "The subject fills almost the whole frame."),
  mk("wide", "Lots of space around the subject."),
  mk("above", "A view from height."),
  mk("side", "A side angle."),
  mk("mist", "Thin moisture softening the air."),
  mk("drizzle", "Fine rain and damp surfaces."),
  mk("thunder", "A storm voice over the scene."),
  mk("hail", "Hard ice falling through the air."),
  mk("meadow", "Open grass and wild growth."),
  mk("harbor", "Boats, water, and a working shore."),
  mk("alley", "A narrow passage between walls."),
  mk("lantern", "A small warm pool of light."),
  mk("candle", "A close, flickering flame."),
  mk("ruins", "Broken stone and abandoned structure."),
  mk("garden", "Cultivated plants and quiet paths."),
  mk("orchard", "Fruit trees in ordered rows."),
  mk("cliff", "A sheer drop and open air."),
  mk("canyon", "Deep rock walls and a winding floor."),
  mk("valley", "Low land held between slopes."),
  mk("embers", "Glowing remains of a fire."),
  mk("ash", "Fine gray residue in the air."),
  mk("silk", "Soft cloth with a quiet sheen."),
  mk("velvet", "Deep fabric with heavy light."),
  mk("mirror", "A reflective surface and doubled space."),
  mk("overcast", "A flat gray sky with even light."),
  mk("thunderhead", "A towering storm cloud."),
  mk("puddle", "Standing water and reflections."),
  mk("mud", "Wet earth and heavy tracks."),
  mk("pine", "Dark needles and forest scent."),
  mk("birch", "Pale bark and light leaves."),
  mk("cabin", "A small wooden shelter."),
  mk("lighthouse", "A coastal tower and guiding light."),
  mk("ferry", "A boat crossing open water."),
  mk("bicycle", "A light vehicle and street motion."),
  mk("umbrella", "Shelter against rain."),
  mk("scarf", "Cloth moving in cold air."),
  mk("boots", "Footsteps on wet or snowy ground."),
  mk("horizon", "The far line where land meets sky."),
];

const CATEGORIES = [
  { name: "All", words: null },
  {
    name: "Weather",
    words: ["sun", "snow", "wind", "fog", "rain", "storm", "clouds", "mist", "drizzle", "thunder", "hail", "frost", "rime", "blizzard", "heat", "overcast", "thunderhead", "ice"],
  },
  { name: "Seasons", words: ["winter", "autumn", "spring", "summer", "leaves"] },
  { name: "Time", words: ["sunset", "night", "dawn", "twilight", "noon", "morning", "evening"] },
  {
    name: "Nature",
    words: ["forest", "sea", "mountains", "river", "field", "desert", "flowers", "grass", "sand", "stones", "water", "wave", "birds", "horse", "beach", "island", "waterfall", "cave", "path", "meadow", "garden", "orchard", "cliff", "canyon", "valley", "pine", "birch", "horizon"],
  },
  {
    name: "Places",
    words: ["city", "street", "car", "train", "bridge", "castle", "market", "cafe", "window", "door", "stairs", "roof", "balcony", "alley", "ruins", "cabin", "harbor", "lighthouse", "ferry", "bicycle", "crowd"],
  },
  {
    name: "Light",
    words: ["fire", "moon", "stars", "neon", "light", "shadow", "highlight", "silhouette", "lantern", "candle", "embers", "ash", "contrast", "pastel", "smoke", "steam", "dust"],
  },
  {
    name: "Camera",
    words: ["silence", "speed", "macro", "portrait", "landscape", "glass", "metal", "wood", "motion", "calm", "close", "wide", "above", "side"],
  },
  { name: "Objects", words: ["silk", "velvet", "mirror", "umbrella", "scarf", "boots", "mud", "puddle"] },
];

const RELATED = {
  autumn: ["sunset", "storm", "leaves", "wind", "rain"],
  winter: ["snow", "frost", "wind", "ice", "silence"],
  sun: ["summer", "noon", "light", "heat"],
  snow: ["winter", "frost", "wind", "blizzard"],
  fog: ["mist", "dawn", "silence", "overcast"],
  rain: ["drizzle", "puddle", "umbrella", "storm", "overcast"],
  wind: ["leaves", "clouds", "motion", "scarf"],
  night: ["moon", "stars", "neon", "silence"],
  sea: ["wave", "beach", "horizon", "harbor"],
  forest: ["pine", "path", "mist", "leaves"],
  city: ["street", "neon", "crowd", "rain"],
  storm: ["rain", "wind", "thunder", "clouds"],
  sunset: ["autumn", "clouds", "silhouette", "evening"],
  leaves: ["autumn", "wind", "forest", "rain"],
};

const FEATURED = new Set(["sun", "snow", "winter", "autumn", "fog"]);
const FAVORITES_KEY = "prompt-cloud-favorites";

function tag(word, explain, sentences) {
  return { word, explain, sentences };
}

function mk(word, explain) {
  return {
    word,
    explain,
    sentences: [
      `There is only a faint suggestion of ${word}.`,
      `A light presence of ${word} stays in the background.`,
      `${capitalize(word)} is clearly present in the scene.`,
      `${capitalize(word)} strongly shapes the shot.`,
      `The shot is dominated by intense ${word}.`,
    ],
  };
}

const MODE_OPEN = {
  video: "Create a cinematic video.",
  image: "Create a polished still image.",
  text: "Write a vivid descriptive passage.",
};

const state = {
  mode: "video",
  stages: [],
  favorites: loadFavorites(),
  clusterWord: null,
  favoritesOpen: false,
  category: "All",
};

const cloudEl = document.getElementById("cloud");
const stagesEl = document.getElementById("stages");
const emptyEl = document.getElementById("stages-empty");
const promptEl = document.getElementById("prompt");
const copyBtn = document.getElementById("copy-prompt");
const leadEl = document.getElementById("panel-lead");
const favoritesToggle = document.getElementById("favorites-toggle");
const favoritesPanel = document.getElementById("favorites-panel");
const favoritesList = document.getElementById("favorites-list");
const favoritesEmpty = document.getElementById("favorites-empty");
const categoriesEl = document.getElementById("categories");

const tagByWord = new Map(TAGS.map((item) => [item.word, item]));
const sprites = [];

let camera;
let scene;
let renderer;
let group;
let width = 1;
let height = 1;
let sphereRadius = 280;
let focusTween = null;

const pointer = {
  id: null,
  startX: 0,
  startY: 0,
  lastX: 0,
  lastY: 0,
  lastT: 0,
  dragging: false,
  targetWord: null,
};

const spin = {
  x: 0.08,
  y: 0.18,
  vx: 0,
  vy: 0,
};

const DRAG_THRESHOLD = 8;
const _world = new THREE.Vector3();
const _target = new THREE.Vector3();

initCloud();
bindUi();
renderPanel();
animate();

function initCloud() {
  const rect = cloudEl.getBoundingClientRect();
  width = Math.max(1, rect.width);
  height = Math.max(1, rect.height);

  camera = new THREE.PerspectiveCamera(38, width / height, 1, 4000);

  scene = new THREE.Scene();
  group = new THREE.Group();
  scene.add(group);

  TAGS.forEach((item) => {
    const el = document.createElement("div");
    el.className = "tag";
    el.dataset.word = item.word;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", item.word);

    const label = document.createElement("span");
    label.className = "tag-label";
    label.textContent = item.word;

    el.appendChild(label);

    const sprite = new CSS3DSprite(el);
    group.add(sprite);
    sprites.push({
      tag: item,
      sprite,
      el,
      label,
      home: new THREE.Vector3(),
      target: new THREE.Vector3(),
    });
  });

  renderCategories();
  layoutSphere();

  renderer = new CSS3DRenderer();
  renderer.setSize(width, height);
  cloudEl.appendChild(renderer.domElement);

  window.addEventListener("resize", onResize);
  cloudEl.addEventListener("pointerdown", onPointerDown);
  cloudEl.addEventListener("pointerdown", (event) => event.preventDefault());
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
}

function onResize() {
  const rect = cloudEl.getBoundingClientRect();
  width = Math.max(1, rect.width);
  height = Math.max(1, rect.height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  layoutSphere();
}

function onPointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  pointer.id = event.pointerId;
  pointer.startX = event.clientX;
  pointer.startY = event.clientY;
  pointer.lastX = event.clientX;
  pointer.lastY = event.clientY;
  pointer.lastT = performance.now();
  pointer.dragging = false;
  pointer.targetWord = wordFromEvent(event);
  focusTween = null;
  spin.vx = 0;
  spin.vy = 0;
  cloudEl.classList.add("is-dragging");
  try {
    cloudEl.setPointerCapture(event.pointerId);
  } catch {
    /* capture is optional */
  }
}

function onPointerMove(event) {
  if (pointer.id !== event.pointerId) return;
  const dx = event.clientX - pointer.startX;
  const dy = event.clientY - pointer.startY;
  if (!pointer.dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
    pointer.dragging = true;
  }
  if (!pointer.dragging) return;

  const now = performance.now();
  const dt = Math.max(8, now - pointer.lastT);
  const mx = event.clientX - pointer.lastX;
  const my = event.clientY - pointer.lastY;
  spin.y += mx * 0.005;
  spin.x += my * 0.005;
  spin.x = clamp(spin.x, -1.15, 1.15);
  spin.vy = (mx * 0.005) / (dt / 16);
  spin.vx = (my * 0.005) / (dt / 16);
  pointer.lastX = event.clientX;
  pointer.lastY = event.clientY;
  pointer.lastT = now;
}

function onPointerUp(event) {
  if (pointer.id !== event.pointerId) return;
  const wasDrag = pointer.dragging;
  const word = pointer.targetWord;
  pointer.id = null;
  pointer.dragging = false;
  pointer.targetWord = null;
  cloudEl.classList.remove("is-dragging");
  try {
    cloudEl.releasePointerCapture(event.pointerId);
  } catch {
    /* already released */
  }

  if (wasDrag) {
    spin.vx = clamp(spin.vx, -0.08, 0.08);
    spin.vy = clamp(spin.vy, -0.08, 0.08);
    return;
  }

  spin.vx = 0;
  spin.vy = 0;
  if (word) selectTag(word);
}

function wordFromEvent(event) {
  const node = event.target instanceof Element ? event.target.closest(".tag") : null;
  return node ? node.dataset.word : null;
}

function selectTag(word) {
  if (state.stages.some((stage) => stage.word === word)) return;
  state.stages.push({ word, connected: true, strength: 2 });
  state.clusterWord = word;
  syncTagMarks();
  layoutSphere();
  renderPanel();
  const item = sprites.find((sprite) => sprite.tag.word === word);
  if (item) {
    item.sprite.getWorldPosition(_world);
    if (_world.z < sphereRadius * 0.12) bringSelectedToFront();
  }
}

function removeTag(word) {
  state.stages = state.stages.filter((stage) => stage.word !== word);
  if (state.clusterWord === word) {
    state.clusterWord = state.stages.length ? state.stages[state.stages.length - 1].word : null;
  }
  syncTagMarks();
  layoutSphere();
  renderPanel();
}

function toggleConnect(word) {
  const stage = state.stages.find((item) => item.word === word);
  if (!stage) return;
  stage.connected = !stage.connected;
  syncTagMarks();
  renderPanel();
}

function setStrength(word, value) {
  const stage = state.stages.find((item) => item.word === word);
  if (!stage) return;
  stage.strength = clamp(Number(value), 0, 4);
  const phrase = stagesEl.querySelector(`.stage[data-word="${cssEscape(word)}"] .stage-fragment`);
  if (phrase) phrase.textContent = sentenceFor(stage);
  refreshPrompt();
}

function moveStage(word, delta) {
  const index = state.stages.findIndex((stage) => stage.word === word);
  const next = index + delta;
  if (index < 0 || next < 0 || next >= state.stages.length) return;
  const [item] = state.stages.splice(index, 1);
  state.stages.splice(next, 0, item);
  renderPanel();
}

function reorderStage(fromWord, toWord) {
  if (fromWord === toWord) return;
  const from = state.stages.findIndex((stage) => stage.word === fromWord);
  const to = state.stages.findIndex((stage) => stage.word === toWord);
  if (from < 0 || to < 0) return;
  const [item] = state.stages.splice(from, 1);
  state.stages.splice(to, 0, item);
  renderPanel();
}

function toggleFavorite(word) {
  if (!state.stages.some((stage) => stage.word === word)) return;
  if (state.favorites.has(word)) state.favorites.delete(word);
  else state.favorites.add(word);
  saveFavorites();
  renderPanel();
}

function loadFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return new Set(Array.isArray(raw) ? raw.filter((item) => typeof item === "string") : []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...state.favorites]));
}

function syncTagMarks() {
  const selected = new Map(state.stages.map((stage) => [stage.word, stage]));
  sprites.forEach(({ tag: item, el }) => {
    const stage = selected.get(item.word);
    el.classList.toggle("is-selected", Boolean(stage));
    el.classList.toggle("is-disconnected", Boolean(stage && !stage.connected));
    el.classList.toggle("is-related", isRelatedVisible(item.word));
  });
}

function renderFavorites() {
  favoritesPanel.hidden = !state.favoritesOpen;
  favoritesToggle.setAttribute("aria-expanded", state.favoritesOpen ? "true" : "false");
  favoritesToggle.classList.toggle("is-active", state.favoritesOpen);
  favoritesList.innerHTML = "";
  const words = [...state.favorites].filter((word) => tagByWord.has(word)).sort();
  favoritesEmpty.hidden = words.length > 0;
  words.forEach((word) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "favorite-chip";
    button.dataset.word = word;
    button.innerHTML = `<span class="favorite-mark" aria-hidden="true">♥</span><span>${escapeHtml(word)}</span>`;
    button.addEventListener("click", () => selectTag(word));
    item.appendChild(button);
    favoritesList.appendChild(item);
  });
}

function categoryWords(name) {
  const category = CATEGORIES.find((item) => item.name === name);
  return category ? category.words : null;
}

function isCloudTag(word) {
  const words = categoryWords(state.category);
  if (!words || words.includes(word)) return true;
  if (state.stages.some((stage) => stage.word === word)) return true;
  return Boolean(state.clusterWord && relatedWords(state.clusterWord).includes(word));
}

function renderCategories() {
  categoriesEl.innerHTML = "";
  CATEGORIES.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-btn" + (state.category === category.name ? " is-active" : "");
    button.dataset.category = category.name;
    button.textContent = category.name;
    button.setAttribute("aria-pressed", state.category === category.name ? "true" : "false");
    button.addEventListener("click", () => setCategory(category.name));
    categoriesEl.appendChild(button);
  });
}

function setCategory(name) {
  if (!CATEGORIES.some((category) => category.name === name)) return;
  state.category = name;
  renderCategories();
  layoutSphere();
}

function isRelatedVisible(word) {
  if (!state.clusterWord) return false;
  return relatedWords(state.clusterWord).includes(word);
}

function relatedWords(word) {
  return (RELATED[word] || []).filter((item) => tagByWord.has(item));
}

function sentenceFor(stage) {
  const item = tagByWord.get(stage.word);
  return item.sentences[stage.strength] || item.sentences[2];
}

function assembledPrompt() {
  const parts = state.stages.filter((stage) => stage.connected).map((stage) => sentenceFor(stage));
  if (!parts.length) return "";
  return `${MODE_OPEN[state.mode]} ${parts.join(" ")}`;
}

function refreshPrompt() {
  const prompt = assembledPrompt();
  if (prompt) {
    promptEl.textContent = prompt;
    promptEl.dataset.empty = "false";
    copyBtn.disabled = false;
  } else {
    promptEl.textContent = "The prompt appears after the first tag is selected.";
    promptEl.dataset.empty = "true";
    copyBtn.disabled = true;
  }
}

function renderPanel() {
  stagesEl.innerHTML = "";
  emptyEl.hidden = state.stages.length > 0;

  state.stages.forEach((stage, index) => {
    const item = tagByWord.get(stage.word);
    const row = document.createElement("li");
    row.className = "stage" + (stage.connected ? "" : " is-disconnected");
    row.dataset.word = stage.word;
    row.draggable = true;

    row.innerHTML = `
      <div class="stage-top">
        <span class="stage-index">${index + 1}</span>
        <span class="stage-word">${escapeHtml(stage.word)}</span>
        <button type="button" class="stage-heart" data-act="favorite" aria-label="Favorite ${escapeHtml(stage.word)}" aria-pressed="${state.favorites.has(stage.word) ? "true" : "false"}">${state.favorites.has(stage.word) ? "♥" : "♡"}</button>
        <div class="strength" data-strength>
          <button type="button" class="strength-btn" data-act="weaker" aria-label="Decrease strength">−</button>
          <input class="strength-slider" type="range" min="0" max="4" step="1" value="${stage.strength}" aria-label="Strength for ${escapeHtml(stage.word)}" />
          <button type="button" class="strength-btn" data-act="stronger" aria-label="Increase strength">+</button>
        </div>
        <span class="stage-handle" title="Drag stage" aria-hidden="true">⋮⋮</span>
      </div>
      <p class="stage-explain">${escapeHtml(item.explain)}</p>
      <p class="stage-fragment">${escapeHtml(sentenceFor(stage))}</p>
      <div class="stage-actions">
        <button type="button" class="stage-btn" data-act="up">Up</button>
        <button type="button" class="stage-btn" data-act="down">Down</button>
        <button type="button" class="stage-btn" data-act="disconnect">${stage.connected ? "Disconnect" : "Connect"}</button>
        <button type="button" class="stage-btn danger" data-act="remove">Remove</button>
      </div>
    `;

    row.addEventListener("dragstart", (event) => {
      if (event.target.closest("[data-strength]")) {
        event.preventDefault();
        return;
      }
      row.classList.add("is-dragging");
      event.dataTransfer.setData("text/plain", stage.word);
      event.dataTransfer.effectAllowed = "move";
    });
    row.addEventListener("dragend", () => row.classList.remove("is-dragging"));
    row.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    });
    row.addEventListener("drop", (event) => {
      event.preventDefault();
      const fromWord = event.dataTransfer.getData("text/plain");
      reorderStage(fromWord, stage.word);
    });

    const slider = row.querySelector(".strength-slider");
    slider.addEventListener("input", () => setStrength(stage.word, slider.value));
    slider.addEventListener("pointerdown", (event) => event.stopPropagation());
    row.querySelector('[data-act="weaker"]').addEventListener("click", () => {
      setStrength(stage.word, stage.strength - 1);
      slider.value = String(state.stages.find((entry) => entry.word === stage.word).strength);
    });
    row.querySelector('[data-act="stronger"]').addEventListener("click", () => {
      setStrength(stage.word, stage.strength + 1);
      slider.value = String(state.stages.find((entry) => entry.word === stage.word).strength);
    });
    row.querySelector('[data-act="up"]').addEventListener("click", () => moveStage(stage.word, -1));
    row.querySelector('[data-act="down"]').addEventListener("click", () => moveStage(stage.word, 1));
    row.querySelector('[data-act="disconnect"]').addEventListener("click", () => toggleConnect(stage.word));
    row.querySelector('[data-act="remove"]').addEventListener("click", () => removeTag(stage.word));
    const heart = row.querySelector('[data-act="favorite"]');
    heart.addEventListener("pointerdown", (event) => event.stopPropagation());
    heart.addEventListener("click", () => toggleFavorite(stage.word));

    stagesEl.appendChild(row);
  });

  refreshPrompt();
  renderFavorites();

  leadEl.textContent =
    state.mode === "video"
      ? "Video mode. Each tag adds a stage. The slider sets how strongly it shapes the prompt."
      : state.mode === "image"
        ? "Image mode. Strength changes the wording of each stage."
        : "Text mode. Strength changes the wording of each stage.";
}

function bindUi() {
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      document.querySelectorAll(".mode-btn").forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-checked", active ? "true" : "false");
      });
      renderPanel();
    });
  });

  favoritesToggle.addEventListener("click", () => {
    state.favoritesOpen = !state.favoritesOpen;
    renderFavorites();
  });

  copyBtn.addEventListener("click", async () => {
    const text = assembledPrompt();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1200);
    } catch {
      copyBtn.textContent = "Copy failed";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1200);
    }
  });
}

function layoutSphere() {
  const active = sprites.filter((item) => isCloudTag(item.tag.word));
  const spread = active.length > 48 ? 1 : 0.84;
  sphereRadius = Math.min(width, height) * 0.42 * spread;
  camera.position.z = sphereRadius * 3.9;
  camera.updateProjectionMatrix();

  const n = Math.max(1, active.length);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const slots = [];
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    slots.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }

  const assigned = assignSlots(slots, active);
  sprites.forEach((item) => {
    if (!isCloudTag(item.tag.word)) {
      item.sprite.visible = false;
      return;
    }
    item.sprite.visible = true;
    item.home.copy(assigned.get(item.tag.word)).multiplyScalar(sphereRadius);
    item.sprite.position.copy(item.home);
    item.target.copy(item.home);
  });
  updateClusterTargets();
}

function assignSlots(slots, active) {
  const featured = ["sun", "snow", "winter", "autumn", "fog"].filter((word) =>
    active.some((item) => item.tag.word === word),
  );
  const rot = new THREE.Euler(spin.x, spin.y, 0, "XYZ");
  const ranked = slots
    .map((slot, index) => {
      const world = slot.clone().applyEuler(rot);
      return { index, slot, z: world.z };
    })
    .sort((a, b) => b.z - a.z);

  const front = ranked.filter((item) => item.z > 0.28);
  const used = new Set();
  const chosen = [];

  featured.forEach(() => {
    let best = null;
    let bestScore = -Infinity;
    front.forEach((candidate) => {
      if (used.has(candidate.index)) return;
      const spread = chosen.length
        ? Math.min(...chosen.map((other) => candidate.slot.distanceTo(other.slot)))
        : candidate.z;
      const score = spread * 2 + candidate.z;
      if (score > bestScore) {
        bestScore = score;
        best = candidate;
      }
    });
    if (best) {
      used.add(best.index);
      chosen.push(best);
    }
  });

  const remaining = ranked.filter((item) => !used.has(item.index));
  const byWord = new Map();
  featured.forEach((word, i) => {
    if (chosen[i]) byWord.set(word, chosen[i].slot);
  });
  let cursor = 0;
  active.forEach((item) => {
    if (byWord.has(item.tag.word)) return;
    byWord.set(item.tag.word, remaining[cursor].slot);
    cursor += 1;
  });
  return byWord;
}

function updateClusterTargets() {
  sprites.forEach((item) => item.target.copy(item.home));
  if (!state.clusterWord) return;

  const anchor = sprites.find((item) => item.tag.word === state.clusterWord);
  if (!anchor) return;

  const related = relatedWords(state.clusterWord);
  const normal = anchor.home.clone().normalize();
  const helper = Math.abs(normal.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const tangent = new THREE.Vector3().crossVectors(helper, normal).normalize();
  const bitangent = new THREE.Vector3().crossVectors(normal, tangent).normalize();
  const ring = 0.62;

  related.forEach((word, index) => {
    const item = sprites.find((sprite) => sprite.tag.word === word);
    if (!item) return;
    const angle = (index / related.length) * Math.PI * 2;
    _target
      .copy(normal)
      .addScaledVector(tangent, Math.cos(angle) * ring)
      .addScaledVector(bitangent, Math.sin(angle) * ring)
      .normalize()
      .multiplyScalar(sphereRadius);
    item.target.copy(_target);
  });
}

function bringSelectedToFront() {
  if (!state.stages.length) return;
  const avg = new THREE.Vector3();
  state.stages.forEach((stage) => {
    const item = sprites.find((sprite) => sprite.tag.word === stage.word);
    if (item) avg.add(item.sprite.position);
  });
  if (avg.lengthSq() < 1e-6) return;
  avg.normalize();

  const targetY = Math.atan2(avg.x, avg.z);
  const targetX = Math.atan2(-avg.y, Math.hypot(avg.x, avg.z));
  focusTween = {
    fromX: spin.x,
    fromY: spin.y,
    toX: clamp(targetX, -1.05, 1.05),
    toY: targetY,
    start: performance.now(),
    duration: 520,
  };
  spin.vx = 0;
  spin.vy = 0;
}

function applyFocusTween() {
  if (!focusTween) return;
  const t = clamp((performance.now() - focusTween.start) / focusTween.duration, 0, 1);
  const e = 1 - Math.pow(1 - t, 3);
  spin.x = focusTween.fromX + (focusTween.toX - focusTween.fromX) * e;
  spin.y = lerpAngle(focusTween.fromY, focusTween.toY, e);
  if (t >= 1) focusTween = null;
}

function animate() {
  requestAnimationFrame(animate);

  if (focusTween) {
    applyFocusTween();
  } else if (pointer.id === null) {
    spin.y += spin.vy;
    spin.x += spin.vx;
    spin.x = clamp(spin.x, -1.15, 1.15);
    spin.vx *= 0.94;
    spin.vy *= 0.94;
    if (Math.abs(spin.vx) < 0.0004) spin.vx = 0;
    if (Math.abs(spin.vy) < 0.0004) spin.vy = 0;
  }

  sprites.forEach((item) => {
    item.sprite.position.lerp(item.target, 0.12);
  });

  group.rotation.x = spin.x;
  group.rotation.y = spin.y;
  group.updateMatrixWorld(true);

  const selected = new Set(state.stages.map((stage) => stage.word));
  const related = new Set(state.clusterWord ? relatedWords(state.clusterWord) : []);
  const frontCut = sprites.filter((entry) => isCloudTag(entry.tag.word)).length > 48 ? 0.02 : -0.22;
  sprites.forEach(({ tag: item, sprite, label, el }) => {
    sprite.getWorldPosition(_world);
    const near = clamp((_world.z + sphereRadius) / (sphereRadius * 2), 0, 1);
    const isSelected = selected.has(item.word);
    const isRelated = related.has(item.word);
    const inCategory = isCloudTag(item.word);
    const onFront = _world.z > sphereRadius * frontCut;
    const scale = 0.78 + near * 0.2;
    const opacity = isSelected || isRelated ? Math.max(0.88, 0.35 + near * 0.65) : 0.22 + near * 0.78;
    label.style.transform = `scale(${scale.toFixed(3)})`;
    label.style.opacity = opacity.toFixed(3);
    el.style.zIndex = String(Math.round((isSelected ? 3000 : isRelated ? 2000 : FEATURED.has(item.word) ? 1500 : 0) + near * 1000));
    const keep = inCategory && (onFront || isSelected || isRelated || FEATURED.has(item.word));
    el.dataset.front = keep ? "1" : "0";
    el.style.visibility = keep ? "visible" : "hidden";
    el.style.pointerEvents = keep ? "auto" : "none";
    el.classList.remove("is-occluded");
  });

  renderer.render(scene, camera);
  resolveLabelCollisions(selected, related);
  hideLabelsOutsideCloud(selected, related);
}

function hideLabelsOutsideCloud(selected, related) {
  const cloud = cloudEl.getBoundingClientRect();
  const pad = 10;
  sprites.forEach(({ tag: item, el }) => {
    if (el.style.visibility === "hidden") return;
    const rect = el.getBoundingClientRect();
    const inside =
      rect.left >= cloud.left + pad &&
      rect.right <= cloud.right - pad &&
      rect.top >= cloud.top + pad &&
      rect.bottom <= cloud.bottom - pad;
    if (!inside && !selected.has(item.word) && !related.has(item.word) && !FEATURED.has(item.word)) {
      el.style.visibility = "hidden";
      el.style.pointerEvents = "none";
      el.classList.add("is-occluded");
    }
  });
}

function resolveLabelCollisions(selected, related) {
  const visible = sprites
    .filter(({ el }) => el.dataset.front === "1")
    .map((item) => {
      item.sprite.getWorldPosition(_world);
      return {
        ...item,
        z: _world.z,
        selected: selected.has(item.tag.word),
        related: related.has(item.tag.word),
        featured: FEATURED.has(item.tag.word),
        rect: item.el.getBoundingClientRect(),
      };
    })
    .sort((a, b) => {
      if (a.selected !== b.selected) return a.selected ? -1 : 1;
      if (a.related !== b.related) return a.related ? -1 : 1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.z - a.z;
    });

  const kept = [];
  visible.forEach((item) => {
    const padded = inflate(item.rect, 2);
    const hits = kept.some((other) => overlaps(padded, other));
    if (hits && !item.selected && !item.related && !item.featured) {
      item.el.style.visibility = "hidden";
      item.el.style.pointerEvents = "none";
      item.el.classList.add("is-occluded");
      return;
    }
    kept.push(padded);
  });
}

function inflate(rect, pad) {
  return {
    left: rect.left - pad,
    right: rect.right + pad,
    top: rect.top - pad,
    bottom: rect.bottom + pad,
  };
}

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function lerpAngle(from, to, t) {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return from + delta * t;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function cssEscape(value) {
  return window.CSS && CSS.escape ? CSS.escape(value) : value;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
