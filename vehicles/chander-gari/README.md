# Chander Gari

A long-wheelbase, right-hand-drive hill transport inspired by the green and yellow Bandarban vehicle in the supplied illustration. The cabin, running gear and paint details are interpretations for a 1998 setting. The Bengali registration is fictional. The model contains no gameplay code.

![Chander Gari from the front right](screenshots/front-three-quarter.png)

## Preview

Start Live Server at the repository root or run the command below from that directory. Open the [main library](http://127.0.0.1:8000/#chanderGari) and choose **Vehicles → Chander Gari**. The [vehicle studio](http://127.0.0.1:8000/vehicles/chander-gari/) offers additional cameras and paint controls. Both pages use the same repository files.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Press **F** or tap **Enter vehicle**. Wait for the door to close, then press **F** again to exit. Repeated input during the 4.4-second sequence is ignored. The main library also supports pause and animation speed. Choose **Driver interior** in the studio after the driver sits down.

`boarding.js` imports the 25-year-old man from `src/models/man` and uses the existing Quaternius GLB in `assets/animations/quaternius`. The library provides Idle_Loop, Interact, Sitting_Enter, Sitting_Exit and Driving_Loop. A reversible contact track supplies the door swing, foot placement, reach and turn into the seat. The vehicle factory itself has no character dependency.

Use HTTP so that ES modules can load. The preview import map loads Three.js 0.170.0 and its matching addons from jsDelivr. In an offline environment map `three` to the local Three.js build and `three/addons/` to its `examples/jsm/` directory. No texture downloads are required. The factory uses browser canvas for the paint grain and instrument and plate atlas. Provide a Bengali-capable system font such as Nirmala UI or Noto Sans Bengali.

Drag to orbit, scroll to zoom and right-drag to pan. On touch screens drag with one finger or pinch and pan with two. Use the bottom selector or arrows for nine views. Reset restores the front three-quarter camera. On narrow screens tap **Inspect** to show the controls. Interior presets pitch the camera down to show the instruments or aisle.

[Studio](screenshots/studio.png) · [Front](screenshots/front.png) · [Right](screenshots/right.png) · [Rear three-quarter](screenshots/rear-three-quarter.png) · [Rear](screenshots/rear.png) · [Left](screenshots/left.png) · [Top](screenshots/top.png) · [Driver](screenshots/driver.png) · [Passenger](screenshots/passenger.png) · [Portrait](screenshots/mobile.png) · [Landscape](screenshots/mobile-landscape.png)

## Reuse

Keep the six model modules together. Import the factory using the same Three.js installation as the host scene. The studio, screenshots and styles are optional.

```js
import { createChanderGari } from './vehicles/chander-gari/chander-gari.js';

const car = createChanderGari({
  bodyColor: 0x08786c,
  trimColor: 0xffcf30,
  roofColor: 0xf0e4c5,
  roofRack: true,
  spareWheel: true,
  detail: 'high' // or 'low'
});
scene.add(car.root);
car.setSteering(0.18);
car.setWheelRotation(Math.PI / 4);
car.setHeadlights(true);
```

These options show the defaults. Colours accept Three.js colour values. Use `setBodyColor(value)`, `rack.visible` and `spare.visible` for live changes. Lights change the emissive lenses only. Add lights to the named mounts in the host scene if projected beams are needed.

### Coordinate system and size

The root is on the ground halfway between axles. +X is forward, +Y up and +Z the driver's right. Distances use metres.

| Measurement | Metres |
| --- | ---: |
| Rear step to front plate bolts | 4.897 |
| Width across rear tub | 1.75 |
| Front wings | 1.87 |
| Width including mirror and side spare | 2.29 |
| Height with rack | 2.497 |
| Wheelbase | 2.912 |
| Track | 1.53 |
| Nominal rolling radius | 0.432 |
| Clearance at differential | 0.305 |

Flexible mud flaps hang lower. Exclude them from rigid ground-clearance calculations. The right-side spare extends beyond the fenders.

### Hierarchy and mounts

- `root` is named ChanderGari. It contains `chassis`, `body`, four suspension mounts, entry markers and the chase target. The rack, spare, interior and steering wheel travel with the body.
- `setDoorOpen(amount, side)` moves a complete door including its handles and lining. Use 0 for shut and 1 for fully open. Side is `'driver'` by default or `'passenger'`. The preview animates the driver door only.
- `wheels` and `suspension` are keyed by FrontLeft, FrontRight, RearLeft and RearRight. The separate `steering` pivots use the two front keys. Adjust mount Y for suspension travel. Axles and spring packs are static representations.
- `setSteering(radians)` applies absolute yaw clamped to ±0.32 radians, positive left, and turns `steeringWheel`. `setWheelRotation(radians)` applies absolute roll, positive forward, with mirrored axes handled internally. Divide signed distance by `wheelRadius` for rolling angle. The spare stays fixed.
- `attachments` contains DriverSeat, FrontPassengerSeat, DriverEntry, FrontPassengerEntry, RearPassengerEntry, DriverCamera, PassengerCamera, ChaseTarget, HeadlightLeft, HeadlightRight, TailLightLeft, TailLightRight and ExhaustOutlet.
- `attachments.rearSeats` has six inward-facing seat markers ordered left then right, rear to front. Seat forward is local +X. Camera markers orient a Three.js camera's local −Z toward the bonnet. For a camera parented to a marker, zero its local position and rotation. Use a short near plane such as 0.018 m.
- The factory shares immutable geometry, maps and fixed finishes between live instances at each detail level. Call `car.dispose()` to detach an instance and release its resources. Shared resources are released after the last instance of that level. Avoid disposing individual shared meshes or materials.

## Rendering cost

Measured in Chrome from the default exterior view with the spare and rack visible.

| Detail | Triangles | Meshes | Vehicle draw calls |
| --- | ---: | ---: | ---: |
| High | 42,290 | 34 | 34 |
| Low | 20,616 | 34 | 34 |

These are vehicle-only counts in the studio. Each independently hinged door adds three batches. The main asset library reports the entire scene including the character and landscape.

The inspector sums meshes and triangles in enabled groups and counts actual vehicle draws in the main pass. Frustum culling can reduce draws in the cabin. The floor, contact shadow and shadow-map pass are excluded. Static parts are batched by finish within each assembly. Each wheel shares two indexed meshes including its tread. Low detail reduces radial segments, bevels and fine fittings while keeping all seating and controls. These are model counts, not hardware frame-rate measurements.
