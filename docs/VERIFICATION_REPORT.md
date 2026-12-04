# Independent 14-Point Adversarial Verification Report — PROJECT: STEEL EXPERIENCE

**Audit Date:** 2026-12-04  
**Auditor:** `@verifier` (Independent Adversarial Auditor)  
**Verified Commit:** `main` (`9e5481c`)  
**Final Verdict:** **PASS** *(0 P0 bloqueantes · 0 P1 críticos · 4 P2 importantes · 4 P3 mejoras)*

---

## 1. Executive Summary

A full, independent 14-point adversarial audit was executed from scratch on `main` (`9e5481c`) across source architecture, fresh `npm install`, production build, typecheck, unit tests, Playwright E2E/visual/fallback suite, custom live Chromium bidirectional scroll & memory stress sweeps, responsive Desktop/Tablet/Mobile viewports, HyperFrames validation, fresh HyperFrames MP4 re-rendering, and direct side-by-side frame comparisons against `references/6517046f9f2c496683f15350a7733062.MP4`.

- **Verdict:** **PASS** — Zero P0 (bloqueante) and zero P1 (crítico) defects were found.
- **Experience Assessment (Point 14):** Genuinely a **cinematic, scroll-driven 3D industrial web experience** faithful to the reference choreography (`S01`–`S09`), powered by a shared deterministic Three.js `SceneController` (`apps/web` + `hyperframes`), NOT a generic landing page.

---

## 2. 14-Point Independent Verification Matrix

| Pt | Audit Requirement | Command / Method Executed | Result | Verified Evidence |
| :-: | :--- | :--- | :---: | :--- |
| **1** | End-to-end architecture & code review | Static inspection of `apps/web`, `packages/*`, `hyperframes`, `tests`, `infrastructure` | **PASS** | Angular 21 zoneless (`provideZonelessChangeDetection`), 11/11 `OnPush`, Signals, strict TS, 0 React/Next.js/`zone.js`, shared `SteelSceneController` in web lazy chunk & `hyperframes/lib/steel-engine.bundle.js` (525 KB). |
| **2** | Clean `npm install`, `typecheck`, full `build` | `npm install --no-audit --no-fund`, `npm run typecheck`, `CI=true HOME=/tmp npm run build` | **PASS** | `npm install` exit 0 (345 ms); `typecheck` exit 0 across 3 workspaces; `build` exit 0 in **1.898 s** (Initial **103.67 kB** est. / **117.13 kB** `gzip -9`; Lazy 3D **113.69 kB** est. / **136.42 kB** `gzip -9`). |
| **3** | Unit tests & Playwright E2E/visual/fallback | `npm run test:unit`, `npm run test:e2e` | **PASS** | Unit: **6/6 pass** (33.9 ms). E2E: **9/9 pass** (11.7 s) against `apps/web/dist/web/browser`. |
| **4** | Live built app in headless Chromium | Custom Playwright script (`adversarial-audit.mjs` + `verify-scroll-canvas.mjs`) on `:4198`/`:4199` | **PASS** | Full SPA boot, WebGL2 initialization, interactive HUDs, nav links, and modals verified live. |
| **5** | Continuous downward & upward scroll sweeps | 15-stop down (`0.00 -> 1.00`) + 15-stop reverse up (`1.00 -> 0.00`) in Chromium | **PASS** | All **9/9 scenes** (`S01`–`S09`) traversed cleanly; **0 reversibility mismatches** (`frame` delta `<= 2` at every matching stop); zero stuck states. |
| **6** | Animations, transitions & WebGL camera motion | Per-stop `<canvas>` compositor screenshot SHA-256 hashing across S01–S09 | **PASS** | **15/15 unique WebGL canvas hashes** across all 15 stops (`frame 0 -> 698`), proving real deterministic 3D camera & object motion. |
| **7** | Console messages, page errors & WebGL warnings | Playwright `console`, `pageerror`, `response >= 400` listeners | **PASS** | **0 console errors**, **0 page errors**, **0 failed HTTP requests** (`4xx`/`5xx`). (Only 2 SwiftShader `ReadPixels` warnings when our audit script invoked `canvas.toDataURL()`.) |
| **8** | Validate ALL HyperFrames compositions | `plugin-cli.mjs check hyperframes --json` + static audit of all 10 `compositions/*.html` | **PASS** | `ok: true`, `lint: 0 errors`, `runtime: 0 errors`, `layout: 0 errors`, `audio: 0 errors` (11 files, 187 craft samples); all 10 sub-compositions (`nav-overlay`, `s01`–`s09`) valid with exact `23.267s` timeline sum. |
| **9** | Fresh HyperFrames master re-render | `plugin-cli.mjs render hyperframes --quality standard -o /tmp/verify-render/steel-audit-render.mp4` | **PASS** | Rendered cleanly in **7.8 s** (8 workers, hardware GPU): `1920×1080`, `30fps`, `23.30s`, `699 frames`, H.264 `yuv420p`, `11.87 MB` (`4.08 Mbps`). |
| **10** | Side-by-side visual comparison vs reference | `read_file` comparing `references/6517046f9f2c496683f15350a7733062.MP4` vs fresh render vs live app | **PASS** | Strong visual & choreographic fidelity across S01–S09; specific non-blocking deltas classified as P2 below and detailed in [`docs/VISUAL_COMPARISON.md`](./VISUAL_COMPARISON.md). |
| **11** | Desktop, Tablet (`768×1024`, `1024×768`) & Mobile (`390×844`) | Multi-viewport Chromium sweep + visual screenshot inspection | **PASS** | **0 px horizontal overflow** on all 4 viewports; **0 page errors**; readable HUDs and live 3D framing across S01–S09. Minor tablet/hero overlap polish noted as P2. |
| **12** | Memory leaks, GPU disposal & idle rAF audit | 3× full `0->1->0` JS heap cycles + rAF counter + `dispose()` code audit | **PASS** | Flat JS heap (`8.24 MB -> 7.89 MB -> 8.23 MB`), **29/29** `InstancedMesh.dispose()` + `keyLight.shadow.map.dispose()`, on-demand WebGL render (0 idle draw calls), peak **37** draw calls (`< 45`). Lenis/GSAP idle ticker noted as P3. |
| **13** | Hunt for stubs, TODOs, broken assets or fake handlers | `grep` across all workspaces + `apps/web/public/` asset check + click-handler audit | **PASS** | `0` `TODO`/`FIXME`/`stub`/`fake`/`console.log` matches; both `steel-experience-fallback.mp4` (`1.87 MB`) and `steel-experience-poster.jpg` (`141 KB`) present; every button/link wired to real `NavigationService` / `TimelineService` / `QuoteModalComponent` handlers. |
| **14** | Cinematic 3D industrial fidelity vs generic landing page | End-to-end visual + interactive choreography review | **PASS** | Authentic scroll-choreographed 3D industrial experience with continuous camera rigging, procedural 15-story construction + day/night cycle, 3D-projected `Nivel 09` cutaway room badges, and synced HyperFrames video pipeline. |

---

## 3. Strictly Classified Findings (P0 / P1 / P2 / P3)

### P0 — Bloqueante
*None (0 findings).*

### P1 — Crítico
*None (0 findings).*

### P2 — Importante (Non-Blocking; Recommended Next Sprint)
1. **S08 Opaque DOM Split Masks 3D `WheelLoader` & Clips Inset Caption at `1024×768`**
   - **File:** `apps/web/src/app/features/machinery-editorial/machinery-editorial.component.ts`
   - **Observed:** On Desktop (`1920×1080`) and Tablet Landscape (`1024×768`), the opaque `#E8EDF2` / grey editorial overlay hides the 3D orange `WheelLoader` prefab on the `<canvas>` behind it (unlike `fresh_s08.jpg` in HyperFrames, which composites the 3D wheel loader visibly across the red diagonal slash matching `ref_s08.jpg`). Additionally, at `1024×768`, the bottom-left inset card caption (`COSTA DEL SOL · OBRA TERMINADA`) is slightly clipped on the right by the diagonal red band.
   - **Recommendation:** Make the S08 center/right backdrop semi-transparent or punch out the central diagonal window so the live 3D `WheelLoader` shows through, and constrain the inset card `max-width` at `<= 1024px`.
2. **S01 Hero Wordmark Spacing & Tablet Portrait Top-Nav Contrast**
   - **Files:** `apps/web/src/app/features/hero-overlay/hero-overlay.component.ts`, `apps/web/src/app/features/top-nav/top-nav.component.ts`
   - **Observed:** On `1920×1080` and `768×1024`, the `V` of `VEL` slightly overlaps the right edge of the suspended dark `I`-block (and `GRUPO CONSTRUCTOR` touches its bottom edge at `768×1024`). On `768×1024`, the `Planta` nav link sits directly over the dark crane trolley with low contrast because the Angular nav bar lacks the translucent light pill backing used in `hyperframes/compositions/nav-overlay.html`.
   - **Recommendation:** Increase horizontal gap around the central 3D `I`-block spacer (`clamp(9.5rem, 15vw, 15rem)`) and add a subtle frosted pill backdrop (`backdrop-filter: blur(8px)`) to the center nav links.
3. **Mid-Session Runtime `prefers-reduced-motion` Toggle in 3D Engine**
   - **Files:** `packages/scene-engine/src/contracts.ts`, `packages/scene-engine/src/steel-scene-controller.ts:118`, `apps/web/src/app/features/stage-canvas/stage-canvas.component.ts:265-271`
   - **Observed:** Boot-time `prefers-reduced-motion: reduce` works end-to-end, and mid-session toggling immediately zeroes pointer parallax, tears down Lenis inertia, and halts CSS marquees. However, `SteelSceneController` does not expose `setReducedMotion(reduced: boolean)`, so S01 I-beam sway and S09 camera breathe remain at their boot-time setting if toggled mid-session without reload.
   - **Recommendation:** Add `setReducedMotion(reduced: boolean): void` to `SceneController` and invoke it from `StageCanvasComponent`'s `reducedMotion` `effect()`.
4. **S09 Subtext Contrast at `1024×768` & HyperFrames S09 Headline Clearance**
   - **Files:** `apps/web/src/app/features/fleet-outro/fleet-outro.component.ts`, `hyperframes/compositions/s09-outro.html`
   - **Observed:** At `1024×768` (`tablet-landscape-s09.png`), the right half of the grey S09 body copy overlaps the dark truck cargo box. In HyperFrames (`fresh_s09.jpg`), `EQUIPOS PROPIOS.` slightly intersects the upper-left corner of the 3D truck cargo box.
   - **Recommendation:** Narrow `.outro-copy` `max-width` at `<= 1100px` in Angular, and wrap `EQUIPOS / PROPIOS.` onto two lines in `s09-outro.html` (matching `apps/web`).

### P3 — Mejora (Post-Release Optimizations)
1. **Idle `gsap.ticker` / `lenis.raf` Wakeups (`apps/web/src/app/core/timeline.service.ts:183-188`):** While WebGL rendering is strictly on-demand (`0` idle draw calls), `gsap.ticker` continues ticking `lenis.raf()` at ~120 Hz (`186` rAF callbacks per `1.5s` idle). Pausing when `document.hidden` eliminates background JS wakeups.
2. **Tighten Angular Production Bundle Budget (`apps/web/angular.json:50-55`):** Lower `initial` raw budget from `850kB / 1.2MB` to `500kB / 650kB` to catch any accidental eager `three` import in CI.
3. **Subpath Export for HyperFrames Adapter (`packages/scene-engine/src/index.ts:6`):** Move `./hyperframes-adapter.js` to `@steel/scene-engine/hyperframes` so `apps/web`'s lazy chunk omits `window.__steelHyperframes`.
4. **Production CRM Hook for Quote Modal (`apps/web/src/app/features/quote-modal/quote-modal.component.ts`):** Client-side validation and confirmation UX work cleanly with zero backend as architected; wire `onSubmit()` to NIVEL's real CRM endpoint upon production launch.

---

## 4. Exact Command & Audit Log Summary

- `npm install --no-audit --no-fund` -> exit 0 (`345ms`).
- `npm run typecheck` -> exit 0 (`@steel/motion-engine`, `@steel/scene-engine`, `@steel/web`).
- `npm run test:unit` -> exit 0 (`6/6 pass`, `33.86ms`).
- `CI=true HOME=/tmp npm run build` -> exit 0 (`1.898s`, Initial `357.40 kB` raw / `103.67 kB` est. / `117.13 kB` `gzip -9`; Lazy `532.56 kB` raw / `113.69 kB` est. / `136.42 kB` `gzip -9`).
- `npm run test:e2e` -> exit 0 (`9/9 pass`, `11.7s`).
- `node .agents/skills/hyperframes/scripts/plugin-cli.mjs check hyperframes --json` -> exit 0 (`ok: true`, `0` errors across lint/runtime/layout/audio).
- `node .agents/skills/hyperframes/scripts/plugin-cli.mjs render hyperframes --quality standard -o /tmp/verify-render/steel-audit-render.mp4` -> exit 0 (`7.8s`, `1920×1080`, `30fps`, `23.30s`, `699 frames`, `11.87 MB`).
- Live Chromium 14-point audit (`adversarial-audit.mjs` & `verify-scroll-canvas.mjs`): `9/9` scenes, `15/15` unique WebGL canvas hashes, `0` reversibility mismatches, `0` console errors, `0` page errors, `0` failed requests, `0` horizontal overflow across `1920×1080`, `1024×768`, `768×1024`, `390×844`, flat JS heap `8.24 -> 7.89 -> 8.23 MB`.

---

## 5. Final Sign-Off

**VERDICT: PASS**
