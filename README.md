# PROJECT: STEEL EXPERIENCE — NIVEL Grupo Constructor

An interactive, scroll-choreographed 3D industrial web experience built with **Angular 21**, **Three.js / WebGL**, **GSAP ScrollTrigger**, **Lenis**, and a shared deterministic **HyperFrames (`1920 × 1080 @ 30fps`)** video pipeline.

---

## Architecture & Monorepo Layout

```text
steel-experience/
├── apps/web/                 # Angular 21 (Standalone, Zoneless, Signals, OnPush, SCSS)
├── packages/motion-engine/   # Pure deterministic 0..1 <-> 23.267s timeline & telemetry math
├── packages/scene-engine/    # Shared deterministic Three.js SceneController (S01–S09)
├── hyperframes/              # 1920x1080 @ 30fps HyperFrames compositions + MP4 renders
├── tests/                    # Playwright E2E, visual regression & fallback test suite
├── infrastructure/           # Multi-stage Dockerfile, Nginx SPA config, docker-compose.yml
├── docs/                     # Video analysis, scene breakdown, design system, architecture, audits
└── references/               # Original reference video
```

Both `apps/web` and `hyperframes/` share the exact same deterministic `SceneController` (`initialize`, `seek`, `resize`, `render`, `dispose`) and `MotionEngine` (`0.000..1.000` scroll ↔ `0.000..23.267s` / `698` frames @ `30fps`).

---

## Prerequisites

- **Node.js** `>= 22.19.0` (verified on `v24.22.0`)
- **npm** `>= 10.0.0` (verified on `11.19.1`)
- **FFmpeg** (for HyperFrames rendering & verification)
- **Docker** (optional, for containerized Nginx deployment)

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Local Development (Angular 21)
```bash
npm run build:packages
npm run dev
```
Open `http://localhost:4200`.

### 3. Production Build & Typecheck
```bash
npm run typecheck
npm run build
```
Outputs the production SPA bundle to `apps/web/dist/web/browser` (initial bundle ~`104 kB` gzipped; `@steel/scene-engine` + `three` lazy-loaded).

---

## Testing

### Unit Tests (`@steel/motion-engine`)
```bash
npm run test:unit
```

### Playwright E2E, Visual & Fallback Tests (`tests/`)
```bash
npm run build
npm run test:e2e
```
Covers clean load (0 console/page errors), bidirectional scroll `S01 ↔ S09`, top-nav anchor jumps, `Nivel 09` extraction + 3D-projected room badges, `Pide presupuesto` modal, deterministic visual screenshots (`1920×1080` & `390×844`), `prefers-reduced-motion: reduce`, and WebGL-disabled fallback.

---

## HyperFrames Video Pipeline (`1920 × 1080 @ 30fps`)

### Rebuild Shared 3D Bundle for HyperFrames
```bash
node packages/scene-engine/scripts/build-bundle.mjs
```
Emits `hyperframes/lib/steel-engine.bundle.js` wired to `hf-seek` and `window.__hf.buildReady['steel-3d']`.

### Validate & Render Master MP4
```bash
node .agents/skills/hyperframes/scripts/plugin-cli.mjs check hyperframes --json
node .agents/skills/hyperframes/scripts/plugin-cli.mjs render hyperframes --quality delivery -o hyperframes/renders/steel-experience-master.mp4
```

---

## Production Deployment (Docker + Nginx)

```bash
docker compose -f infrastructure/docker-compose.yml up --build -d
```
Serves the production Angular 21 bundle via non-root Nginx on port `8080` with SPA routing, gzip compression, immutable hashed asset caching, security headers, and `/healthz`.

---

## Documentation

- [docs/VIDEO_ANALYSIS.md](docs/VIDEO_ANALYSIS.md) — Reference video analysis, camera choreography, palette
- [docs/SCENE_BREAKDOWN.md](docs/SCENE_BREAKDOWN.md) — Frame-accurate S01–S09 storyboard & scroll mapping
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — Calibrated sRGB tokens, typography, HUDs, motion curves
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Monorepo boundaries, shared TypeScript contracts, fallback strategy
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — Ownership matrix, phase plan, Definition of Done
- [docs/PERFORMANCE_AUDIT.md](docs/PERFORMANCE_AUDIT.md) — Bundle, draw-call, and GPU disposal audit
