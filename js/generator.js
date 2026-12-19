const SECTION_FOR = {
  Subject: "Subject",
  People: "Subject",
  Animals: "Subject",
  Food: "Subject",
  Environment: "Environment",
  Forest: "Environment",
  Mountains: "Environment",
  Desert: "Environment",
  Coast: "Environment",
  Countryside: "Environment",
  City: "Environment",
  Architecture: "Environment",
  Interiors: "Environment",
  Water: "Environment",
  Sky: "Environment",
  Weather: "Environment",
  Seasons: "Environment",
  Time: "Environment",
  Motion: "Action",
  "Camera Angle": "Camera",
  "Camera Movement": "Camera",
  Camera: "Camera",
  Lighting: "Lighting",
  Light: "Lighting",
  "Visual Style": "Style",
  "Animation Style": "Style",
  Realism: "Style",
  Mood: "Style",
  Colors: "Details",
  Color: "Details",
  Textures: "Details",
  Materials: "Details",
  Plants: "Details",
  "Special Effects": "Details",
  Composition: "Details",
  "Sound Effects": "Details",
  "Writing Style": "Format",
  "Tone of Voice": "Tone",
  Audience: "Audience",
  "Negative Prompt": "Restrictions",
};

const INTENSITY = ["barely", "lightly", "clearly", "strongly", "overwhelmingly"];

function phrase(tag, strength) {
  const level = INTENSITY[strength] || INTENSITY[2];
  if (tag.sentences && tag.sentences[strength]) return tag.sentences[strength];
  return `${tag.label} is ${level} present.`;
}

function textPhrase(tag, strength) {
  const level = INTENSITY[strength] || INTENSITY[2];
  return `${tag.word} (${level})`;
}

export function sentenceFor(tag, strength = 2) {
  return phrase(tag, strength);
}

function groupSelected(selected, library) {
  const groups = new Map();
  selected.forEach((item) => {
    const tag = library.byWord.get(item.word);
    if (!tag || tag.category === "Negative Prompt") return;
    const section = SECTION_FOR[tag.category] || "Details";
    if (!groups.has(section)) groups.set(section, []);
    groups.get(section).push(sentenceFor(tag, item.strength));
  });
  return groups;
}

function ideaLine(idea) {
  const text = idea.trim();
  if (!text) return "";
  return text.endsWith(".") ? text : `${text}.`;
}

function toggleLines(toggles, mode) {
  const lines = [];
  if (toggles.preserveSubject) lines.push("Preserve the original subject.");
  if (toggles.preserveFace) lines.push("Preserve the face.");
  if (toggles.preserveClothing) lines.push("Preserve the clothing.");
  if (toggles.preserveLogo) lines.push("Preserve any logo.");
  if (toggles.noMorphing) lines.push("Do not morph the subject.");
  if (toggles.noFlickering) lines.push("Avoid flicker between frames.");
  if (toggles.noDistortion) lines.push("Avoid distortion.");
  if (toggles.seamlessLoop && (mode === "text-to-video" || mode === "image-to-video")) lines.push("End on a seamless loop.");
  return lines;
}

const OPENERS = {
  "text-to-image": "Create a polished still image.",
  "text-to-video": "Create a cinematic video.",
  "image-to-video": "Animate the provided image into a coherent video.",
  "text-to-text": "Write a clear piece of text.",
  "image-editing": "Edit the provided image while keeping the requested identity intact.",
};

export function assembledPrompt(state, library) {
  const detail = state.detail || "detailed";
  const groups = groupSelected(state.selected, library);
  const idea = ideaLine(state.idea);
  const lines = [OPENERS[state.mode] || OPENERS["text-to-video"]];
  if (idea) lines.push(idea);

  if (state.mode === "text-to-text") {
    const order = [
      ["Task", idea || "Complete the writing task described by the selected directions."],
      ["Context", state.selected.filter((item) => ["Subject", "Environment"].includes(SECTION_FOR[library.byWord.get(item.word)?.category])).map((item) => textPhrase(library.byWord.get(item.word), item.strength)).join(", ")],
      ["Audience", state.selected.filter((item) => library.byWord.get(item.word)?.category === "Audience").map((item) => textPhrase(library.byWord.get(item.word), item.strength)).join(", ")],
      ["Tone", state.selected.filter((item) => ["Tone of Voice", "Mood"].includes(library.byWord.get(item.word)?.category)).map((item) => textPhrase(library.byWord.get(item.word), item.strength)).join(", ")],
      ["Format", state.selected.filter((item) => library.byWord.get(item.word)?.category === "Writing Style").map((item) => textPhrase(library.byWord.get(item.word), item.strength)).join(", ")],
      ["Constraints", toggleLines(state.toggles, state.mode).join(" ")],
    ];
    order.forEach(([label, value]) => {
      if (value) lines.push(`${label}: ${value}`);
    });
  } else {
    const order = ["Subject", "Environment", "Action", "Camera", "Lighting", "Style", "Details", "Restrictions"];
    order.forEach((section) => {
      const bits = groups.get(section) || [];
      if (section === "Restrictions") bits.push(...toggleLines(state.toggles, state.mode));
      if (!bits.length) return;
      if (detail === "short") lines.push(bits[0]);
      else if (detail === "professional") lines.push(`${section}: ${bits.join(" ")}`);
      else lines.push(bits.join(" "));
    });
  }

  if (detail === "professional") {
    lines.push("Keep the result coherent, specific, and free of unrelated decoration.");
  }
  return lines.filter(Boolean).join(" ");
}

export function negativePrompt(state, library) {
  const chosen = state.selected
    .map((item) => library.byWord.get(item.word))
    .filter((tag) => tag && tag.category === "Negative Prompt")
    .map((tag) => tag.word);
  const extras = [];
  if (state.toggles.noFlickering) extras.push("flicker");
  if (state.toggles.noMorphing) extras.push("morphing");
  if (state.toggles.noDistortion) extras.push("distortion");
  const all = [...new Set([...chosen, ...extras, "low quality", "blurry"])];
  return all.join(", ");
}

export const PRESETS = {
  "Cinematic Video": {
    mode: "text-to-video",
    idea: "A lone figure crosses a rain-soaked city street at blue hour.",
    tags: ["cinematic", "bluehour", "rain", "tracking shot", "cold lighting", "slow motion"],
  },
  "Product Advertising": {
    mode: "text-to-image",
    idea: "A matte black watch on a stone plinth.",
    tags: ["product", "studio backdrop", "soft window light", "luxury commercial", "centered subject"],
  },
  "Winter Blizzard": {
    mode: "text-to-video",
    idea: "A cabin at the edge of a pine forest during a winter storm.",
    tags: ["snow", "blizzard", "strong wind", "snowflakes", "winter", "cold lighting", "slow motion"],
  },
  "Photo Animation": {
    mode: "image-to-video",
    idea: "Bring a still portrait to life with a small natural movement.",
    tags: ["slow dolly in", "gentle motion", "soft window light"],
    toggles: { preserveSubject: true, preserveFace: true, preserveClothing: true, noMorphing: true, noFlickering: true },
  },
  "Car Commercial": {
    mode: "text-to-video",
    idea: "A silver coupe drives along a wet coastal road.",
    tags: ["hero car", "tracking shot", "wet asphalt", "luxury commercial", "wide shot"],
  },
  "Realistic Photography": {
    mode: "text-to-image",
    idea: "An older baker opening the shop before sunrise.",
    tags: ["photorealistic", "eye level", "warm practical light", "documentary realism"],
  },
  "3D Cartoon": {
    mode: "text-to-video",
    idea: "A small fox explores a bright hillside village.",
    tags: ["3d cartoon", "smooth animation", "joyful", "wide shot"],
  },
  "Social Media Reel": {
    mode: "text-to-video",
    idea: "A quick recipe moment on a sunny kitchen counter.",
    tags: ["handheld camera", "close-up", "friendly", "joyful"],
    toggles: { seamlessLoop: true },
  },
  "Fantasy Landscape": {
    mode: "text-to-image",
    idea: "A glass castle above a valley of low clouds.",
    tags: ["cinematic", "aerial view", "volumetric fog", "mysterious", "golden hour light"],
  },
  "Marketing Text": {
    mode: "text-to-text",
    idea: "Announce a weekend pottery workshop.",
    tags: ["concise", "friendly", "shoppers", "confident"],
  },
};
