# 3D Model Studio model guide

The library entry point is `index.html`. Styles live in `src/styles.css`. The registry, scene and camera live in `src/main.js`, and `src/studio.js` handles menus, folders and preferences. Models live under `src/models/` and `vehicles/`.

## Add a model to this library

The example below adds a tiger. Replace the simple box geometry with your tiger geometry and animations.

### 1. Create the model folder

Create `src/models/tiger/model.js`:

```js
import * as T from 'three';

export function create(quality = 'High') {
  const root = new T.Group();
  root.name = 'animal_tiger_01';

  // Starter geometry. Replace this with the tiger's body, head, legs, etc.
  const geometry = new T.BoxGeometry(1.6, 0.8, 0.7);
  const material = new T.MeshStandardMaterial({ color: 0xd88932 });
  const body = new T.Mesh(geometry, material);
  body.position.y = 0.8;
  body.castShadow = true;
  root.add(body);

  let animation = 'idle';
  let velocity = 0;
  let time = 0;

  return {
    root,
    parts: [body],
    bones: [],
    legs: [],
    setAnimation(name) { animation = name; },
    update(dt) {
      time += dt;
      velocity = animation === 'walk' ? 0.6 : 0;
      if (velocity) root.translateX(velocity * dt);
      body.position.y = 0.8 + 0.02 * Math.sin(time * 3);
    },
    getBounds() { return new T.Box3().setFromObject(root); },
    dispose() {
      root.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
    get animation() { return animation; },
    get velocity() { return velocity; },
  };
}
```

`quality` can select different geometry detail levels. The viewer calls `create(quality)`, `setAnimation(name)`, and `update(dt)`; `dt` is elapsed seconds. It also reads `root`, `parts`, `bones`, `legs`, `animation`, and `velocity`, and calls `dispose()` when switching models. Keep those fields even when an array is empty. Every mesh in `parts` should have a material that supports `wireframe` (such as `MeshStandardMaterial`).

### 2. Add the model's information

Create `src/models/tiger/index.js`:

```js
import { create } from './model.js';

export { create };
export const metadata = {
  name: 'Tiger',
  id: 'animal_tiger_01',
  icon: '🐅',
  category: 'Wild Animals',
  background: '#fff0dc',
  center: [0, 0.8, 0],
  distance: 4.5,
  actions: ['idle', 'walk'],
  auto: ['idle', 'walk', 'idle'],
};
```

`center` is the camera target and `distance` is the initial camera distance. Every name in `actions` and `auto` must be handled by the model's `setAnimation()` and `update()` methods. The viewer creates labels for new action names automatically.

### 3. Register it

In `src/main.js`, add an import alongside the other models:

```js
import * as tiger from './models/tiger/index.js';
```

Then add `tiger` to the `models` object near the top of that file. The asset entry and category folder appear automatically. No HTML or CSS edit is needed for a standard model. Add special lighting or camera behavior in `src/main.js` only if the model needs it.

### 4. Try it

Serve the project directory over HTTP, open `index.html`, select Tiger, try every animation, switch quality, and switch to another model and back. Check the browser console for errors. The Three.js import map in `index.html` currently uses version `0.170.0` from jsDelivr.

## Copy one model into another project

**Export → Download complete HTML** exports the entire viewer. To use just one model in another project, copy its model module and the files it imports. You do not need this project's `index.html`, `src/main.js`, `src/styles.css`, or `src/shared/download.js`.

| Model | Files to copy |
| --- | --- |
| Cow or male character | `src/models/<name>/model.js` and `src/shared/core.js` |
| Rooster, duck, dog, Persian cat, or Deshi cat | `src/models/<name>/model.js`, `src/shared/animal-factory.js`, and `src/shared/core.js` |
| A new self-contained model that imports only `three` | Its `model.js` |

For existing models, keep the same `src/models/<name>/` and `src/shared/` paths in the destination so relative imports continue to work. If you place files elsewhere, update their relative import paths. The shared animal factory contains code for several animals, although only the selected model is created at runtime. `index.js` is needed only if you also want its metadata.

### Minimal Three.js page

After copying the cow files into the paths above, this page displays the cow. Change the model import to another copied model's `model.js` to display it instead.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>One model</title>
  <style>body { margin: 0 } canvas { display: block }</style>
  <script type="importmap">
    { "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"
    } }
  </script>
</head>
<body>
  <script type="module">
    import * as THREE from 'three';
    import { create } from './src/models/cow/model.js';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xddeaf0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 2));

    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(3, 6, 4);
    scene.add(sun);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(4, 2.5, 5);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    document.body.append(renderer.domElement);

    function resize() {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    }
    addEventListener('resize', resize);
    resize();

    const model = create('High');
    model.setAnimation('walk'); // Try 'idle' or another listed action.
    scene.add(model.root);

    const clock = new THREE.Clock();
    function frame() {
      requestAnimationFrame(frame);
      model.update(Math.min(clock.getDelta(), 0.06));
      renderer.render(scene, camera);
    }
    frame();

    addEventListener('pagehide', () => {
      model.dispose();
      renderer.dispose();
    });
  </script>
</body>
</html>
```

Serve the destination project over HTTP. ES modules generally cannot be loaded reliably by opening the HTML directly with `file://`. If your destination project already uses npm and a bundler, use its installed `three` package instead of the import map, and keep the model's `import ... from 'three'` statements. Use the same Three.js version when possible.
