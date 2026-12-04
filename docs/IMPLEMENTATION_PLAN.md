# Implementation Plan & Ownership Matrix — PROJECT: STEEL EXPERIENCE

**Author:** `@architect` (Phase 0)  
**Reference Docs:** `docs/VIDEO_ANALYSIS.md`, `docs/SCENE_BREAKDOWN.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`

---

## 1. Agent File Ownership Matrix (Zero Overlap)

Every file in the repository has a single owning agent per phase. Agents must never edit files outside their assigned ownership without coordinator handoff.

| Agent | Exclusive Owned Paths / Files | Responsibilities |
| --- | --- | --- |
| **`@architect`** (Phases 0–1) | `.gitignore`, `package.json`, `tsconfig.base.json`, `packages/motion-engine/**`, `packages/scene-engine/package.json`, `packages/scene-engine/tsconfig.json`, `packages/scene-engine/src/contracts.ts`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `infrastructure/**` | Monorepo scaffold, shared contracts, pure `motion-engine` implementation + unit tests, Docker/Nginx infra |
| **`@three-engineer`** (Phases 2, 7) | `packages/scene-engine/src/**` (except `contracts.ts`), `packages/scene-engine/scripts/build-bundle.mjs` | All procedural Three.js prefabs (crane, I-module, NIVEL truck + portal, coastal boulevard + palms, 15-story tower + sky shader, Nivel 09 cutaway floorplan, wheel loader), `SteelSceneController`, `CameraRig`, 3D→2D projection, `hyperframes-adapter.ts`, browser ESM bundle |
| **`@frontend-engineer`** (Phases 3–4) | `apps/web/**` | Angular 21 standalone app scaffold, design tokens SCSS, `TimelineService` (Lenis + GSAP ScrollTrigger), `StageCanvasComponent`, all 9 scene overlays & HUDs (S01–S09), interactive `Nivel 09` extraction & `Pide presupuesto` modal, WebGL fallback & `prefers-reduced-motion` |
| **`@hyperframes-engineer`** (Phase 5) | `hyperframes/**` | HyperFrames `1920×1080 @ 30fps` (`23.267s`) project, `index.html`, `compositions/s01-*.html`..`s09-*.html`, `check --json` pass, `snapshot` visual audit, deterministic MP4 render (`steel-experience-master.mp4`) + web fallback MP4/poster export |
| **`@performance-engineer`** (Phase 6) | Performance audits, `docs/PERFORMANCE_AUDIT.md`, targeted optimization PRs (coordinated with `@three-engineer` / `@frontend-engineer`) | Draw-call audit (`< 45`), `InstancedMesh` verification, GPU disposal check, Angular bundle size audit (`< 250 KB` gzipped), 60 FPS desktop / mobile quality scaling |
| **`@testing-engineer`** (Phase 7) | `tests/**` | Playwright E2E suite (scroll progression, nav anchors, `Sacar la planta`, `Pide presupuesto` modal, zero console/WebGL errors), visual screenshot assertions for S01–S09 + responsive breakpoints, no-WebGL & `prefers-reduced-motion` tests |
| **`@verifier`** (Phases 8–9) | Read-only audit across workspace + `docs/VERIFICATION_REPORT.md` | Independent end-to-end build, lint, HyperFrames check, Playwright test run, visual inspection of screenshots & rendered MP4 against `docs/frames/`, final Definition of Done sign-off |

---

## 2. Phase-by-Phase Execution Plan & Acceptance Criteria

### Phase 0 — Analysis, Design System & Architecture *(Complete upon this plan)*
- **Owners:** `@creative-designer`, `@architect`
- **Deliverables:** `.gitignore`, `docs/VIDEO_ANALYSIS.md`, `docs/SCENE_BREAKDOWN.md`, `docs/DESIGN_SYSTEM.md`, `docs/frames/`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`.
- **Exit Criteria:** All 9 scenes mapped to exact timestamps & scroll ranges; color tokens, typography, and `SceneController` / `MotionEngine` TypeScript contracts finalized.

### Phase 1 — Monorepo Scaffold & Shared Core (`motion-engine` + Contracts)
- **Owner:** `@architect` (or designated scaffold engineer)
- **Tasks:**
  1. Create root `package.json` (npm workspaces: `apps/web`, `packages/motion-engine`, `packages/scene-engine`, `tests`) and `tsconfig.base.json` (`strict: true`).
  2. Implement `packages/motion-engine` completely (`constants.ts`, `types.ts`, `easing.ts`, `timeline.ts`, `telemetry.ts`, `index.ts`) with deterministic unit tests (`node --test`).
  3. Create `packages/scene-engine/package.json`, `tsconfig.json`, and `src/contracts.ts` exporting `SceneController`, `SceneInitOptions`, `ProjectedAnchor`, `SceneStats`.
  4. Scaffold `apps/web` as an Angular 21 standalone project (`@angular/cli@^21`, SCSS, strict TypeScript) and install workspace dependencies (`three`, `@types/three`, `gsap`, `lenis`, `esbuild`).
- **Acceptance Criteria:**
  - `npm install` succeeds cleanly.
  - `packages/motion-engine` builds and passes 100% of deterministic unit tests (verified at S01–S09 boundary timestamps, `0.000`, `1.000`, `DÍA 079→640`, `Semana 10→14`).
  - `apps/web` compiles with `ng build`.

### Phase 2 — Deterministic 3D Scene Engine (`packages/scene-engine`)
- **Owner:** `@three-engineer` *(runs in parallel with Phase 3 UI shell once Phase 1 finishes)*
- **Tasks:**
  1. Implement calibrated PBR materials and procedural sky dome shader (day `#EDF1F5` → dusk `#F0BC7A/#5674B9` → night `#111E5A`).
  2. Build procedural prefabs:
     - `TowerCranePrefab` (red lattice mast, jib, trolley, hook, 4 rigging cables)
     - `IBeamModulePrefab` (anthracite cube + glowing `#F06418` I-beam glyph)
     - `NivelTruckPrefab` (metallic cab, 3-axle chassis, corrugated black container with orange chevron & `NIVEL` livery, hinged `180°` rear doors, glowing `#18348C`/`#38BDF8` portal tunnel)
     - `CoastalEnvPrefab` (asphalt highway with dashed centerline, `InstancedMesh` palm trees, illuminated streetlamps, translucent white city massing, `FogExp2`)
     - `ResidentialTowerPrefab` (15-story `InstancedMesh` floor slabs, climbing orange safety-mesh shroud, seeded warm night window lights)
     - `Nivel09FloorplanPrefab` (glowing red wireframe highlight, drawer Z-axis extraction, progressive *Suelos / Tabiquería / Mobiliario* build-out, 4 world-space room anchor points)
     - `WheelLoaderPrefab` (articulated orange/black NIVEL front-end wheel loader for S08)
  3. Implement `CameraRig` with smooth deterministic splines across S01–S09 and responsive FOV adjustment (`>= 1440px`, `1024px`, `< 768px`).
  4. Implement `SteelSceneController` fulfilling `SceneController` (`initialize`, `seek`, `resize`, `render`, `dispose`, `getProjectedAnchors`, `setPointerParallax`, `getStats`).
  5. Implement `hyperframes-adapter.ts` and `esbuild` script outputting `hyperframes/lib/steel-engine.bundle.js`.
- **Acceptance Criteria:**
  - `packages/scene-engine` builds with zero TypeScript errors.
  - `seek(t)` is 100% idempotent (seeking forward vs backward to the same `t` produces identical transforms & uniforms).
  - Draw calls `< 45` across all 9 scenes; `dispose()` frees all GPU resources cleanly.

### Phase 3 — Angular 21 Core Shell, Scroll Engine & Design System (`apps/web`)
- **Owner:** `@frontend-engineer`
- **Tasks:**
  1. Author `apps/web/src/styles/_tokens.scss` implementing every color, typography, spacing, and z-index token from `docs/DESIGN_SYSTEM.md` (load `Space Grotesk`, `Inter`, `JetBrains Mono` with clean fallbacks).
  2. Implement `TimelineService` (Signals + Lenis + GSAP ScrollTrigger + `window.__steelApp` test hook), `WebglCapabilityService`, `ReducedMotionService`, and `NavigationService`.
  3. Implement `StageCanvasComponent` integrating `SteelSceneController`, resize observer, pointer parallax, and WebGL fallback layer.
  4. Implement `TopNavComponent` (adaptive light/dark polarity, mini-logo reveal after `scroll > 0.08`, anchor jump links, `Pide presupuesto •` CTA switching red/steel).
- **Acceptance Criteria:**
  - Smooth bidirectional scroll (`0..1`) updates `TimelineService.state()` signals at 60 FPS with `OnPush` change detection.
  - `window.__steelApp.seekTime(t)` deterministically seeks both WebGL canvas and all Angular Signals.

### Phase 4 — All 9 Editorial Scenes, HUDs & Interactive Features (`apps/web`)
- **Owner:** `@frontend-engineer`
- **Tasks:**
  1. **S01 (`HeroOverlayComponent`):** `N [3D I] VEL` lockup, `GRUPO CONSTRUCTOR`, top-right coastal blurb, `DESLIZA PARA LEVANTAR LA I ↓`.
  2. **S02 (`SteelSpecBandComponent`):** Lower `#121626` steel panel, red hairline SVG I-beam CAD blueprint (`NIVEL 300`, `300 × 150 mm, S355`), editorial copy, ghost links, kinetic `ESTRUCTURAS DE ACERO` marquee.
  3. **S03 (`DisciplinesKpiComponent`):** Horizontal transition to *"Tres oficios. Un solo equipo."* + 3 discipline cards (`Hormigón`, `Acero`, `Obra civil`), hollow-stroke `HORMIGÓN` marquee, and tabular KPI counters (`17`, `237`, `0`) + *"¿Tienes algo pesado que levantar?"*.
  4. **S05–S06 (`TowerTelemetryComponent`):** Left editorial (*"RESIDENCIAL LAS ADELFAS, ESTEPONA — De un solar vacío a una torre de 15 plantas."*) with automatic light→dark text inversion, right tabular `DÍA 079 → 640` counter, 4 animated milestone checkboxes, and red progress bar.
  5. **S07 (`FloorplanHudComponent`):** Pre-extraction `NIVEL 09` HUD + clickable `Sacar la planta →` CTA; post-extraction 3D-projected room badges (`Salón 49 m²`, `Dormitorio 21 m²`, `Cocina abierta`, `Terraza 22 m²`); bottom-left frosted `Del forjado a la llave` card (`10 → 14 SEMANA DE OBRA`, `Suelos / Tabiquería / Mobiliario`).
  6. **S08 (`MachineryEditorialComponent`):** Full-width diagonal `#DC2614` red wipe, `HECHOS PARA EL TRABAJO PESADO.`, high-contrast monochrome construction photography canvas/SVG fallback textures, wheel loader composite.
  7. **S09 (`FleetOutroComponent`) & `QuoteModalComponent`:** `FLOTA PROPIA. EQUIPOS PROPIOS.` closing lockup and accessible `Pide presupuesto` interactive modal.
- **Acceptance Criteria:**
  - Every scene S01–S09 matches `docs/SCENE_BREAKDOWN.md` copy, layout, and calibrated tokens.
  - Responsive across `1920×1080`, `1440×900`, `1024×768`, `768×1024`, and `390×844`.
  - `prefers-reduced-motion: reduce` and WebGL-disabled states render cleanly with zero broken UI.

### Phase 5 — HyperFrames Deterministic Video Pipeline (`hyperframes/`)
- **Owner:** `@hyperframes-engineer`
- **Tasks:**
  1. Scaffold `hyperframes/` (`1920×1080 @ 30fps`, `data-duration="23.267"`).
  2. Wire `hyperframes/lib/steel-engine.bundle.js` to `hf-seek` and `window.__hf.buildReady['steel-3d']` inside the root composition.
  3. Author modular sub-compositions (`compositions/s01-hero.html` through `compositions/s09-outro.html`) with editable `data-composition-variables`, `fromTo` GSAP timelines, and strict HyperFrames lint compliance.
  4. Run `hyperframes check --json` until `0` errors; inspect `hyperframes snapshot` PNGs at midpoints of all 9 scenes.
  5. Render `hyperframes/renders/steel-experience-master.mp4` (`1920×1080 @ 30fps`, `23.27s`) and verify via `ffprobe`; export lightweight web fallback MP4 + poster image to `apps/web/public/media/`.
- **Acceptance Criteria:**
  - `hyperframes check --json` passes with `0` errors.
  - `ffprobe` confirms `1920×1080`, `30fps`, `~23.27s` duration, non-empty playable MP4.
  - Visual snapshots across S01–S09 confirm crisp typography, 3D stage visibility, and zero overlap/clipping defects.

### Phase 6 — Performance & Optimization Audit
- **Owner:** `@performance-engineer`
- **Tasks:**
  1. Measure WebGL draw calls, triangle counts, and FPS across S01–S09 on desktop and simulated mobile viewports.
  2. Audit Angular production bundle (`apps/web/dist/web/browser`) and verify gzipped budgets & lazy chunking.
  3. Verify `dispose()` memory cleanup and idle render throttling (zero wasted GPU cycles when scroll is stationary).
  4. Document findings in `docs/PERFORMANCE_AUDIT.md`.
- **Acceptance Criteria:**
  - `< 45` draw calls/frame; `>= 55–60 FPS` during scroll; initial Angular bundle within budget; zero memory leaks on unmount.

### Phase 7 — Production Infrastructure (`infrastructure/`) & Playwright Test Suite (`tests/`)
- **Owners:** `@architect` (`infrastructure/`), `@testing-engineer` (`tests/`)
- **Tasks:**
  1. Author `infrastructure/Dockerfile`, `infrastructure/nginx.conf`, and `infrastructure/docker-compose.yml`.
  2. Author Playwright test suite (`tests/`):
     - E2E: page load without console/page errors, scroll progression S01→S09, top-nav anchor jumps, `Sacar la planta →` interaction, `Pide presupuesto` modal open/validate/close.
     - Visual: deterministic `window.__steelApp.seekTime(t)` screenshots for S01–S09 at `1920×1080` and `390×844`.
     - Fallback: `prefers-reduced-motion: reduce` and WebGL-disabled simulation tests.
- **Acceptance Criteria:**
  - All Playwright tests pass green against the built Angular production app.
  - Dockerfile & Nginx config pass static validation.

### Phase 8 — Independent Verification & Sign-Off
- **Owner:** `@verifier`
- **Tasks:**
  1. Run clean `npm run build` across all workspaces.
  2. Run `packages/motion-engine` unit tests and `tests/` Playwright suite.
  3. Verify `hyperframes` check + rendered MP4 (`ffprobe` + decoded frame check).
  4. Visually compare Playwright screenshots & HyperFrames frames against `docs/frames/` reference keyframes.
  5. Publish `docs/VERIFICATION_REPORT.md` with pass/fail matrix.

---

## 3. Master Definition of Done (DoD) Checklist

- [ ] **Architecture & Stack:** Angular 21 Standalone + Signals + `OnPush` + strict TypeScript; zero React/Next.js; zero unnecessary backend.
- [ ] **Shared Engine:** Both Angular 21 and HyperFrames consume the exact same deterministic `motion-engine` and `scene-engine` (`SceneController` API).
- [ ] **Visual Fidelity:** All 9 scenes (S01–S09) faithfully implement the choreography, 3D structures, day→dusk→night lighting, `Nivel 09` floorplan extraction, diagonal red wipe, and calibrated sRGB design tokens from `docs/DESIGN_SYSTEM.md` (with zero social-media recording artifacts).
- [ ] **Interactivity & Accessibility:** Bidirectional smooth scroll, working top-nav jumps, `Sacar la planta →` trigger, accessible `Pide presupuesto` modal, `prefers-reduced-motion` support, and graceful no-WebGL fallback.
- [ ] **HyperFrames Output:** `1920×1080 @ 30fps` (`23.27s`) master MP4 rendered and verified with `hyperframes check --json` (0 errors) and `ffprobe`.
- [ ] **Quality & Performance:** `< 45` WebGL draw calls, 60 FPS desktop scroll, zero console errors, all unit + Playwright E2E/visual/fallback tests passing.
- [ ] **Deployment Ready:** Production `Dockerfile`, `nginx.conf`, and `docker-compose.yml` in `infrastructure/`.
