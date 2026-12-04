# System Architecture — PROJECT: STEEL EXPERIENCE

**Project:** NIVEL — Grupo Constructor (Interactive 3D Industrial Web Experience & Deterministic Video Pipeline)  
**Author:** `@architect` (Phase 0)  
**Inputs:** `docs/VIDEO_ANALYSIS.md`, `docs/SCENE_BREAKDOWN.md`, `docs/DESIGN_SYSTEM.md`  
**Target Output:** `1920 × 1080 @ 30fps` (`23.267s`, `698` frames) HyperFrames Master Reel + 60 FPS Responsive Angular 21 Web Application

---

## 1. Local Toolchain & Environment Audit

Verified during Phase 0 on macOS (`arm64` / Apple Silicon):

| Tool / Runtime | Status | Version / Resolution Strategy |
| --- | --- | --- |
| **Node.js** | Installed | `v24.22.0` (satisfies Angular 21 and HyperFrames Node `>= 22.19` requirement) |
| **npm** | Installed | `11.19.1` (native npm workspaces used for monorepo orchestration) |
| **FFmpeg / FFprobe** | Installed | `ffmpeg 9.1` (Apple clang 21) — available for HyperFrames video rendering & verification |
| **Angular CLI (`ng`)** | Workspace local | Not global; installed as `@angular/cli@^21.0.0` in workspace `devDependencies`, invoked via `npm run` / `npx ng` |
| **HyperFrames CLI** | Plugin launcher | Available via `node .agents/skills/hyperframes/scripts/plugin-cli.mjs <cmd>` (requires unsandboxed execution when invoking `npx`/network for first-time binary fetch or `browser ensure`) |
| **Playwright** | Workspace local | Not global; installed as `@playwright/test` in `tests/` / root `devDependencies` with Chromium browser |
| **Docker** | Not installed locally | `infrastructure/Dockerfile`, `infrastructure/nginx.conf`, and `infrastructure/docker-compose.yml` are authored to production standards and statically validated (`nginx` syntax & multi-stage Dockerfile audit); container build runs in CI/Docker-enabled hosts |
| **Reference Media** | Present | `references/6517046f9f2c496683f15350a7733062.MP4` (`37 MB`, tracked; Git LFS recommended before remote push) |

---

## 2. Monorepo Structure & Module Boundaries

The repository uses **npm workspaces** with strict unidirectional dependencies so both the Angular 21 web app and HyperFrames video compositions consume the exact same deterministic motion and 3D scene packages.

```text
steel-experience/
├── package.json                     # Root npm workspaces, unified build/test/render scripts
├── tsconfig.base.json               # Shared strict TypeScript compiler options & path aliases
├── .gitignore
├── apps/
│   └── web/                         # Angular 21 Standalone + Signals + OnPush SPA
│       ├── angular.json
│       ├── tsconfig.app.json
│       └── src/
│           ├── main.ts
│           ├── styles/              # Design tokens (_tokens.scss), typography, utilities
│           └── app/
│               ├── app.component.ts # Root shell, canvas host, Lenis + ScrollTrigger orchestrator
│               ├── core/            # Services: timeline.service.ts, webgl-capability.service.ts,
│               │                    #   reduced-motion.service.ts, navigation.service.ts
│               ├── features/
│               │   ├── stage-canvas/        # Fixed WebGL canvas host + fallback video/poster
│               │   ├── top-nav/             # Sticky adaptive nav + Pide presupuesto CTA
│               │   ├── hero-overlay/        # S01 N [I] VEL lockup & scroll cue
│               │   ├── steel-spec-band/     # S02 dark steel panel, I-beam CAD SVG, marquee
│               │   ├── disciplines-kpi/     # S03 3-card deck & tabular KPIs (17 / 237 / 0)
│               │   ├── tower-telemetry/     # S05–S06 coastal editorial + DÍA 079→640 HUD
│               │   ├── floorplan-hud/       # S07 Nivel 09 extraction CTA, week HUD, 3D room badges
│               │   ├── machinery-editorial/ # S08 diagonal red wipe, TRABAJO PESADO + wheel loader
│               │   ├── fleet-outro/         # S09 FLOTA PROPIA hero lockup
│               │   └── quote-modal/         # Interactive "Pide presupuesto" accessible dialog
│               └── shared/          # Reusable directives/pipes (tabular-num, clamp)
├── packages/
│   ├── motion-engine/               # ZERO DOM / ZERO Three.js pure deterministic timeline math
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── constants.ts         # 23.267s duration, 30fps, 698 frames, S01–S09 ranges
│   │       ├── types.ts             # SceneId, ScrollState, TimelineSnapshot, TelemetryState
│   │       ├── easing.ts            # Deterministic cubic-bezier, smoothstep, power4.out, seeded PRNG
│   │       ├── timeline.ts          # MotionEngine: progress (0..1) <-> time (0..23.267s) evaluator
│   │       └── telemetry.ts         # Pure calculators for DÍA 079→640, Semana 10→14, KPIs, theme polarity
│   └── scene-engine/                # Deterministic Three.js WebGL engine (Angular + HyperFrames)
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts
│           ├── contracts.ts         # SceneController, SceneInitOptions, ProjectedAnchor, QualityTier
│           ├── steel-scene-controller.ts  # Master SceneController orchestrating S01–S09
│           ├── camera-rig.ts        # Deterministic spline/keyframe camera interpolation + responsive FOV
│           ├── materials/           # Calibrated PBR steel, painted crane red, emissive portal, sky shader
│           ├── prefabs/
│           │   ├── tower-crane.ts   # Procedural lattice crane + slewing jib + cable/hook rig
│           │   ├── ibeam-module.ts  # Anthracite cube + glowing orange I-beam glyph + 4 cables
│           │   ├── nivel-truck.ts   # 3-axle NIVEL truck + articulated 180° rear doors + cobalt portal
│           │   ├── coastal-env.ts   # Asphalt highway, instanced palms, streetlamps, city massing, fog
│           │   ├── residential-tower.ts # 15-story InstancedMesh tower + orange formwork shroud + night lights
│           │   ├── nivel09-floorplan.ts # Extractable Floor 09 drawer + Suelos/Tabiquería/Mobiliario stages
│           │   └── wheel-loader.ts  # Articulated orange/black NIVEL front-end wheel loader
│           └── hyperframes-adapter.ts # Browser-bundleable bridge wiring `hf-seek` -> SceneController.seek(t)
├── hyperframes/                     # Deterministic 1920x1080 @ 30fps HyperFrames project
│   ├── index.html                   # Root composition (23.267s, 1920x1080, variables, scene hosts)
│   ├── hyperframes.json             # Project config
│   ├── compositions/                # Sub-compositions (s01-hero.html ... s09-outro.html, shared-stage.html)
│   ├── lib/                         # Built ESM bundle of scene-engine + motion-engine for HyperFrames
│   ├── assets/                      # Fonts, monochrome site photography, audio/SFX (if used)
│   └── renders/                     # Output MP4s (gitignored except verified deliverables if desired)
├── tests/                           # Playwright E2E, visual regression, performance & fallback suite
│   ├── playwright.config.ts
│   ├── e2e/                         # Scroll choreography, nav jumps, Nivel 09 CTA, quote modal
│   ├── visual/                      # Keyframe screenshot assertions across S01–S09 + responsive viewports
│   └── fallback/                    # No-WebGL & prefers-reduced-motion verification
├── infrastructure/
│   ├── Dockerfile                   # Multi-stage Node 24 build -> Nginx 1.27 Alpine runtime
│   ├── nginx.conf                   # SPA routing, gzip/brotli headers, immutable asset caching, CSP
│   └── docker-compose.yml           # Local production-parity preview service
├── docs/                            # VIDEO_ANALYSIS, SCENE_BREAKDOWN, DESIGN_SYSTEM, ARCHITECTURE, PLAN
└── references/                      # Original reference video
```

### Dependency Graph (Strict Acyclic)
```text
packages/motion-engine   (zero runtime dependencies; pure TypeScript)
        ▲
        │
packages/scene-engine    (depends on: motion-engine, three)
        ▲
        ├──────────────────────────────┐
        │                              │
apps/web (Angular 21)         hyperframes (HTML5 + GSAP + ESM bundle)
(depends on: motion-engine,   (consumes bundled scene-engine + motion-engine
 scene-engine, gsap, lenis)    via `hf-seek` + `window.__timelines`)
```

---

## 3. Core Shared TypeScript Contracts

### 3.1 `packages/motion-engine` Contracts

`motion-engine` is 100% pure and deterministic: given `time` (in seconds, `0..23.267`) or `progress` (`0..1`), it produces an identical `MotionSnapshot` with zero reliance on `Date.now()`, `performance.now()`, or `Math.random()`.

```ts
export type SceneId =
  | 'S01' // 0.000 - 2.250s | scroll 0.000 - 0.115 | Hero & Tower Crane Rigging
  | 'S02' // 2.250 - 4.500s | scroll 0.115 - 0.235 | Crane Drop & Structural Steel Spec Band
  | 'S03' // 4.500 - 6.500s | scroll 0.235 - 0.345 | Fleet Profile, 3 Disciplines & KPIs
  | 'S04' // 6.500 - 8.250s | scroll 0.345 - 0.440 | Highway Chase & Rear-Door Portal
  | 'S05' // 8.250 - 9.750s | scroll 0.440 - 0.520 | Coastal Boulevard & Site Overview
  | 'S06' // 9.750 - 13.000s| scroll 0.520 - 0.690 | 15-Story Procedural Tower & Day-to-Night
  | 'S07' // 13.000 - 16.250s| scroll 0.690 - 0.855| Night Inspection & Nivel 09 Cutaway
  | 'S08' // 16.250 - 19.233s| scroll 0.855 - 0.955| Heavy Machinery Editorial ("Trabajo Pesado")
  | 'S09';// 19.267 - 23.267s| scroll 0.955 - 1.000| Own Fleet Hero Outro ("Flota Propia")

export interface SceneRange {
  readonly id: SceneId;
  readonly label: string;
  readonly startTime: number;      // seconds
  readonly endTime: number;        // seconds
  readonly startProgress: number;  // 0..1
  readonly endProgress: number;    // 0..1
}

export type ThemePolarity = 'light' | 'dark';
export type CtaVariant = 'red' | 'steel';

export interface TowerMilestoneState {
  readonly id: 'cimentacion' | 'estructura' | 'cerramientos' | 'entrega';
  readonly label: string;
  readonly targetDay: number;
  readonly completed: boolean;
}

export interface FloorplanStageState {
  readonly extracted: number;       // 0..1 drawer slide-out
  readonly week: number;            // 10..14 integer
  readonly suelosActive: boolean;
  readonly tabiqueriaActive: boolean;
  readonly mobiliarioActive: boolean;
}

export interface TelemetryState {
  readonly currentDay: number;      // 0..640 (displayed 079..640 in S06)
  readonly dayProgress: number;     // 0..1
  readonly milestones: readonly TowerMilestoneState[];
  readonly kpis: {
    readonly cranes: number;        // 0..17
    readonly homes: number;         // 0..237
    readonly incidents: number;     // 0
  };
  readonly floorplan: FloorplanStageState;
}

export interface ScrollState {
  readonly progress: number;        // Clamped [0, 1]
  readonly time: number;            // Clamped [0, 23.266667]
  readonly frame: number;           // Math.round(time * 30), [0, 698]
  readonly activeScene: SceneId;
  readonly sceneProgress: number;   // Local [0, 1] inside activeScene
  readonly navPolarity: ThemePolarity;
  readonly ctaVariant: CtaVariant;
  readonly showMiniLogo: boolean;   // progress > 0.08
  readonly skyPhase: {
    readonly dayWeight: number;     // 0..1
    readonly duskWeight: number;    // 0..1
    readonly nightWeight: number;   // 0..1
  };
  readonly telemetry: TelemetryState;
}

export interface MotionEngine {
  readonly duration: number;        // 23.266667
  readonly fps: number;             // 30
  readonly totalFrames: number;     // 698
  readonly scenes: readonly SceneRange[];

  progressToTime(progress: number): number;
  timeToProgress(time: number): number;
  evaluateAtTime(time: number): ScrollState;
  evaluateAtProgress(progress: number): ScrollState;
  getSceneProgress(progress: number, sceneId: SceneId): number;
  getAnchorProgress(anchor: 'obras' | 'maquinaria' | 'planta' | 'contacto' | 'nivel09-extract'): number;
}
```

### 3.2 `packages/scene-engine` Contracts

The shared deterministic `SceneController` API is used identically by Angular 21 (`StageCanvasComponent`) and HyperFrames (`hyperframes-adapter.ts`):

```ts
export type QualityTier = 'high' | 'medium' | 'low';

export interface SceneInitOptions {
  readonly width: number;
  readonly height: number;
  readonly dpr?: number;            // Default: Math.min(window.devicePixelRatio, 2)
  readonly quality?: QualityTier;   // Auto-derived from viewport/GPU or forced 'high' in HyperFrames
  readonly antialias?: boolean;     // Default: true
  readonly preserveDrawingBuffer?: boolean; // true for HyperFrames snapshot/render determinism
  readonly reducedMotion?: boolean; // Disables micro ambient idle breathing
}

export type RoomAnchorId = 'salon' | 'dormitorio' | 'cocina' | 'terraza';

export interface ProjectedAnchor {
  readonly id: RoomAnchorId;
  readonly label: string;
  readonly x: number;               // Viewport pixels
  readonly y: number;               // Viewport pixels
  readonly visible: boolean;        // True when in front of camera & S07 extracted > 0.65
  readonly opacity: number;         // 0..1 fade-in
}

export interface SceneStats {
  readonly drawCalls: number;
  readonly triangles: number;
  readonly activeScene: SceneId;
  readonly quality: QualityTier;
}

export interface SceneController {
  initialize(canvas: HTMLCanvasElement, options: SceneInitOptions): Promise<void>;
  seek(time: number): void;         // Pure deterministic state update for time in [0, 23.267]
  resize(width: number, height: number, dpr?: number): void;
  render(): void;                   // Executes single WebGL render pass
  dispose(): void;                  // Releases all geometries, materials, textures, renderer

  // Extended helpers for Angular HUDs & telemetry
  getProjectedAnchors(): readonly ProjectedAnchor[];
  setPointerParallax(nx: number, ny: number): void; // Optional [-1..1] subtle mouse parallax (0 in HyperFrames)
  getStats(): SceneStats;
}
```

### 3.3 Determinism Guarantees
1. **Pure Function of `time`:** Calling `controller.seek(11.5); controller.render();` from any prior state (forward, backward, or cold start) produces pixel-identical geometry transforms, sky shader uniforms, floor visibility, window emissive masks, and camera matrices.
2. **Seeded Randomness:** All procedural variations (lit apartment windows at night, palm tree height/yaw variance) use a deterministic `mulberry32(seed)` PRNG from `packages/motion-engine`.
3. **No Internal `requestAnimationFrame`:** `SceneController` never owns a `requestAnimationFrame` loop.
   - In **Angular 21**, the host component drives `seek(time)` + `render()` from Lenis/GSAP ScrollTrigger (or on-demand when dirty, pausing renders when idle).
   - In **HyperFrames**, `hyperframes-adapter.ts` drives `seek(e.detail.time)` + `render()` inside `window.addEventListener('hf-seek', ...)`.

---

## 4. Angular 21 Application Architecture (`apps/web`)

### 4.1 Core Principles
- **Standalone Components Only:** Zero `NgModule` boilerplate; `bootstrapApplication` with `provideZonelessChangeDetection()` (or `OnPush` everywhere with Angular Signals).
- **Signal-First State Management:**
  - `TimelineService` holds `progress = signal(0)` and `state = computed(() => motionEngine.evaluateAtProgress(this.progress()))`.
  - Every HUD component (`TopNavComponent`, `TowerTelemetryComponent`, `FloorplanHudComponent`, `DisciplinesKpiComponent`) reads derived signals (`computed(...)`) and updates DOM with zero manual RxJS subscriptions or zone thrashing.
- **Scroll Architecture (Lenis + GSAP ScrollTrigger):**
  - A full-height scroll runway container (`height: 1100vh` on desktop, responsive `900vh` on mobile) drives a single master `ScrollTrigger` (`scrub: true`, `start: 'top top'`, `end: 'bottom bottom'`).
  - Lenis provides smooth mechanical inertia (`lerp: 0.08`, `wheelMultiplier: 0.95`) synced to `ScrollTrigger.update` via `gsap.ticker`.
  - **Deterministic Testing Hook:** `window.__steelApp = { seekProgress(p), seekTime(t), getState() }` is exposed cleanly so Playwright visual tests can jump instantaneously to exact frame timestamps without scroll-inertia drift.
- **Interactive Navigation & CTAs:**
  - Top Nav links (`Obras`, `Maquinaria`, `Planta`, `Contacto`) smoothly scroll to calibrated anchor progress points (`S05/S06`, `S08`, `S07`, `S09`).
  - `Sacar la planta →` button in S07 scrolls smoothly to the `Nivel 09` extracted keyframe (`progress = 0.785`).
  - `Pide presupuesto •` opens an accessible `<dialog>` / modal (`QuoteModalComponent`) with focus trap, `ESC` close, and client-side validation (no backend required).

### 4.2 Layering & Z-Index Stack
Matches `docs/DESIGN_SYSTEM.md` §4:
- `z-index: 0`: `StageCanvasComponent` (fixed `100vw × 100dvh` Three.js WebGL canvas, or fallback media).
- `z-index: 10`: Scroll-synchronized editorial panels (`HeroOverlayComponent`, `SteelSpecBandComponent`, `DisciplinesKpiComponent`, `MachineryEditorialComponent`, `FleetOutroComponent`) and 3D-projected room badges.
- `z-index: 20`: Floating HUDs (`TowerTelemetryComponent`, `FloorplanHudComponent`).
- `z-index: 30`: `TopNavComponent` (adaptive light/dark polarity).
- `z-index: 50`: `QuoteModalComponent` & skip-to-content / reduced-motion controls.

---

## 5. Three.js vs. HyperFrames Integration Strategy

### 5.1 Shared-Engine Single Source of Truth
Rather than duplicating 3D scenes in two codebases:
1. `packages/scene-engine` is compiled into a self-contained browser ESM bundle (`hyperframes/lib/steel-engine.bundle.js`) via a lightweight `esbuild` script in `packages/scene-engine`.
2. `hyperframes/index.html` is the `1920 × 1080 @ 30fps` (`data-duration="23.267"`) root composition that:
   - Mounts a persistent WebGL stage layer driven by `hyperframes/lib/steel-engine.bundle.js` listening to `hf-seek` (`e.detail.time`), registering `window.__hf.buildReady['steel-3d']` until `controller.initialize(...)` resolves.
   - Mounts modular editorial/HUD sub-compositions in `hyperframes/compositions/` (`s01-hero.html` through `s09-outro.html`) obeying every HyperFrames contract rule:
     - Each sub-composition wraps its markup, `<style>`, and `<script>` inside `<template>`, styles `#root { position: absolute; inset: 0; }`, uses `gsap.fromTo(...)` at absolute seconds, and registers `window.__timelines["<id>"] = tl` at the end.
     - No CSS `transform` on GSAP-animated nodes; never animate `.clip` directly for visibility/transform (animate children); no `Date.now()` or unseeded `Math.random()`.
     - Brand copy and accent colors exposed via `data-composition-variables` (`data-var-text`, `var(--id)`).
3. **Output Deliverables from HyperFrames:**
   - **Master Showcase Reel:** `hyperframes/renders/steel-experience-master.mp4` (`1920 × 1080 @ 30fps`, `23.27s`), verified with `npx hyperframes check --json`, `snapshot`, and `ffprobe`.
   - **WebGL Fallback Asset:** Compressed web-optimized MP4 (`apps/web/public/media/steel-fallback.mp4`) and poster frame (`apps/web/public/media/steel-poster.jpg`) generated from the HyperFrames pipeline for zero-WebGL / low-GPU graceful degradation.

---

## 6. WebGL Fallback, Reduced Motion & Performance Architecture

### 6.1 WebGL Detection & Graceful Fallback
`WebglCapabilityService` probes `canvas.getContext('webgl2') || canvas.getContext('webgl')` (and handles `webglcontextlost` events):
- **WebGL Available:** Initializes `SteelSceneController` with adaptive `QualityTier`:
  - `high` (`>= 1440px`, non-mobile): `dpr <= 2.0`, soft PCF shadows (`1024×1024`), full instanced palms & city massing.
  - `medium` (`768px – 1439px`): `dpr <= 1.5`, `512×512` shadows, 80% palm count.
  - `low` (`< 768px` or software renderer): `dpr <= 1.25`, shadows disabled (baked contact planes), 60% palm count, reduced geometry segments.
- **WebGL Unavailable / Context Lost:** Seamlessly mounts the fallback layer (`<video>` / high-res static poster keyframes synced to scroll progress) with all Angular editorial panels, KPIs, CAD blueprint, telemetry HUDs, and `Pide presupuesto` modal remaining 100% functional.

### 6.2 `prefers-reduced-motion: reduce`
`ReducedMotionService` listens to `window.matchMedia('(prefers-reduced-motion: reduce)')`:
- Disables Lenis smooth scroll inertia (uses native instant scroll).
- Disables continuous CSS marquee animation and idle crane/truck sway (`reducedMotion: true` passed to `SceneController`).
- Replaces continuous camera sweeps and diagonal wipes with clean, low-motion opacity cross-fades (`<= 150ms`) while preserving all 9 narrative stages, data, and CTAs.

### 6.3 Performance Budgets
- **Frame Rate:** `60 FPS` sustained on desktop (`>= 1440px`) during active scroll; `<= 16.6ms` frame budget.
- **Draw Calls:** `< 45` draw calls per frame (enforced via `THREE.InstancedMesh` for 15 tower floors, palm trees, streetlamps, city blocks, and crane truss struts).
- **Memory & Disposal:** Zero leaked `BufferGeometry`, `Material`, or `WebGLRenderTarget` on `dispose()`; single shared `WebGLRenderer` instance across all 9 scenes (scenes toggle group visibility & uniforms rather than recreating renderers).
- **Angular Bundle:** Initial bundle `< 250 KB` gzipped (Three.js lazy-loaded or cleanly chunked; zero unused libraries).

---

## 7. Production Deployment Architecture (`infrastructure/`)

- **Multi-Stage `infrastructure/Dockerfile`:**
  - *Stage 1 (`builder`):* `node:24-alpine`, installs workspace dependencies (`npm ci`), builds `packages/motion-engine`, `packages/scene-engine`, and `apps/web` (`ng build --configuration production`).
  - *Stage 2 (`runtime`):* `nginx:1.27-alpine`, copies compiled static bundle from `/app/apps/web/dist/web/browser` into `/usr/share/nginx/html`, applies `infrastructure/nginx.conf`, runs as non-root user, exposes port `8080` with `HEALTHCHECK`.
- **`infrastructure/nginx.conf`:**
  - SPA fallback (`try_files $uri $uri/ /index.html;`).
  - Gzip compression for JS, CSS, SVG, JSON, WASM.
  - Immutable `Cache-Control: public, max-age=31536000, immutable` for hashed Angular assets; `no-cache` for `index.html`.
  - Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, strict CSP compatible with WebGL & inline styles).
- **`infrastructure/docker-compose.yml`:**
  - Single `web` service mapping `8080:8080`, restart policy `unless-stopped`, healthcheck wired to `/healthz`.
