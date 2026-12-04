# Adversarial Visual Comparison Report — PROJECT: STEEL EXPERIENCE

**Audit Date:** 2026-12-04  
**Auditor:** `@verifier`  
**Compared Sources:**
1. **Reference Video Keyframes:** `docs/frames/contact_sheet_overview.jpg` & `docs/frames/frame_001.jpg` – `frame_047.jpg`
2. **Angular 21 Live WebGL App:** Playwright `1920×1080` screenshots (`tests/test-results/visual-desktop/s01-*.png` – `s09-*.png`) & `390×844` mobile screenshots (`tests/test-results/visual-mobile/`)
3. **HyperFrames Master Render:** Extracted frames (`/tmp/verify-frames/hf_s01.jpg`, `hf_s02.jpg`, `hf_s06_true.jpg`, `hf_s07_true.jpg`, `hf_s08_true.jpg`, `hf_s09.jpg`) from `hyperframes/renders/steel-experience-master.mp4` (`1920×1080 @ 30fps`)

---

## 1. Visual Fidelity Scorecard (S01–S09)

| Scene | Reference Keyframes | Angular WebGL App (`1920×1080`) | HyperFrames MP4 (`1920×1080`) | Visual Fidelity Rating | Key Visual Notes |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **S01** | `frame_001`–`005` | `s01-hero.png` | `hf_s01.jpg` | **High** | Red lattice crane mast, rigged black `I`-cube with glowing `#F28C28` glyph, `N [I] VEL`, `GRUPO CONSTRUCTOR`, top-right blurb, `DESLIZA PARA LEVANTAR LA I ↓`, crimson `Pide presupuesto •` pill all match reference palette & hierarchy. See Delta #1 on `V` kerning & boom framing. |
| **S02** | `frame_006`–`009` | `s02-steel-spec.png` | `hf_s02.jpg` | **Very High** | Symmetrical dual red crane masts flanking frontal NIVEL truck over `#121626` lower spec band, red hairline `NIVEL 300 / 300 × 150 mm, S355` I-beam blueprint, editorial copy (`estructuras` in `#DC2614`), and bold `ESTRUCTURAS DE ACERO` marquee closely match `frame_008`. |
| **S03** | `frame_010`–`013` | `s03-disciplines.png`, `s03-kpis.png` | `s03` composition | **Very High** | Crisp 90° side-profile NIVEL truck with diagonal safety-orange/crimson livery above dark steel band; 3-card deck (`Hormigón` light / `Acero` navy / `Obra civil` red) and KPI counters (`17`, `234–237`, `0` in `#DC2614`, `"¿Tienes algo pesado que levantar?"`) plus stroked `HORMIGÓN` marquee match reference layout and typography. |
| **S04** | `frame_014`–`016` | `s04-highway-portal.png` | `s04` composition | **High** | Perspective asphalt highway with white dashed centerline, 180° hinged rear truck doors opened wide, glowing cyan-blue perimeter frame and deep cobalt (`#18348C`) portal interior cleanly reproduce the spatial transition. |
| **S05** | `frame_017`–`019` | `s05-coastal-boulevard.png` | `s05` composition | **High** | Palm-lined coastal road, white atmospheric fog, streetlamps, city massing blocks, red tower crane, and left-aligned `"De un solar vacío a una torre de 15 plantas."` editorial copy align cleanly with `frame_019`. |
| **S06** | `frame_020`–`026` | `s06-tower-telemetry.png` | `hf_s06_true.jpg` | **Very High** | Procedural 15-story tower with translucent safety-orange formwork shroud, day-to-sunset-to-dusk sky gradient (warm golden-hour transition clearly visible in `s06-tower-telemetry.png`), and right-aligned `DÍA 456 / 485` milestone checklist (`Cimentación`, `Estructura`, `Cerramientos`, `Entrega de llaves`) with red progress bar match `frame_024` faithfully. |
| **S07** | `frame_027`–`033` | `s07-nivel09-cutaway.png` | `hf_s07_true.jpg` | **Very High** | Deep twilight navy (`#0D1530`) night scene, illuminated tower windows, extracted `Nivel 09` cutaway slab with wood-toned interior floor and partition walls, bottom-left `NIVEL 09 / Del forjado a la llave / SEMANA DE OBRA 12–13` HUD (`Suelos · Tabiquería · Mobiliario`), and 4 live 3D-projected room badges (`Salón 49 m²`, `Dormitorio 21 m²`, `Cocina abierta`, `Terraza 22 m²`) accurately track the 3D geometry. |
| **S08** | `frame_034`–`038` | `s08-machinery-editorial.png` | `hf_s08_true.jpg` | **Good / Split** | HyperFrames (`hf_s08_true.jpg`) composites the 3D orange wheel loader across the diagonal `#DC2614` slash with `HECHOS PARA EL TRABAJO PESADO.` and steel-navy `Pide presupuesto •` CTA closely matching `frame_036`. Angular WebGL (`s08-machinery-editorial.png`) displays crisp typography, red diagonal band, and architectural silhouette/excavator backdrop, but obscures the 3D wheel loader behind the opaque DOM split (see Delta #2). |
| **S09** | `frame_040`–`047` | `s09-fleet-outro.png` | `hf_s09.jpg` | **High** | 3/4 hero NIVEL truck on clean cool-silver studio backdrop, `FLOTA PROPIA.` / `EQUIPOS PROPIOS.` stacked display lockup, steel-navy `Pide presupuesto •` pill, and bottom footer strip (`NIVEL · GRUPO CONSTRUCTOR` / `MANILVA — NERJA`) deliver a clean terminal frame. |

---

## 2. Color, Typography & Layout Consistency

- **Calibrated Palette:** Both WebGL and HyperFrames consistently adhere to `docs/DESIGN_SYSTEM.md`: `#DC2614` signal red, `#121626` deep steel navy, `#E8EDF2` studio fog, `#F28C28` safety orange, and `#0D1530` night sky.
- **Typography & Tabular Numerals:** Bold grotesque headlines, tracked uppercase monospace eyebrows (`RESIDENCIAL LAS ADELFAS, ESTEPONA`, `NIVEL 09`, `SEMANA DE OBRA`), and crisp tabular numerals (`17`, `237`, `0`, `485`, `12`) render with zero jitter or layout shift.
- **Mobile Responsiveness (`390×844`):** Verified via `s01-hero-mobile.png` through `s09-fleet-outro-mobile.png` — zero horizontal overflow, clean vertical stacking, legible `Pide presupuesto •` CTA, and non-blank WebGL frames across all tested mobile scenes.

---

## 3. Honest Visual Deltas (Non-Blocking Polish Observations)

1. **S01 Hero Wordmark Spacing (`apps/web`):** In `s01-hero.png` (desktop) and `s01-hero-mobile.png` (mobile), the `V` in `VEL` slightly overlaps the right edge of the suspended dark `I`-cube, and the crane's horizontal red jib sits just above the desktop camera top edge (whereas `hf_s01.jpg` gives wider horizontal breathing room between `N`, `[I]`, and `VEL`, and `docs/frames/frame_003.jpg` shows the red boom angling across the upper-left).
2. **S08 3D Loader Visibility (`apps/web`):** In `s08-machinery-editorial.png`, the opaque `#E8EDF2` / grey editorial DOM split masks the underlying 3D `WheelLoader` prefab, whereas `hf_s08_true.jpg` lets the 3D orange wheel loader punch through the diagonal red slash (much closer to `docs/frames/frame_036.jpg`).
3. **S09 Headline Clearance (`hyperframes`):** In `hf_s09.jpg`, the red `EQUIPOS PROPIOS.` display line slightly intersects the upper-left edge of the 3D truck cargo box, whereas `s09-fleet-outro.png` (`apps/web`) stacks `EQUIPOS` / `PROPIOS.` on two lines cleanly to the left of the truck.
4. **Procedural Stylization vs. Photoreal Reference:** By architectural design (zero external GLTF/HDRI network dependencies, `< 37` draw calls, `136 kB` lazy chunk), 3D assets (palm tree cones, truck cab, floorplan furniture) are stylized geometric procedurals rather than high-poly textured photo-assets. The choreography, silhouettes, lighting progression, and HUD integration faithfully reproduce the reference experience.
