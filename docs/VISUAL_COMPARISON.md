# Adversarial Visual Comparison Report — PROJECT: STEEL EXPERIENCE

**Audit Date:** 2026-12-04  
**Auditor:** `@verifier`  
**Verified Commit:** `main` (`9e5481c`)  
**Compared Visual Sources:**
1. **Original Reference Video:** Equivalent timestamps extracted from `references/6517046f9f2c496683f15350a7733062.MP4` (`ref_s01.jpg`–`ref_s09.jpg`) + `docs/frames/contact_sheet_overview.jpg`
2. **Freshly Rendered HyperFrames MP4:** Extracted from fresh audit render `/tmp/verify-render/steel-audit-render.mp4` (`fresh_s01.jpg`–`fresh_s09.jpg`, `1920×1080 @ 30fps`)
3. **Live Angular 21 WebGL App (4 Form Factors):**
   - Desktop `1920×1080` (`desktop-s01.png`–`desktop-s09.png` & `tests/test-results/visual-desktop/`)
   - Tablet Portrait `768×1024` (`tablet-portrait-s01.png`–`s09.png`)
   - Tablet Landscape `1024×768` (`tablet-landscape-s01.png`–`s09.png`)
   - Mobile `390×844` (`mobile-s01.png`–`s09.png` & `tests/test-results/visual-mobile/`)

---

## 1. Scene-by-Scene Side-by-Side Fidelity Matrix (S01–S09)

| Scene | Timestamp | Reference (`references/...MP4`) | Fresh HyperFrames Render (`1920×1080`) | Live Angular WebGL (`1920×1080`) | Fidelity | Honest Delta / Notes |
| :---: | :---: | :--- | :--- | :--- | :---: | :--- |
| **S01** | `1.0s` | Red crane boom & mast, black rigged `I`-cube with glowing orange `I`, `N [I] VEL`, `GRUPO CONSTRUCTOR`, crimson pill CTA | `fresh_s01.jpg`: Clean horizontal clearance around `I`-block, frosted nav pill, crisp red mast & rigging | `s01-hero.png`: Accurate palette, copy, rigging, & scroll cue | **High** | **P2:** In Angular WebGL (`s01-hero.png`), `V` of `VEL` slightly overlaps right edge of `I`-block; crane horizontal boom sits just above desktop top frustum (visible on tablet/mobile). |
| **S02** | `3.5s` | Dual red crane masts framing frontal truck over dark `#121626` steel spec band, red I-beam blueprint, `ESTRUCTURAS DE ACERO` marquee | `fresh_s02.jpg`: Symmetrical masts, frontal truck, `#121626` band, red `NIVEL 300` blueprint & bold marquee | `s02-steel-spec.png`: Near 1:1 structural match with `Ver obras` / `Contacto` ghost pills | **Very High** | Clean alignment across desktop, tablet portrait (`tablet-portrait-s02.png`), and mobile. |
| **S03** | `5.0s–6.0s` | 90° side-profile NIVEL truck, 3-card discipline deck (`Hormigón`/`Acero`/`Obra civil`), KPI counters (`17`, `237`, `0`) | `s03-disciplines-kpi` composition | `s03-disciplines.png`, `s03-kpis.png`: Crisp profile livery, 3 color-coded cards, tabular KPIs, stroked `HORMIGÓN` marquee | **Very High** | Faithfully matches reference typography, card hierarchy, and dual-fill/stroke marquee. |
| **S04** | `7.5s` | Open 180° rear truck doors on asphalt highway revealing glowing cyan-blue/cobalt cargo portal | `fresh_s04.jpg`: Open doors, cyan frame, cobalt interior, road dashes, subtle `NIVEL 300 / 22G1` badge | `s04-highway-portal.png`: Identical 3D portal & highway geometry | **High** | Reference shows orange `I`-graphic on open door interior/exterior edges and deeper perspective light beams; procedural version cleanly communicates the spatial portal transition. |
| **S05** | `8.8s` | Palm-lined coastal boulevard emerging from white fog, red tower crane, left editorial copy | `s05-coastal` composition | `s05-coastal-boulevard.png`: Instanced palms, streetlamps, fogged road, crane, & Estepona copy | **High** | Faithful camera elevation and fog depth. |
| **S06** | `11.8s` | 15-story tower rising with orange formwork shroud, `DÍA 456–589` checklist & red progress bar, day-to-dusk sky | `fresh_s06.jpg`: Rising tower, orange shroud, `DÍA 456` dark telemetry card, coastal palms | `s06-tower-telemetry.png`, `tablet-landscape-s06.png`: Warm golden-hour sky transition, `DÍA 485 / 376` checklist | **Very High** | One of the strongest scenes across all viewports; sunset-to-dusk lighting transition is crisp and cinematic. |
| **S07** | `15.5s` | Midnight `#0D1530` sky, lit tower windows, extracted `Nivel 09` cutaway floorplan, `SEMANA DE OBRA` HUD, floating room badges | `fresh_s07.jpg`: Night tower, extracted cutaway, `SEMANA 13` HUD, 4 crisp room badges | `s07-nivel09-cutaway.png`, `tablet-portrait-s07.png`, `mobile-s07.png`: Live 3D-projected room badges (`Salón 49 m²`, `Dormitorio 21 m²`, `Cocina abierta`, `Terraza 22 m²`) | **Very High** | Outstanding cross-device legibility on Desktop, Tablet Portrait, Tablet Landscape, and Mobile. |
| **S08** | `17.8s` | `HECHOS PARA EL TRABAJO PESADO.` left, bold red diagonal slash, orange NIVEL wheel loader spanning the split over grey construction backdrop | `fresh_s08.jpg`: 3D orange wheel loader clearly visible across the red diagonal slash + steel-navy CTA | `s08-machinery-editorial.png`, `tablet-landscape-s08.png`: Crisp typography, red slash, grey structural backdrop | **Good / Split** | **P2:** Angular WebGL's opaque DOM split hides the 3D `WheelLoader` behind it (HyperFrames `fresh_s08.jpg` is much closer to `ref_s08.jpg`). At `1024×768`, the bottom-left inset caption is slightly clipped by the red slash. |
| **S09** | `21.5s` | `FLOTA PROPIA. EQUIPOS PROPIOS.` top-left over 3/4 NIVEL truck hero on clean silver studio backdrop | `fresh_s09.jpg`: 3/4 NIVEL truck, steel-navy CTA, dark footer bar | `s09-fleet-outro.png`, `tablet-landscape-s09.png`: Clean stacked headline, `Volver arriba ↑` + `Pide presupuesto •` CTAs | **High** | **P2:** In HyperFrames `fresh_s09.jpg`, `EQUIPOS PROPIOS.` slightly overlaps the truck's top-left corner; at `1024×768` in Angular, grey body subtext overlaps the dark cargo box. |

---

## 2. Multi-Viewport Responsive Audit (Point 11)

| Viewport | Dimensions | Max Horizontal Overflow | Page Errors | Visual Framing & Readability Assessment |
| :--- | :---: | :---: | :---: | :--- |
| **Desktop** | `1920×1080` | `0 px` | `0` | Crisp 16:9 widescreen choreography across all 9 scenes; zero HUD collisions. |
| **Tablet Landscape** | `1024×768` | `0 px` | `0` | S06 (`DÍA 376`) and S07 (`Nivel 09`) frame cleanly. Minor P2 clipping of S08 inset caption and S09 subtext overlap on truck. |
| **Tablet Portrait** | `768×1024` | `0 px` | `0` | S02 spec band stacks cleanly; S07 cutaway & badges are very legible. Minor P2 low contrast on S01 `Planta` nav link over crane trolley. |
| **Mobile** | `390×844` | `0 px` | `0` | Clean mobile nav (`NIVEL` + `Pide presupuesto •`), zero horizontal scroll, non-blank WebGL across S01–S09, legible S07 cutaway & HUD. |

---

## 3. Architectural Stylization Note

By design, `packages/scene-engine` is a **100% procedural, zero-GLTF, zero-HDRI** Three.js engine (`136.42 kB` gzipped lazy chunk, peak `37` draw calls). Accordingly, 3D geometry (palm crowns, truck cab, floorplan partitions) is cleanly stylized rather than photorealistic, while faithfully reproducing the reference video's camera choreography, color system (`#DC2614`, `#121626`, `#E8EDF2`, `#F28C28`, `#0D1530`), telemetry HUDs, and spatial transitions.
