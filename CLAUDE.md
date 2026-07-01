# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

SAT0RU is a browser-based "cursed technique" visualizer inspired by Jujutsu Kaisen. It maps webcam hand gestures (via MediaPipe Hands) to particle-based visual effects rendered with Three.js. The app is three static files:

- `index.html` — markup, the Three.js `importmap`, the MediaPipe CDN `<script>` tags, and links to the other two files.
- `index.css` — all styles.
- `index.js` — all logic (`type="module"`), loaded after the MediaPipe globals so it can use `Hands`/`Camera`/`drawConnectors`/`HAND_CONNECTIONS`.

Keep the `importmap` and the three MediaPipe `<script>` tags in `index.html`: without the importmap, `import ... from 'three'` in `index.js` fails; without the MediaPipe scripts, the global `Hands`/`Camera`/`drawConnectors` are undefined.

## Running / Development

There is **no build step, no bundler, and no package manager** (`package-lock.json` is empty). Dependencies load from CDNs at runtime via an import map (Three.js) and `<script>` tags (MediaPipe).

- The page needs to be served over HTTP for the webcam (`getUserMedia`) to work — opening the file directly with `file://` will fail.
- Use VS Code's **Live Server** extension (right-click `index.html` → "Open with Live Server"), or any static server (`npx serve`, `python -m http.server`).
- Requires a modern browser (Chrome/Edge/Firefox) and a webcam.

There are no tests, no linter, and no CI.

## Architecture

The whole pipeline lives in `index.js`. Data flows: **webcam → MediaPipe Hands → gesture classification → target particle buffers → per-frame interpolation → Three.js render**.

- **Rendering core**: A single `THREE.Points` cloud of `COUNT` (20000) particles with `position`/`color`/`size` `BufferAttribute`s, drawn with `AdditiveBlending`. Post-processing uses `EffectComposer` + `UnrealBloomPass` for the glow.

- **Double-buffered particle state**: Each particle has a *current* buffer (`positions`/`colors`/`sizes`) and a *target* buffer (`targetPositions`/`targetColors`/`targetSizes`). The animation loop lerps current toward target by `0.1` each frame, so technique changes morph smoothly rather than snapping.

- **Technique shape functions** (`getRed`, `getVoid`, `getPurple`, `getShrine`): each takes a particle index `i` and returns `{x,y,z,r,g,b,s}` — where that particle should be positioned, its color, and size for that technique. These define the *look* of each effect procedurally.

- **Gesture → technique classification** (`hands.onResults`): reads MediaPipe hand landmarks and sets a technique string. Key heuristics:
  - `pinch` = distance between thumb tip (landmark 4) and index tip (8); `< 0.04` → `purple`.
  - `isUp(tip, pip)` compares landmark y-values to decide if a finger is extended. Combinations of extended fingers select `shrine` (all four up), `void` (index+middle up, ring down), `red` (index up, middle down).

- **State transitions** (`updateState`): when the detected technique changes, it updates the on-screen name/glow color/bloom strength and **rebuilds the entire target buffer** by calling the relevant shape function for all `COUNT` particles. Guarded by an early return when the technique is unchanged, so buffers are only recomputed on transitions, not every frame.

- **Animation loop** (`animate`): runs the lerp, applies per-technique rotation (e.g. `red` spins one way, `purple` another, `shrine` is force-locked upright), applies a screen-shake transform driven by `shakeIntensity`, and calls `composer.render()`.

### Adding or modifying a technique

1. Write/extend a shape function that returns `{x,y,z,r,g,b,s}` per index.
2. Add a gesture branch in `hands.onResults` that sets the technique string.
3. Add a branch in `updateState` (name text, `glowColor`, `bloomPass.strength`, and the shape-function call in the per-particle loop).
4. Optionally add a rotation branch in `animate`.

## Notes

- `landmark` indices follow MediaPipe Hands' 21-point model (tips: 4/8/12/16/20; PIP joints: 6/10/14/18).
- The video container is CSS-mirrored (`scaleX(-1)`) for a selfie view; keep this in mind when reasoning about left/right gestures.
