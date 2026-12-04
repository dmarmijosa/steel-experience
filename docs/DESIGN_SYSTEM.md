# Design System — PROJECT: STEEL EXPERIENCE

**Brand Identity Observed:** NIVEL — Grupo Constructor (Structural Steel, Concrete & Civil Engineering)  
**Art Direction:** Swiss-Industrial Brutalism × Precision Architectural CAD × Editorial High-Contrast Motion  
**Prepared By:** `@creative-designer` (Phase 0)

---

## 1. Art Direction Pillars

1. **Structural Weight & Precision:** Every visual element feels load-bearing — crisp 90° edges, hairline CAD dimension lines, tabular numerals, and deliberate mechanical easing (heavy inertia, zero bouncy cartoon physics).
2. **High-Contrast Daylight-to-Blueprint Polarity:** The experience alternates intentionally between clean architectural studio daylight (`#EDF1F5`), deep structural steel navy (`#121626`), and illuminated architectural night (`#111E5A`), punctured exclusively by **Signal Crane Red (`#DC2614`)** and **Industrial Forge Orange (`#F06418`)**.
3. **Typography as Architecture:** Ultra-bold condensed/grotesque display headers (`NIVEL`, `ESTRUCTURAS DE ACERO`, `TRABAJO PESADO.`) act as structural beams, contrasted against razor-thin technical callouts (`300 × 150 mm, S355`, `DÍA 640`, `Salón 49 m²`).
4. **Unobstructed Spatial Canvas:** Navigation is whisper-thin and floating; HUD panels dock strictly to left/right safe margins so the 3D crane, truck, tower, and floorplate command the visual center.

---

## 2. Color Tokens

All hex values below are calibrated sRGB web tokens derived directly from `docs/frames/` (white-balanced against the monitor's studio canvas; see `docs/VIDEO_ANALYSIS.md` §6 for raw camera-sampled equivalents).

```scss
:root {
  /* === Brand & Signal Accents === */
  --color-signal-red: #DC2614;          // Crane lattice, primary CTAs, diagonal wipe, active alerts/emphasis
  --color-signal-red-hover: #B81E0E;    // Interactive CTA hover state
  --color-forge-orange: #F06418;        // 3D I-beam glyph, truck chevrons, formwork shroud, wheel loader
  --color-portal-cobalt: #18348C;       // Truck interior portal backdrop
  --color-portal-cyan: #38BDF8;         // Portal neon perspective edge lines

  /* === Steel & Metallic Neutrals === */
  --color-steel-950: #0C0F1A;           // Deepest shadow / footer / modal backdrop
  --color-steel-900: #121626;           // Primary dark surface (spec band, KPI band, dark typography)
  --color-steel-800: #1E2438;           // Elevated dark card surface ("Acero" card, HUD panels)
  --color-steel-600: #4A5568;           // Secondary body copy on light surfaces, road asphalt
  --color-steel-400: #8D99AE;           // Muted technical labels, inactive checklist items
  --color-steel-200: #D8E0E8;           // Hairline borders, editorial split gray surface
  --color-steel-100: #EDF1F5;           // Primary daylight studio canvas (Hero, truck studio, coastal sky)
  --color-white: #FFFFFF;               // Pure white typography on dark, architectural massing

  /* === Atmospheric & Architectural Lighting Tokens === */
  --color-sky-day: #EDF1F5;             // S01–S06 overcast daylight sky
  --color-sky-dusk-horizon: #F0BC7A;    // S06 golden hour horizon (día 640)
  --color-sky-dusk-zenith: #5674B9;     // S06 golden hour upper sky
  --color-sky-night: #111E5A;           // S07 deep blueprint midnight sky
  --color-interior-amber: #E6B84C;      // S07 floorplan wood floor & lit apartment windows

  /* === Surfaces & Glass HUDs === */
  --surface-hud-dark: rgba(18, 22, 38, 0.86);
  --surface-hud-light: rgba(237, 241, 245, 0.84);
  --border-hairline-light: rgba(18, 22, 38, 0.14);
  --border-hairline-dark: rgba(255, 255, 255, 0.16);
  --border-blueprint-red: rgba(220, 38, 20, 0.85);

  /* === Semantic Tokens === */
  --color-status-complete: #DC2614;     // Completed construction phase checkmarks
  --color-status-zero-incident: #DC2614;// Highlighted "0 accidentes con baja" KPI
  --color-focus-ring: #F06418;          // Accessible keyboard focus outline
}
```

---

## 3. Typography System

### Font Families
- **Display / Monumental (`--font-display`):** `'Space Grotesk', 'Barlow Condensed', 'Inter', system-ui, sans-serif` — geometric industrial proportions, tight tracking, bold/black weights (`700–900`).
- **UI & Editorial Body (`--font-sans`):** `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` — crisp legibility at small sizes (`12px–16px`).
- **Technical / Telemetry / CAD (`--font-mono`):** `'JetBrains Mono', 'IBM Plex Mono', ui-monospace, monospace` — mandatory `font-variant-numeric: tabular-nums` for `DÍA 079 → 640`, `SEMANA 10 → 14`, `300 × 150 mm, S355`, and KPI counters (`17`, `237`, `0`).

### Type Scale (Desktop `1440px+` / Fluid `clamp()`)

| Token | Role | Size (`clamp`) | Weight | Line Height | Tracking | Example |
| --- | --- | --- | --- | --- | --- | --- |
| `--text-hero-mark` | Hero Brand Lockup | `clamp(4.5rem, 11vw, 10.5rem)` | `900` | `0.90` | `-0.03em` | `N I VEL` |
| `--text-marquee` | Full-Bleed Ticker | `clamp(3.25rem, 6.5vw, 6rem)` | `900` | `0.95` | `-0.02em` | `ESTRUCTURAS DE ACERO` |
| `--text-display-xl` | Editorial Impact | `clamp(2.5rem, 4.8vw, 4.5rem)` | `800` | `0.95` | `-0.03em` | `TRABAJO PESADO.` |
| `--text-kpi` | Tabular Metric / Day | `clamp(2.75rem, 4.5vw, 4.25rem)` | `700` | `1.00` | `-0.04em` | `640`, `237`, `09` |
| `--text-heading-lg` | Scene Headline | `clamp(1.5rem, 2.4vw, 2.25rem)` | `700` | `1.12` | `-0.02em` | `De un solar vacío a una torre de 15 plantas.` |
| `--text-body` | Editorial Copy | `clamp(0.875rem, 1vw, 1rem)` | `400` | `1.50` | `0` | `Seiscientos cuarenta días, cuatro fases...` |
| `--text-nav` | Header Links / CTA | `0.8125rem` (`13px`) | `500` | `1.20` | `0.01em` | `Obras`, `Pide presupuesto •` |
| `--text-micro` | Eyebrows / CAD Specs | `0.6875rem` (`11px`) | `600` | `1.30` | `0.14em` | `NIVEL 300`, `DESLIZA PARA LEVANTAR LA I ↓` |

> **Hollow Stroke Marquee Variant (`HORMIGÓN`):**
> ```scss
> .marquee-outline {
>   color: transparent;
>   -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.72);
> }
> ```

---

## 4. Layout Grid, Spacing & Safe Zones

- **Base Spacing Unit:** `8px` (`--space-1: 4px`, `--space-2: 8px`, `--space-3: 16px`, `--space-4: 24px`, `--space-5: 32px`, `--space-6: 48px`, `--space-8: 64px`).
- **Desktop Grid:** 12-column fluid grid, `max-width: 1680px`, outer horizontal gutter `clamp(20px, 3.5vw, 56px)`, column gap `24px`.
- **Viewport Layering (`z-index` stack):**
  - `z-index: 0` — Fixed full-viewport Three.js WebGL canvas (`100vw × 100dvh`).
  - `z-index: 10` — Scroll-driven editorial panels, dark steel spec band, diagonal red wipe, 3D-projected room badges.
  - `z-index: 20` — Floating telemetry HUDs (`DÍA 640`, `NIVEL 09` card, left scene narrative).
  - `z-index: 30` — Persistent top navigation bar (`height: 64px`, transparent backdrop).
  - `z-index: 50` — Interactive quote modal (`Pide presupuesto`) & accessibility controls.
- **3D Center Safe Zone:** Left HUD constrained to `max-width: 280px` (`left: 3.5vw`); Right telemetry HUD constrained to `max-width: 260px` (`right: 3.5vw`), preserving the central `55%` of the viewport unobstructed for 3D silhouettes.

---

## 5. Technical Annotations, CAD Diagrams & HUD Styling

### 5.1 Sticky Navigation Bar
- **Height:** `64px`, flex space-between, `padding: 0 clamp(20px, 3.5vw, 56px)`.
- **Left:** Compact `N I VEL` wordmark (fades in after `scroll > 0.08`; vertical `I` highlighted in `--color-signal-red`).
- **Center:** 4 clean links (`Obras`, `Maquinaria`, `Planta`, `Contacto`) with `24px` gap; text automatically adapts color (`--color-steel-900` on light, `--color-white` on dark night scenes).
- **Right CTA Pill:** `Pide presupuesto •` — `border-radius: 9999px`, `padding: 8px 16px`, `background: var(--color-signal-red)` (switches to `var(--color-steel-900)` in S08–S09 over light concrete photos), trailing `5px` white dot.

### 5.2 Technical I-Beam CAD Diagram (S02)
- Centered SVG blueprint in the dark steel band:
  - Profile outline: `1.5px` solid `var(--color-signal-red)`.
  - Center axis & dimension lines: `1px` dashed `rgba(255, 255, 255, 0.28)` with crisp perpendicular end-ticks.
  - Monospace annotation header: `NIVEL 300` / `300 × 150 mm, S355`.

### 5.3 Construction Telemetry HUD (S06)
- Borderless floating layout on the upper-right:
  - Large tabular numeral (`--text-kpi`, `--font-mono`) prefixed with micro `DÍA`.
  - 4 rows separated by `1px solid var(--border-hairline-light)` (or `-dark` at night):
    - `12px × 12px` square checkbox: empty `1px` border when pending → solid `var(--color-signal-red)` fill with crisp white checkmark when `currentDay >= milestoneDay`.
    - Left-aligned phase name, right-aligned monospace target (`día 50`, `día 560`, `día 620`, `día 640`).
  - Bottom `2px` progress rule filling left-to-right in `var(--color-signal-red)`.

### 5.4 Projected 3D Room Badges & Floorplan Card (S07)
- **Room Badges (`Salón 49 m²`, `Dormitorio 21 m²`, `Cocina abierta`, `Terraza 22 m²`):**
  - `background: var(--surface-hud-dark)`, `backdrop-filter: blur(8px)`, `border: 1px solid var(--border-hairline-dark)`, `border-radius: 4px`, `padding: 4px 10px`, `font-size: 11px`, `font-weight: 600`, white text, subtle `1px` leader dot.
- **Bottom-Left Cutaway Card (`NIVEL 09 / Del forjado a la llave`):**
  - `width: 240px`, `padding: 16px`, `background: var(--surface-hud-dark)`, `backdrop-filter: blur(12px)`, `border: 1px solid var(--border-hairline-dark)`, `border-radius: 6px`.
  - Contains micro eyebrow `NIVEL 09`, title `Del forjado a la llave`, tabular week counter (`10 → 14` + `SEMANA DE OBRA`), and 3 horizontal phase dots (`Suelos`, `Tabiquería`, `Mobiliario`) lighting up sequentially in `var(--color-signal-red)`.

---

## 6. Motion & Easing Specification

Scroll-linked animations are **strictly scrubbed** (`scrub: true` / deterministic `seek(progress)`) so forward and reverse scrolling remain 100% symmetrical and frame-accurate in both Angular and HyperFrames.

| Motion Type | Easing / Curve | CSS / GSAP Equivalent | Usage |
| --- | --- | --- | --- |
| **Scroll Timeline Scrub** | Linear deterministic mapping (`0..1`) + Lenis inertia (`lerp: 0.08`) | `ease: "none"` (in scrubbed timeline) | Camera paths, floor stacking, sky shader, door rotation |
| **Heavy Steel Reveal** | Fast out, heavy mechanical settle | `cubic-bezier(0.16, 1, 0.3, 1)` / `power4.out` | Dark spec band rise, `Nivel 09` drawer extraction, diagonal red wipe |
| **Precision HUD / Checkmark** | Crisp architectural snap | `cubic-bezier(0.22, 1, 0.36, 1)` / `power3.out` | Milestone checkmarks, room badge fade-ins, CTA hover |
| **Crane / Truck Ambient Idle** | Subtle sinusoidal breathing | `sine.inOut` (`duration: 3.5s`) | Micro sway on suspended `I`-block at `scroll = 0`, outro truck idle |
| **Reduced Motion (`prefers-reduced-motion: reduce`)** | Instant state cross-fade (`<= 150ms`) | Static scene keyframes / poster frames | Disables camera flight, marquee motion, and diagonal wipes while preserving all content & CTAs |

---

## 7. Responsive Breakpoints & Adaptation Rules

| Breakpoint | Target | Layout & 3D Adaptation |
| --- | --- | --- |
| **`>= 1440px` (`xl`)** | Widescreen Desktop (Primary / HyperFrames `1920×1080`) | Full 12-col layout, side-docked HUDs, full `dpr` up to `2.0`, all 3D shadows & post-effects active. |
| **`1024px – 1439px` (`lg`)** | Standard Laptop | Slightly tighter side gutters (`28px`), HUD widths `230px`, camera FOV nudged `+4°` to prevent HUD overlap with 15-story tower. |
| **`768px – 1023px` (`md`)** | Tablet | Lower spec band stacks 2 columns; S08 machinery split adjusts diagonal stripe width to `36%`; `dpr` capped at `1.5`. |
| **`< 768px` (`sm`)** | Mobile Portrait | Camera pulls back (`FOV 52°`) to frame crane, truck, and tower vertically; left/right HUDs collapse into compact top/bottom translucent strips; marquee font scales smoothly via `clamp()`; instanced palm count reduced by 40% for 60 FPS mobile WebGL. |
