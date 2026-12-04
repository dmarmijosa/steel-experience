# Scene Breakdown & Storyboard — PROJECT: STEEL EXPERIENCE

**Reference Source:** `references/6517046f9f2c496683f15350a7733062.MP4` (`23.267s`, `698` frames @ `30fps`)  
**Normalized Scroll Space:** `0.000` (top of page) → `1.000` (bottom of page)  
**Target Web & HyperFrames Aspect Ratio:** `16:9` (`1920 × 1080`)

---

## 1. Master Scene-by-Scene Timeline Table

| Scene ID | Title | Time Range (s) | Frames (30fps) | Scroll Range (`0..1`) | Primary Runtime | Transition Out |
| --- | --- | --- | --- | --- | --- | --- |
| **S01** | Hero & Tower Crane Rigging | `0.000 – 2.250` | `0 – 67` | `0.000 – 0.115` | Real-Time Three.js + DOM | Vertical crane drop; hero wordmark fades upward |
| **S02** | Crane Drop & Structural Steel Spec Band | `2.250 – 4.500` | `68 – 135` | `0.115 – 0.235` | Real-Time Three.js + DOM | Truck orbits 90°; lower dark panel slides horizontally |
| **S03** | Fleet Profile, 3 Disciplines & KPIs | `4.500 – 6.500` | `136 – 195` | `0.235 – 0.345` | Real-Time Three.js + DOM | Dark panel drops away; full-bleed highway reveals |
| **S04** | Highway Chase & Rear-Door Portal | `6.500 – 8.250` | `196 – 247` | `0.345 – 0.440` | Real-Time Three.js | Camera pushes through glowing blue cargo portal |
| **S05** | Coastal Boulevard & Site Overview | `8.250 – 9.750` | `248 – 292` | `0.440 – 0.520` | Real-Time Three.js + DOM | Camera settles into 3/4 overview; construction begins |
| **S06** | 15-Story Procedural Tower & Day-to-Night | `9.750 – 13.000` | `293 – 390` | `0.520 – 0.690` | Real-Time Three.js + DOM | Sky reaches deep midnight; tower windows illuminate |
| **S07** | Night Inspection & Nivel 09 Cutaway | `13.000 – 16.250` | `391 – 487` | `0.690 – 0.855` | Real-Time Three.js + DOM | Full-width diagonal signal-red wipe sweeps upward |
| **S08** | Heavy Machinery Editorial ("Trabajo Pesado") | `16.250 – 19.233` | `488 – 577` | `0.855 – 0.955` | GSAP/DOM + Three.js / HyperFrames | Vertical scroll / beat-sync cut into fleet outro |
| **S09** | Own Fleet Hero Outro ("Flota Propia") | `19.267 – 23.267` | `578 – 698` | `0.955 – 1.000` | GSAP/DOM + Three.js / HyperFrames | Terminal scroll lock + contact CTA |

---

## 2. Detailed Storyboard per Scene

### S01 — Hero & Tower Crane Rigging
- **Reference Keyframes:** `docs/frames/frame_001.jpg` – `docs/frames/frame_005.jpg`
- **Time / Scroll:** `0.000s – 2.250s` | `scroll: 0.000 – 0.115`
- **Camera Path:** Static centered front elevation (`pos: [0, 1.5, 12]`, `lookAt: [0, 1.2, 0]`); begins subtle downward track as the crane lowers the `I`-block (`1.75s – 2.25s`).
- **3D Elements:**
  - Red lattice tower crane entering from left edge, horizontal boom spanning across top viewport, trolley positioned over center-left, orange pulley hook block.
  - 3D dark anthracite steel cube (`I`-module) with illuminated safety-orange `I`-beam glyph, suspended by 4 rigging cables from hook.
- **Overlays / UI / CTAs:**
  - **Persistent Top Nav:** Left `N I VEL` mini-logo (appears once hero scrolls), center links (`Obras`, `Maquinaria`, `Planta`, `Contacto`), top-right crimson pill button `Pide presupuesto •`.
  - **Center Hero Lockup:** Giant bold `N [3D I-Block] VEL` + tracked uppercase subtitle `GRUPO CONSTRUCTOR`.
  - **Top-Right Blurb:** *"Edificios de viviendas y obra civil entre Manilva y Nerja. Con grúas, camiones y planta de hormigón propios."*
  - **Bottom-Right Scroll Indicator:** `DESLIZA PARA LEVANTAR LA I ↓`.
- **Transition Out:** Scrolling causes the crane hook to lower the `I`-block downward while `N _ VEL` and `GRUPO CONSTRUCTOR` translate upward and fade to `opacity: 0`.
- **Engine Split:** **Real-time Three.js** (crane + rigged `I`-module) synced with DOM hero typography; replicated identically in HyperFrames via `SceneController.seek(t)`.

---

### S02 — Crane Drop & Structural Steel Spec Band
- **Reference Keyframes:** `docs/frames/frame_006.jpg` – `docs/frames/frame_009.jpg`
- **Time / Scroll:** `2.250s – 4.500s` | `scroll: 0.115 – 0.235`
- **Camera Path:** Smooth dolly-out and elevation shift to center the frontal 3D truck in the upper 52% of the viewport (`pos: [0, 2.2, 14]`), framed symmetrically by two vertical red crane masts (left foreground, right mid-ground).
- **3D Elements:**
  - Frontal NIVEL heavy transport truck positioned on the studio horizon line.
  - Suspended `I`-block descends cleanly onto the truck's cargo deck; rigging cables retract upward.
- **Overlays / UI / CTAs:**
  - **Lower Dark Steel Panel (`#121626`, bottom ~48% viewport):**
    - *Left Column:* `NIVEL` mini-badge, headline *"Levantamos, montamos y construimos las **estructuras** que sostienen la costa."* (`estructuras` in `#DC2614`), ghost links `Ver obras`, `Contacto`.
    - *Center Technical Blueprint:* Red hairline SVG/canvas cross-section of an I-beam (`NIVEL 300`, `300 × 150 mm, S355`) with dashed centerlines and dimension ticks.
    - *Right Column:* *"Estructura, cerramientos y obra civil con grúas, camiones y planta de hormigón propios, de Manilva a Nerja."* + underlined links `Maquinaria`, `Planta de hormigón`, `Trabaja con nosotros`.
  - **Bottom Kinetic Marquee:** Full-width ultra-bold uppercase ticker `ESTRUCTURAS DE ACERO` scrolling continuously right-to-left.
- **Transition Out:** Truck begins smooth 90° Y-axis rotation to right-facing side profile; lower dark panel slides horizontally into S03 sub-panels.
- **Engine Split:** **Real-time Three.js** upper viewport + **Angular/GSAP DOM** lower spec band and SVG I-beam blueprint.

---

### S03 — Fleet Profile, 3 Disciplines & KPIs
- **Reference Keyframes:** `docs/frames/frame_010.jpg` – `docs/frames/frame_013.jpg`
- **Time / Scroll:** `4.500s – 6.500s` | `scroll: 0.235 – 0.345`
- **Camera Path:** Fixed side-elevation camera (`pos: [0, 1.8, 12]`) as the truck completes its 90° rotation into crisp right-facing profile on the dark band's horizon.
- **3D Elements:**
  - NIVEL 3-axle box truck in full profile: silver/charcoal cab, black cargo box with diagonal safety-orange chevron & `NIVEL GRUPO CONSTRUCTOR` side livery.
  - Background crane masts drift off-screen left.
- **Overlays / UI / CTAs:**
  - **Sub-beat S03a (`4.50s – 5.50s`, `scroll: 0.235 – 0.290`):**
    - Left title: *"Tres oficios. Un solo equipo."*
    - Right 3-card horizontal deck: `Hormigón` (off-white card), `Acero` (steel-navy card), `Obra civil` (signal-red card).
    - Bottom marquee reveals: `ESTRUCTURAS DE ACERO [I] HORMIGÓN [I] OBRA CIVIL` (`HORMIGÓN` in crisp 1px white outline stroke).
  - **Sub-beat S03b (`5.50s – 6.50s`, `scroll: 0.290 – 0.345`):**
    - Left/Center animated KPI counters (tabular numerals):
      - `17` — *grúas torre en obra*
      - `237` — *viviendas en curso*
      - `0` (in `#DC2614`) — *accidentes con baja*
    - Right callout headline: *"¿Tienes algo **pesado** que levantar?"* (`pesado` in `#DC2614`).
- **Transition Out:** Dark steel bottom panel translates downward off-screen as the studio floor transforms into a perspective highway.
- **Engine Split:** **Real-time Three.js** truck + **Angular Signals / GSAP** horizontal panel & counter tweening.

---

### S04 — Highway Chase & Rear-Door Portal
- **Reference Keyframes:** `docs/frames/frame_014.jpg` – `docs/frames/frame_016.jpg`
- **Time / Scroll:** `6.500s – 8.250s` | `scroll: 0.345 – 0.440`
- **Camera Path:** Dynamic orbital chase camera sweeps from elevated rear-3/4 (`frame_014`) directly behind the rear bumper (`frame_015`), then executes a fast linear Z-axis push straight into the open cargo box (`frame_016`).
- **3D Elements:**
  - Perspective asphalt road (`#3A4252`) with white dashed centerline receding into light coastal fog.
  - NIVEL truck rear doors featuring the split crimson/orange `I`-beam graphic and `NIVEL 300 / 22G1` container stencil.
  - Left and right rear doors swing open `180°` outward on hinges, exposing a deep cobalt-blue (`#18348C`) interior tunnel lined with glowing cyan-blue perspective edge strips and a vertical white light slit at the far center.
- **Overlays / UI / CTAs:** Persistent minimal top navigation bar only (viewport kept unobstructed for spatial immersion).
- **Transition Out:** Camera passes through the vertical white light slit, white-flashing/dissolving cleanly onto the sunlit coastal boulevard.
- **Engine Split:** **Real-time Three.js** (articulated door rig + emissive portal box); also rendered cleanly in HyperFrames for deterministic MP4 playback.

---

### S05 — Coastal Boulevard & Site Overview
- **Reference Keyframes:** `docs/frames/frame_017.jpg` – `docs/frames/frame_019.jpg`
- **Time / Scroll:** `8.250s – 9.750s` | `scroll: 0.440 – 0.520`
- **Camera Path:** Low forward glide down the palm-lined boulevard (`frame_017`), banking smoothly up and left into an elevated isometric/3/4 architectural overview (`frame_018 – 019`) overlooking the empty construction site.
- **3D Elements:**
  - Straight dark-asphalt coastal road with white dashed markings.
  - Symmetrical rows of stylized 3D palm trees emerging from soft white coastal fog (`FogExp2`).
  - Tall red tower crane standing at the left edge of the cleared site parcel, boom extended over the foundation footprint.
- **Overlays / UI / CTAs:**
  - **Left Editorial Overlay (fades in at `frame_019`):**
    - Micro-eyebrow: `RESIDENCIAL LAS ADELFAS, ESTEPONA`
    - Heading: *"De un solar vacío a una torre de 15 plantas."*
    - Body: *"Seiscientos cuarenta días, cuatro fases y el mismo equipo de principio a fin. Baja para ver cómo sube, planta a planta."*
- **Transition Out:** Continuous camera hold as the foundation slab appears and floor-by-floor assembly initiates.
- **Engine Split:** **Real-time Three.js** (instanced palms + crane + fogged coastal plane) + **DOM** editorial overlay.

---

### S06 — 15-Story Procedural Tower & Day-to-Night Cycle
- **Reference Keyframes:** `docs/frames/frame_020.jpg` – `docs/frames/frame_026.jpg`
- **Time / Scroll:** `9.750s – 13.000s` | `scroll: 0.520 – 0.690`
- **Camera Path:** Slow vertical crane-up + gentle 15° orbital drift keeping the growing 15-story tower optically centered while revealing surrounding urban massing blocks and coastal palm frontage.
- **3D Elements:**
  - 15 modular floor slabs assembling sequentially from Ground (`Planta 01`) to Roof (`Planta 15`), with alternating dark glazed bays, white cantilevered terrace slabs, and warm amber facade accents.
  - Translucent safety-orange construction formwork/mesh shroud climbing the active top floor; red tower crane jib slewing smoothly as floors stack, then retracting/clearing once structure tops out (`día 640`).
  - Procedural sky dome + directional sunlight interpolating smoothly across 3 lighting keyframes:
    1. *Overcast Daylight* (`día 0 – 540`, `#EDF1F5`)
    2. *Golden Hour Sunset* (`día 540 – 640`, `#F0BC7A` horizon → `#5674B9` zenith, `frame_025`)
    3. *Architectural Midnight* (`día 640+`, `#111E5A`, `frame_026`)
- **Overlays / UI / CTAs:**
  - **Left Editorial Copy:** Persists from S05; text color automatically inverts from dark steel (`#121626`) to crisp white (`#FFFFFF`) as dusk transitions to night.
  - **Top-Right Construction Telemetry HUD:**
    - Oversized tabular day counter: `DÍA 079` → `200` → `296` → `412` → `539` → `640`
    - 4-Phase milestone checklist with red animated checkmarks + bottom red progress rule:
      - `[✓] Cimentación` — `día 50`
      - `[✓] Estructura` — `día 560`
      - `[✓] Cerramientos` — `día 620`
      - `[✓] Entrega de llaves` — `día 640`
- **Transition Out:** Once `día 640` completes and night settles, the day-counter HUD cross-fades to the `Nivel 09` inspection HUD.
- **Engine Split:** **Real-time Three.js** (`InstancedMesh` floors + custom gradient sky shader) + **Angular Signals** driving the day counter and milestone checkmarks.

---

### S07 — Night Inspection & Nivel 09 Cutaway Floorplan
- **Reference Keyframes:** `docs/frames/frame_027.jpg` – `docs/frames/frame_032.jpg`
- **Time / Scroll:** `13.000s – 16.250s` | `scroll: 0.690 – 0.855`
- **Camera Path:**
  - `13.00s – 14.00s`: Slight zoom toward mid-tower (`Nivel 09`) in night mode (`frame_027 – 028`).
  - `14.00s – 16.25s`: Camera rises and pitches down (`~55°`) to frame the extracted floorplate cleanly in dollhouse cutaway perspective (`frame_029 – 032`).
- **3D Elements:**
  - Illuminated 15-story tower with randomized warm interior window lights + glowing streetlamps along the palm boulevard + lit surrounding city blocks.
  - `Nivel 09` perimeter framed in glowing signal-red wireframe (`#DC2614`) with a thin horizontal leader line (`— Nivel 09`).
  - Floor 09 slides horizontally forward out of the tower stack like a precision architectural drawer (`frame_029`).
  - Progressive interior build-out inside the extracted slab (`frame_030 – 032`):
    1. *Suelos* (warm amber timber flooring + tiled terrace)
    2. *Tabiquería* (white architectural partition walls & doors)
    3. *Mobiliario* (red-accented living room sofa, dining table, beds, kitchen island, terrace greenery)
- **Overlays / UI / CTAs:**
  - **Pre-Extraction Right HUD (`frame_027 – 028`):** `NIVEL 09`, *"Tres dormitorios y 128 m² mirando al mar."*, interactive crimson pill CTA `Sacar la planta →` (clicking or scrolling triggers extraction).
  - **Post-Extraction 3D-Projected Room Badges (`frame_031 – 032`):** Dark translucent pills (`rgba(18,22,38,0.88)`) pinned to rooms: `Salón 49 m²`, `Dormitorio 21 m²`, `Cocina abierta`, `Terraza 22 m²`.
  - **Bottom-Left Frosted HUD Card (`frame_031 – 033`):** `NIVEL 09 / Del forjado a la llave`, animated week counter `10 → 14 SEMANA DE OBRA`, and 3 active phase indicators (`• Suelos • Tabiquería • Mobiliario`).
- **Transition Out:** A bold full-width diagonal signal-red band (`#DC2614`) wipes upward from the bottom of the viewport, cleanly covering the 3D floorplan.
- **Engine Split:** **Real-time Three.js** (floorplate extraction + interior mesh staging) + **Angular** projected 2D badges & week HUD.

---

### S08 — Heavy Machinery Editorial ("Trabajo Pesado")
- **Reference Keyframes:** `docs/frames/frame_033.jpg` – `docs/frames/frame_038.jpg`
- **Time / Scroll:** `16.250s – 19.233s` | `scroll: 0.855 – 0.955`
- **Camera Path:** Editorial 2.5D scroll parallax; diagonal red column (`~14°` skew) slides into vertical lock as the wheel loader translates slightly with scroll velocity.
- **3D / Media Elements:**
  - Centerpiece orange-and-black **NIVEL Front-End Wheel Loader** (`pala cargadora`) overlapping the saturated signal-red vertical/diagonal accent band and extending across the right-hand photo boundary.
  - Right half: High-contrast desaturated grayscale photograph of a multi-story concrete frame under construction with a tracked hydraulic excavator in foreground.
  - Bottom-left inset: Desaturated grayscale architectural photo of a completed coastal tower framed by palms.
- **Overlays / UI / CTAs:**
  - **Left Editorial Lockup:**
    - Eyebrow: `HECHOS PARA EL`
    - Display Headline: **`TRABAJO`** (signal red `#DC2614`) / **`PESADO.`** (deep steel `#121626`).
  - **Top-Right Nav CTA:** Switches to dark steel pill (`#121626` fill, white text) for high contrast over the light concrete sky.
  - **Scroll Reveal (`18.50s – 19.23s`, `frame_038`):** Upper spread scrolls up to expose a clean architectural off-white band with stacked headline **`FLOTA PROPIA.`** (`#121626`) / **`EQUIPOS PROPIOS.`** (`#DC2614`).
- **Transition Out:** Vertical scroll continuation (with a `0.033s` beat-sync black cut at `19.233s` in the reference reel) into the closing fleet showcase.
- **Engine Split:** **GSAP ScrollTrigger + DOM + Three.js/high-res cutout** in web app; **HyperFrames MP4 composition** (`1920×1080 @ 30fps`) ideal for deterministic editorial motion & fallback playback.

---

### S09 — Own Fleet Hero Outro ("Flota Propia")
- **Reference Keyframes:** `docs/frames/frame_040.jpg` – `docs/frames/frame_047.jpg`
- **Time / Scroll:** `19.267s – 23.267s` | `scroll: 0.955 – 1.000`
- **Camera Path:** Hero close-up 3/4 front-side framing of the NIVEL heavy transport truck with subtle slow drift/breathing motion.
- **3D / Media Elements:**
  - Close-up hero render of the NIVEL heavy truck (matte black box with large `NIVEL GRUPO CONSTRUCTOR` logo, bold diagonal orange chevron wrapping onto the silver/charcoal cab, roof beacons).
- **Overlays / UI / CTAs:**
  - **Top-Left Headline:** **`FLOTA PROPIA.`** (`#121626`) / **`EQUIPOS PROPIOS.`** (`#DC2614`).
  - **Top-Right Persistent CTA:** `Pide presupuesto •` (interactive quote/contact drawer or modal trigger in the Angular app).
  - *(Note: The dark vignette and Instagram icon in `frame_040 – 047` are social-reel end-card artifacts and are omitted from the production web design.)*
- **Transition Out:** Terminal scroll state; user can click `Pide presupuesto •`, jump via top nav (`Obras · Maquinaria · Planta · Contacto`), or scroll back up through the entire deterministic timeline seamlessly.
- **Engine Split:** **Real-time Three.js** hero truck (reusing the S02–S04 truck model!) + **DOM** closing editorial & quote CTA; mirrored in **HyperFrames** for the complete `23.27s` master showcase video.
