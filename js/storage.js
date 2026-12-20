const PREFIX = "promptspace.";

export function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJson(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

export function loadFavorites() {
  const legacy = loadJson("favorites", null);
  if (Array.isArray(legacy)) return legacy;
  try {
    const old = JSON.parse(localStorage.getItem("prompt-cloud-favorites") || "[]");
    return Array.isArray(old) ? old : [];
  } catch {
    return [];
  }
}

export function saveFavorites(words) {
  saveJson("favorites", words);
}

export function loadSession() {
  return loadJson("session", null);
}

export function saveSession(session) {
  saveJson("session", session);
}
