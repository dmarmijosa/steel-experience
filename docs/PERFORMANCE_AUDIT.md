# Performance & Optimization Audit — PROJECT: STEEL EXPERIENCE

**Audit Date:** 2026-12-04  
**Auditor:** `@performance-engineer`  
**Baseline Commit:** `main` (`728b24e`)  
**Overall Verdict:** **NEEDS_FIXES** *(0 P0 blockers · 4 P1 fixes · 5 P2 optimizations)*

---

## 1. Executive Summary & Budget Scorecard

| Audit Dimension | Budget / Target | Measured Value | Status |
| :--- | :--- | :--- | :---: |
| **Initial Transfer Size (gzipped)** | `< 250 KB` | **103.66 kB** (Angular CLI est.) / **117.20 kB** (`gzip -9`) | **PASS** |
| **Lazy Chunk Splitting (`three` + `@steel/scene-engine`)** | 100% deferred out of `main` | `0` refs to `WebGLRenderer` in `main`; **113.92 kB** est. / **136.29 kB** (`gzip -9`) lazy chunk | **PASS** |
| **Global CSS / SCSS Weight** | Minimal | **3.80 kB** raw / **1.42 kB** est. (**1.67 kB** `gzip -9`) | **PASS** |
| **Angular 21 Zoneless & `OnPush`** | Zoneless + 100% `OnPush` | `provideZonelessChangeDetection()`, `0` `zone.js`, **11/11** `OnPush` | **PASS** |
| **Draw Calls per Scene (S01–S09)** | `< 45` draw calls | **12–45** (peak **45** in S01/S02 overlap; right on ceiling) | **NEEDS_FIXES (P1)** |
| **GPU Resource Disposal** | Zero leaks on teardown | Geometries/materials/textures/renderer disposed; **29 `InstancedMesh` buffers** & `shadow.map` not explicitly disposed | **NEEDS_FIXES (P1)** |
| **Idle Render Throttling & `webglcontextlost`** | Zero wasted GPU/CPU when idle or lost | Idle tick re-renders identical frames at 15 FPS on S01/S09; 60Hz rAF runs when hidden/idle; rAF not cancelled on `webglcontextlost` | **NEEDS_FIXES (P1)** |
| **Mobile Quality Scaling & `prefers-reduced-motion`** | DPR clamping, `high`/`medium`/`low`, reduced motion | DPR `2.0/1.5/1.25`, shadows & AA off on `low`, instance scaling active; runtime `reducedMotion` toggle not synced to `SteelSceneController` | **NEEDS_FIXES (P1)** |

---

## 2. Production Build & Bundle Analysis (Angular 21)

Verified via `CI=true HOME=/tmp npm run build` (`@angular/build:application`, production configuration, 1.953 s build time).

### 2.1 Artifact Breakdown (`apps/web/dist/web/browser/`)

| File | Chunk Type | Raw Size | Angular CLI Est. Transfer | Strict `gzip -9` |
| :--- | :--- | ---: | ---: | ---: |
| `main-766W3X2X.js` | Initial (`main`) | 349.18 kB (349,183 B) | 100.50 kB | 113.56 kB (113,557 B) |
| `chunk-XM3UA45C.js` | Initial (shared) | 4.46 kB (4,457 B) | 1.74 kB | 1.97 kB (1,971 B) |
| `styles-R7DYNRPO.css` | Initial (`styles`) | 3.80 kB (3,801 B) | 1.42 kB | 1.67 kB (1,668 B) |
| **Initial Total** | **Initial** | **357.44 kB** | **103.66 kB** | **117.20 kB** |
| `chunk-U7GJWSLC.js` | Lazy (`@steel/scene-engine` + `three`) | 532.17 kB (532,168 B) | 113.92 kB | 136.29 kB (136,292 B) |
| `index.html` | Entry HTML | 3.94 kB (3,936 B) | — | 1.81 kB (1,805 B) |

- **Initial Budget Margin:** **58.5% under** the `250 KB` budget using Angular CLI transfer estimate (and **53.1% under** using strict `gzip -9`).
- **Lazy Chunk Verification:**
  - `apps/web/src/app/core/scene-controller.factory.ts:14` uses `await import('@steel/scene-engine')` with `import type` for compile-time contracts.
  - Symbol verification on production output confirms `WebGLRenderer` appears `0` times in `main-766W3X2X.js` and `5` times in `chunk-U7GJWSLC.js`.
  - `StageCanvasComponent.ngAfterViewInit()` (`apps/web/src/app/features/stage-canvas/stage-canvas.component.ts:294-296`) guards `initWebglStage()` behind `if (!this.useFallback())`, ensuring devices without WebGL never download the 136 kB lazy 3D chunk.
- **Zoneless & Signal Reactivity:**
  - `apps/web/src/app/app.config.ts:4` enables `provideZonelessChangeDetection()`. `zone.js` is absent from `apps/web/package.json`.
  - **11 / 11 components** (`AppComponent` + all 10 feature components) declare `changeDetection: ChangeDetectionStrategy.OnPush`.
  - State flows exclusively via Angular Signals (`TimelineService._progress` -> `computed()` `state` -> component `computed()` view models). Zero RxJS subscriptions in `apps/web/src/`.
- **CSS / SCSS & Infrastructure:**
  - Global stylesheet compiles to **3.80 kB raw / 1.42 kB transfer**. All component styles are inlined and minified without extra network requests.
  - `infrastructure/nginx.conf` enables `gzip on` (`gzip_comp_level 6`), 1-year `immutable` caching on hashed assets, and `no-cache, no-store, must-revalidate` on `index.html`.

---

## 3. 3D Scene Engine Audit (`packages/scene-engine`)

### 3.1 `InstancedMesh` Usage & Per-Scene Draw Call Budget (`< 45`)

`packages/scene-engine` makes strong use of `THREE.InstancedMesh` across all repetitive structures:
- `TowerCrane` (`tower-crane.ts`): Lattice mast (52–108 struts -> 1 draw call), lattice jib/counter-jib/apex (55–75 struts -> 1 draw call), hoist & rigging cables (2–6 cables -> 1 draw call) + 6 simple meshes = **9 draw calls / crane**.
- `IBeamModule` (`ibeam-module.ts`): Steel frame (9 instances -> 1 draw call) + emissive I-beam glyph (6 instances -> 1 draw call) = **2 draw calls**.
- `CoastalEnv` (`coastal-env.ts`): Ground + road (2) + palm trunks (28–48 -> 1) + palm crowns (28–48 -> 1) + lamp poles (20 -> 1) + lamp bulbs (20 -> 1) + city blocks (18–30 -> 1) = **2 draw calls** (S04 road-only) / **7 draw calls** (S05–S07 full).
- `ResidentialTower` (`residential-tower.ts`): Slabs (15 -> 1), cores (15 -> 1), amber fins (15 -> 1), seeded night windows (~65 -> 0–1), formwork shroud (0–1) = **4–5 draw calls**.
- `Nivel09Floorplan` (`nivel09-floorplan.ts`): Wireframe outline (0–1) + base plate (1) + wood/terrace floors (2) + partition walls (8 -> 1) + red sofa (3 -> 1) + dark furniture (6 -> 1) + planters (3 -> 1) = **1–7 simultaneous draw calls**.
- `WheelLoader` (`wheel-loader.ts`): 4 tires (1) + 4 rims (1) + 10 body/arm/bucket meshes = **12 draw calls**.
- `NivelTruck` (`nivel-truck.ts`): Chassis/cab/windshield/grille/beacons/sides/roof/frontWall (10) + tires (6 -> 1) + rims (6 -> 1) + **leftDoorMesh (6-material array = 6 draw calls)** + **rightDoorMesh (6-material array = 6 draw calls)** + optional portalGroup (3) = **24 draw calls** (27 with portal).

#### Exact Simultaneous Main-Pass Draw Calls by Scene (S01–S09)

> Note: In Three.js r175 (`three.module.js:16190-16196`), `renderer.info.reset()` runs immediately after `shadowMap.render()`, so `getStats().drawCalls` reflects the main camera pass (and frustum culling may reduce actual calls slightly below the active-visible ceiling below).

| Scene | Progress Range | Active Visible Prefabs (Peak Window) | Peak Draw Calls | Budget (`< 45`) |
| :--- | :--- | :--- | :---: | :---: |
| **S01** | `0.000 – 0.115` | `0.000–0.105`: Sky(1) + HeroCrane(9) + IBeam(2) = **12**<br>`0.105–0.115`: + FlankCrane(9) + Truck(24) | **45** *(at `0.105–0.115`)* | **BORDERLINE (P1)** |
| **S02** | `0.115 – 0.235` | `0.115–0.215`: Sky(1) + HeroCrane(9) + FlankCrane(9) + IBeam(2) + Truck(24) | **45** | **BORDERLINE (P1)** |
| **S03** | `0.235 – 0.345` | `0.235–0.275`: Sky(1) + HeroCrane(9) + FlankCrane(9) + Truck(24) = **43**<br>`0.285–0.345`: Sky(1) + Truck(24) = **25** | **43** | **PASS** |
| **S04** | `0.345 – 0.440` | Sky(1) + Truck w/ Portal(27) + Coastal Road(2) | **30** | **PASS** |
| **S05** | `0.440 – 0.520` | `0.440–0.445`: Sky(1) + Truck w/ Portal(27) + Coastal Full(7) + SiteCrane(9) = **44**<br>`0.510–0.520`: Sky(1) + Coastal(7) + SiteCrane(9) + Tower(4) = **21** | **44** *(5‰ overlap)* | **PASS** |
| **S06** | `0.520 – 0.690` | Sky(1) + Coastal Full(7) + SiteCrane(9) + Tower(5) | **22** | **PASS** |
| **S07** | `0.690 – 0.855` | `0.690–0.695`: Sky(1) + Coastal(7) + SiteCrane(9) + Tower(4) + Wire(1) = **22**<br>`0.695–0.855`: Sky(1) + Coastal(7) + Tower(4) + Floorplan(7) = **19** | **22** | **PASS** |
| **S08** | `0.855 – 0.955` | Sky(1) + WheelLoader(12) | **13** | **PASS** |
| **S09** | `0.955 – 1.000` | Sky(1) + Truck(24) | **25** | **PASS** |

**Root Cause of the 45-Draw-Call Peak:** `leftDoorMesh` and `rightDoorMesh` in `packages/scene-engine/src/prefabs/nivel-truck.ts:204-226` each bind a 6-element material array to a `BoxGeometry`. Three.js splits a multi-material `BoxGeometry` into 6 geometry groups = **12 draw calls for two flat doors**, even though 5 of the 6 faces on each door use the identical `materials.truckBody`. Replacing each door with a single-material `BoxGeometry` (`materials.truckBody`) plus a textured `PlaneGeometry` decal on the `-X` face cuts `NivelTruck` by **8 draw calls** (24 -> 16, or 14 if beacons/sides are instanced), dropping the S01/S02 peak from **45 -> 37** (and S05 overlap from **44 -> 36**).

### 3.2 GPU Resource Disposal Audit

| Resource Type | Status | Evidence |
| :--- | :---: | :--- |
| `BufferGeometry` (all 7 prefabs + `SkyDome`) | **PASS** | Every `BoxGeometry`, `CylinderGeometry`, `PlaneGeometry`, `ConeGeometry`, `SphereGeometry`, `EdgesGeometry` is tracked and `.dispose()`d. |
| `Material` (37 PBR/Basic/Line + 1 `ShaderMaterial`) | **PASS** | `pbr-materials.ts:432-439` disposes all 37 library materials; `sky-dome.ts:135` disposes sky shader. |
| `CanvasTexture` (4 procedural textures) | **PASS** | `pbr-materials.ts:218-230,429-431` tracks and disposes `truckSideTex`, `rearLeftTex`, `rearRightTex`, `roadTex`. |
| `WebGLRenderer` & render lists | **PASS** | `steel-scene-controller.ts:608-611` calls `renderer.renderLists.dispose()` and `renderer.dispose()`. |
| `InstancedMesh` GPU `instanceMatrix` buffers (**29 instances**) | **FAIL (P1)** | Three.js `WebGLAttributes` only frees `instancedMesh.instanceMatrix` when `instancedMesh.dispose()` is called (`three.module.js:4380-4382`). None of the 7 prefabs call `.dispose()` on their `InstancedMesh` instances. |
| `DirectionalLight.shadow.map` render target | **FAIL (P1)** | `steel-scene-controller.ts:588-632` does not call `this.keyLight?.shadow.map?.dispose()` before clearing the scene, leaving the 1024×1024 (or 512×512) shadow `WebGLRenderTarget` undisposed if the context is reused. |

### 3.3 Mobile Quality Scaling, Idle Throttling & Reduced Motion

- **Mobile Quality Scaling (`PASS` at init, P2 on resize):**
  - `WebglCapabilityService` (`apps/web/src/app/core/webgl-capability.service.ts:26-49`) maps `>= 1440px` -> `high` (`maxDpr = 2`), `>= 768px` -> `medium` (`maxDpr = 1.5`), `< 768px` or software renderer (`swiftshader|llvmpipe|software|mesa offscreen`) -> `low` (`maxDpr = 1.25`).
  - `WebglCapabilityService.probeWebgl()` (`webgl-capability.service.ts:114-115`) explicitly calls `gl.getExtension('WEBGL_lose_context')?.loseContext()` so probing does not consume a browser WebGL context slot.
  - `SteelSceneController.initialize()` (`steel-scene-controller.ts:120-184`) disables `shadowMap` on `low`, scales shadow map `1024` (`high`) vs `512` (`medium`), disables `antialias` on `low` (`stage-canvas.component.ts:357`), and scales coastal instances (`48/38/28` palms, `30/18` city blocks, palm shadows `high`-only).
- **Idle Render Throttling (`FAIL — P1`):**
  - In `stage-canvas.component.ts:384-395`, `allowIdleTick` re-runs `controller.seek(snapshot.time)` and `controller.render()` every 66ms (~15 FPS) on `S01` and `S09`. Because `SteelSceneController.seek(time)` is strictly deterministic on `state.time`, passing the unchanged `snapshot.time` re-renders the **exact identical frame 15 times/sec**.
  - Additionally, `startRenderLoop()` (`stage-canvas.component.ts:402`) keeps an unconditional 60Hz `requestAnimationFrame(tick)` loop running forever, even when `document.hidden === true`, `prefersReducedMotion() === true`, or the page is completely idle.
- **WebGL Context Loss (`FAIL — P1`):**
  - `onContextLost` (`stage-canvas.component.ts:314-317`) sets `contextLost` so Angular unmounts `<canvas>`, but never cancels `this.rafId` or disposes `this.controller`, leaving the rAF loop invoking `seek()`/`render()` on a detached, lost WebGL context.
- **Runtime `prefers-reduced-motion` Sync (`FAIL — P1`):**
  - `reducedMotion` is passed only once during `controller.initialize(...)` (`stage-canvas.component.ts:359`). If a user enables `prefers-reduced-motion: reduce` at runtime, `ReducedMotionService` and `TimelineService` react immediately, but `SteelSceneController.reducedMotion` stays `false`, so I-beam sway (`steel-scene-controller.ts:348`), S09 camera breathe (`camera-rig.ts:164`), and any stored `parallaxX/parallaxY` remain active during scroll.

---

## 4. Prioritized Action Plan (Exact `file:line` Fixes)

### P0 — Critical Blockers
*None identified.* Build passes, initial transfer size is **103.66 kB** (`< 250 KB` budget), `three` is fully lazy-loaded, and zoneless `OnPush` reactivity is clean.

### P1 — High-Priority Fixes (Required for `PASS`)

1. **Reduce `NivelTruck` rear-door draw calls from 12 -> 4 (drops S01/S02 peak from 45 -> 37 draw calls, strictly `< 45`)**
   - **File:** `packages/scene-engine/src/prefabs/nivel-truck.ts:196-229`
   - **Fix:** Replace the 6-material array on `leftDoorMesh` and `rightDoorMesh` with single-material `BoxGeometry` meshes (`materials.truckBody`), and attach a `PlaneGeometry(doorW, boxH)` decal positioned at `x = -0.042` (`rotation.y = -Math.PI / 2`) using `materials.truckRearLeft` / `materials.truckRearRight`. This eliminates 8 unnecessary draw calls per frame whenever the truck is visible.

2. **Dispose all 29 `InstancedMesh` GPU buffers & `keyLight.shadow.map`**
   - **Files:**
     - `packages/scene-engine/src/prefabs/tower-crane.ts:305-309` — call `mastInstanced.dispose(); jibInstanced.dispose(); cableInstanced.dispose();`
     - `packages/scene-engine/src/prefabs/ibeam-module.ts:73-75` — call `steelMesh.dispose(); glyphMesh.dispose();`
     - `packages/scene-engine/src/prefabs/nivel-truck.ts:250-254` — call `tires.dispose(); rims.dispose(); strips.dispose();`
     - `packages/scene-engine/src/prefabs/coastal-env.ts:179-183` — call `palmTrunks.dispose(); palmCrowns.dispose(); lampPoles.dispose(); lampBulbs.dispose(); cityBlocks.dispose();`
     - `packages/scene-engine/src/prefabs/residential-tower.ts:224-228` — call `slabMesh.dispose(); coreMesh.dispose(); accentMesh.dispose(); winMesh.dispose();`
     - `packages/scene-engine/src/prefabs/nivel09-floorplan.ts:215-219` — call `wallsMesh.dispose(); redFurniture.dispose(); darkFurniture.dispose(); planters.dispose();`
     - `packages/scene-engine/src/prefabs/wheel-loader.ts:149-153` — call `tires.dispose(); rims.dispose();`
     - `packages/scene-engine/src/steel-scene-controller.ts:606-611` — call `this.keyLight?.shadow.map?.dispose();` before `this.scene?.clear()`.

3. **Eliminate redundant 15 FPS idle renders, move to on-demand rAF, and stop rAF on `webglcontextlost`**
   - **File:** `apps/web/src/app/features/stage-canvas/stage-canvas.component.ts:314-317, 376-406`
   - **Fix:**
     - Remove `allowIdleTick` (or only enable if `SteelSceneController` accepts an ambient clock), since calling `seek(snapshot.time)` with unchanged `snapshot.time` re-renders identical frames at 15 FPS on S01/S09.
     - Replace the permanent 60Hz `requestAnimationFrame` loop with an on-demand `scheduleRender()` helper triggered from the `state()` `effect()`, `ResizeObserver`, and `pointermove`, cancelling `rafId` once `dirty` is cleared. This reduces idle CPU and GPU usage to **0%**, including when `document.hidden` is true.
     - Inside `onContextLost` (`stage-canvas.component.ts:314-317`), call `this.cleanup()` after `this.webgl.markContextLost()` so the rAF loop and lost controller are immediately torn down.

4. **Propagate runtime `prefers-reduced-motion` changes to `SteelSceneController`**
   - **Files:**
     - `packages/scene-engine/src/contracts.ts:37-47` & `packages/scene-engine/src/steel-scene-controller.ts:545-548` — add optional `setReducedMotion(reduced: boolean): void` (which also resets parallax to `(0, 0)` when `true`).
     - `apps/web/src/app/features/stage-canvas/stage-canvas.component.ts:253-266` — react to `this.reducedMotion.prefersReducedMotion()` in an `effect()`, calling `this.controller?.setReducedMotion(reduced)` and marking `dirty = true`.

### P2 — Recommended Optimizations

1. **Tighten Angular CLI production budgets in `apps/web/angular.json:50-55`:** Lower `initial` budget from `850kB / 1.2MB` to `500kB / 650kB` raw so CI immediately catches any accidental eager import of `three` into `main`.
2. **Isolate HyperFrames side-effect export from web bundle:** `packages/scene-engine/src/index.ts:6` re-exports `./hyperframes-adapter.js`, which attaches `window.__steelHyperframes` as a top-level side effect inside `apps/web`'s lazy chunk. Expose it via a dedicated subpath export (`@steel/scene-engine/hyperframes`).
3. **Populate fallback media assets or guard `<video>` source:** `apps/web/src/app/features/stage-canvas/stage-canvas.component.ts:39-40` references `media/steel-experience-fallback.mp4` and `media/steel-experience-poster.jpg`, which do not currently exist in `apps/web/public/media/`. Although `(error)` degrades cleanly to the procedural CSS fallback, populating these assets (or gating `<video>` until published) eliminates a console 404 in fallback mode.
4. **Update `QualityTier` & `maxDpr` dynamically on viewport resize:** `packages/scene-engine/src/steel-scene-controller.ts:512-536` keeps `this.quality` frozen at its initialization value; updating `maxDpr` and `renderer.shadowMap.enabled` when crossing mobile/desktop breakpoints improves behavior on device rotation or window resize.
5. **Remove duplicate overlapping wall in `Nivel09Floorplan`:** `packages/scene-engine/src/prefabs/nivel09-floorplan.ts:108` (`[1.65, 0.62, -0.5, 3.7, 0.12, 0.12]`) is fully enclosed inside line `109` (`[1.65, 0.62, -0.5, 3.7, 0.86, 0.12]`) and can be removed; similarly `wireSource` (`line 56`) can be disposed immediately after `new THREE.EdgesGeometry(wireSource)`.
