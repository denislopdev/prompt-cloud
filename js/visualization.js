import * as THREE from "three";
import { CSS3DRenderer, CSS3DSprite } from "three/addons/renderers/CSS3DRenderer.js";
import { glassFamily } from "./library.js";

const world = new THREE.Vector3();
const projected = new THREE.Vector3();

function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

export function createVisualization(root, handlers) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 1, 5000);
  const renderer = new CSS3DRenderer();
  const group = new THREE.Group();
  scene.add(group);
  root.appendChild(renderer.domElement);
  renderer.domElement.className = "scene-layer";

  const cards = [];
  let hub = null;
  let mode = "SPHERE";
  let autoRotate = true;
  let rotateSpeed = 1;
  let spinBoost = 1;
  let width = 1;
  let height = 1;
  let zoom = 920;
  let paused = false;
  let hoverWord = null;
  let hoverSlow = 1;
  let hidden = document.hidden;
  let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let morph = null;
  let pool = [];
  let poolIndex = 0;
  let lastReplace = 0;
  let searchMatches = null;
  let selectedWords = new Set();
  let frameId = 0;
  const spin = { x: -0.12, y: 0.35, vx: 0, vy: 0 };
  const pointer = { id: null, x: 0, y: 0, lastX: 0, lastY: 0, dragging: false, word: null };
  const pinch = { distance: 0 };
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function cardBudget() {
    const cores = navigator.hardwareConcurrency || 4;
    let count = width < 380 ? 8 : width < 640 ? 9 : width < 900 ? 16 : 22;
    if (cores <= 4) count = Math.min(count, width < 640 ? 8 : 20);
    return count;
  }

  function layout(count) {
    const points = [];
    const span = Math.min(width, height);
    if (mode === "HELIX") {
      const turns = Math.max(2, count / 6);
      const radius = span * (width < 640 ? 0.24 : 0.32);
      const heightSpan = Math.max(220, height * 0.72);
      for (let i = 0; i < count; i += 1) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const angle = t * Math.PI * 2 * turns;
        points.push({ x: Math.cos(angle) * radius, y: (t - 0.5) * heightSpan, z: Math.sin(angle) * radius });
      }
    } else if (mode === "GRID") {
      const cols = Math.ceil(Math.sqrt(count));
      const rows = Math.ceil(count / cols);
      const gapX = Math.min(156, (width - 80) / Math.max(1, cols));
      const gapY = Math.min(84, (height - 90) / Math.max(1, rows));
      for (let i = 0; i < count; i += 1) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        points.push({
          x: (col - (cols - 1) / 2) * gapX,
          y: ((rows - 1) / 2 - row) * gapY,
          z: ((col + row) % 2) * 36,
        });
      }
    } else if (mode === "WALL") {
      const cols = Math.min(6, Math.max(3, Math.ceil(Math.sqrt(count * 1.2))));
      const rows = Math.ceil(count / cols);
      const gapX = Math.min(148, (width - 72) / Math.max(1, cols));
      const gapY = Math.min(78, (height - 90) / Math.max(1, rows));
      for (let i = 0; i < count; i += 1) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        points.push({
          x: (col - (cols - 1) / 2) * gapX,
          y: ((rows - 1) / 2 - row) * gapY,
          z: 0,
        });
      }
    } else if (mode === "GALAXY") {
      for (let i = 0; i < count; i += 1) {
        const arm = i % 3;
        const t = i / Math.max(1, count);
        const angle = arm * ((Math.PI * 2) / 3) + t * Math.PI * 3.2;
        const radius = 48 + t * span * (width < 640 ? 0.3 : 0.42);
        points.push({
          x: Math.cos(angle) * radius,
          y: Math.sin(i * 1.7) * 32,
          z: Math.sin(angle) * radius,
        });
      }
    } else if (mode === "MIND MAP") {
      points.push({ x: 0, y: 0, z: 0 });
      for (let i = 1; i < count; i += 1) {
        const ring = i <= 6 ? 0 : 1;
        const index = ring === 0 ? i - 1 : i - 7;
        const total = ring === 0 ? Math.min(6, count - 1) : Math.max(1, count - 7);
        const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
        const radius = ring === 0 ? span * (width < 640 ? 0.18 : 0.24) : span * (width < 640 ? 0.3 : 0.4);
        points.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius * 0.72, z: ring * 20 });
      }
    } else {
      const radiusX = Math.max(120, (width < 640 ? width * 0.31 : span * (width < 900 ? 0.3 : height < 800 ? 0.44 : 0.5)));
      const radiusY = Math.max(120, (height < 640 ? height * 0.28 : width < 640 ? height * 0.34 : radiusX));
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i += 1) {
        const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * i;
        points.push({ x: Math.cos(theta) * r * radiusX, y: y * radiusY, z: Math.sin(theta) * r * radiusX });
      }
    }
    separate(points);
    spreadOnScreen(points);
    keepInside(points);
    spreadOnScreen(points);
    keepInside(points);
    return points;
  }

  function keepInside(points) {
    camera.updateMatrixWorld(true);
    group.updateMatrixWorld(true);
    const marginX = width < 640 ? 96 : 92;
    const marginY = width < 640 ? 92 : 72;
    points.forEach((point) => {
      projected.set(point.x, point.y, point.z).applyMatrix4(group.matrixWorld).project(camera);
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      if (x < marginX) point.x += marginX - x;
      if (x > width - marginX) point.x -= x - (width - marginX);
      if (y < marginY) point.y += y - marginY;
      if (y > height - marginY) point.y -= height - marginY - y;
    });
  }

  function spreadOnScreen(points) {
    camera.updateMatrixWorld(true);
    group.updateMatrixWorld(true);
    for (let step = 0; step < 28; step += 1) {
      let moved = false;
      const screen = points.map((point) => {
        projected.set(point.x, point.y, point.z).applyMatrix4(group.matrixWorld).project(camera);
        return {
          x: (projected.x * 0.5 + 0.5) * width,
          y: (-projected.y * 0.5 + 0.5) * height,
        };
      });
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const dx = screen[j].x - screen[i].x;
          const dy = screen[j].y - screen[i].y;
          const overlapX = (width < 640 ? 156 : 196) - Math.abs(dx);
          const overlapY = (width < 640 ? 56 : 64) - Math.abs(dy);
          if (overlapX <= 0 || overlapY <= 0) continue;
          moved = true;
          const pushX = (dx === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dx)) * (overlapX / 2 + 2);
          const pushY = (dy === 0 ? (j % 2 === 0 ? -1 : 1) : Math.sign(dy)) * (overlapY / 2 + 2);
          points[i].x -= pushX;
          points[i].y += pushY;
          points[j].x += pushX;
          points[j].y -= pushY;
        }
      }
      if (!moved) break;
    }
  }

  function separate(points) {
    const min = Math.max(108, Math.min(width, height) * 0.16);
    for (let step = 0; step < 8; step += 1) {
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const dx = points[j].x - points[i].x;
          const dy = points[j].y - points[i].y;
          const dz = points[j].z - points[i].z;
          const dist = Math.hypot(dx, dy, dz) || 0.001;
          if (dist >= min) continue;
          const push = (min - dist) / 2;
          const nx = dx / dist;
          const ny = dy / dist;
          const nz = dz / dist;
          points[i].x -= nx * push;
          points[i].y -= ny * push;
          points[i].z -= nz * push;
          points[j].x += nx * push;
          points[j].y += ny * push;
          points[j].z += nz * push;
        }
      }
    }
  }

  function paintCard(card) {
    const tag = card.tag;
    card.el.dataset.word = tag.word;
    card.el.dataset.family = glassFamily(tag.category);
    card.el.querySelector(".glass-word").textContent = tag.label;
    card.el.setAttribute("aria-label", tag.label);
    card.el.replaceChildren(card.el.querySelector(".glass-word"), card.el.querySelector(".glass-mark"));
    card.el.classList.toggle("is-selected", selectedWords.has(tag.word));
    card.el.classList.toggle("is-match", Boolean(searchMatches && searchMatches.has(tag.word)));
    card.el.classList.toggle("is-dim", Boolean(searchMatches && !searchMatches.has(tag.word)));
  }

  function makeCard(tag) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "glass-card";
    el.innerHTML = `<span class="glass-word"></span><span class="glass-mark" aria-hidden="true"></span>`;
    const object = new CSS3DSprite(el);
    group.add(object);
    const card = { tag, object, el, target: { x: 0, y: 0, z: 0 } };
    paintCard(card);
    return card;
  }

  function clearCards() {
    cards.splice(0).forEach((card) => {
      group.remove(card.object);
    });
    if (hub) {
      group.remove(hub);
      hub = null;
    }
  }

  function pickVisible(tags) {
    const budget = cardBudget();
    if (tags.length <= budget) return tags.slice();
    const chosen = [];
    const used = new Set();
    tags.forEach((tag) => {
      if (selectedWords.has(tag.word) && chosen.length < budget) {
        chosen.push(tag);
        used.add(tag.word);
      }
    });
    let cursor = poolIndex % tags.length;
    let guard = 0;
    while (chosen.length < budget && guard < tags.length * 2) {
      const tag = tags[cursor % tags.length];
      cursor += 1;
      guard += 1;
      if (used.has(tag.word)) continue;
      chosen.push(tag);
      used.add(tag.word);
    }
    poolIndex = cursor;
    return chosen;
  }

  function applyLayout(animate) {
    const points = layout(cards.length + (mode === "MIND MAP" ? 1 : 0));
    let offset = 0;
    if (mode === "MIND MAP") {
      if (!hub) {
        const el = document.createElement("div");
        el.className = "glass-card is-hub";
        el.textContent = handlers.hubLabel?.() || "All";
        hub = new CSS3DSprite(el);
        group.add(hub);
      } else {
        hub.element.textContent = handlers.hubLabel?.() || hub.element.textContent;
      }
      const origin = points[0] || { x: 0, y: 0, z: 0 };
      if (animate && !reduced) {
        hub.userData.from = hub.position.clone();
        hub.userData.to = origin;
      } else {
        hub.position.set(origin.x, origin.y, origin.z);
      }
      offset = 1;
    } else if (hub) {
      group.remove(hub);
      hub = null;
    }
    const from = cards.map((card) => card.object.position.clone());
    cards.forEach((card, index) => {
      const point = points[index + offset] || { x: 0, y: 0, z: 0 };
      card.target = point;
      if (animate && !reduced) {
        card.from = from[index] || card.object.position.clone();
      } else {
        card.object.position.set(point.x, point.y, point.z);
      }
    });
    if (animate && !reduced) {
      morph = { start: performance.now(), duration: 900 + Math.min(500, cards.length * 8) };
    } else {
      morph = null;
    }
  }

  function rebuild(tags, animate) {
    const visible = pickVisible(tags);
    const same = visible.length === cards.length && cards.length > 0;
    if (!same) {
      clearCards();
      visible.forEach((tag) => cards.push(makeCard(tag)));
      applyLayout(false);
      return;
    }
    visible.forEach((tag, index) => {
      cards[index].tag = tag;
      paintCard(cards[index]);
    });
    applyLayout(animate);
  }

  function setPool(tags, selected, nextMode, options = {}) {
    pool = tags.slice();
    selectedWords = selected instanceof Set ? selected : new Set(selected || []);
    if (nextMode) mode = nextMode;
    rebuild(pool, Boolean(options.animate));
  }

  function setSelected(selected) {
    selectedWords = selected instanceof Set ? selected : new Set(selected || []);
    cards.forEach(paintCard);
  }

  function morphTo(next) {
    mode = next;
    applyLayout(true);
  }

  function resetView() {
    spin.x = -0.12;
    spin.y = 0.35;
    spin.vx = 0;
    spin.vy = 0;
    const minSide = Math.min(width, height);
    if (width < 360) zoom = 1000;
    else if (minSide < 500) zoom = 1080;
    else if (minSide < 820) zoom = Math.max(1120, minSide * 1.64);
    else zoom = Math.max(860, minSide * 1.48);
    camera.position.set(0, 0, zoom);
  }

  function resize() {
    const nextW = Math.max(1, root.clientWidth);
    const nextH = Math.max(1, root.clientHeight);
    const changed = nextW !== width || nextH !== height;
    width = nextW;
    height = nextH;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    if (changed && pool.length) rebuild(pool, false);
  }

  function cardFromEvent(event) {
    const node = event.target.closest?.(".glass-card");
    if (!node || node.classList.contains("is-hub")) return null;
    return cards.find((card) => card.el === node) || null;
  }

  function onPointerDown(event) {
    if (event.button && event.button !== 0) return;
    pointer.id = event.pointerId;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    pointer.dragging = false;
    const card = cardFromEvent(event);
    pointer.word = card ? card.tag.word : null;
    root.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    const over = cardFromEvent(event);
    const nextHover = over ? over.tag.word : null;
    if (nextHover !== hoverWord) {
      hoverWord = nextHover;
      cards.forEach((card) => card.el.classList.toggle("is-hover", card.tag.word === hoverWord));
    }
    if (pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.lastX;
    const dy = event.clientY - pointer.lastY;
    const threshold = event.pointerType === "touch" ? 12 : 8;
    if (!pointer.dragging && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > threshold) {
      pointer.dragging = true;
      pointer.word = null;
    }
    if (pointer.dragging) {
      spin.y += dx * 0.005;
      spin.x += dy * 0.005;
      spin.x = Math.max(-1.2, Math.min(1.2, spin.x));
      spin.vy = dx * 0.005;
      spin.vx = dy * 0.005;
    }
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
  }

  function onPointerUp(event) {
    if (pointer.id !== event.pointerId) return;
    if (!pointer.dragging && pointer.word) {
      const card = cards.find((item) => item.tag.word === pointer.word);
      handlers.onSelect?.(pointer.word, card?.el.getBoundingClientRect());
    }
    pointer.id = null;
    pointer.word = null;
    pointer.dragging = false;
  }

  function onPointerLeave() {
    hoverWord = null;
    cards.forEach((card) => card.el.classList.remove("is-hover"));
  }

  function onWheel(event) {
    event.preventDefault();
    zoom = Math.max(520, Math.min(2200, zoom + event.deltaY * 0.6));
  }

  function touchDistance(event) {
    const [a, b] = event.touches;
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  function nextPoolTag(exclude) {
    if (!pool.length) return null;
    for (let i = 0; i < pool.length; i += 1) {
      const tag = pool[poolIndex % pool.length];
      poolIndex += 1;
      if (!exclude.has(tag.word)) return tag;
    }
    return null;
  }

  function replaceFarCards(now) {
    if (paused || morph || now - lastReplace < 1400 || pool.length <= cards.length) return;
    lastReplace = now;
    const ranked = cards
      .map((card) => {
        card.object.getWorldPosition(world);
        return { card, dist: camera.position.distanceTo(world) };
      })
      .sort((a, b) => b.dist - a.dist);
    const visible = new Set(cards.map((card) => card.tag.word));
    let replaced = 0;
    for (const item of ranked) {
      if (replaced >= 2) break;
      const word = item.card.tag.word;
      if (word === hoverWord || selectedWords.has(word) || searchMatches?.has(word)) continue;
      const next = nextPoolTag(visible);
      if (!next) break;
      visible.delete(word);
      visible.add(next.word);
      item.card.tag = next;
      paintCard(item.card);
      replaced += 1;
    }
  }

  function injectMatches(words) {
    if (!words || !words.size) return;
    const visible = new Set(cards.map((card) => card.tag.word));
    const missing = [...words].filter((word) => !visible.has(word));
    missing.forEach((word) => {
      const tag = pool.find((item) => item.word === word) || handlers.lookup?.(word);
      if (!tag) return;
      const slot = cards.find((card) => card.tag.word !== hoverWord && !selectedWords.has(card.tag.word) && !words.has(card.tag.word));
      if (!slot) return;
      slot.tag = tag;
      paintCard(slot);
    });
  }

  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerup", onPointerUp);
  root.addEventListener("pointercancel", onPointerUp);
  root.addEventListener("pointerleave", onPointerLeave);
  root.addEventListener("wheel", onWheel, { passive: false });
  root.addEventListener("touchstart", (event) => {
    if (event.touches.length === 2) pinch.distance = touchDistance(event);
  }, { passive: true });
  root.addEventListener("touchmove", (event) => {
    if (event.touches.length !== 2) return;
    const next = touchDistance(event);
    if (pinch.distance) zoom = Math.max(520, Math.min(2200, zoom + (pinch.distance - next) * 1.4));
    pinch.distance = next;
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    hidden = document.hidden;
  });
  motionQuery.addEventListener?.("change", () => {
    reduced = motionQuery.matches;
  });

  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  resetView();

  function frame(now) {
    frameId = requestAnimationFrame(frame);
    if (hidden) return;
    const hoverTarget = hoverWord ? 0.22 : 1;
    hoverSlow += (hoverTarget - hoverSlow) * 0.08;
    if (!paused && autoRotate && pointer.id == null && !reduced) {
      spin.y += 0.0032 * rotateSpeed * hoverSlow * spinBoost;
    }
    if (pointer.id == null) {
      spin.y += spin.vy;
      spin.x += spin.vx;
      spin.vx *= 0.92;
      spin.vy *= 0.92;
    }
    if (morph) {
      const t = Math.min(1, (now - morph.start) / morph.duration);
      const k = easeInOut(t);
      cards.forEach((card) => {
        const from = card.from || card.object.position;
        card.object.position.set(
          from.x + (card.target.x - from.x) * k,
          from.y + (card.target.y - from.y) * k,
          from.z + (card.target.z - from.z) * k,
        );
      });
      if (hub?.userData.from && hub.userData.to) {
        hub.position.lerpVectors(
          new THREE.Vector3(hub.userData.from.x, hub.userData.from.y, hub.userData.from.z),
          new THREE.Vector3(hub.userData.to.x, hub.userData.to.y, hub.userData.to.z),
          k,
        );
      }
      if (t >= 1) morph = null;
    }
    group.rotation.x = spin.x;
    group.rotation.y = spin.y;
    camera.position.z += (zoom - camera.position.z) * 0.12;
    camera.lookAt(0, 0, 0);
    group.updateMatrixWorld(true);
    cards.forEach((card) => {
      card.object.getWorldPosition(world);
      const dist = camera.position.distanceTo(world);
      const depth = Math.max(0.72, Math.min(1.18, dist / Math.max(1, camera.position.z)));
      const hover = card.tag.word === hoverWord ? 1.08 : 1;
      const match = searchMatches?.has(card.tag.word) ? 1.12 : 1;
      card.object.scale.setScalar(depth * hover * match);
      if (searchMatches?.has(card.tag.word) && card.target) {
        card.object.position.z += (card.target.z + 90 - card.object.position.z) * 0.08;
      } else if (card.target && !morph) {
        card.object.position.z += (card.target.z - card.object.position.z) * 0.08;
      }
      const fade = Math.max(0.28, Math.min(1, 1.35 - (dist / Math.max(1, camera.position.z)) * 0.55));
      card.el.style.opacity = selectedWords.has(card.tag.word) ? String(Math.min(fade, 0.42)) : String(searchMatches && !searchMatches.has(card.tag.word) ? fade * 0.28 : fade);
    });
    if (!paused) replaceFarCards(now);
    renderer.render(scene, camera);
    hideCollidingCards();
  }

  function rectsOverlap(a, b, gap) {
    return !(a.right + gap <= b.left || a.left >= b.right + gap || a.bottom + gap <= b.top || a.top >= b.bottom + gap);
  }

  function hideCollidingCards() {
    const ranked = cards.map((card) => {
      card.object.getWorldPosition(world);
      return {
        card,
        dist: camera.position.distanceTo(world),
        rect: card.el.getBoundingClientRect(),
      };
    }).sort((a, b) => a.dist - b.dist);
    const kept = [];
    ranked.forEach((item) => {
      const collide = kept.some((other) => rectsOverlap(item.rect, other.rect, 6));
      item.card.el.classList.toggle("is-occluded", collide);
      if (!collide) kept.push(item);
    });
  }
  frameId = requestAnimationFrame(frame);

  return {
    setPool,
    setSelected,
    morphTo,
    setMode: morphTo,
    resetView,
    setAutoRotate(value) {
      autoRotate = Boolean(value);
    },
    setRotationSpeed(value) {
      rotateSpeed = Number(value) || 1;
    },
    setPaused(value) {
      paused = Boolean(value);
    },
    setSpinBoost(value) {
      spinBoost = Number(value) || 1;
    },
    setSearch(words) {
      searchMatches = words && words.size ? words : null;
      if (searchMatches) injectMatches(searchMatches);
      cards.forEach(paintCard);
    },
    highlight(word, on) {
      const card = cards.find((item) => item.tag.word === word);
      if (card) card.el.classList.toggle("is-flash", Boolean(on));
    },
    cardRect(word) {
      const card = cards.find((item) => item.tag.word === word);
      return card ? card.el.getBoundingClientRect() : null;
    },
    visibleWords() {
      return cards.map((card) => card.tag.word);
    },
    cardCount() {
      return cards.length;
    },
    dispose() {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    },
  };
}
