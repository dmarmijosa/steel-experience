import * as THREE from 'three';
import type { MaterialLibrary } from '../materials/index.js';
import { setStrutMatrix } from './geometry-helpers.js';

export interface TowerCraneOptions {
  readonly mastHeight?: number;
  readonly jibLength?: number;
  readonly counterJibLength?: number;
  readonly showRiggingCables?: boolean;
}

export interface TowerCraneState {
  readonly slewAngle: number;       // radians around Y
  readonly trolleyRatio: number;    // 0.15..0.92 along jib
  readonly hookDrop: number;        // meters below jib
  readonly loadHalfWidth?: number;  // spread of 4 rigging cables at load
  readonly showCables?: boolean;
}

export interface TowerCranePrefab {
  readonly group: THREE.Group;
  readonly hookWorldPos: THREE.Vector3;
  update(state: TowerCraneState): void;
  dispose(): void;
}

export function createTowerCrane(
  materials: MaterialLibrary,
  options: TowerCraneOptions = {}
): TowerCranePrefab {
  const mastHeight = options.mastHeight ?? 14;
  const jibLength = options.jibLength ?? 13.5;
  const counterJibLength = options.counterJibLength ?? 4.2;
  const showRiggingCables = options.showRiggingCables ?? true;

  const group = new THREE.Group();
  group.name = 'TowerCrane';

  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const unitStrutGeo = track(new THREE.BoxGeometry(1, 1, 1));

  // --- 1. Lattice Mast (InstancedMesh: 1 draw call) ---
  const mastHalf = 0.58;
  const mastBays = Math.max(6, Math.round(mastHeight / 1.4));
  const bayH = mastHeight / mastBays;
  // 4 corner verticals + per bay (4 horizontals + 4 diagonals)
  const mastStrutCount = 4 + mastBays * 8;
  const mastInstanced = new THREE.InstancedMesh(
    unitStrutGeo,
    materials.craneRed,
    mastStrutCount
  );
  mastInstanced.castShadow = true;
  mastInstanced.receiveShadow = true;

  const corners = [
    [-mastHalf, -mastHalf],
    [mastHalf, -mastHalf],
    [mastHalf, mastHalf],
    [-mastHalf, mastHalf],
  ] as const;

  let mIdx = 0;
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();

  // 4 vertical chords
  for (const [cx, cz] of corners) {
    pA.set(cx, 0, cz);
    pB.set(cx, mastHeight, cz);
    setStrutMatrix(mastInstanced, mIdx++, pA, pB, 0.11);
  }

  // Horizontal rings & X/Z zig-zag diagonals
  for (let b = 0; b < mastBays; b++) {
    const y0 = b * bayH;
    const y1 = (b + 1) * bayH;
    for (let c = 0; c < 4; c++) {
      const [x0, z0] = corners[c];
      const [x1, z1] = corners[(c + 1) % 4];
      pA.set(x0, y1, z0);
      pB.set(x1, y1, z1);
      setStrutMatrix(mastInstanced, mIdx++, pA, pB, 0.065);

      if ((b + c) % 2 === 0) {
        pA.set(x0, y0, z0);
        pB.set(x1, y1, z1);
      } else {
        pA.set(x1, y0, z1);
        pB.set(x0, y1, z0);
      }
      setStrutMatrix(mastInstanced, mIdx++, pA, pB, 0.055);
    }
  }
  mastInstanced.instanceMatrix.needsUpdate = true;
  group.add(mastInstanced);

  // Concrete base plinth
  const baseMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.2, 0.45, 2.2)),
    materials.concreteLight
  );
  baseMesh.position.y = 0.225;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // --- 2. Slewing Upper Assembly ---
  const slewGroup = new THREE.Group();
  slewGroup.position.y = mastHeight;
  group.add(slewGroup);

  // Operator cab
  const cabGeo = track(new THREE.BoxGeometry(1.15, 1.35, 1.15));
  const cabMesh = new THREE.Mesh(cabGeo, materials.steelDark);
  cabMesh.position.set(0.6, 0.65, 0.85);
  cabMesh.castShadow = true;
  slewGroup.add(cabMesh);

  const cabWindow = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 0.72, 1.18)),
    materials.glassDark
  );
  cabWindow.position.set(0.66, 0.78, 0.85);
  slewGroup.add(cabWindow);

  // Triangular Lattice Jib + Counter-Jib + Apex (single InstancedMesh: 1 draw call)
  const jibBays = Math.max(8, Math.round(jibLength / 1.35));
  const jibBayW = jibLength / jibBays;
  const jibH = 1.05;
  const jibHalfZ = 0.52;
  const apexY = 2.65;

  // 3 main chords + jibBays*(3 cross + 2 diag) + counter-jib(6) + apex/pendants(6)
  const jibStrutCount = 3 + jibBays * 5 + 12;
  const jibInstanced = new THREE.InstancedMesh(
    unitStrutGeo,
    materials.craneRed,
    jibStrutCount
  );
  jibInstanced.castShadow = true;

  let jIdx = 0;
  // 3 longitudinal chords spanning from -counterJibLength to +jibLength
  pA.set(-counterJibLength, 0, -jibHalfZ);
  pB.set(jibLength, 0, -jibHalfZ);
  setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.09);

  pA.set(-counterJibLength, 0, jibHalfZ);
  pB.set(jibLength, 0, jibHalfZ);
  setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.09);

  pA.set(-counterJibLength, jibH, 0);
  pB.set(jibLength, jibH, 0);
  setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.09);

  for (let b = 0; b < jibBays; b++) {
    const x0 = b * jibBayW;
    const x1 = (b + 1) * jibBayW;

    // Cross triangle at x1
    pA.set(x1, 0, -jibHalfZ);
    pB.set(x1, 0, jibHalfZ);
    setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.055);

    pA.set(x1, 0, -jibHalfZ);
    pB.set(x1, jibH, 0);
    setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.055);

    pA.set(x1, 0, jibHalfZ);
    pB.set(x1, jibH, 0);
    setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.055);

    // Side diagonals
    pA.set(x0, 0, -jibHalfZ);
    pB.set(x1, jibH, 0);
    setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.05);

    pA.set(x0, 0, jibHalfZ);
    pB.set(x1, jibH, 0);
    setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.05);
  }

  // Apex tower & tension pendants
  const apexPt = new THREE.Vector3(0, apexY, 0);
  pA.set(-0.5, 0, -jibHalfZ);
  setStrutMatrix(jibInstanced, jIdx++, pA, apexPt, 0.085);
  pA.set(-0.5, 0, jibHalfZ);
  setStrutMatrix(jibInstanced, jIdx++, pA, apexPt, 0.085);
  pA.set(0.5, 0, -jibHalfZ);
  setStrutMatrix(jibInstanced, jIdx++, pA, apexPt, 0.085);
  pA.set(0.5, 0, jibHalfZ);
  setStrutMatrix(jibInstanced, jIdx++, pA, apexPt, 0.085);

  // Jib & counter-jib pendants
  pB.set(jibLength * 0.68, jibH, 0);
  setStrutMatrix(jibInstanced, jIdx++, apexPt, pB, 0.055);
  pB.set(-counterJibLength * 0.9, jibH, 0);
  setStrutMatrix(jibInstanced, jIdx++, apexPt, pB, 0.055);

  // Counter-jib cross bracing
  for (let i = 1; i <= 3; i++) {
    const cx = (-counterJibLength * i) / 3;
    pA.set(cx, 0, -jibHalfZ);
    pB.set(cx, jibH, 0);
    setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.05);
    pA.set(cx, 0, jibHalfZ);
    setStrutMatrix(jibInstanced, jIdx++, pA, pB, 0.05);
  }

  jibInstanced.count = jIdx;
  jibInstanced.instanceMatrix.needsUpdate = true;
  slewGroup.add(jibInstanced);

  // Concrete counterweight blocks
  const cwMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.4, 1.0, 1.15)),
    materials.concreteLight
  );
  cwMesh.position.set(-counterJibLength + 0.85, 0.35, 0);
  cwMesh.castShadow = true;
  slewGroup.add(cwMesh);

  // --- 3. Trolley, Twin Hoist Wires, Hook Block & 4 Rigging Cables ---
  const trolleyGroup = new THREE.Group();
  slewGroup.add(trolleyGroup);

  const trolleyBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.9, 0.24, 0.9)),
    materials.steelDark
  );
  trolleyBody.position.y = -0.14;
  trolleyGroup.add(trolleyBody);

  const hookBlock = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.52, 0.28)),
    materials.forgeOrange
  );
  hookBlock.castShadow = true;
  trolleyGroup.add(hookBlock);

  // 2 hoist wires + 4 diagonal rigging cables in a single InstancedMesh (1 draw call)
  const cableInstanced = new THREE.InstancedMesh(
    unitStrutGeo,
    materials.steelCable,
    6
  );
  trolleyGroup.add(cableInstanced);

  const hookWorldPos = new THREE.Vector3();

  const update = (state: TowerCraneState): void => {
    slewGroup.rotation.y = state.slewAngle;
    const trolleyX = THREE.MathUtils.clamp(state.trolleyRatio, 0.12, 0.94) * jibLength;
    trolleyGroup.position.set(trolleyX, 0, 0);

    const drop = Math.max(0.8, state.hookDrop);
    hookBlock.position.set(0, -drop, 0);

    // Twin hoist wires from trolley to hook block
    pA.set(-0.12, -0.2, 0);
    pB.set(-0.12, -drop + 0.24, 0);
    setStrutMatrix(cableInstanced, 0, pA, pB, 0.025);

    pA.set(0.12, -0.2, 0);
    pB.set(0.12, -drop + 0.24, 0);
    setStrutMatrix(cableInstanced, 1, pA, pB, 0.025);

    const cablesActive = (state.showCables ?? showRiggingCables) && (state.loadHalfWidth ?? 0.72) > 0;
    const spread = state.loadHalfWidth ?? 0.72;
    const slingDrop = 1.15;

    if (cablesActive) {
      const hookTip = pA.set(0, -drop - 0.24, 0);
      const slingCorners = [
        [-spread, -drop - 0.24 - slingDrop, -spread],
        [spread, -drop - 0.24 - slingDrop, -spread],
        [spread, -drop - 0.24 - slingDrop, spread],
        [-spread, -drop - 0.24 - slingDrop, spread],
      ] as const;

      for (let i = 0; i < 4; i++) {
        const [sx, sy, sz] = slingCorners[i];
        pB.set(sx, sy, sz);
        setStrutMatrix(cableInstanced, 2 + i, hookTip, pB, 0.022);
      }
      cableInstanced.count = 6;
    } else {
      cableInstanced.count = 2;
    }
    cableInstanced.instanceMatrix.needsUpdate = true;

    group.updateMatrixWorld(true);
    hookBlock.getWorldPosition(hookWorldPos);
  };

  return {
    group,
    hookWorldPos,
    update,
    dispose(): void {
      mastInstanced.dispose();
      jibInstanced.dispose();
      cableInstanced.dispose();
      for (const g of geometries) {
        g.dispose();
      }
    },
  };
}
