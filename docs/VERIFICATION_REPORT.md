# Independent Adversarial Verification Report — PROJECT: STEEL EXPERIENCE

**Audit Date:** 2026-12-04  
**Auditor:** `@verifier` (Independent Phase 8 Auditor)  
**Verified Commit:** `main` (`4b2289a`)  
**Final Verdict:** **PASS**

---

## 1. Executive Summary

An independent, adversarial audit of **PROJECT: STEEL EXPERIENCE** was conducted on `main` (`4b2289a`) without relying on prior implementer reports. All builds, typechecks, unit tests, Playwright E2E/visual/fallback suites, HyperFrames validations, FFprobe media inspections, bundle analyses, and visual frame comparisons were executed directly from scratch.

- **0 P0 Blockers**
- **0 P1 Blockers**
- **Builds & Tests:** `typecheck` (PASS), `test:unit` (6/6 PASS), `build` (PASS, 1.764 s), `test:e2e` (9/9 PASS in 12.1 s), HyperFrames `check` (`ok: true`, 0 errors).
- **Budgets:** Initial transfer **103.67 kB** est. / **117.13 kB** strict `gzip -9` (`< 250 KB` budget); peak draw calls **37** (`< 45` budget); **29/29** `InstancedMesh` buffers and shadow map explicitly disposed; on-demand rAF loop with **0% idle GPU/CPU**.
- **Residual Non-Blocking Notes (P2):** Mid-session runtime `prefers-reduced-motion` toggle zeroes pointer parallax, stops Lenis inertia, and halts CSS marquees immediately, but `SteelSceneController` does not yet expose a `setReducedMotion(boolean)` setter to toggle S01 I-beam sway / S09 camera breathe after boot. Minor visual polish deltas are documented honestly in [`docs/VISUAL_COMPARISON.md`](./VISUAL_COMPARISON.md).

---

## 2. Definition of Done (DoD) Verification Matrix

| # | Requirement / Acceptance Criterion | Verification Method | Result | Evidence |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Angular 21 Standalone, Zoneless, Signals, `OnPush`, Strict TS** | Static code audit + `npm run typecheck` | **PASS** | `provideZonelessChangeDetection()` in `apps/web/src/app/app.config.ts:4`; `0` `zone.js` refs; **11/11** components `ChangeDetectionStrategy.OnPush`; `0` React/Next.js deps; `0` TS errors. |
| 2 | **Shared Deterministic `SceneController` (`apps/web` + `hyperframes`)** | Symbol & bundle audit | **PASS** | `packages/scene-engine` exports `SteelSceneController` (`initialize`, `seek`, `resize`, `render`, `dispose`). Consumed lazily by `apps/web` (`chunk-WF3GWDO7.js`, 5 `WebGLRenderer` refs; 0 in `main`) and bundled into `hyperframes/lib/steel-engine.bundle.js` (525 KB, `SteelSceneController`, `__steelHyperframes`, `hf-seek`). |
| 3 | **Deterministic Timeline & Unit Tests (`@steel/motion-engine`)** | `npm run test:unit` | **PASS** | 6/6 tests pass (32.9 ms): `23.267s` / `30fps` / `698` frames, monotonic `progress <-> time`, S01–S09 boundaries, S03 KPIs, S06 `DÍA 079->640`, S07 `Nivel 09`, CTA variant, seeded PRNG. |
| 4 | **Production Build & Initial Bundle Budget (`< 250 KB` gzipped)** | `CI=true HOME=/tmp npm run build` + `gzip -9` | **PASS** | Initial total: **357.40 kB** raw / **103.67 kB** CLI est. / **117.13 kB** strict `gzip -9`. Lazy 3D chunk: **532.56 kB** raw / **113.69 kB** CLI est. / **136.42 kB** `gzip -9`. |
| 5 | **Playwright E2E, Visual & Fallback Suite** | `npm run test:e2e` against `apps/web/dist/web/browser` | **PASS** | **9/9 tests passed** (12.1 s): clean boot (0 console/page/WebGL errors), bidirectional `S01 <-> S09` scroll, top-nav anchor jumps, S07 `Nivel 09` extraction + room badges, Quote modal validation/submit/Escape, `prefers-reduced-motion: reduce`, WebGL-disabled fallback, `1920×1080` S01–S09 screenshots, `390×844` mobile screenshots (0 horizontal overflow). |
| 6 | **P1 Performance Fixes (`docs/PERFORMANCE_AUDIT.md`)** | Direct source inspection | **PASS** | P1 #1 (`nivel-truck.ts:198-223` rear door draw calls 12 -> 4, peak 37 `< 45`), P1 #2 (29/29 `InstancedMesh.dispose()` + `keyLight.shadow.map.dispose()`), P1 #3 (on-demand `scheduleRender()` + `cleanup()` on `webglcontextlost`), P1 #4 (boot-time + runtime `effect()` parallax/DOM/Lenis sync; minor P2 note on mid-session `setReducedMotion`). |
| 7 | **HyperFrames Project Validation** | `node .agents/skills/hyperframes/scripts/plugin-cli.mjs check hyperframes --json` | **PASS** | `ok: true`, `lint.errorCount: 0`, `runtime.errorCount: 0`, `layout.errorCount: 0`, `audio.errorCount: 0` across 11 scanned files and 187 craft samples. |
| 8 | **Master & Fallback MP4 Media Integrity** | `ffprobe` + `ffmpeg` frame extraction | **PASS** | Master (`hyperframes/renders/steel-experience-master.mp4`): H.264 High, `1920×1080`, `30fps`, `23.300s` (`699` frames), `bt709`, `14.32 MB`. Fallback (`apps/web/public/media/steel-experience-fallback.mp4`): H.264 High, `1280×720`, `30fps`, `23.300s`, `1.87 MB`. |
| 9 | **Infrastructure & Deployment Readiness** | Direct inspection of `infrastructure/` & `README.md` | **PASS** | Multi-stage `Dockerfile` (`node:24-alpine` -> non-root `nginx:1.27-alpine` on `:8080`, `HEALTHCHECK /healthz`), `nginx.conf` (gzip 6, CSP/security headers, 1y immutable hashed assets, `no-cache` on `index.html`, SPA fallback), `docker-compose.yml`, and accurate `README.md`. |

---

## 3. Exact Verification Command Outputs

### 3.1 Typecheck (`npm run typecheck`)
```text
> @steel/motion-engine@1.0.0 typecheck -> tsc -p tsconfig.json --noEmit (exit 0)
> @steel/scene-engine@1.0.0 typecheck  -> tsc -p tsconfig.json --noEmit (exit 0)
> @steel/web@1.0.0 typecheck           -> tsc -p tsconfig.app.json --noEmit (exit 0)
```

### 3.2 Unit Tests (`npm run test:unit`)
```text
▶ @steel/motion-engine deterministic timeline
  ✔ exposes exact master timing metadata (23.267s, 30fps, 698 frames)
  ✔ round-trips progress <-> time monotonically across all 9 scenes
  ✔ resolves exact scene boundaries S01..S09
  ✔ evaluates S03 KPIs, S06 DÍA 079->640 milestones, and S07 Nivel 09 stages deterministically
  ✔ switches CTA variant to steel in S08-S09 and shows mini-logo after 0.08
  ✔ produces identical sequences from seeded PRNG
tests 6 | pass 6 | fail 0 | duration_ms 32.92
```

### 3.3 Production Build (`CI=true HOME=/tmp npm run build`)
```text
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-ESBOUYUJ.js    | main          | 349.14 kB |               100.51 kB
chunk-XM3UA45C.js   | -             |   4.46 kB |                 1.74 kB
styles-R7DYNRPO.css | styles        |   3.80 kB |                 1.42 kB
                    | Initial total | 357.40 kB |               103.67 kB

Lazy chunk files    | Names         |  Raw size | Estimated transfer size
chunk-WF3GWDO7.js   | index         | 532.56 kB |               113.69 kB

Application bundle generation complete. [1.764 seconds]
```

### 3.4 Playwright E2E, Visual & Fallback Suite (`npm run test:e2e`)
```text
Running 9 tests using 3 workers
  ✓ 1 loads cleanly with zero console/page errors and initializes S01 WebGL stage (1.2s)
  ✓ 2 deterministic bidirectional scroll progression from S01 to S09 and back to S01 (5.4s)
  ✓ 3 top nav anchor jumps navigate cleanly to Obras, Maquinaria, Planta, Contacto, and top (7.2s)
  ✓ 4 S07 "Sacar la planta" CTA triggers Floor 09 extraction and displays room badges (2.9s)
  ✓ 5 Quote modal opens, validates inputs, submits confirmation, and closes via button & Escape (2.1s)
  ✓ 6 prefers-reduced-motion: reduce renders cleanly, disables marquee & scroll inertia (2.1s)
  ✓ 7 WebGL-disabled activates fallback UI cleanly across all scenes without uncaught errors (2.7s)
  ✓ 8 renders all 9 scenes (S01–S09) with non-blank WebGL frames and non-overlapping HUDs (4.4s)
  ✓ 9 renders key scenes cleanly on mobile (390×844) without horizontal overflow or blank frames (1.7s)
9 passed (12.1s)
```

### 3.5 HyperFrames Validation & FFprobe
```text
plugin-cli.mjs check hyperframes --json:
  ok: true | browserSkipped: false
  lint:    ok: true, errorCount: 0, warningCount: 0, filesScanned: 11
  runtime: ok: true, errorCount: 0, warningCount: 0
  layout:  ok: true, errorCount: 0, warningCount: 0, infoCount: 12 (marquee off-canvas entrance)
  audio:   ok: true, errorCount: 0, warningCount: 0, infoCount: 1 (silent film)
  craft:   187 samples evaluated; non-blocking type-floor warnings on <28px technical HUD badges

ffprobe hyperframes/renders/steel-experience-master.mp4:
  h264 (High, avc1.640028) | 1920x1080 | 30/1 fps | 23.300000s | 699 frames | yuv420p bt709 | 4916 kbps | 14,323,382 B

ffprobe apps/web/public/media/steel-experience-fallback.mp4:
  h264 (High, avc1.64001f) | 1280x720  | 30/1 fps | 23.300000s | 699 frames | yuv420p bt709 |  639 kbps |  1,869,679 B
```

---

## 4. Architecture & P1 Code Audit Findings

1. **Zero Framework Drift:** Confirmed zero `react`, `next`, `zone.js`, or unnecessary backend code anywhere in `package.json`, `apps/web/`, or `packages/`.
2. **P1 #1 (`nivel-truck.ts:198-223`):** Verified single-material `BoxGeometry` (`materials.truckBody`) + exterior `PlaneGeometry` decal (`materials.truckRearLeft` / `materials.truckRearRight`) per rear door. Cuts 8 draw calls (12 -> 4), bringing peak scene draw calls from 45 down to **37** (`< 45`).
3. **P1 #2 (GPU Disposal):** Verified explicit `.dispose()` on all **29 `InstancedMesh`** instances across `tower-crane.ts` (3 × 3 cranes = 9), `ibeam-module.ts` (2), `nivel-truck.ts` (3), `coastal-env.ts` (5), `residential-tower.ts` (4), `nivel09-floorplan.ts` (4), and `wheel-loader.ts` (2), plus `this.keyLight?.shadow.map?.dispose()` in `steel-scene-controller.ts:606`.
4. **P1 #3 (On-Demand rAF & Context Loss):** Verified `stage-canvas.component.ts:384-408` uses on-demand `scheduleRender()` (cancelling `rafId` immediately after each dirty render; `allowIdleTick` removed), and `onContextLost` (`lines 319-323`) invokes `this.cleanup()` before `this.webgl.markContextLost()`.
5. **P1 #4 (Reduced Motion):** Verified boot-time `reducedMotion` propagation into `controller.initialize()` (`line 365`), runtime `effect()` zeroing pointer parallax (`lines 265-271`), `pointermove` guard (`line 327`), and immediate runtime reactivity in `TimelineService` + all animated overlays. *Residual P2 observation:* adding `setReducedMotion(reduced: boolean)` to `SceneController` (`packages/scene-engine/src/contracts.ts`) would also freeze S01 I-beam sway and S09 camera breathe if toggled mid-session without reload.

---

## 5. Final Sign-Off

**VERDICT: PASS**

All engineering, visual, deterministic timeline, testing, HyperFrames video pipeline, performance budget, and deployment requirements for **PROJECT: STEEL EXPERIENCE** are independently verified and satisfied.
