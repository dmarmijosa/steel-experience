import * as THREE from 'three';
import { PALETTE } from './palette.js';

function createCanvas2D(
  width: number,
  height: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }
  return { canvas, ctx };
}

function buildTruckSideTexture(): THREE.CanvasTexture | null {
  const surface = createCanvas2D(1024, 384);
  if (!surface) {
    return null;
  }
  const { canvas, ctx } = surface;

  // Matte corrugated anthracite black base
  ctx.fillStyle = '#141826';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical corrugation ribs
  for (let x = 0; x < canvas.width; x += 16) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(x, 0, 5, canvas.height);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(x + 8, 0, 4, canvas.height);
  }

  // Bold diagonal forge-orange chevron band on front/right side
  ctx.fillStyle = '#F06418';
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(800, 0);
  ctx.lineTo(710, canvas.height);
  ctx.lineTo(550, canvas.height);
  ctx.closePath();
  ctx.fill();

  // Secondary thin signal-red accent stripe
  ctx.fillStyle = '#DC2614';
  ctx.beginPath();
  ctx.moveTo(818, 0);
  ctx.lineTo(848, 0);
  ctx.lineTo(758, canvas.height);
  ctx.lineTo(728, canvas.height);
  ctx.closePath();
  ctx.fill();

  // NIVEL GRUPO CONSTRUCTOR wordmark on dark side
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 112px "Space Grotesk", "Inter", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 76, 170);

  // Orange I-beam glyph
  ctx.fillStyle = '#F06418';
  ctx.fillRect(178, 122, 48, 14);
  ctx.fillRect(195, 136, 14, 68);
  ctx.fillRect(178, 204, 48, 14);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('VEL', 240, 170);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.fillText('GRUPO CONSTRUCTOR', 80, 254);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function buildTruckRearDoorTexture(side: 'left' | 'right'): THREE.CanvasTexture | null {
  const surface = createCanvas2D(512, 512);
  if (!surface) {
    return null;
  }
  const { canvas, ctx } = surface;

  // Dark corrugated steel door panel
  ctx.fillStyle = '#141826';
  ctx.fillRect(0, 0, 512, 512);

  // Panel border & locking bar hints
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 488);

  // Split I-beam emblem centered on the meeting seam
  ctx.fillStyle = '#DC2614';
  if (side === 'left') {
    // Right edge of left door forms left half of I-beam
    ctx.fillRect(352, 110, 160, 48);
    ctx.fillRect(442, 158, 70, 196);
    ctx.fillRect(352, 354, 160, 48);

    // Forge-orange inner highlight
    ctx.fillStyle = '#F06418';
    ctx.fillRect(366, 122, 146, 24);
    ctx.fillRect(458, 146, 54, 220);
    ctx.fillRect(366, 366, 146, 24);

    // Container stencil
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText('NIVEL 300', 44, 68);
  } else {
    // Left edge of right door forms right half of I-beam
    ctx.fillRect(0, 110, 160, 48);
    ctx.fillRect(0, 158, 70, 196);
    ctx.fillRect(0, 354, 160, 48);

    ctx.fillStyle = '#F06418';
    ctx.fillRect(0, 122, 146, 24);
    ctx.fillRect(0, 146, 54, 220);
    ctx.fillRect(0, 366, 146, 24);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText('22G1', 392, 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function buildRoadTexture(): THREE.CanvasTexture | null {
  const surface = createCanvas2D(512, 512);
  if (!surface) {
    return null;
  }
  const { canvas, ctx } = surface;

  // Slate asphalt base
  ctx.fillStyle = '#3A4252';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle shoulder lines
  ctx.fillStyle = 'rgba(237, 241, 245, 0.45)';
  ctx.fillRect(28, 0, 6, 512);
  ctx.fillRect(478, 0, 6, 512);

  // Crisp dashed white centerline
  ctx.fillStyle = '#EDF1F5';
  for (let y = 24; y < 512; y += 128) {
    ctx.fillRect(250, y, 12, 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 26);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export interface MaterialLibrary {
  readonly craneRed: THREE.MeshStandardMaterial;
  readonly steelDark: THREE.MeshStandardMaterial;
  readonly steelMid: THREE.MeshStandardMaterial;
  readonly steelCable: THREE.MeshStandardMaterial;
  readonly concreteLight: THREE.MeshStandardMaterial;
  readonly forgeOrange: THREE.MeshStandardMaterial;
  readonly forgeOrangeEmissive: THREE.MeshStandardMaterial;
  readonly cabMetallic: THREE.MeshStandardMaterial;
  readonly glassDark: THREE.MeshStandardMaterial;
  readonly tireRubber: THREE.MeshStandardMaterial;
  readonly truckBody: THREE.MeshStandardMaterial;
  readonly truckSideLivery: THREE.MeshStandardMaterial;
  readonly truckRearLeft: THREE.MeshStandardMaterial;
  readonly truckRearRight: THREE.MeshStandardMaterial;
  readonly portalWall: THREE.MeshBasicMaterial;
  readonly portalCyanGlow: THREE.MeshBasicMaterial;
  readonly portalWhiteSlit: THREE.MeshBasicMaterial;
  readonly asphaltRoad: THREE.MeshStandardMaterial;
  readonly coastalGround: THREE.MeshStandardMaterial;
  readonly palmTrunk: THREE.MeshStandardMaterial;
  readonly palmFrond: THREE.MeshStandardMaterial;
  readonly lampPole: THREE.MeshStandardMaterial;
  readonly lampBulb: THREE.MeshStandardMaterial;
  readonly cityMassing: THREE.MeshStandardMaterial;
  readonly towerConcrete: THREE.MeshStandardMaterial;
  readonly towerGlass: THREE.MeshStandardMaterial;
  readonly towerAmberAccent: THREE.MeshStandardMaterial;
  readonly towerFormwork: THREE.MeshStandardMaterial;
  readonly towerWindowLit: THREE.MeshBasicMaterial;
  readonly floorplanWood: THREE.MeshStandardMaterial;
  readonly floorplanTerrace: THREE.MeshStandardMaterial;
  readonly floorplanWall: THREE.MeshStandardMaterial;
  readonly floorplanSofaRed: THREE.MeshStandardMaterial;
  readonly floorplanFurnitureDark: THREE.MeshStandardMaterial;
  readonly floorplanWireRed: THREE.LineBasicMaterial;
  readonly loaderOrange: THREE.MeshStandardMaterial;
  readonly loaderBlack: THREE.MeshStandardMaterial;
  dispose(): void;
}

export function createMaterialLibrary(): MaterialLibrary {
  const textures: THREE.Texture[] = [];
  const registerTex = (tex: THREE.CanvasTexture | null): THREE.CanvasTexture | undefined => {
    if (tex) {
      textures.push(tex);
      return tex;
    }
    return undefined;
  };

  const truckSideTex = registerTex(buildTruckSideTexture());
  const rearLeftTex = registerTex(buildTruckRearDoorTexture('left'));
  const rearRightTex = registerTex(buildTruckRearDoorTexture('right'));
  const roadTex = registerTex(buildRoadTexture());

  const materials: MaterialLibrary = {
    craneRed: new THREE.MeshStandardMaterial({
      color: PALETTE.signalRed,
      roughness: 0.42,
      metalness: 0.35,
    }),
    steelDark: new THREE.MeshStandardMaterial({
      color: PALETTE.steel900,
      roughness: 0.48,
      metalness: 0.65,
    }),
    steelMid: new THREE.MeshStandardMaterial({
      color: PALETTE.steel800,
      roughness: 0.45,
      metalness: 0.55,
    }),
    steelCable: new THREE.MeshStandardMaterial({
      color: 0x2d3548,
      roughness: 0.35,
      metalness: 0.8,
    }),
    concreteLight: new THREE.MeshStandardMaterial({
      color: PALETTE.steel200,
      roughness: 0.85,
      metalness: 0.05,
    }),
    forgeOrange: new THREE.MeshStandardMaterial({
      color: PALETTE.forgeOrange,
      roughness: 0.38,
      metalness: 0.25,
    }),
    forgeOrangeEmissive: new THREE.MeshStandardMaterial({
      color: PALETTE.forgeOrange,
      emissive: new THREE.Color(PALETTE.forgeOrange),
      emissiveIntensity: 1.45,
      roughness: 0.25,
      metalness: 0.2,
    }),
    cabMetallic: new THREE.MeshStandardMaterial({
      color: PALETTE.cabSilver,
      roughness: 0.28,
      metalness: 0.72,
    }),
    glassDark: new THREE.MeshStandardMaterial({
      color: PALETTE.glassDark,
      roughness: 0.14,
      metalness: 0.82,
    }),
    tireRubber: new THREE.MeshStandardMaterial({
      color: PALETTE.tireRubber,
      roughness: 0.9,
      metalness: 0.05,
    }),
    truckBody: new THREE.MeshStandardMaterial({
      color: PALETTE.steel900,
      roughness: 0.52,
      metalness: 0.45,
    }),
    truckSideLivery: new THREE.MeshStandardMaterial({
      color: PALETTE.white,
      map: truckSideTex ?? null,
      roughness: 0.46,
      metalness: 0.3,
    }),
    truckRearLeft: new THREE.MeshStandardMaterial({
      color: PALETTE.white,
      map: rearLeftTex ?? null,
      roughness: 0.48,
      metalness: 0.32,
    }),
    truckRearRight: new THREE.MeshStandardMaterial({
      color: PALETTE.white,
      map: rearRightTex ?? null,
      roughness: 0.48,
      metalness: 0.32,
    }),
    portalWall: new THREE.MeshBasicMaterial({
      color: PALETTE.portalCobalt,
      side: THREE.DoubleSide,
    }),
    portalCyanGlow: new THREE.MeshBasicMaterial({
      color: PALETTE.portalCyan,
    }),
    portalWhiteSlit: new THREE.MeshBasicMaterial({
      color: PALETTE.white,
    }),
    asphaltRoad: new THREE.MeshStandardMaterial({
      color: roadTex ? PALETTE.white : PALETTE.asphalt,
      map: roadTex ?? null,
      roughness: 0.88,
      metalness: 0.06,
    }),
    coastalGround: new THREE.MeshStandardMaterial({
      color: PALETTE.steel100,
      roughness: 0.92,
      metalness: 0.02,
    }),
    palmTrunk: new THREE.MeshStandardMaterial({
      color: PALETTE.palmTrunk,
      roughness: 0.9,
      metalness: 0.02,
    }),
    palmFrond: new THREE.MeshStandardMaterial({
      color: PALETTE.palmFrond,
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    lampPole: new THREE.MeshStandardMaterial({
      color: PALETTE.steel600,
      roughness: 0.5,
      metalness: 0.6,
    }),
    lampBulb: new THREE.MeshStandardMaterial({
      color: PALETTE.windowCream,
      emissive: new THREE.Color(PALETTE.windowWarm),
      emissiveIntensity: 0.0,
      roughness: 0.2,
      metalness: 0.0,
    }),
    cityMassing: new THREE.MeshStandardMaterial({
      color: PALETTE.white,
      roughness: 0.75,
      metalness: 0.05,
      transparent: true,
      opacity: 0.78,
    }),
    towerConcrete: new THREE.MeshStandardMaterial({
      color: PALETTE.steel100,
      roughness: 0.78,
      metalness: 0.06,
    }),
    towerGlass: new THREE.MeshStandardMaterial({
      color: PALETTE.steel800,
      roughness: 0.18,
      metalness: 0.78,
    }),
    towerAmberAccent: new THREE.MeshStandardMaterial({
      color: PALETTE.interiorAmber,
      roughness: 0.48,
      metalness: 0.15,
    }),
    towerFormwork: new THREE.MeshStandardMaterial({
      color: PALETTE.forgeOrange,
      emissive: new THREE.Color(PALETTE.forgeOrange),
      emissiveIntensity: 0.25,
      roughness: 0.55,
      metalness: 0.1,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
    }),
    towerWindowLit: new THREE.MeshBasicMaterial({
      color: PALETTE.windowWarm,
      transparent: true,
      opacity: 0.0,
    }),
    floorplanWood: new THREE.MeshStandardMaterial({
      color: PALETTE.interiorAmber,
      roughness: 0.62,
      metalness: 0.05,
    }),
    floorplanTerrace: new THREE.MeshStandardMaterial({
      color: PALETTE.terraceTile,
      roughness: 0.8,
      metalness: 0.04,
    }),
    floorplanWall: new THREE.MeshStandardMaterial({
      color: PALETTE.white,
      roughness: 0.76,
      metalness: 0.04,
    }),
    floorplanSofaRed: new THREE.MeshStandardMaterial({
      color: PALETTE.signalRed,
      roughness: 0.75,
      metalness: 0.05,
    }),
    floorplanFurnitureDark: new THREE.MeshStandardMaterial({
      color: PALETTE.steel800,
      roughness: 0.6,
      metalness: 0.18,
    }),
    floorplanWireRed: new THREE.LineBasicMaterial({
      color: PALETTE.signalRed,
      transparent: true,
      opacity: 0.0,
    }),
    loaderOrange: new THREE.MeshStandardMaterial({
      color: PALETTE.forgeOrange,
      roughness: 0.34,
      metalness: 0.32,
    }),
    loaderBlack: new THREE.MeshStandardMaterial({
      color: PALETTE.steel900,
      roughness: 0.48,
      metalness: 0.55,
    }),
    dispose(): void {
      for (const tex of textures) {
        tex.dispose();
      }
      for (const [key, value] of Object.entries(materials)) {
        if (key === 'dispose') {
          continue;
        }
        if (value instanceof THREE.Material) {
          value.dispose();
        }
      }
    },
  };

  return materials;
}
