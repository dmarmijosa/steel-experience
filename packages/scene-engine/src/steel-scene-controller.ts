import * as THREE from 'three';
import {
  clamp,
  defaultMotionEngine,
  easeInOutCubic,
  easeOutPower3,
  easeOutPower4,
  inverseLerp,
  lerp,
  type MotionEngine,
  type ScrollState,
} from '@steel/motion-engine';
import type {
  ProjectedAnchor,
  QualityTier,
  SceneController,
  SceneInitOptions,
  SceneStats,
} from './contracts.js';
import { CameraRig } from './camera-rig.js';
import {
  createMaterialLibrary,
  createSkyDome,
  PALETTE,
  type MaterialLibrary,
  type SkyDome,
} from './materials/index.js';
import {
  createCoastalEnv,
  createIBeamModule,
  createNivel09Floorplan,
  createNivelTruck,
  createResidentialTower,
  createTowerCrane,
  createWheelLoader,
  type CoastalEnvPrefab,
  type IBeamModulePrefab,
  type Nivel09FloorplanPrefab,
  type NivelTruckPrefab,
  type ResidentialTowerPrefab,
  type TowerCranePrefab,
  type WheelLoaderPrefab,
} from './prefabs/index.js';

function deriveQualityTier(width: number, requested?: QualityTier): QualityTier {
  if (requested) {
    return requested;
  }
  if (width >= 1440) {
    return 'high';
  }
  if (width >= 768) {
    return 'medium';
  }
  return 'low';
}

export class SteelSceneController implements SceneController {
  private readonly motionEngine: MotionEngine;
  private readonly cameraRig = new CameraRig();

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private fog: THREE.FogExp2 | null = null;

  private materials: MaterialLibrary | null = null;
  private skyDome: SkyDome | null = null;

  // Lights
  private hemiLight: THREE.HemisphereLight | null = null;
  private keyLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private portalLight: THREE.PointLight | null = null;

  // Prefabs
  private heroCrane: TowerCranePrefab | null = null;
  private flankCrane: TowerCranePrefab | null = null;
  private siteCrane: TowerCranePrefab | null = null;
  private ibeam: IBeamModulePrefab | null = null;
  private truck: NivelTruckPrefab | null = null;
  private coastal: CoastalEnvPrefab | null = null;
  private tower: ResidentialTowerPrefab | null = null;
  private floorplan: Nivel09FloorplanPrefab | null = null;
  private wheelLoader: WheelLoaderPrefab | null = null;

  // State
  private width = 1920;
  private height = 1080;
  private quality: QualityTier = 'high';
  private reducedMotion = false;
  private currentState: ScrollState = defaultMotionEngine.evaluateAtTime(0);
  private disposed = false;

  // Scratch vectors/colors (zero per-frame allocations)
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpColor = new THREE.Color();
  private readonly daySunColor = new THREE.Color(0xffffff);
  private readonly duskSunColor = new THREE.Color(0xffbe7b);
  private readonly nightSunColor = new THREE.Color(0x5276c4);
  private readonly portalBgColor = new THREE.Color(PALETTE.portalCobalt);

  constructor(motionEngine: MotionEngine = defaultMotionEngine) {
    this.motionEngine = motionEngine;
  }

  async initialize(
    canvas: HTMLCanvasElement,
    options: SceneInitOptions
  ): Promise<void> {
    if (this.renderer) {
      this.dispose();
    }
    this.disposed = false;
    this.width = Math.max(1, options.width);
    this.height = Math.max(1, options.height);
    this.quality = deriveQualityTier(this.width, options.quality);
    this.reducedMotion = options.reducedMotion ?? false;

    const maxDpr =
      this.quality === 'high' ? 2.0 : this.quality === 'medium' ? 1.5 : 1.25;
    const defaultDpr =
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const dpr = Math.min(options.dpr ?? defaultDpr, maxDpr);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: options.antialias ?? true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: options.preserveDrawingBuffer ?? false,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(this.width, this.height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = this.quality !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(PALETTE.skyDay);
    const fog = new THREE.FogExp2(PALETTE.skyDay, 0.011);
    scene.fog = fog;
    this.scene = scene;
    this.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      40,
      this.width / this.height,
      0.1,
      400
    );
    this.camera = camera;
    this.cameraRig.setViewportWidth(this.width);

    // Materials & Sky Dome
    const materials = createMaterialLibrary();
    this.materials = materials;
    const skyDome = createSkyDome(240);
    this.skyDome = skyDome;
    scene.add(skyDome.mesh);

    // Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf6f9fc, 0x8d99ae, 1.15);
    scene.add(hemiLight);
    this.hemiLight = hemiLight;

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(14, 24, 16);
    if (this.quality !== 'low') {
      keyLight.castShadow = true;
      const mapSize = this.quality === 'high' ? 1024 : 512;
      keyLight.shadow.mapSize.set(mapSize, mapSize);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 90;
      const d = 22;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);
    this.keyLight = keyLight;

    const fillLight = new THREE.DirectionalLight(0x9fb8e8, 0.45);
    fillLight.position.set(-16, 10, -10);
    scene.add(fillLight);
    this.fillLight = fillLight;

    const portalLight = new THREE.PointLight(PALETTE.portalCyan, 0, 14);
    portalLight.position.set(0, 2.24, -1.2);
    scene.add(portalLight);
    this.portalLight = portalLight;

    // Prefabs
    this.heroCrane = createTowerCrane(materials, {
      mastHeight: 9.2,
      jibLength: 12.2,
      counterJibLength: 3.6,
      showRiggingCables: true,
    });
    this.heroCrane.group.position.set(-5.8, -0.4, 0);
    scene.add(this.heroCrane.group);

    this.flankCrane = createTowerCrane(materials, {
      mastHeight: 11.5,
      jibLength: 10.0,
      counterJibLength: 3.2,
      showRiggingCables: false,
    });
    this.flankCrane.group.position.set(6.4, -0.4, -4.5);
    scene.add(this.flankCrane.group);

    this.siteCrane = createTowerCrane(materials, {
      mastHeight: 17.6,
      jibLength: 14.5,
      counterJibLength: 4.5,
      showRiggingCables: false,
    });
    this.siteCrane.group.position.set(-7.2, 0, -16.8);
    scene.add(this.siteCrane.group);

    this.ibeam = createIBeamModule(materials);
    scene.add(this.ibeam.group);

    this.truck = createNivelTruck(materials);
    scene.add(this.truck.group);

    this.coastal = createCoastalEnv(materials, this.quality);
    scene.add(this.coastal.group);

    this.tower = createResidentialTower(materials);
    this.tower.group.position.set(0, 0, -16);
    scene.add(this.tower.group);

    this.floorplan = createNivel09Floorplan(materials);
    this.floorplan.group.position.x = 0;
    this.floorplan.group.position.z = -16;
    scene.add(this.floorplan.group);

    this.wheelLoader = createWheelLoader(materials);
    scene.add(this.wheelLoader.group);

    // Initialize deterministically at t = 0
    this.seek(0);
  }

  seek(time: number): void {
    if (this.disposed || !this.scene || !this.camera) {
      return;
    }

    const state = this.motionEngine.evaluateAtTime(time);
    this.currentState = state;
    const p = state.progress;
    const { skyPhase, telemetry } = state;

    // --- 1. Sky Dome, Fog & Lighting Interpolation ---
    if (this.skyDome && this.fog && this.hemiLight && this.keyLight && this.fillLight) {
      this.skyDome.update(skyPhase);
      this.skyDome.getHorizonColor(skyPhase, this.tmpColor);

      // Blend horizon slightly toward portal cobalt at S04 peak inside tunnel
      const inPortal =
        p >= 0.415 && p < 0.445
          ? easeInOutCubic(inverseLerp(0.415, 0.436, p)) *
            (1 - inverseLerp(0.436, 0.445, p))
          : 0;

      if (inPortal > 0.01) {
        this.tmpColor.lerp(this.portalBgColor, inPortal * 0.85);
      }

      this.fog.color.copy(this.tmpColor);
      this.scene.background = this.tmpColor;

      // Fog density adapts cleanly per scene (lighter in studio, lush coastal haze in S05-S07)
      const isCoastal = p >= 0.345 && p < 0.855;
      this.fog.density = isCoastal
        ? lerp(0.014, 0.0085, skyPhase.nightWeight)
        : 0.006;

      // Key light color & intensity: Day -> Golden Dusk -> Architectural Night
      this.keyLight.color
        .copy(this.daySunColor)
        .lerp(this.duskSunColor, skyPhase.duskWeight)
        .lerp(this.nightSunColor, skyPhase.nightWeight);
      this.keyLight.intensity =
        1.55 * skyPhase.dayWeight +
        1.35 * skyPhase.duskWeight +
        0.52 * skyPhase.nightWeight;

      this.keyLight.position.set(
        lerp(14, -18, skyPhase.duskWeight),
        lerp(24, 9, skyPhase.duskWeight),
        lerp(16, -12, skyPhase.duskWeight)
      );

      this.hemiLight.intensity =
        1.15 * skyPhase.dayWeight +
        0.85 * skyPhase.duskWeight +
        0.48 * skyPhase.nightWeight;

      this.fillLight.intensity =
        0.45 * skyPhase.dayWeight +
        0.55 * skyPhase.duskWeight +
        0.65 * skyPhase.nightWeight;

      if (this.portalLight) {
        this.portalLight.intensity = p >= 0.37 && p < 0.445 ? 4.2 : 0;
      }
    }

    // --- 2. S01-S02: Hero Crane, Flank Crane & Suspended I-Beam Module ---
    const showHeroRig = p < 0.275;
    if (this.heroCrane && this.ibeam) {
      this.heroCrane.group.visible = showHeroRig;
      if (showHeroRig) {
        // S01 (0..0.115): suspended at hero center, begins dropping at 0.075
        // S02 (0.115..0.235): drops cleanly onto truck bed; cables retract after 0.195
        const dropT = easeInOutCubic(inverseLerp(0.065, 0.195, p));
        const retractT = easeOutPower3(inverseLerp(0.195, 0.235, p));
        const driftLeft = easeInOutCubic(inverseLerp(0.235, 0.275, p));

        this.heroCrane.group.position.set(-5.8 - driftLeft * 6.5, -0.4, 0);

        const hookDrop = lerp(2.85, 5.1, dropT) - retractT * 2.4;
        const cablesVisible = retractT < 0.15;

        this.heroCrane.update({
          slewAngle: 0,
          trolleyRatio: 0.475, // centers trolley over X = 0
          hookDrop,
          loadHalfWidth: 0.72,
          showCables: cablesVisible,
        });

        // I-beam module hangs beneath hook until seated on truck bed
        const seatedY = 2.45;
        const blockY =
          retractT > 0.01
            ? seatedY
            : Math.max(seatedY, this.heroCrane.hookWorldPos.y - 1.95);
        const sway =
          this.reducedMotion || dropT > 0.85
            ? 0
            : Math.sin(state.time * 1.8) * 0.035 * (1 - dropT);

        this.ibeam.update({
          position: this.tmpVec.set(0, blockY, 0),
          rotationY: 0,
          swayAngle: sway,
          emissiveIntensity: 1.55 - retractT * 0.4,
          visible: p < 0.215,
        });
      } else {
        this.ibeam.update({
          position: this.tmpVec.set(0, 0, 0),
          rotationY: 0,
          swayAngle: 0,
          emissiveIntensity: 0,
          visible: false,
        });
      }
    }

    if (this.flankCrane) {
      const showFlank = p >= 0.105 && p < 0.285;
      this.flankCrane.group.visible = showFlank;
      if (showFlank) {
        const enterT = easeOutPower3(inverseLerp(0.105, 0.145, p));
        const exitT = easeInOutCubic(inverseLerp(0.235, 0.285, p));
        this.flankCrane.group.position.set(
          lerp(11.0, 6.2, enterT) - exitT * 14.0,
          -0.4,
          -4.5
        );
        this.flankCrane.update({
          slewAngle: -Math.PI * 0.72,
          trolleyRatio: 0.35,
          hookDrop: 2.2,
          showCables: false,
        });
      }
    }

    // --- 3. S02-S04 & S09: NIVEL Heavy Transport Truck ---
    if (this.truck) {
      const inTruckMain = p >= 0.105 && p < 0.445;
      const inTruckOutro = p >= 0.955;

      if (inTruckMain) {
        // S02: front faces +Z camera (rotationY = -Math.PI/2)
        // S03: rotates 90 deg to right-facing side profile (rotationY = 0)
        // S04: rotates another 90 deg so rear doors face +Z camera (rotationY = +Math.PI/2)
        const s03Turn = easeInOutCubic(inverseLerp(0.22, 0.28, p));
        const s04Turn = easeInOutCubic(inverseLerp(0.34, 0.38, p));
        const rotY = -Math.PI / 2 + s03Turn * (Math.PI / 2) + s04Turn * (Math.PI / 2);

        const enterY = lerp(-2.2, 0, easeOutPower3(inverseLerp(0.105, 0.14, p)));
        const doorOpen = easeOutPower4(inverseLerp(0.372, 0.405, p));
        const portalGlow = inverseLerp(0.37, 0.41, p);

        this.truck.update({
          position: this.tmpVec.set(0, enterY, 0),
          rotationY: rotY,
          doorOpenProgress: doorOpen,
          portalGlow,
          visible: true,
        });
      } else if (inTruckOutro) {
        // S09: Hero close-up 3/4 front-side framing
        this.truck.update({
          position: this.tmpVec.set(0, 0, 0),
          rotationY: -0.48,
          doorOpenProgress: 0,
          portalGlow: 0,
          visible: true,
        });
      } else {
        this.truck.update({
          position: this.tmpVec.set(0, 0, 0),
          rotationY: 0,
          doorOpenProgress: 0,
          portalGlow: 0,
          visible: false,
        });
      }
    }

    // --- 4. S04-S07: Coastal Highway, Palms, Streetlamps & City Massing ---
    if (this.coastal) {
      const showCoastal = p >= 0.345 && p < 0.855;
      const showPalms = p >= 0.44 && p < 0.855;
      // Deterministic road scroll during S04 highway chase
      const roadScroll = p < 0.44 ? -(state.time * 1.35) : 0;

      this.coastal.update({
        visible: showCoastal,
        showPalmsAndCity: showPalms,
        roadScrollOffset: roadScroll,
        nightWeight: skyPhase.nightWeight,
      });
    }

    // --- 5. S05-S07: 15-Story Residential Tower, Site Crane & Nivel 09 Cutaway ---
    const showSite = p >= 0.44 && p < 0.855;
    if (this.tower) {
      this.tower.update({
        visible: showSite && p >= 0.51,
        dayProgress: telemetry.dayProgress,
        nightWeight: skyPhase.nightWeight,
        nivel09Extracted: telemetry.floorplan.extracted,
      });
    }

    if (this.siteCrane) {
      // Site crane stands in S05-S06, retracts smoothly as tower tops out near DÍA 640
      const craneRetract = easeInOutCubic(inverseLerp(0.655, 0.695, p));
      const craneVisible = showSite && craneRetract < 0.99;
      this.siteCrane.group.visible = craneVisible;
      if (craneVisible) {
        this.siteCrane.group.position.set(
          -7.2 - craneRetract * 5.0,
          -craneRetract * 4.5,
          -16.8
        );
        const slew = -0.35 + Math.sin(telemetry.dayProgress * Math.PI * 2.5) * 0.48;
        const topY = this.tower ? this.tower.activeTopY : 0;
        const hookDrop = clamp(16.2 - topY, 1.4, 13.5);
        this.siteCrane.update({
          slewAngle: slew,
          trolleyRatio: 0.52 + Math.cos(telemetry.dayProgress * Math.PI * 2) * 0.16,
          hookDrop,
          showCables: false,
        });
      }
    }

    if (this.floorplan) {
      const inS07 = p >= 0.69 && p < 0.855;
      const highlightIn = easeOutPower3(inverseLerp(0.695, 0.725, p));
      const highlightOut = 1 - inverseLerp(0.775, 0.815, p);
      this.floorplan.update({
        visible: inS07,
        highlightIntensity: highlightIn * highlightOut,
        stage: telemetry.floorplan,
      });
    }

    // --- 6. S08: Articulated NIVEL Wheel Loader ---
    if (this.wheelLoader) {
      const inS08 = p >= 0.855 && p < 0.955;
      const s08T = inverseLerp(0.855, 0.955, p);
      this.wheelLoader.update({
        visible: inS08,
        position: this.tmpVec.set(lerp(-0.9, 0.4, s08T), 0, 0),
        rotationY: lerp(-0.55, -0.32, s08T),
        bucketLift: easeInOutCubic(s08T) * 0.35,
      });
    }

    // --- 7. Camera Rig & World Matrices ---
    this.cameraRig.apply(this.camera, p, state.time, this.reducedMotion);
    this.scene.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);
  }

  resize(width: number, height: number, dpr?: number): void {
    if (this.disposed) {
      return;
    }
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.cameraRig.setViewportWidth(this.width);

    if (this.camera) {
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
    }

    if (this.renderer) {
      if (dpr !== undefined) {
        const maxDpr =
          this.quality === 'high' ? 2.0 : this.quality === 'medium' ? 1.5 : 1.25;
        this.renderer.setPixelRatio(Math.min(dpr, maxDpr));
      }
      this.renderer.setSize(this.width, this.height, false);
    }

    // Re-apply responsive FOV deterministically
    this.seek(this.currentState.time);
  }

  render(): void {
    if (this.disposed || !this.renderer || !this.scene || !this.camera) {
      return;
    }
    this.renderer.render(this.scene, this.camera);
  }

  setPointerParallax(nx: number, ny: number): void {
    this.cameraRig.setPointerParallax(nx, ny);
  }

  getProjectedAnchors(): readonly ProjectedAnchor[] {
    if (!this.floorplan || !this.camera) {
      return [];
    }

    const { activeScene, telemetry } = this.currentState;
    const ext = telemetry.floorplan.extracted;
    const opacity =
      activeScene === 'S07' ? clamp(inverseLerp(0.65, 0.9, ext), 0, 1) : 0;

    return this.floorplan.anchors.map((anchor) => {
      anchor.object.getWorldPosition(this.tmpVec);
      this.tmpVec.project(this.camera!);

      const inFront = this.tmpVec.z >= -1 && this.tmpVec.z <= 1;
      const x = (this.tmpVec.x * 0.5 + 0.5) * this.width;
      const y = (-this.tmpVec.y * 0.5 + 0.5) * this.height;

      return {
        id: anchor.id,
        label: anchor.label,
        x,
        y,
        visible: activeScene === 'S07' && ext > 0.65 && inFront,
        opacity,
      };
    });
  }

  getStats(): SceneStats {
    const info = this.renderer?.info.render;
    return {
      drawCalls: info?.calls ?? 0,
      triangles: info?.triangles ?? 0,
      activeScene: this.currentState.activeScene,
      quality: this.quality,
    };
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;

    this.heroCrane?.dispose();
    this.flankCrane?.dispose();
    this.siteCrane?.dispose();
    this.ibeam?.dispose();
    this.truck?.dispose();
    this.coastal?.dispose();
    this.tower?.dispose();
    this.floorplan?.dispose();
    this.wheelLoader?.dispose();
    this.skyDome?.dispose();
    this.materials?.dispose();

    this.keyLight?.shadow.map?.dispose();
    this.scene?.clear();

    if (this.renderer) {
      this.renderer.renderLists.dispose();
      this.renderer.dispose();
    }

    this.heroCrane = null;
    this.flankCrane = null;
    this.siteCrane = null;
    this.ibeam = null;
    this.truck = null;
    this.coastal = null;
    this.tower = null;
    this.floorplan = null;
    this.wheelLoader = null;
    this.skyDome = null;
    this.materials = null;
    this.hemiLight = null;
    this.keyLight = null;
    this.fillLight = null;
    this.portalLight = null;
    this.fog = null;
    this.camera = null;
    this.scene = null;
    this.renderer = null;
  }
}

export function createSteelSceneController(
  motionEngine: MotionEngine = defaultMotionEngine
): SceneController {
  return new SteelSceneController(motionEngine);
}
