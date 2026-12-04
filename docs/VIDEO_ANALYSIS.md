# Video Analysis — PROJECT: STEEL EXPERIENCE

**Reference Source:** `references/6517046f9f2c496683f15350a7733062.MP4`  
**Extracted Keyframes:** `docs/frames/` (`frame_001.jpg` – `frame_047.jpg` at 2 fps + `contact_sheet_overview.jpg`)  
**Analyzed By:** `@creative-designer` (Phase 0)

---

## 1. Technical Metadata (`ffprobe` Verified)

| Property | Value |
| --- | --- |
| **Container** | QuickTime / MP4 (`mov,mp4,m4a,3gp,3g2,mj2`, `mp42`) |
| **File Size** | `38,789,510` bytes (`38.79 MB`) |
| **Video Codec** | H.265 / HEVC (`hvc1`, Main profile, level 123, `yuv420p`, `bt709`) |
| **Source Capture Resolution** | `720 × 1280` (9:16 vertical phone capture of a 16:9 widescreen desktop monitor) |
| **Target Web & HyperFrames Canvas** | `1920 × 1080` (16:9 widescreen, matching the actual web experience on screen) |
| **Frame Rate** | `30.000 fps` (`30/1`, constant) |
| **Total Video Frames** | `698` frames |
| **Video Duration** | `23.266667 s` (`698 / 30`) |
| **Video Bitrate** | `13.22 Mbps` (`13,219,414 bps`) |
| **Audio Codec** | AAC-LC (`mp4a.40.2`), `44,100 Hz`, Stereo (`2` ch), `121.85 kbps` |
| **Audio Duration** | `21.416984 s` (`925` packets; final `1.85 s` is silent visual hold) |
| **Audio Loudness** | Mean `-16.9 dB`, Peak `0.0 dB` |
| **Detected Hard Cut** | Single hard cut via black frame at `19.233333 s` (frame `577`), resuming at `19.266667 s` (frame `578`) |

> **Important Capture Distinction:** The reference file is a handheld vertical phone video recording a user scrolling a widescreen 16:9 desktop monitor with a mouse wheel. Social-media overlays (`"El cliente pagó 6000$"`, `"@CODEBYRIVERA"`, Instagram icon) and physical monitor/desk framing are recording artifacts and **must not** be reproduced in the web app or HyperFrames compositions. All analysis below isolates the actual 16:9 interactive web experience displayed on the monitor (**NIVEL — Grupo Constructor**).

---

## 2. Executive Summary & Visual Pacing

The reference demonstrates a **continuous, scroll-choreographed 3D industrial web experience** for a structural construction and heavy-engineering group (**NIVEL Grupo Constructor**). Rather than discrete page sections with hard jumps, vertical mouse-wheel scrolling drives a unified deterministic timeline (`progress: 0.00 → 1.00`) that links:

1. **Mechanical rigging & structural steel identity** (`0.00s – 4.50s`): A red lattice tower crane lowers an illuminated 3D `I`-beam module out of the hero wordmark onto a heavy transport truck while a dark blueprint/specification band rises from below.
2. **Fleet logistics & engineering metrics** (`4.50s – 8.25s`): The truck rotates into side profile above a horizontal discipline showcase (*Hormigón / Acero / Obra civil*) and KPI counters (`17`, `237`, `0`), then drives down a 3D highway as its rear container doors swing open 180° into a glowing cobalt-blue portal.
3. **Procedural high-rise construction & architectural cutaway** (`8.25s – 16.25s`): Exiting the portal onto a coastal palm boulevard, a tower crane assembles a 15-story residential tower floor-by-floor over `640` simulated days while lighting transitions from overcast daylight → golden sunset → midnight blue. At night, Floor 09 (`Nivel 09`) slides out like an architectural drawer into a furnished 3D floorplan cutaway with live room-area badges.
4. **Heavy machinery editorial showcase & fleet outro** (`16.25s – 23.27s`): A bold diagonal vermilion-red wipe transitions into a high-contrast editorial split featuring a 3D/cutout wheel loader (*"TRABAJO PESADO."*) over monochrome site photography, followed by *"FLOTA PROPIA. EQUIPOS PROPIOS."* and a close-up hero reveal of the NIVEL transport truck.

### Pacing Profile
- **0.00s – 2.25s (Slow, monumental):** Hero hold and vertical crane descent — establishes scale and mechanical weight.
- **2.25s – 6.50s (Measured, rhythmic):** Split-screen dark steel band with marquee ticker, horizontal card slide, and tabular counter tick-up.
- **6.50s – 9.75s (Accelerating, kinetic):** Camera orbit behind truck → 180° door opening → rapid push-through portal onto coastal boulevard.
- **9.75s – 13.00s (Continuous time-lapse):** Steady floor-by-floor stacking (`DÍA 079 → 640`) synchronized with smooth sky/lighting gradient shift.
- **13.00s – 16.25s (Precision inspection):** Camera slows to highlight `Nivel 09`, extracts floorplate, and orbits overhead for interior room build-out (`Semana 10 → 14`).
- **16.25s – 19.23s (High-impact editorial):** Fast diagonal red wipe into bold typographic heavy-machinery spread.
- **19.27s – 23.27s (Settled outro):** Static/slow-drift fleet hero lockup and quote CTA.

---

## 3. Camera Movements & Choreography

| Sequence | Time Range | Camera Trajectory | Lens / Framing Notes |
| --- | --- | --- | --- |
| **Hero Rigging** | `0.00s – 2.25s` | Static wide establishing shot, then slight vertical crane-follow tilt downward | Clean architectural front elevation; zero Dutch tilt |
| **Truck Loading** | `2.25s – 4.50s` | Front-axial dolly-out as bottom dark steel band occupies lower ~48% viewport | Truck centered in upper 52% viewport flanked by two vertical crane masts |
| **Fleet Profile** | `4.50s – 6.50s` | Smooth ~90° horizontal orbital rotation around truck into crisp right-facing elevation | Truck rides along top horizon edge of dark steel band |
| **Highway & Portal** | `6.50s – 8.25s` | Elevated rear-3/4 chase camera dropping behind rear doors, then linear Z-axis push straight through open cargo box | Strong perspective convergence along dashed asphalt road and neon-lit container tunnel |
| **Coastal Approach** | `8.25s – 9.75s` | Low-angle forward glide down palm boulevard, sweeping up-right into elevated 3/4 architectural overview | Fogged horizon creates clean depth separation |
| **Tower Assembly** | `9.75s – 13.00s` | Slow orbital + vertical crane-up tracking the rising 15-story structure | Tower stays optically centered while left editorial text and right telemetry HUD frame it |
| **Nivel 09 Extraction** | `13.00s – 16.25s` | Push-in toward mid-tower (`Nivel 09`), then high-angle pitch-down (`~55°`) onto extracted floorplate | Dollhouse cutaway framing; clear readability of interior partitions and floating tags |
| **Machinery Wipe & Outro** | `16.25s – 23.27s` | 2D/2.5D scroll-linked parallax and diagonal clip-path wipe; subtle scale/translate on loader & fleet truck | Editorial magazine composition breaking out of WebGL into crisp DOM + 3D/media composite |

---

## 4. 3D Structures, Machinery & Assembly Choreography

Every 3D object observed in the reference is stylized architectural/industrial low-to-mid poly with crisp PBR shading (no noisy photoreal clutter, high silhouette legibility):

1. **Red Lattice Tower Crane (`Grúa Torre`):**
   - Modular triangulated steel mast, operator cab, counter-jib, horizontal lattice boom, trolley, twin wire cables, orange pulley block, and hook.
   - Reused across S01 (hero rigging), S02 (flanking masts), and S05–S06 (slewing boom over the 15-story site).
2. **Suspended Steel `I`-Beam Module:**
   - Dark anthracite steel cube housing an illuminated industrial orange `I`-beam glyph, rigged by 4 diagonal cables from the hook. Lowers into the truck bed in S02.
3. **NIVEL Heavy Cargo Truck:**
   - Metallic charcoal/silver cab with roof beacon lights, 3-axle chassis, corrugated matte-black container with diagonal safety-orange chevron & `NIVEL GRUPO CONSTRUCTOR` side livery, and rear double doors painted with a split crimson/orange `I`-beam emblem (`NIVEL 300 / 22G1`).
   - Articulated rear doors swing open 180° outward in S04 to reveal a dark cobalt-blue neon-framed portal interior.
4. **Coastal Highway & Urban Context:**
   - Dark slate asphalt road with white dashed centerline, symmetrical rows of stylized 3D palm trees, streetlamps (illuminated at night), and minimalist white/translucent neighboring city massing blocks.
5. **15-Story Residential Tower (`Residencial Las Adelfas`):**
   - Procedural stacked floor slabs (`15` levels) with alternating dark glazing, white terrace parapets, and warm amber accent panels.
   - During construction (`S06`), an orange translucent safety-mesh formwork shroud rides upward at the active top floor.
   - At night (`S07`), windows emit varied warm yellow/white interior light; `Nivel 09` is outlined in glowing signal-red wireframe and translates forward along the Z-axis as a complete furnished apartment cutaway (wood floors, white partition walls, living room sofa/table, bedrooms, open kitchen, terrace planters).
6. **Heavy Machinery (`S08`):**
   - Articulated orange-and-black **front-end wheel loader** (`pala cargadora`) with `NIVEL` branding, black hydraulic bucket, and orange-rimmed heavy tread tires.
   - Background monochrome site photography showing multi-story reinforced concrete formwork and a tracked hydraulic excavator.

---

## 5. Lighting, Materials & Atmosphere

- **Daylight Studio (`S01 – S05`):** Soft high-key overcast architectural illumination (`#EDF1F5` ambient sky/fog), crisp soft contact shadows under the truck and crane base, high-contrast painted industrial red (`#D92B14`) and matte anthracite (`#14182A`).
- **Portal Tunnel (`S04`):** High-contrast emissive dark mode — deep cobalt-blue (`#17307B`) interior walls with glowing cyan-blue edge strips (`#38BDF8`) and a bright vertical white center slit.
- **Day → Golden Hour → Night Cycle (`S06 – S07`):**
  - *Day (`día 0 – 560`):* Cool overcast white-blue sky (`#E8EEF3`).
  - *Golden Hour (`día 560 – 640`):* Warm amber-peach horizon (`#F2B872`) blending into periwinkle zenith (`#5674B9`).
  - *Night (`Nivel 09`):* Deep architectural blueprint navy (`#13205C`), warm emissive window quads (`#F5D27A` / `#FFF4CC`), subtle warm point-light pools along streetlamps, and glowing red wireframe highlight (`#E63218`).
- **Editorial Contrast (`S08 – S09`):** Clean studio lighting on the orange wheel loader over a flat saturated signal-red diagonal stripe (`#DC2614`) juxtaposed against cool desaturated grayscale construction photography.

---

## 6. Color Palette (Raw Sampled vs. Calibrated Web Tokens)

Because the reference video is a camera recording of an LCD monitor under warm room lighting, raw pixel samples carry slight off-axis LCD tint. Both **raw sampled values** (via `ffmpeg` crop/average on `docs/frames/`) and **calibrated sRGB web tokens** are documented below:

| Role | Frame Sampled | Raw Sampled Hex | Calibrated Web Hex | Usage Observed |
| --- | --- | --- | --- | --- |
| **Studio Canvas (Light)** | `frame_002.jpg` | `#B7CFD9` | `#EDF1F5` | Hero, truck studio, coastal daylight sky |
| **Deep Steel Slate** | `frame_007.jpg` | `#14182A` | `#121626` | Spec band, KPI band, primary dark typography |
| **Signal Crane Red** | `frame_036.jpg` | `#C42211` | `#DC2614` | Crane lattice, CTA pills, diagonal wipe, active highlights |
| **Industrial Forge Orange** | `frame_002.jpg` | `#A64A11` | `#F06418` | 3D `I`-beam glyph, truck chevrons, construction shroud, wheel loader |
| **Blueprint Midnight Blue** | `frame_027.jpg` | `#13205C` | `#111E5A` | Night tower sky, illuminated urban backdrop |
| **Portal Cobalt** | `frame_016.jpg` | `#17307B` | `#18348C` | Truck interior neon portal |
| **Golden Sunset Horizon** | `frame_025.jpg` | `#E0B67F` | `#F0BC7A` | Dusk transition at `día 640` |
| **Warm Interior Amber** | `frame_031.jpg` | `#C3A953` | `#E6B84C` | Floorplan wood flooring & illuminated apartment windows |
| **Architectural Cool Gray** | `frame_036.jpg` | `#8CA5C4` | `#D8E0E8` | Editorial split background & grayscale photo tint |

---

## 7. Typography & Editorial Voice

- **Display / Headlines:** Geometric grotesque / condensed industrial sans-serif (all-caps ultra-bold for `NIVEL`, `ESTRUCTURAS DE ACERO`, `TRABAJO PESADO.`, `FLOTA PROPIA. EQUIPOS PROPIOS.`; hollow stroke variant for `HORMIGÓN` in the marquee).
- **Editorial Subheads:** Clean medium-weight grotesque (`De un solar vacío a una torre de 15 plantas.`, `¿Tienes algo pesado que levantar?`) with single-word signal-red emphasis (`estructuras`, `pesado`).
- **Technical / Telemetry / HUD:** Tabular monospace / technical grotesque for `NIVEL 300 / 300 × 150 mm, S355`, `DÍA 079 → 640`, `NIVEL 09`, `SEMANA DE OBRA 10 → 14`, and room area badges (`Salón 49 m²`, `Terraza 22 m²`).
- **Navigation & Micro-copy:** Compact 12–13px sans-serif (`Obras · Maquinaria · Planta · Contacto`), tracked uppercase micro-labels (`GRUPO CONSTRUCTOR`, `DESLIZA PARA LEVANTAR LA I ↓`, `HECHOS PARA EL`).

---

## 8. Audio & Rhythm Notes

- **Track Characteristics:** Continuous energetic background music track (`0.00s – 19.21s`, mean `-16.9 dB`, peak `0.0 dB`) driving the reel's showcase rhythm.
- **Beat / Silence Cue:** Sharp silence drop at `19.213s – 19.605s` (`0.39s`) coincides with the black transition frame at `19.233s` before the closing outro.
- **Web Experience Implication:** In the live Angular web app, scroll drives the visual timeline silently by default (browser autoplay best practices); optional subtle mechanical/ambient audio can be toggleable, while the **HyperFrames deterministic MP4 renders** (`1920×1080 @ 30fps`) can incorporate clean synthesized industrial sound design or remain cleanly synced to the `23.27s` master timeline.

---

## 9. Real-Time Three.js vs. Prerendered HyperFrames MP4 Recommendations

To achieve both **60 FPS interactive scroll responsiveness** on the web and **frame-accurate 1920×1080 @ 30fps deterministic video output** via HyperFrames, we recommend a **hybrid shared-engine architecture** backed by a single deterministic `SceneController(time)` API:

| Sequence | Recommended Web Runtime | HyperFrames Role | Rationale |
| --- | --- | --- | --- |
| **S01 – S02: Crane Rigging & Truck Drop** | **Real-time Three.js** (WebGL canvas + DOM HUD/marquee) | Deterministic `1920×1080` render via shared `SceneController.seek(t)` | Low-poly crisp lattice crane + truck respond instantaneously to bidirectional scroll & pointer parallax. |
| **S03 – S04: Truck Orbit, Highway & Portal** | **Real-time Three.js** | Deterministic render + fallback MP4 loop for non-WebGL / reduced-motion | Smooth 180° door animation and Z-axis portal push are lightweight in WebGL and feel tactile when scrubbed by scroll. |
| **S05 – S06: Coastal Approach & 15-Story Assembly** | **Real-time Three.js** (instanced floor slabs + procedural sky shader) | Deterministic render + exportable showcase reel | Procedural floor stacking (`1..15`) and continuous day→dusk→night sky uniform interpolation are ideal for real-time Three.js `InstancedMesh` + custom sky shader. |
| **S07: Nivel 09 Cutaway Floorplan** | **Real-time Three.js** + DOM floating room badges (projected 3D→2D) | Deterministic render | Interactive drawer slide-out, room-build phases (`Suelos / Tabiquería / Mobiliario`), and clickable CTA (`Sacar la planta →`) require real-time interactivity. |
| **S08 – S09: Diagonal Wipe, Wheel Loader & Fleet Outro** | **DOM/GSAP + Three.js or Prerendered HyperFrames MP4/WebM** | **Primary HyperFrames MP4 composition** (`1920×1080 @ 30fps`) + WebGL fallback video | High-impact editorial motion graphics (diagonal wipe, heavy machinery hero turntable/parallax, typography lockups) benefit from HyperFrames' deterministic video rendering for marketing exports and low-GPU fallback playback. |
| **Master Reel & WebGL Fallback** | **Prerendered HyperFrames MP4** (`prefers-reduced-motion` / no-WebGL fallback) | Full `23.27s` (`698` frames @ `30fps`) master composition | Guarantees zero-blank-screen degradation on devices without WebGL while giving the project a broadcast-ready `1920×1080` showcase MP4. |
