# Sungsang Para — 3D Asset Library

A browser-based collection of procedural, animated Three.js animals and characters. The models use JavaScript geometry, materials, and animation; no GLTF or FBX files are required.

## Run locally

Serve this directory over HTTP and open `index.html`. For example, use VS Code Live Server (configured for port 5501) or run `python -m http.server 5501`. The app loads Three.js 0.170.0 from jsDelivr, so the preview needs an internet connection.

## Project layout

- `index.html` — the single page and controls.
- `src/styles.css` — page layout and visual styles.
- `src/main.js` — scene, animation loop, camera, and UI wiring.
- `src/shared/core.js` — Three.js and math helpers.
- `src/shared/animal-factory.js` — geometry and animation code shared by the rooster, duck, dog, and two cats.
- `src/shared/download.js` — creates the single-file HTML download.
- `src/models/<name>/index.js` — each model's metadata and exported `create(quality)` entry point.
- `src/models/<name>/model.js` — each model's builder or shared-factory adapter. Cow and male have dedicated builders.

## Add a model

1. Create `src/models/tiger/index.js` and `src/models/tiger/model.js`.
2. Export `metadata` with `name`, `id`, `icon`, `category`, `background`, `center`, `distance`, `actions`, and `auto`. Export a `create(quality)` function that returns the same model API as the existing builders (`root`, `parts`, `bones`, `legs`, `setAnimation`, `update`, `dispose`, `animation`, and `velocity`).
3. Import the folder in `src/main.js` and add it to the `models` object. The selector is generated automatically from that registry.

The existing rooster, duck, dog, and cat entries use the shared factory because their geometry code is intertwined. A new model can use its own `model.js` without changing that factory.

See [guide.md](guide.md) for a full example and instructions for copying one model into another Three.js project.
