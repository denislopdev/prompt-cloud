import * as THREE from "three";
import { CSS3DRenderer, CSS3DSprite } from "three/addons/renderers/CSS3DRenderer.js";

const TAGS = [
  {
    word: "sun",
    explain: {
      video: "Sets warm daylight and a clear sky.",
      image: "Makes the frame sunny and warm.",
      text: "Introduces the motif of a sunny day.",
    },
    fragment: {
      video: "sunny day",
      image: "sunlight",
      text: "sunny day",
    },
  },
  {
    word: "snow",
    explain: {
      video: "Adds snow around the scene and in the air.",
      image: "Covers the space with snow.",
      text: "Adds the image of snow around.",
    },
    fragment: {
      video: "snow around",
      image: "snow around",
      text: "snow lies around",
    },
  },
  {
    word: "winter",
    explain: {
      video: "Moves the scene into winter.",
      image: "Sets a winter atmosphere.",
      text: "Makes the story wintry.",
    },
    fragment: {
      video: "winter landscape",
      image: "winter atmosphere",
      text: "in winter",
    },
  },
  {
    word: "wind",
    explain: {
      video: "Adds moving air: snow and fabric stir.",
      image: "Shows traces of wind in the frame.",
      text: "Introduces a sense of wind.",
    },
    fragment: {
      video: "light wind",
      image: "wind in the frame",
      text: "wind blows",
    },
  },
  mk("rain", "A wet street and drops in the frame.", "rain", "it is raining"),
  mk("fog", "Soft haze and a muted distance.", "fog", "thick fog"),
  mk("night", "Dark hours and sparse light.", "night scene", "at night"),
  mk("dawn", "First light and long cold shadows.", "dawn", "at dawn"),
  mk("sunset", "Low warm sun and long shadows.", "sunset", "at sunset"),
  mk("autumn", "Yellow leaves and cool air.", "autumn day", "in autumn"),
  mk("spring", "Meltwater and fresh green.", "spring day", "in spring"),
  mk("summer", "Bright light and saturated color.", "summer day", "in summer"),
  mk("forest", "Trees, needles, and depth of woods.", "forest around", "in the forest"),
  mk("sea", "A water horizon and salt air.", "sea", "by the sea"),
  mk("mountains", "Ridges and a high horizon.", "mountains behind", "in the mountains"),
  mk("city", "Streets, facades, and urban rhythm.", "city backdrop", "in the city"),
  mk("street", "Sidewalk, signs, and passersby.", "street", "on the street"),
  mk("fire", "Warm living light of flame.", "fire nearby", "a fire burns"),
  mk("ice", "A shining crust and cold gleam.", "ice", "ice underfoot"),
  mk("moon", "Cold night light.", "moonlight", "by moonlight"),
  mk("stars", "Clear sky and point light.", "starry sky", "under the stars"),
  mk("clouds", "Soft sky and changing light.", "clouds", "cloudy sky"),
  mk("storm", "Heavy sky and sharp flashes.", "storm", "a storm approaches"),
  mk("river", "Current and reflections on water.", "river", "by the river"),
  mk("field", "Open space and a low horizon.", "field", "in the field"),
  mk("desert", "Sand, heat, and an empty horizon.", "desert", "in the desert"),
  mk("twilight", "The blue hour between day and night.", "twilight", "at twilight"),
  mk("noon", "High sun and short shadows.", "noon", "at noon"),
  mk("morning", "Fresh light at the start of day.", "morning", "in the morning"),
  mk("evening", "Soft light at the end of day.", "evening", "in the evening"),
  mk("silence", "Little motion and a calm rhythm.", "quiet scene", "in silence"),
  mk("crowd", "Many people and a lively background.", "crowd around", "in the crowd"),
  mk("speed", "Fast motion of camera or subject.", "fast motion", "at speed"),
  mk("macro", "A large detail and shallow depth.", "macro shot", "close-up"),
  mk("portrait", "A person as the main subject.", "portrait", "portrait of the hero"),
  mk("landscape", "Space matters more than the figure.", "wide landscape", "landscape"),
  mk("neon", "Colored artificial light.", "neon light", "neon lights"),
  mk("pastel", "A soft muted palette.", "pastel tones", "pastel colors"),
  mk("contrast", "A sharp split of light and shadow.", "high contrast", "contrast light"),
  mk("smoke", "Translucent clouds in the air.", "smoke", "clouds of smoke"),
  mk("steam", "Warm vapor over a surface.", "steam", "steam rises"),
  mk("dust", "Particles hanging in light beams.", "dust in the air", "dusty air"),
  mk("leaves", "Foliage as scene texture.", "leaves", "fallen leaves"),
  mk("flowers", "Color and living detail.", "flowers", "flowers around"),
  mk("grass", "Low green in the foreground.", "grass", "tall grass"),
  mk("sand", "Loose earth texture.", "sand", "sand underfoot"),
  mk("stones", "A hard uneven surface.", "stones", "stony ground"),
  mk("glass", "Reflections and transparent planes.", "glass", "glass surfaces"),
  mk("metal", "Cold shine and hard highlights.", "metal", "metallic shine"),
  mk("wood", "Warm wood texture.", "wood", "wooden surfaces"),
  mk("water", "Highlights and a moving surface.", "water", "water nearby"),
  mk("wave", "Rhythm of water and shore motion.", "waves", "a wave rolls in"),
  mk("birds", "Living motion in the sky.", "birds in the sky", "birds fly"),
  mk("horse", "An animal as the scene direction.", "horse", "a horse in frame"),
  mk("car", "Vehicle and road.", "car", "a car on the road"),
  mk("train", "Rails and long motion.", "train", "a train passes"),
  mk("bridge", "A crossing over space.", "bridge", "on the bridge"),
  mk("castle", "Stone, towers, and an old silhouette.", "castle", "an old castle"),
  mk("market", "Stalls, color, and noise.", "market", "at the market"),
  mk("cafe", "Tables and a warm interior.", "cafe", "in a cafe"),
  mk("window", "A frame of light and a view out.", "view from a window", "by the window"),
  mk("door", "A threshold between places.", "door", "an open door"),
  mk("stairs", "Steps and vertical rhythm.", "stairs", "on the stairs"),
  mk("roof", "Height and the city from above.", "roof", "on the roof"),
  mk("balcony", "The edge of a house and a view out.", "balcony", "on the balcony"),
  mk("beach", "Sand by the water.", "beach", "on the beach"),
  mk("island", "Land surrounded by water.", "island", "on the island"),
  mk("waterfall", "Falling water and spray.", "waterfall", "by the waterfall"),
  mk("cave", "Stone and low light.", "cave", "in the cave"),
  mk("path", "A narrow way through space.", "path", "along the path"),
  mk("frost", "Rime, cold, and sharp air.", "frost", "hard frost"),
  mk("rime", "A white crust on surfaces.", "rime", "everything in rime"),
  mk("blizzard", "Snow and wind together.", "blizzard", "a blizzard blows"),
  mk("heat", "Haze and heavy light.", "heat", "intense heat"),
  mk("light", "A clear source of illumination.", "bright light", "plenty of light"),
  mk("shadow", "Dark planes and depth.", "deep shadows", "long shadows"),
  mk("highlight", "A short bright glint.", "highlights", "light highlights"),
  mk("silhouette", "A figure against the light.", "silhouette", "silhouette against the background"),
  mk("motion", "Camera or subject does not stay still.", "smooth motion", "in motion"),
  mk("calm", "Slow rhythm and steadiness.", "calm frame", "at rest"),
  mk("close", "The subject fills almost the whole frame.", "close shot", "close"),
  mk("wide", "Lots of space around the subject.", "wide shot", "wide frame"),
  mk("above", "A view from height.", "view from above", "camera above"),
  mk("side", "A side angle.", "side view", "camera from the side"),
].filter((tag) =>
  [
    "sun",
    "snow",
    "wind",
    "winter",
    "rain",
    "fog",
    "night",
    "dawn",
    "sunset",
    "autumn",
    "spring",
    "summer",
    "forest",
    "sea",
    "mountains",
    "city",
    "fire",
    "ice",
    "moon",
    "stars",
    "clouds",
    "storm",
    "river",
    "field",
    "twilight",
    "silence",
    "landscape",
    "neon",
    "smoke",
    "leaves",
    "water",
    "wave",
    "train",
    "bridge",
    "castle",
    "beach",
    "frost",
    "light",
    "shadow",
    "motion",
  ].includes(tag.word)
);

function mk(word, explain, videoFragment, textFragment) {
  return {
    word,
    explain: {
      video: explain,
      image: explain,
      text: explain,
    },
    fragment: {
      video: videoFragment,
      image: videoFragment,
      text: textFragment,
    },
  };
}

const MODE_LEAD = {
  video: "Cinematic video",
  image: "Image",
  text: "Text",
};

const state = {
  mode: "video",
  stages: [],
};

const cloudEl = document.getElementById("cloud");
const stagesEl = document.getElementById("stages");
const emptyEl = document.getElementById("stages-empty");
const promptEl = document.getElementById("prompt");
const copyBtn = document.getElementById("copy-prompt");
const leadEl = document.getElementById("panel-lead");

const tagByWord = new Map(TAGS.map((tag) => [tag.word, tag]));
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

  TAGS.forEach((tag) => {
    const el = document.createElement("div");
    el.className = "tag";
    el.dataset.word = tag.word;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", tag.word);

    const label = document.createElement("span");
    label.className = "tag-label";
    label.textContent = tag.word;
    el.appendChild(label);

    const sprite = new CSS3DSprite(el);
    group.add(sprite);
    sprites.push({ tag, sprite, el, label });
  });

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
  state.stages.push({ word, connected: true });
  syncTagMarks();
  renderPanel();
  const item = sprites.find((sprite) => sprite.tag.word === word);
  if (item) {
    item.sprite.getWorldPosition(_world);
    if (_world.z < sphereRadius * 0.12) bringSelectedToFront();
  }
}

function removeTag(word) {
  state.stages = state.stages.filter((stage) => stage.word !== word);
  syncTagMarks();
  renderPanel();
}

function toggleConnect(word) {
  const stage = state.stages.find((item) => item.word === word);
  if (!stage) return;
  stage.connected = !stage.connected;
  syncTagMarks();
  renderPanel();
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

function syncTagMarks() {
  const selected = new Map(state.stages.map((stage) => [stage.word, stage]));
  sprites.forEach(({ tag, el }) => {
    const stage = selected.get(tag.word);
    el.classList.toggle("is-selected", Boolean(stage));
    el.classList.toggle("is-disconnected", Boolean(stage && !stage.connected));
  });
}

function assembledPrompt() {
  const parts = state.stages
    .filter((stage) => stage.connected)
    .map((stage) => tagByWord.get(stage.word).fragment[state.mode]);
  if (!parts.length) return "";
  return `${MODE_LEAD[state.mode]}: ${parts.join(", ")}.`;
}

function renderPanel() {
  stagesEl.innerHTML = "";
  emptyEl.hidden = state.stages.length > 0;

  state.stages.forEach((stage, index) => {
    const tag = tagByWord.get(stage.word);
    const item = document.createElement("li");
    item.className = "stage" + (stage.connected ? "" : " is-disconnected");
    item.dataset.word = stage.word;
    item.draggable = true;

    item.innerHTML = `
      <div class="stage-top">
        <span class="stage-index">${index + 1}</span>
        <span class="stage-word">${escapeHtml(stage.word)}</span>
        <span class="stage-handle" title="Drag stage" aria-hidden="true">⋮⋮</span>
      </div>
      <p class="stage-explain">${escapeHtml(tag.explain[state.mode])}</p>
      <p class="stage-fragment">${escapeHtml(tag.fragment[state.mode])}</p>
      <div class="stage-actions">
        <button type="button" class="stage-btn" data-act="up">Up</button>
        <button type="button" class="stage-btn" data-act="down">Down</button>
        <button type="button" class="stage-btn" data-act="disconnect">${stage.connected ? "Disconnect" : "Connect"}</button>
        <button type="button" class="stage-btn danger" data-act="remove">Remove</button>
      </div>
    `;

    item.addEventListener("dragstart", (event) => {
      item.classList.add("is-dragging");
      event.dataTransfer.setData("text/plain", stage.word);
      event.dataTransfer.effectAllowed = "move";
    });
    item.addEventListener("dragend", () => item.classList.remove("is-dragging"));
    item.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    });
    item.addEventListener("drop", (event) => {
      event.preventDefault();
      const fromWord = event.dataTransfer.getData("text/plain");
      reorderStage(fromWord, stage.word);
    });

    item.querySelector('[data-act="up"]').addEventListener("click", () => moveStage(stage.word, -1));
    item.querySelector('[data-act="down"]').addEventListener("click", () => moveStage(stage.word, 1));
    item.querySelector('[data-act="disconnect"]').addEventListener("click", () => toggleConnect(stage.word));
    item.querySelector('[data-act="remove"]').addEventListener("click", () => removeTag(stage.word));

    stagesEl.appendChild(item);
  });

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

  leadEl.textContent =
    state.mode === "video"
      ? "Video mode. Each tag adds a stage and a short prompt fragment."
      : state.mode === "image"
        ? "Image mode. Fragments are written for a still frame."
        : "Text mode. Fragments are written as directions for a description.";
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
  sphereRadius = Math.min(width, height) * 0.33;
  camera.position.z = sphereRadius * 3.7;
  camera.updateProjectionMatrix();

  const n = sprites.length;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const slots = [];
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    slots.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }

  const assigned = assignSlots(slots);
  sprites.forEach((item, i) => {
    item.sprite.position.copy(assigned[i]).multiplyScalar(sphereRadius);
  });
}

function assignSlots(slots) {
  const featured = ["sun", "snow", "winter"];
  const rot = new THREE.Euler(spin.x, spin.y, 0, "XYZ");
  const ranked = slots
    .map((slot, index) => {
      const world = slot.clone().applyEuler(rot);
      return { index, slot, z: world.z, x: world.x, y: world.y };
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
  sprites.forEach((item) => {
    if (byWord.has(item.tag.word)) return;
    byWord.set(item.tag.word, remaining[cursor].slot);
    cursor += 1;
  });
  return sprites.map((item) => byWord.get(item.tag.word));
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

  group.rotation.x = spin.x;
  group.rotation.y = spin.y;
  group.updateMatrixWorld(true);

  const selected = new Set(state.stages.map((stage) => stage.word));
  sprites.forEach(({ tag, sprite, label, el }) => {
    sprite.getWorldPosition(_world);
    const near = clamp((_world.z + sphereRadius) / (sphereRadius * 2), 0, 1);
    const isSelected = selected.has(tag.word);
    const onFront = _world.z > sphereRadius * 0.02;
    const scale = 0.86 + near * 0.28;
    const opacity = isSelected ? Math.max(0.92, 0.35 + near * 0.65) : 0.22 + near * 0.78;
    label.style.transform = `scale(${scale.toFixed(3)})`;
    label.style.opacity = opacity.toFixed(3);
    el.style.zIndex = String(Math.round((isSelected ? 2000 : 0) + near * 1000));
    el.dataset.front = onFront || isSelected ? "1" : "0";
    el.style.visibility = onFront || isSelected ? "visible" : "hidden";
    el.style.pointerEvents = onFront || isSelected ? "auto" : "none";
    el.classList.remove("is-occluded");
  });

  renderer.render(scene, camera);
  resolveLabelCollisions(selected);
  hideLabelsOutsideCloud(selected);
}

function hideLabelsOutsideCloud(selected) {
  const cloud = cloudEl.getBoundingClientRect();
  const pad = 10;
  sprites.forEach(({ tag, el }) => {
    if (el.style.visibility === "hidden") return;
    const rect = el.getBoundingClientRect();
    const inside =
      rect.left >= cloud.left + pad &&
      rect.right <= cloud.right - pad &&
      rect.top >= cloud.top + pad &&
      rect.bottom <= cloud.bottom - pad;
    if (!inside && !selected.has(tag.word)) {
      el.style.visibility = "hidden";
      el.style.pointerEvents = "none";
      el.classList.add("is-occluded");
    }
  });
}

function resolveLabelCollisions(selected) {
  const visible = sprites
    .filter(({ el }) => el.dataset.front === "1")
    .map((item) => {
      item.sprite.getWorldPosition(_world);
      return {
        ...item,
        z: _world.z,
        selected: selected.has(item.tag.word),
        rect: item.label.getBoundingClientRect(),
      };
    })
    .sort((a, b) => {
      if (a.selected !== b.selected) return a.selected ? -1 : 1;
      return b.z - a.z;
    });

  const kept = [];
  visible.forEach((item) => {
    const padded = inflate(item.rect, 6);
    const hits = kept.some((other) => overlaps(padded, other));
    if (hits && !item.selected) {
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

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
