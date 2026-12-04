# Independent Performance Verification Report — PROJECT: STEEL EXPERIENCE

**Audit Date:** 2026-12-04  
**Auditor:** `@verifier`  
**Verified Commit:** `main` (`4b2289a`)  
**Overall Performance Verdict:** **PASS**

---

## 1. Performance Budget Scorecard

| Metric / Budget | Target | Verified Measurement (`main` `4b2289a`) | Status |
| :--- | :--- | :--- | :---: |
| **Initial Transfer Size (gzipped)** | `< 250 KB` | **103.67 kB** (Angular CLI est.) / **117.13 kB** (`gzip -9`) | **PASS** |
| **Lazy Chunk Isolation (`three` + `@steel/scene-engine`)** | 100% deferred from `main` | **0** `WebGLRenderer` refs in `main-ESBOUYUJ.js`; **5** refs in `chunk-WF3GWDO7.js` (**113.69 kB** est. / **136.42 kB** `gzip -9`) | **PASS** |
| **Global Stylesheet Weight** | Minimal | **3.80 kB** raw / **1.42 kB** est. / **1.67 kB** `gzip -9` | **PASS** |
| **Angular 21 Runtime Architecture** | Zoneless + 100% `OnPush` | `provideZonelessChangeDetection()`, `0` `zone.js`, **11/11** `OnPush`, pure Signals | **PASS** |
| **Peak Simultaneous Draw Calls (S01–S09)** | `< 45` draw calls | **12 – 37** draw calls (peak **37** in S01/S02 overlap; **36** in S05 overlap) | **PASS** |
| **GPU Resource Disposal** | Zero leaks on teardown | **29/29** `InstancedMesh` buffers + all geometries/materials/textures + `keyLight.shadow.map` + `renderer.renderLists` + `renderer` explicitly disposed | **PASS** |
| **Idle CPU / GPU & `webglcontextlost`** | 0% idle render; clean context-loss teardown | On-demand `scheduleRender()` (no permanent 60Hz loop, no 15 FPS idle re-render); `onContextLost` calls `this.cleanup()` | **PASS** |
| **Mobile Quality Scaling & Fallback Media** | DPR clamping, `low` tier, valid fallback MP4 | `high`/`medium`/`low` DPR (`2.0`/`1.5`/`1.25`), shadows & AA off on `low`, `1.87 MB` `720p` H.264 fallback MP4 present & verified | **PASS** |

---

## 2. Production Bundle Breakdown (`apps/web/dist/web/browser/`)

Measured directly from fresh `CI=true HOME=/tmp npm run build` (build time: **1.764 s**):

| Artifact | Chunk Role | Raw Size | Angular CLI Est. Transfer | Strict `gzip -9` |
| :--- | :--- | ---: | ---: | ---: |
| `main-ESBOUYUJ.js` | Initial (`main`) | 349,139 B (349.14 kB) | 100.51 kB | 113,488 B (113.49 kB) |
| `chunk-XM3UA45C.js` | Initial (shared) | 4,457 B (4.46 kB) | 1.74 kB | 1,971 B (1.97 kB) |
| `styles-R7DYNRPO.css` | Initial (`styles`) | 3,801 B (3.80 kB) | 1.42 kB | 1,668 B (1.67 kB) |
| **Initial Total** | **Initial** | **357,397 B (357.40 kB)** | **103.67 kB** | **117,127 B (117.13 kB)** |
| `chunk-WF3GWDO7.js` | Lazy (`@steel/scene-engine` + `three`) | 532,559 B (532.56 kB) | 113.69 kB | 136,420 B (136.42 kB) |
| `index.html` | Entry HTML | 3,936 B (3.94 kB) | — | 1,807 B (1.81 kB) |

- **Initial Transfer Headroom:** **58.5% under** the `250 KB` budget (Angular CLI est.) and **53.1% under** using strict `gzip -9`.
- **Zero Eager WebGL Penalty:** Fallback/no-WebGL clients never download the `136.42 kB` lazy 3D chunk (`StageCanvasComponent.ngAfterViewInit()` guards `initWebglStage()` behind `if (!this.useFallback())`).

---

## 3. Draw Call Verification (Post-P1 Optimization)

Verified `packages/scene-engine/src/prefabs/nivel-truck.ts:198-223`: each rear door now uses a single-material `BoxGeometry` (`materials.truckBody`) plus a single exterior `PlaneGeometry` decal (`materials.truckRearLeft` / `materials.truckRearRight`), cutting rear-door draw calls from **12 -> 4** (**8 draw calls saved** per frame whenever the truck is visible).

| Scene | Progress Window | Peak Main-Pass Draw Calls (Before P1) | Peak Main-Pass Draw Calls (Verified Now) | Budget (`< 45`) |
| :---: | :--- | :---: | :---: | :---: |
| **S01** | `0.000 – 0.115` | 45 *(at `0.105–0.115`)* | **37** *(12 base, 37 overlap)* | **PASS** |
| **S02** | `0.115 – 0.235` | 45 | **37** | **PASS** |
| **S03** | `0.235 – 0.345` | 43 | **35** *(17 after cranes exit)* | **PASS** |
| **S04** | `0.345 – 0.440` | 30 | **22** | **PASS** |
| **S05** | `0.440 – 0.520` | 44 *(5‰ overlap)* | **36** *(21 after truck exits)* | **PASS** |
| **S06** | `0.520 – 0.690` | 22 | **22** | **PASS** |
| **S07** | `0.690 – 0.855` | 22 | **22** *(19 during cutaway)* | **PASS** |
| **S08** | `0.855 – 0.955` | 13 | **13** | **PASS** |
| **S09** | `0.955 – 1.000` | 25 | **17** | **PASS** |

---

## 4. GPU Resource Disposal & Runtime Efficiency Verification

- **All 29 `InstancedMesh` GPU Buffers Disposed:**
  - `tower-crane.ts:306-308` (`mastInstanced`, `jibInstanced`, `cableInstanced` × 3 crane instances = 9)
  - `ibeam-module.ts:74-75` (`steelMesh`, `glyphMesh` = 2)
  - `nivel-truck.ts:245-247` (`tires`, `rims`, `strips` = 3)
  - `coastal-env.ts:180-184` (`palmTrunks`, `palmCrowns`, `lampPoles`, `lampBulbs`, `cityBlocks` = 5)
  - `residential-tower.ts:225-228` (`slabMesh`, `coreMesh`, `accentMesh`, `winMesh` = 4)
  - `nivel09-floorplan.ts:216-219` (`wallsMesh`, `redFurniture`, `darkFurniture`, `planters` = 4)
  - `wheel-loader.ts:150-151` (`tires`, `rims` = 2)
- **Shadow Map & Renderer Disposal:** `steel-scene-controller.ts:606-612` explicitly disposes `this.keyLight?.shadow.map?.dispose()`, clears the scene, and calls `renderer.renderLists.dispose()` + `renderer.dispose()`.
- **Idle CPU/GPU Behavior:** `stage-canvas.component.ts:384-408` schedules a single `requestAnimationFrame` on demand when `state()`, `ResizeObserver`, `pointermove`, or `reducedMotion` fires, immediately resetting `this.rafId = null` inside the frame callback. Zero background rAF ticks run when idle or when the tab is hidden.
- **Context Loss Cleanup:** `stage-canvas.component.ts:319-323` cancels any pending rAF, disconnects `ResizeObserver`, and disposes the controller via `this.cleanup()` immediately upon `webglcontextlost`, transitioning cleanly to the fallback layer.
- **Fallback Media Ready:** `apps/web/public/media/steel-experience-fallback.mp4` (`1280×720`, H.264, `1.87 MB`, `639 kbps`) is present and playable, eliminating 404 fallback requests.

---

## 5. Non-Blocking P2 Recommendations (Post-Release Backlog)

1. Expose `setReducedMotion(reduced: boolean): void` on `SceneController` (`packages/scene-engine/src/contracts.ts` & `steel-scene-controller.ts`) so mid-session OS `prefers-reduced-motion` toggles also disable S01 I-beam sway and S09 camera breathe without a page reload.
2. Tighten `apps/web/angular.json` production initial budget from `850kB / 1.2MB` to `500kB / 650kB` raw to guard against accidental eager imports of `three` in future PRs.
3. Consider splitting `@steel/scene-engine/hyperframes` into a dedicated subpath export to avoid including the HyperFrames window adapter inside `apps/web`'s lazy chunk.
