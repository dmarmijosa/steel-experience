# Independent Performance & Resource Audit Report — PROJECT: STEEL EXPERIENCE

**Audit Date:** 2026-12-04  
**Auditor:** `@verifier`  
**Verified Commit:** `main` (`9e5481c`)  
**Overall Performance Verdict:** **PASS** *(0 P0 · 0 P1 · 1 P2 runtime note · 3 P3 optimizations)*

---

## 1. Performance Budget Scorecard

| Metric / Budget | Target | Verified Measurement (`main` `9e5481c`) | Status |
| :--- | :--- | :--- | :---: |
| **Initial Transfer Size (gzipped)** | `< 250 KB` | **103.67 kB** (Angular CLI est.) / **117.13 kB** (`gzip -9`) | **PASS** |
| **Lazy Chunk Isolation (`three` + `@steel/scene-engine`)** | 100% deferred from `main` | **0** `WebGLRenderer` refs in `main-ESBOUYUJ.js`; **5** in `chunk-WF3GWDO7.js` (**113.69 kB** est. / **136.42 kB** `gzip -9`) | **PASS** |
| **Global Stylesheet Weight** | Minimal | **3.80 kB** raw / **1.42 kB** est. / **1.67 kB** `gzip -9` | **PASS** |
| **Angular 21 Runtime** | Zoneless + 100% `OnPush` | `provideZonelessChangeDetection()`, `0` `zone.js`, **11/11** `OnPush`, pure Signals | **PASS** |
| **Peak Simultaneous Draw Calls (S01–S09)** | `< 45` draw calls | **12 – 37** draw calls (peak **37** in S01/S02 overlap; **36** in S05 overlap) | **PASS** |
| **GPU Resource Disposal** | Zero leaks on teardown | **29/29** `InstancedMesh` buffers + all geometries/materials/textures + `keyLight.shadow.map` + `renderer.renderLists` + `renderer` explicitly disposed | **PASS** |
| **JS Heap Stability (3× Full Scroll Cycles)** | No monotonic growth | Cycle 1: **8.24 MB** -> Cycle 2: **7.89 MB** -> Cycle 3: **8.23 MB** (`-0.01 MB` net delta) | **PASS** |
| **WebGL Idle Render & `webglcontextlost`** | 0 idle draw calls; clean context-loss teardown | On-demand `scheduleRender()` (**0 idle WebGL renders**); `onContextLost` calls `this.cleanup()` | **PASS** |
| **Fallback & Mobile Readiness** | DPR clamping, `low` tier, valid fallback MP4 | DPR `2.0`/`1.5`/`1.25`, shadows & AA off on `low`, `1.87 MB` `720p` H.264 fallback MP4 + `141 KB` poster JPG present & verified | **PASS** |

---

## 2. Production Bundle Breakdown (`apps/web/dist/web/browser/`)

Verified via fresh `npm install` + `CI=true HOME=/tmp npm run build` (**1.898 s**):

| Artifact | Chunk Role | Raw Size | Angular CLI Est. Transfer | Strict `gzip -9` |
| :--- | :--- | ---: | ---: | ---: |
| `main-ESBOUYUJ.js` | Initial (`main`) | 349,139 B (349.14 kB) | 100.51 kB | 113,488 B (113.49 kB) |
| `chunk-XM3UA45C.js` | Initial (shared) | 4,457 B (4.46 kB) | 1.74 kB | 1,971 B (1.97 kB) |
| `styles-R7DYNRPO.css` | Initial (`styles`) | 3,801 B (3.80 kB) | 1.42 kB | 1,668 B (1.67 kB) |
| **Initial Total** | **Initial** | **357,397 B (357.40 kB)** | **103.67 kB** | **117,127 B (117.13 kB)** |
| `chunk-WF3GWDO7.js` | Lazy (`@steel/scene-engine` + `three`) | 532,559 B (532.56 kB) | 113.69 kB | 136,420 B (136.42 kB) |
| `index.html` | Entry HTML | 3,936 B (3.94 kB) | — | 1,807 B (1.81 kB) |

---

## 3. Draw Call Verification Across S01–S09

`packages/scene-engine/src/prefabs/nivel-truck.ts:198-223` uses a single-material `BoxGeometry` + `PlaneGeometry` decal per rear door (4 draw calls vs 12 previously), saving **8 draw calls** whenever the truck is visible:

| Scene | Progress Window | Pre-P1 Peak | Verified Peak | Budget (`< 45`) |
| :---: | :--- | :---: | :---: | :---: |
| **S01** | `0.000 – 0.115` | 45 | **37** *(12 base)* | **PASS** |
| **S02** | `0.115 – 0.235` | 45 | **37** | **PASS** |
| **S03** | `0.235 – 0.345` | 43 | **35** *(17 after cranes exit)* | **PASS** |
| **S04** | `0.345 – 0.440` | 30 | **22** | **PASS** |
| **S05** | `0.440 – 0.520` | 44 | **36** *(21 after truck exits)* | **PASS** |
| **S06** | `0.520 – 0.690` | 22 | **22** | **PASS** |
| **S07** | `0.690 – 0.855` | 22 | **22** *(19 during cutaway)* | **PASS** |
| **S08** | `0.855 – 0.955` | 13 | **13** | **PASS** |
| **S09** | `0.955 – 1.000` | 25 | **17** | **PASS** |

---

## 4. Memory Stability, GPU Disposal & Idle rAF Telemetry

- **JS Heap Stress Test (Live Chromium, `--enable-precise-memory-info`):**
  - 3 full `0.00 -> 1.00 -> 0.00` scroll cycles across all 9 scenes:
    - Cycle 1: `8.24 MB`
    - Cycle 2: `7.89 MB`
    - Cycle 3: `8.23 MB`
  - **Result:** Flat memory profile; zero progressive heap growth or GC retention.
- **GPU Disposal Verified (`packages/scene-engine/src/`):**
  - All **29 `InstancedMesh`** instances explicitly call `.dispose()` (`tower-crane.ts:306-308` × 3 = 9, `ibeam-module.ts:74-75` = 2, `nivel-truck.ts:245-247` = 3, `coastal-env.ts:180-184` = 5, `residential-tower.ts:225-228` = 4, `nivel09-floorplan.ts:216-219` = 4, `wheel-loader.ts:150-151` = 2).
  - `steel-scene-controller.ts:606-612` explicitly disposes `this.keyLight?.shadow.map?.dispose()`, clears the scene, and calls `renderer.renderLists.dispose()` + `renderer.dispose()`.
- **WebGL vs. Lenis/GSAP Idle rAF Behavior:**
  - `StageCanvasComponent.scheduleRender()` (`apps/web/src/app/features/stage-canvas/stage-canvas.component.ts:384-408`) is strictly on-demand: **0 WebGL draw calls** execute when idle.
  - Live rAF instrumentation measured `186` `requestAnimationFrame` ticks per `1500 ms` idle window at both S01 and S06, traced directly to `gsap.ticker` driving `lenis.raf()` (`apps/web/src/app/core/timeline.service.ts:183-188`). This is lightweight JS-only work (zero WebGL rendering), logged as **P3 #1** to pause when `document.hidden`.

---

## 5. Classified Performance Recommendations

- **P2 — Runtime `prefers-reduced-motion` Engine Setter:** Add `setReducedMotion(reduced: boolean): void` to `SceneController` (`packages/scene-engine/src/contracts.ts`, `steel-scene-controller.ts`) and call it from `StageCanvasComponent` so mid-session OS motion toggles also freeze S01 I-beam sway and S09 camera breathe without reload.
- **P3 #1 — Pause `gsap.ticker` / `lenis` on `visibilitychange`:** Eliminates idle JS rAF wakeups when the tab is hidden (`apps/web/src/app/core/timeline.service.ts:183-188`).
- **P3 #2 — Tighten Angular CLI Initial Budget:** Lower `apps/web/angular.json:50-55` from `850kB / 1.2MB` to `500kB / 650kB` raw.
- **P3 #3 — Subpath Export for HyperFrames Adapter:** Split `packages/scene-engine/src/hyperframes-adapter.ts` into `@steel/scene-engine/hyperframes`.
