# Tag cloud

This page builds a prompt from one-word directions. On the left is a 3D sphere of tags: drag to rotate and click a word to select it. Selecting a tag brings related tags nearby. On the right, each selected tag becomes a stage with a heart, a strength slider, a short explanation, and a sentence. The heart marks that selected tag as a favorite. The Favorites button lists every saved favorite, and favorites stay after reload. Stages can be disconnected, removed, and reordered. The full prompt is written as prose and rebuilds as strength changes. The default mode is video generation.

## How to open

Serve this folder over HTTP. The page loads the vendored Three.js files, so `npm install` is optional.

```bash
cd prompt-cloud
python3 -m http.server 8765
```

Then open http://127.0.0.1:8765/ in a browser.

The page is designed for 100% browser zoom.
