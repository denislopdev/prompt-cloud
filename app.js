import * as THREE from "three";
import { CSS3DRenderer, CSS3DSprite } from "three/addons/renderers/CSS3DRenderer.js";

const TAGS = [
  {
    word: "солнце",
    explain: {
      video: "Задаёт тёплый дневной свет и ясное небо.",
      image: "Делает кадр солнечным и тёплым.",
      text: "Вводит мотив солнечного дня.",
    },
    fragment: {
      video: "солнечный день",
      image: "солнечный свет",
      text: "солнечный день",
    },
  },
  {
    word: "снег",
    explain: {
      video: "Добавляет снег вокруг сцены и в воздухе.",
      image: "Покрывает пространство снегом.",
      text: "Добавляет образ снега вокруг.",
    },
    fragment: {
      video: "вокруг снег",
      image: "снег вокруг",
      text: "вокруг лежит снег",
    },
  },
  {
    word: "зима",
    explain: {
      video: "Переводит сцену в зимнее время года.",
      image: "Задаёт зимнюю атмосферу кадра.",
      text: "Делает повествование зимним.",
    },
    fragment: {
      video: "зимний пейзаж",
      image: "зимняя атмосфера",
      text: "зимой",
    },
  },
  {
    word: "ветер",
    explain: {
      video: "Добавляет движение воздуха: снег и ткань колышутся.",
      image: "Показывает следы ветра в кадре.",
      text: "Вводит ощущение ветра.",
    },
    fragment: {
      video: "лёгкий ветер",
      image: "ветер в кадре",
      text: "дует ветер",
    },
  },
  mk("дождь", "Мокрая улица и капли в кадре.", "дождь", "идёт дождь"),
  mk("туман", "Мягкая дымка и приглушённая даль.", "туман", "густой туман"),
  mk("ночь", "Тёмное время суток и редкий свет.", "ночная сцена", "ночью"),
  mk("рассвет", "Первый свет и холодные длинные тени.", "рассвет", "на рассвете"),
  mk("закат", "Тёплое низкое солнце и длинные тени.", "закат", "на закате"),
  mk("осень", "Жёлтая листва и прохладный воздух.", "осенний день", "осенью"),
  mk("весна", "Талая вода и свежая зелень.", "весенний день", "весной"),
  mk("лето", "Яркий свет и насыщенные цвета.", "летний день", "летом"),
  mk("лес", "Деревья, хвоя и глубина чащи.", "лес вокруг", "в лесу"),
  mk("море", "Горизонт воды и солёный воздух.", "море", "у моря"),
  mk("горы", "Хребты и высокий горизонт.", "горы на фоне", "в горах"),
  mk("город", "Улицы, фасады и городской ритм.", "городской фон", "в городе"),
  mk("улица", "Тротуар, вывески и прохожие.", "улица", "на улице"),
  mk("огонь", "Тёплый живой свет пламени.", "огонь рядом", "горит огонь"),
  mk("лёд", "Блестящая корка и холодный блеск.", "лёд", "лёд под ногами"),
  mk("луна", "Холодный ночной свет.", "лунный свет", "при луне"),
  mk("звёзды", "Ясное небо и точечный свет.", "звёздное небо", "под звёздами"),
  mk("облака", "Мягкое небо и меняющийся свет.", "облака", "облачное небо"),
  mk("гроза", "Тяжёлое небо и резкие вспышки.", "гроза", "надвигается гроза"),
  mk("река", "Течение и отражения на воде.", "река", "у реки"),
  mk("поле", "Открытое пространство и низкий горизонт.", "поле", "в поле"),
  mk("пустыня", "Песок, жара и пустой горизонт.", "пустыня", "в пустыне"),
  mk("сумерки", "Синий час между днём и ночью.", "сумерки", "в сумерках"),
  mk("полдень", "Высокое солнце и короткие тени.", "полдень", "в полдень"),
  mk("утро", "Свежий свет начала дня.", "утро", "утром"),
  mk("вечер", "Мягкий свет конца дня.", "вечер", "вечером"),
  mk("тишина", "Мало движения и спокойный ритм.", "тихая сцена", "в тишине"),
  mk("толпа", "Много людей и живой фон.", "толпа вокруг", "в толпе"),
  mk("скорость", "Быстрое движение камеры или объекта.", "быстрое движение", "на скорости"),
  mk("макро", "Крупная деталь и малая глубина.", "макросъёмка", "крупным планом"),
  mk("портрет", "Человек как главный объект.", "портрет", "портрет героя"),
  mk("пейзаж", "Пространство важнее фигуры.", "широкий пейзаж", "пейзаж"),
  mk("неон", "Цветной искусственный свет.", "неоновый свет", "неоновые огни"),
  mk("пастель", "Мягкая приглушённая палитра.", "пастельные тона", "пастельные цвета"),
  mk("контраст", "Резкая разница света и тени.", "высокий контраст", "контрастный свет"),
  mk("дым", "Полупрозрачные клубы в воздухе.", "дым", "клубы дыма"),
  mk("пар", "Тёплый пар над поверхностью.", "пар", "поднимается пар"),
  mk("пыль", "Взвесь в лучах света.", "пыль в воздухе", "пыльный воздух"),
  mk("листья", "Листва как фактура сцены.", "листья", "опавшие листья"),
  mk("цветы", "Цвет и живая деталь.", "цветы", "цветы вокруг"),
  mk("трава", "Низкая зелень переднего плана.", "трава", "высокая трава"),
  mk("песок", "Сыпучая фактура земли.", "песок", "песок под ногами"),
  mk("камни", "Твёрдая неровная поверхность.", "камни", "каменистая земля"),
  mk("стекло", "Отражения и прозрачные плоскости.", "стекло", "стеклянные поверхности"),
  mk("металл", "Холодный блеск и жёсткие блики.", "металл", "металлический блеск"),
  mk("дерево", "Тёплая фактура древесины.", "дерево", "деревянные поверхности"),
  mk("вода", "Блики и текучая поверхность.", "вода", "вода рядом"),
  mk("волна", "Ритм воды и движение берега.", "волны", "набегает волна"),
  mk("птицы", "Живое движение в небе.", "птицы в небе", "летят птицы"),
  mk("лошадь", "Животное как направление сцены.", "лошадь", "лошадь в кадре"),
  mk("машина", "Техника и дорога.", "машина", "машина на дороге"),
  mk("поезд", "Рельсы и длинное движение.", "поезд", "едет поезд"),
  mk("мост", "Переход над пространством.", "мост", "на мосту"),
  mk("замок", "Камень, башни и старый силуэт.", "замок", "старый замок"),
  mk("рынок", "Прилавки, цвет и шум.", "рынок", "на рынке"),
  mk("кафе", "Столики и тёплый интерьер.", "кафе", "в кафе"),
  mk("окно", "Рама света и взгляд наружу.", "вид из окна", "у окна"),
  mk("дверь", "Порог и переход между местами.", "дверь", "открытая дверь"),
  mk("лестница", "Ступени и вертикальный ритм.", "лестница", "на лестнице"),
  mk("крыша", "Высота и город сверху.", "крыша", "на крыше"),
  mk("балкон", "Край дома и вид наружу.", "балкон", "на балконе"),
  mk("пляж", "Песок у воды.", "пляж", "на пляже"),
  mk("остров", "Суша среди воды.", "остров", "на острове"),
  mk("водопад", "Падающая вода и брызги.", "водопад", "у водопада"),
  mk("пещера", "Камень и слабый свет.", "пещера", "в пещере"),
  mk("тропа", "Узкий путь через пространство.", "тропа", "по тропе"),
  mk("мороз", "Иней, холод и резкий воздух.", "мороз", "сильный мороз"),
  mk("иней", "Белая корка на поверхностях.", "иней", "всё в инее"),
  mk("метель", "Снег и ветер вместе.", "метель", "метёт метель"),
  mk("жара", "Марево и тяжёлый свет.", "жара", "сильная жара"),
  mk("свет", "Ясный источник освещения.", "яркий свет", "много света"),
  mk("тень", "Тёмные плоскости и глубина.", "глубокие тени", "длинные тени"),
  mk("блик", "Короткий яркий отсвет.", "блики", "световые блики"),
  mk("силуэт", "Фигура против света.", "силуэт", "силуэт на фоне"),
  mk("движение", "Камера или объект не стоят на месте.", "плавное движение", "в движении"),
  mk("покой", "Медленный ритм и устойчивость.", "спокойный кадр", "в покое"),
  mk("крупно", "Объект занимает почти весь кадр.", "крупный план", "крупно"),
  mk("широко", "Много пространства вокруг объекта.", "широкий план", "широкий кадр"),
  mk("сверху", "Взгляд с высоты.", "вид сверху", "камера сверху"),
  mk("сбоку", "Боковой ракурс.", "вид сбоку", "камера сбоку"),
].filter((tag) =>
  [
    "солнце",
    "снег",
    "ветер",
    "зима",
    "дождь",
    "туман",
    "ночь",
    "рассвет",
    "закат",
    "осень",
    "весна",
    "лето",
    "лес",
    "море",
    "горы",
    "город",
    "огонь",
    "лёд",
    "луна",
    "звёзды",
    "облака",
    "гроза",
    "река",
    "поле",
    "сумерки",
    "тишина",
    "пейзаж",
    "неон",
    "дым",
    "листья",
    "вода",
    "волна",
    "поезд",
    "мост",
    "замок",
    "пляж",
    "мороз",
    "свет",
    "тень",
    "движение",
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
  video: "Кинематографичное видео",
  image: "Изображение",
  text: "Текст",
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
        <span class="stage-handle" title="Перетащить этап" aria-hidden="true">⋮⋮</span>
      </div>
      <p class="stage-explain">${escapeHtml(tag.explain[state.mode])}</p>
      <p class="stage-fragment">${escapeHtml(tag.fragment[state.mode])}</p>
      <div class="stage-actions">
        <button type="button" class="stage-btn" data-act="up">Выше</button>
        <button type="button" class="stage-btn" data-act="down">Ниже</button>
        <button type="button" class="stage-btn" data-act="disconnect">${stage.connected ? "Отключить" : "Подключить"}</button>
        <button type="button" class="stage-btn danger" data-act="remove">Удалить</button>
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
    promptEl.textContent = "Промпт появится после выбора первого тега.";
    promptEl.dataset.empty = "true";
    copyBtn.disabled = true;
  }

  leadEl.textContent =
    state.mode === "video"
      ? "Режим видео. Каждый тег добавляет этап и короткий фрагмент промпта."
      : state.mode === "image"
        ? "Режим изображения. Фрагменты собраны под статичный кадр."
        : "Режим текста. Фрагменты собраны как направления для описания.";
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
      copyBtn.textContent = "Скопировано";
      setTimeout(() => {
        copyBtn.textContent = "Копировать";
      }, 1200);
    } catch {
      copyBtn.textContent = "Не удалось";
      setTimeout(() => {
        copyBtn.textContent = "Копировать";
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
  const featured = ["солнце", "снег", "зима"];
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
