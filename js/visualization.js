import * as THREE from "three";
import { CSS3DRenderer, CSS3DSprite } from "three/addons/renderers/CSS3DRenderer.js";

const CARD_W = 136;
const CARD_H = 64;
const world = new THREE.Vector3();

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
  let autoRotate = false;
  let width = 1;
  let height = 1;
  let zoom = 920;
  const spin = { x: -0.12, y: 0.35, vx: 0, vy: 0 };
  const pointer = { id: null, x: 0, y: 0, lastX: 0, lastY: 0, dragging: false, word: null };
  const pinch = { distance: 0 };

  function layout(count) {
    const points = [];
    if (mode === "HELIX") {
      const turns = Math.max(2, count / 6);
      const radius = Math.min(width, height) * 0.28;
      const span = Math.max(180, height * 0.62);
      for (let i = 0; i < count; i += 1) {
        const t = count === 1 ? 0.5 : i / (count - 1);
        const angle = t * Math.PI * 2 * turns;
        points.push({ x: Math.cos(angle) * radius, y: (t - 0.5) * span, z: Math.sin(angle) * radius });
      }
    } else if (mode === "GRID") {
      const cols = Math.ceil(Math.sqrt(count));
      const rows = Math.ceil(count / cols);
      const gapX = Math.min(156, (width - 80) / Math.max(1, cols));
      const gapY = Math.min(84, (height - 70) / Math.max(1, rows));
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
      const cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(count))));
      const rows = Math.ceil(count / cols);
      const gapX = Math.min(148, (width - 80) / Math.max(1, cols));
      const gapY = Math.min(78, (height - 70) / Math.max(1, rows));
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
        const radius = 40 + t * Math.min(width, height) * 0.38;
        points.push({
          x: Math.cos(angle) * radius,
          y: Math.sin(i * 1.7) * 28,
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
        const radius = ring === 0 ? Math.min(width, height) * 0.22 : Math.min(width, height) * 0.36;
        points.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius * 0.72, z: ring * 20 });
      }
    } else {
      const radius = Math.max(150, Math.min(width, height) * 0.34);
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i += 1) {
        const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * i;
        points.push({ x: Math.cos(theta) * r * radius, y: y * radius, z: Math.sin(theta) * r * radius });
      }
    }
    separate(points);
    if (mode !== "WALL") spreadOnScreen(points);
    keepInside(points);
    if (mode !== "WALL") spreadOnScreen(points);
    return points;
  }

  function keepInside(points) {
    camera.updateMatrixWorld(true);
    group.updateMatrixWorld(true);
    const projected = new THREE.Vector3();
    const marginX = width < 640 ? 58 : 78;
    const marginY = width < 640 ? 34 : 46;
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
    const projected = new THREE.Vector3();
    for (let step = 0; step < 18; step += 1) {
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
          const overlapX = (width < 640 ? 104 : 128) - Math.abs(dx);
          const overlapY = (width < 640 ? 58 : 68) - Math.abs(dy);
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
    const min = Math.max(118, Math.min(width, height) * 0.2);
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

  function clearCards() {
    cards.splice(0).forEach((card) => {
      group.remove(card.object);
      card.object.element.remove();
    });
    if (hub) {
      group.remove(hub);
      hub.element.remove();
      hub = null;
    }
  }

  function makeCard(tag, selected) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "glass-card" + (selected ? " is-selected" : "");
    el.dataset.word = tag.word;
    el.style.setProperty("--card", tag.color);
    el.innerHTML = `<span class="glass-word"></span><span class="glass-cat"></span>`;
    el.querySelector(".glass-word").textContent = tag.label;
    el.querySelector(".glass-cat").textContent = tag.category;
    el.addEventListener("pointerenter", (event) => handlers.onHover?.(tag, event));
    el.addEventListener("pointerleave", () => handlers.onHover?.(null));
    const object = new CSS3DSprite(el);
    group.add(object);
    return { tag, object, el };
  }

  let lastTags = [];
  let lastSelected = new Set();
  let lastHub = "";

  function setCards(tags, selectedWords, hubLabel, nextMode) {
    if (nextMode) mode = nextMode;
    lastTags = tags;
    lastSelected = selectedWords;
    lastHub = hubLabel;
    clearCards();
    const points = layout(tags.length + (mode === "MIND MAP" && hubLabel ? 1 : 0));
    let offset = 0;
    if (mode === "MIND MAP" && hubLabel) {
      const el = document.createElement("div");
      el.className = "glass-card is-hub";
      el.textContent = hubLabel;
      hub = new CSS3DSprite(el);
      hub.position.set(points[0].x, points[0].y, points[0].z);
      group.add(hub);
      offset = 1;
    }
    tags.forEach((tag, index) => {
      const card = makeCard(tag, selectedWords.has(tag.word));
      const point = points[index + offset] || { x: 0, y: 0, z: 0 };
      card.object.position.set(point.x, point.y, point.z);
      card.target = point;
      cards.push(card);
    });
  }

  function setSelected(selectedWords) {
    cards.forEach((card) => {
      card.el.classList.toggle("is-selected", selectedWords.has(card.tag.word));
    });
  }

  function setMode(next) {
    mode = next;
    const tags = cards.map((card) => card.tag);
    const selected = new Set(cards.filter((card) => card.el.classList.contains("is-selected")).map((card) => card.tag.word));
    const label = hub ? hub.element.textContent : "";
    setCards(tags, selected, label);
  }

  function resetView() {
    spin.x = -0.12;
    spin.y = 0.35;
    spin.vx = 0;
    spin.vy = 0;
    zoom = Math.max(640, Math.min(width, height) * 1.55);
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
    if (changed && lastTags.length) setCards(lastTags, lastSelected, lastHub, mode);
  }

  function onPointerDown(event) {
    if (event.button && event.button !== 0) return;
    pointer.id = event.pointerId;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    pointer.dragging = false;
    const card = event.target.closest?.(".glass-card");
    pointer.word = card && !card.classList.contains("is-hub") ? card.dataset.word : null;
    root.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.lastX;
    const dy = event.clientY - pointer.lastY;
    if (!pointer.dragging && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 8) {
      pointer.dragging = true;
    }
    if (pointer.dragging) {
      spin.y += dx * 0.005;
      spin.x += dy * 0.005;
      spin.x = Math.max(-1.2, Math.min(1.2, spin.x));
      spin.vy = dx * 0.005;
      spin.vx = dy * 0.005;
      handlers.onHover?.(null);
    }
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
  }

  function onPointerUp(event) {
    if (pointer.id !== event.pointerId) return;
    if (!pointer.dragging && pointer.word) handlers.onSelect?.(pointer.word);
    pointer.id = null;
    pointer.word = null;
    pointer.dragging = false;
  }

  function onWheel(event) {
    event.preventDefault();
    zoom = Math.max(520, Math.min(1800, zoom + event.deltaY * 0.6));
  }

  function touchDistance(event) {
    const [a, b] = event.touches;
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerup", onPointerUp);
  root.addEventListener("pointercancel", onPointerUp);
  root.addEventListener("wheel", onWheel, { passive: false });
  root.addEventListener("touchstart", (event) => {
    if (event.touches.length === 2) pinch.distance = touchDistance(event);
  }, { passive: true });
  root.addEventListener("touchmove", (event) => {
    if (event.touches.length !== 2) return;
    const next = touchDistance(event);
    if (pinch.distance) zoom = Math.max(520, Math.min(1800, zoom + (pinch.distance - next) * 1.4));
    pinch.distance = next;
  }, { passive: true });

  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  resetView();

  function frame() {
    if (autoRotate && pointer.id == null) spin.y += 0.0035;
    if (pointer.id == null) {
      spin.y += spin.vy;
      spin.x += spin.vx;
      spin.vx *= 0.92;
      spin.vy *= 0.92;
    }
    group.rotation.x = spin.x;
    group.rotation.y = spin.y;
    camera.position.z += (zoom - camera.position.z) * 0.12;
    camera.lookAt(0, 0, 0);
    group.updateMatrixWorld(true);
    cards.forEach((card) => {
      card.object.getWorldPosition(world);
      const dist = camera.position.distanceTo(world);
      const scale = Math.max(0.78, Math.min(1.2, dist / Math.max(1, camera.position.z)));
      card.object.scale.setScalar(scale);
    });
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    setCards,
    setSelected,
    setMode,
    resetView,
    setAutoRotate(value) {
      autoRotate = value;
    },
    cardCount() {
      return cards.length;
    },
  };
}
