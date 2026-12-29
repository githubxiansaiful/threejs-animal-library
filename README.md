# threejs-3D-models

Sungsang Para is a browser-based Three.js library with 20 models. Explore animated animals and human characters, or watch a driver climb into Chander Gari, a hill transport vehicle inspired by Bandarban, Bangladesh.

[![Chander Gari viewed from the front right](vehicles/chander-gari/screenshots/front-three-quarter.png)](vehicles/chander-gari/README.md)

## Run locally

From the `threejs-3D-models` folder, start a local HTTP server with Python 3.

```sh
python -m http.server 5501 --bind 127.0.0.1
```

Open the [model viewer](http://127.0.0.1:5501/) or the [Chander Gari studio](http://127.0.0.1:5501/vehicles/chander-gari/). VS Code Live Server also works and uses port 5501 by default in this project.

The pages load JavaScript modules over HTTP and fetch Three.js 0.170.0 and its addons from jsDelivr. You need an internet connection for the CDN. No build step or npm install is required.

## Explore the models

Use **Select Model** to switch between entries. Drag to orbit, scroll to zoom and right-drag to pan. Choose an animation or enable **Auto Behaviour** to cycle through actions. Adjust the speed, pause playback or switch between High, Medium and Low quality. The viewer displays FPS, triangles and draw calls.

To open a specific model, append its registry key to the viewer URL, such as [#tiger](http://127.0.0.1:5501/#tiger). The viewer reads the key when the page loads.

| Category | Models |
| --- | --- |
| Farm Animals | Dairy Cow, Zebu Bull, Deshi Rooster, Mallard Duck |
| Domestic Animals | Deshi Village Dog, Persian Cat, Deshi Cat |
| Wild Animals | Royal Bengal Tiger, Asian Elephant, Giraffe, Saltwater Crocodile |
| Freshwater Fish | Rohu (Rui) |
| Human Characters | Male Character, Boy and Girl (12), Mother (33), Father (38), Man (25), Woman (23) |
| Vehicles | Chander Gari |

### Boy character and wardrobe

Open the [boy character](http://127.0.0.1:5501/#child) and use **Wardrobe** to change clothes during playback. The viewer remembers the outfit when you switch quality. In code, call `setOutfit(id)` with `classic`, `bunny-tee`, `navy-suit` or `elephant-shirt`.

Idle, Walk and Run use retargeted clips once the animation library loads. The **Quaternius animation library** selector lets you preview all 43 clips in place, including the reference pose. The rig follows the head, torso and limbs.

### Chander Gari

Open [Chander Gari in the viewer](http://127.0.0.1:5501/#chanderGari) or use the [vehicle studio](http://127.0.0.1:5501/vehicles/chander-gari/) to change paint colors and inspect the cabin. Press **F** or select **Enter vehicle** to start boarding. Once the door closes, press **F** again to exit.

See the [vehicle guide](vehicles/chander-gari/README.md) for camera presets, screenshots and a standalone factory example.

## Download the viewer

Click **Download complete HTML** beside the model name to save `Sungsang-Para.html`. The file embeds the local JavaScript, styles and animation GLB. It opens with the selected model and outfit and still loads Three.js from jsDelivr.

## Add or reuse a model

The models use procedural geometry and materials. Each character or animal has a folder under [src/models](src/models/), with shared helpers in [src/shared](src/shared/).

1. Create a folder such as `src/models/goat/`. Implement `create(quality)` in `model.js` using an existing model as a reference.
2. Export `metadata` and re-export `create` from `index.js`. The metadata defines the display name, category, camera framing and animation choices.
3. Import the module in [src/main.js](src/main.js) and add it to the `models` registry. The viewer builds the selector from that registry.
4. Reload the viewer with `#goat` and check the camera, animations and quality settings.

The [model guide](guide.md) includes a starter implementation and instructions for copying a model into another Three.js project.

## Animation credits

The boy and Chander Gari driver use the **Universal Animation Library Standard** by Quaternius. The repository includes [UAL1_Standard.glb](assets/animations/quaternius/UAL1_Standard.glb) and its [CC0 1.0 license](assets/animations/quaternius/License.txt).
