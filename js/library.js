import { CATEGORIES, TAGS } from "../knowledge.js";

export const PROMPT_CATEGORIES = [
  "Subject",
  "Environment",
  "Weather",
  "Lighting",
  "Camera Angle",
  "Camera Movement",
  "Motion",
  "Visual Style",
  "Mood",
  "Colors",
  "Special Effects",
  "Composition",
  "Textures",
  "Realism",
  "Animation Style",
  "Sound Effects",
  "Writing Style",
  "Tone of Voice",
  "Audience",
  "Negative Prompt",
];

const EXTRA = {
  Subject: ["person", "portrait subject", "product", "hero car", "dancer", "chef", "traveler", "child portrait", "couple", "animal subject", "fashion model", "athlete", "musician subject", "robot", "dragon", "knight", "astronaut", "sailor subject"],
  Environment: ["forest clearing", "city street", "studio backdrop", "mountain lake", "desert road", "cozy interior", "space station", "underwater reef", "snowy village", "rooftop night", "market square", "quiet library", "rainy alley", "flower field"],
  Weather: ["snowfall", "strong wind", "snowflakes", "cold front", "light rain", "clear sky"],
  Lighting: ["cold lighting", "warm practical light", "rim light", "soft window light", "neon spill", "moonlit", "golden hour light", "overcast soft light", "candle glow", "hard sunlight"],
  "Camera Angle": ["close-up", "wide shot", "aerial view", "low angle", "bird's eye", "eye level", "dutch angle", "over the shoulder", "macro detail", "worm's eye"],
  "Camera Movement": ["static camera", "handheld camera", "slow dolly in", "tracking shot", "crane up", "orbit shot", "pan left", "push in", "pull out", "steadicam follow"],
  Motion: ["slow motion", "gentle motion", "frozen moment", "fast action", "drifting particles", "hair in wind", "fabric motion"],
  "Visual Style": ["cinematic", "photoreal", "editorial", "noir", "watercolor", "anime", "cyberpunk", "vintage film", "minimal", "luxury commercial"],
  Mood: ["quiet wonder", "tense", "hopeful", "melancholy mood", "joyful", "mysterious"],
  Colors: ["icy blue", "warm amber", "muted palette", "high contrast color", "soft pastels", "deep crimson"],
  "Special Effects": ["volumetric fog", "floating particles", "light leaks", "sparks", "god rays", "film grain", "bokeh lights"],
  Composition: ["rule of thirds", "centered subject", "leading lines", "symmetrical frame", "negative space", "foreground frame"],
  Textures: ["wet asphalt", "fresh snow texture", "brushed metal", "soft fabric", "rough stone", "glass reflections"],
  Realism: ["photorealistic", "documentary realism", "stylized realism", "hyperreal detail"],
  "Animation Style": ["3d cartoon", "stop motion", "anime motion", "clay animation", "smooth animation"],
  "Sound Effects": ["wind sound", "rain sound", "footsteps", "distant traffic", "crackling fire", "quiet room tone"],
  "Writing Style": ["concise", "lyrical", "journalistic", "technical", "storytelling"],
  "Tone of Voice": ["formal", "friendly", "urgent", "calm voice", "confident"],
  Audience: ["general audience", "children", "professionals", "shoppers", "travelers", "students"],
  "Negative Prompt": ["blurry", "low quality", "watermark", "extra fingers", "distorted face", "text artifacts", "oversaturated", "cropped subject", "flicker", "morphing"],
};

export const MODE_CATEGORIES = {
  "text-to-image": ["Subject", "Environment", "Weather", "Lighting", "Camera Angle", "Visual Style", "Mood", "Colors", "Composition", "Textures", "Realism", "Special Effects", "Negative Prompt", "Seasons", "Time", "City", "Forest"],
  "text-to-video": ["Subject", "Environment", "Weather", "Lighting", "Camera Angle", "Camera Movement", "Motion", "Visual Style", "Mood", "Colors", "Special Effects", "Animation Style", "Sound Effects", "Composition", "Negative Prompt"],
  "image-to-video": ["Camera Movement", "Motion", "Animation Style", "Lighting", "Sound Effects", "Special Effects", "Mood", "Negative Prompt"],
  "text-to-text": ["Writing Style", "Tone of Voice", "Audience", "Mood", "Subject", "Environment"],
  "image-editing": ["Lighting", "Colors", "Visual Style", "Textures", "Realism", "Special Effects", "Negative Prompt", "Mood"],
};

export const RECOMMENDATIONS = {
  snow: ["blizzard", "strong wind", "snowflakes", "winter", "cold lighting", "slow motion"],
  blizzard: ["snow", "strong wind", "whiteout", "winter", "cold lighting"],
  rain: ["drizzle", "puddle", "storm", "overcast", "wet asphalt"],
  night: ["moon", "neon", "street", "quiet"],
  product: ["studio backdrop", "soft window light", "luxury commercial", "centered subject"],
  car: ["hero car", "tracking shot", "wet asphalt", "luxury commercial"],
  portrait: ["eye level", "soft window light", "shallow"],
  forest: ["god rays", "mist", "moss", "wonder"],
  desert: ["heat", "hard sunlight", "wide shot", "dust"],
  winter: ["snow", "frost", "cold lighting", "blizzard"],
};

export const CONTRADICTIONS = [
  ["static camera", "handheld camera"],
  ["static camera", "handheld"],
  ["static camera", "tracking shot"],
  ["slow motion", "fast action"],
  ["slow motion", "fast"],
  ["still", "fast"],
  ["day", "night"],
  ["photoreal", "anime"],
  ["photorealistic", "3d cartoon"],
  ["close-up", "wide shot"],
  ["close-up", "wide"],
  ["silence", "crowd"],
];

const CATEGORY_COLORS = {
  Subject: "#f0b36a",
  Environment: "#7dcea0",
  Weather: "#7ec8ff",
  Lighting: "#ffe08a",
  Light: "#ffe08a",
  "Camera Angle": "#d7b4ff",
  "Camera Movement": "#c3a6ff",
  Camera: "#d7b4ff",
  Motion: "#ff9f7a",
  "Visual Style": "#ff8fb3",
  Mood: "#f6a6c1",
  Colors: "#9ad7ff",
  Color: "#9ad7ff",
  "Special Effects": "#8ef0e0",
  Composition: "#b7c4ff",
  Textures: "#e0c090",
  Realism: "#cfe7ff",
  "Animation Style": "#ffb3d9",
  "Sound Effects": "#9be7c4",
  "Writing Style": "#f0d48a",
  "Tone of Voice": "#f0c2a0",
  Audience: "#b9e0c8",
  "Negative Prompt": "#ff9b9b",
};

function titleCase(word) {
  return word.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function makeTag(word, category) {
  const label = word.trim().toLowerCase();
  return {
    word: label,
    label: titleCase(label),
    category,
    meaning: `${titleCase(label)} shapes the ${category.toLowerCase()} of the prompt.`,
    example: `Use ${label} when the scene should clearly include ${label}.`,
    sentences: [
      `A faint hint of ${label} appears.`,
      `${titleCase(label)} is lightly present.`,
      `${titleCase(label)} is clearly present.`,
      `${titleCase(label)} strongly shapes the scene.`,
      `The frame is dominated by ${label}.`,
    ],
    color: CATEGORY_COLORS[category] || "#8fd4e6",
  };
}

export function buildLibrary(customTags = []) {
  const byWord = new Map();
  TAGS.forEach((tag) => {
    if (!byWord.has(tag.word)) {
      byWord.set(tag.word, {
        ...makeTag(tag.word, tag.category),
        meaning: tag.explain,
        example: tag.sentences[2],
        sentences: tag.sentences,
      });
    }
  });

  Object.entries(EXTRA).forEach(([category, words]) => {
    words.forEach((word) => {
      const key = word.toLowerCase();
      if (!byWord.has(key)) byWord.set(key, makeTag(key, category));
      else if (!byWord.get(key).categories) byWord.get(key).categories = [byWord.get(key).category];
      const item = byWord.get(key);
      item.categories = Array.from(new Set([...(item.categories || [item.category]), category]));
    });
  });

  customTags.forEach((tag) => {
    const key = String(tag.word || "").trim().toLowerCase();
    if (!key) return;
    byWord.set(key, {
      ...makeTag(key, tag.category || "Subject"),
      custom: true,
      meaning: tag.meaning || `${titleCase(key)} is a custom direction.`,
      example: tag.example || `Add ${key} when the idea needs that detail.`,
    });
  });

  const libraryCategories = [
    "All",
    ...PROMPT_CATEGORIES,
    ...CATEGORIES.filter((item) => item.name !== "All").map((item) => item.name),
  ];

  return {
    tags: [...byWord.values()],
    byWord,
    categories: [...new Set(libraryCategories)],
  };
}

const CATEGORY_ALIASES = {
  Lighting: ["Lighting", "Light"],
  Colors: ["Colors", "Color"],
  "Camera Angle": ["Camera Angle", "Camera"],
  "Camera Movement": ["Camera Movement", "Camera"],
  Motion: ["Motion"],
  Mood: ["Mood"],
  Weather: ["Weather"],
};

export function tagsForView(library, { category, query }) {
  const needle = query.trim().toLowerCase();
  const accepted = new Set(CATEGORY_ALIASES[category] || [category]);
  return library.tags.filter((tag) => {
    const cats = tag.categories || [tag.category];
    const inCategory = category === "All" || cats.some((name) => accepted.has(name)) || accepted.has(tag.category);
    if (!inCategory) return false;
    if (!needle) return true;
    return tag.word.includes(needle) || tag.label.toLowerCase().includes(needle) || cats.some((name) => name.toLowerCase().includes(needle));
  });
}

export function categoriesForMode(library, mode) {
  const preferred = MODE_CATEGORIES[mode] || MODE_CATEGORIES["text-to-video"];
  const rest = library.categories.filter((name) => name !== "All" && !preferred.includes(name));
  return ["All", ...preferred, ...rest];
}

export function pageOf(items, page, size) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const safe = Math.min(Math.max(0, page), pages - 1);
  return { page: safe, pages, items: items.slice(safe * size, safe * size + size) };
}

export function recommendationsFor(words) {
  const found = [];
  words.forEach((word) => {
    (RECOMMENDATIONS[word] || []).forEach((item) => {
      if (!words.includes(item) && !found.includes(item)) found.push(item);
    });
  });
  return found.slice(0, 8);
}

export function contradictionsFor(words) {
  const set = new Set(words);
  return CONTRADICTIONS.filter(([a, b]) => set.has(a) && set.has(b)).map(([a, b]) => `${a} and ${b}`);
}

const FAMILY_MAP = {
  Weather: "weather",
  Seasons: "nature",
  Sky: "weather",
  Water: "environment",
  Forest: "nature",
  Mountains: "nature",
  Desert: "environment",
  Coast: "environment",
  Countryside: "nature",
  City: "environment",
  Architecture: "environment",
  Interiors: "environment",
  Light: "lighting",
  Lighting: "lighting",
  Color: "style",
  Colors: "style",
  Camera: "camera",
  "Camera Angle": "camera",
  "Camera Movement": "camera",
  Motion: "camera",
  People: "subject",
  Animals: "nature",
  Plants: "nature",
  Materials: "environment",
  Food: "subject",
  Mood: "style",
  Subject: "subject",
  Environment: "environment",
  "Visual Style": "style",
  "Animation Style": "style",
  Realism: "style",
  "Special Effects": "style",
  Composition: "camera",
  Textures: "environment",
  "Sound Effects": "environment",
  "Writing Style": "style",
  "Tone of Voice": "style",
  Audience: "subject",
  "Negative Prompt": "camera",
};

export function glassFamily(category) {
  return FAMILY_MAP[category] || "subject";
}

export function searchLibrary(library, query, limit = 12) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const starts = [];
  const contains = [];
  library.tags.forEach((tag) => {
    const word = tag.word;
    const label = tag.label.toLowerCase();
    if (word.startsWith(needle) || label.startsWith(needle)) starts.push(tag);
    else if (word.includes(needle) || label.includes(needle)) contains.push(tag);
  });
  return [...starts, ...contains].slice(0, limit);
}
