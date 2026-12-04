import * as THREE from 'three';
import { clamp, createSeededRandom, easeOutPower3 } from '@steel/motion-engine';
import type { MaterialLibrary } from '../materials/index.js';

export const TOWER_FLOOR_COUNT = 15;
export const TOWER_FLOOR_HEIGHT = 1.02;
export const TOWER_WIDTH = 7.4;
export const TOWER_DEPTH = 5.6;
export const NIVEL_09_INDEX = 8; // 0-based index for Planta 09 (9th floor)

export interface ResidentialTowerState {
  readonly visible: boolean;
  readonly dayProgress: number;       // 0..1 (maps DÍA 0..640 -> 0..15 floors)
  readonly nightWeight: number;       // 0..1 warm window illumination
  readonly nivel09Extracted: number;  // 0..1 hides/opens Floor 09 pocket when > 0.02
}

export interface ResidentialTowerPrefab {
  readonly group: THREE.Group;
  readonly activeTopY: number;
  update(state: ResidentialTowerState): void;
  dispose(): void;
}

/**
 * 15-story Residencial Las Adelfas procedural tower:
 * - InstancedMesh floor slabs, glazed cores, amber accents, and seeded warm night windows
 * - Climbing safety-orange formwork shroud at the active top floor
 * Total draw calls: 5
 */
export function createResidentialTower(
  materials: MaterialLibrary
): ResidentialTowerPrefab {
  const group = new THREE.Group();
  group.name = 'ResidentialTower';

  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // 1. Cantilevered white concrete terrace floor slabs (1 draw call)
  const slabGeo = track(new THREE.BoxGeometry(TOWER_WIDTH + 0.7, 0.24, TOWER_DEPTH + 0.7));
  const slabMesh = new THREE.InstancedMesh(slabGeo, materials.towerConcrete, TOWER_FLOOR_COUNT);
  slabMesh.castShadow = true;
  slabMesh.receiveShadow = true;

  // 2. Dark glazed architectural cores (1 draw call)
  const coreGeo = track(new THREE.BoxGeometry(TOWER_WIDTH - 0.2, TOWER_FLOOR_HEIGHT - 0.22, TOWER_DEPTH - 0.2));
  const coreMesh = new THREE.InstancedMesh(coreGeo, materials.towerGlass, TOWER_FLOOR_COUNT);
  coreMesh.castShadow = true;

  // 3. Warm amber architectural facade fins (1 draw call)
  const accentGeo = track(new THREE.BoxGeometry(1.15, TOWER_FLOOR_HEIGHT - 0.18, TOWER_DEPTH + 0.22));
  const accentMesh = new THREE.InstancedMesh(accentGeo, materials.towerAmberAccent, TOWER_FLOOR_COUNT);

  // 4. Seeded warm night window quads on front (+Z) and side (+/-X) facades (1 draw call)
  const rand = createSeededRandom(202609);
  const windowSlots: {
    floor: number;
    pos: THREE.Vector3;
    rotY: number;
    w: number;
    h: number;
    litThreshold: number;
  }[] = [];

  for (let f = 0; f < TOWER_FLOOR_COUNT; f++) {
    const y = f * TOWER_FLOOR_HEIGHT + TOWER_FLOOR_HEIGHT * 0.52;
    // Front (+Z) 4 window bays
    for (let col = 0; col < 4; col++) {
      if (rand() < 0.58) {
        const x = -2.4 + col * 1.6;
        windowSlots.push({
          floor: f,
          pos: new THREE.Vector3(x, y, TOWER_DEPTH / 2 - 0.06),
          rotY: 0,
          w: 1.15,
          h: 0.52,
          litThreshold: rand() * 0.45,
        });
      }
    }
    // Right (+X) and Left (-X) 2 bays each
    for (const side of [-1, 1]) {
      for (let col = 0; col < 2; col++) {
        if (rand() < 0.52) {
          const z = -1.35 + col * 2.7;
          windowSlots.push({
            floor: f,
            pos: new THREE.Vector3(side * (TOWER_WIDTH / 2 - 0.06), y, z),
            rotY: side > 0 ? Math.PI / 2 : -Math.PI / 2,
            w: 1.45,
            h: 0.52,
            litThreshold: rand() * 0.45,
          });
        }
      }
    }
  }

  const winGeo = track(new THREE.PlaneGeometry(1, 1));
  const winMesh = new THREE.InstancedMesh(
    winGeo,
    materials.towerWindowLit,
    Math.max(1, windowSlots.length)
  );

  // 5. Climbing translucent safety-orange formwork shroud (1 draw call)
  const shroudGeo = track(
    new THREE.BoxGeometry(TOWER_WIDTH + 1.1, TOWER_FLOOR_HEIGHT * 2.1, TOWER_DEPTH + 1.1)
  );
  const shroudMesh = new THREE.Mesh(shroudGeo, materials.towerFormwork);
  shroudMesh.name = 'TowerFormworkShroud';

  group.add(slabMesh, coreMesh, accentMesh, winMesh, shroudMesh);

  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  let activeTopY = 0;

  return {
    group,
    get activeTopY(): number {
      return activeTopY;
    },
    update(state: ResidentialTowerState): void {
      group.visible = state.visible;
      if (!state.visible) {
        return;
      }

      // Map dayProgress [0..0.95] to continuous 0..15 floor stack
      const floatFloors = clamp(state.dayProgress / 0.94, 0, 1) * TOWER_FLOOR_COUNT;
      activeTopY = floatFloors * TOWER_FLOOR_HEIGHT;

      for (let f = 0; f < TOWER_FLOOR_COUNT; f++) {
        const localGrow = easeOutPower3(clamp(floatFloors - f, 0, 1));
        const isExtractedPocket = f === NIVEL_09_INDEX && state.nivel09Extracted > 0.02;

        if (localGrow <= 0.001) {
          mat.makeScale(0, 0, 0);
          slabMesh.setMatrixAt(f, mat);
          coreMesh.setMatrixAt(f, mat);
          accentMesh.setMatrixAt(f, mat);
          continue;
        }

        const baseY = f * TOWER_FLOOR_HEIGHT;

        // Slab
        pos.set(0, baseY + 0.12, 0);
        quat.identity();
        scale.set(localGrow, localGrow, localGrow);
        mat.compose(pos, quat, scale);
        slabMesh.setMatrixAt(f, mat);

        // Core (hidden when Nivel 09 drawer slides out so the cutaway interior is clean)
        if (isExtractedPocket) {
          mat.makeScale(0, 0, 0);
        } else {
          pos.set(0, baseY + TOWER_FLOOR_HEIGHT * 0.54, 0);
          scale.set(1, localGrow, 1);
          mat.compose(pos, quat, scale);
        }
        coreMesh.setMatrixAt(f, mat);

        // Alternating amber architectural fin on left/right facade
        const finSide = f % 2 === 0 ? -1 : 1;
        if (isExtractedPocket) {
          mat.makeScale(0, 0, 0);
        } else {
          pos.set(finSide * (TOWER_WIDTH * 0.3), baseY + TOWER_FLOOR_HEIGHT * 0.54, 0);
          scale.set(1, localGrow, 1);
          mat.compose(pos, quat, scale);
        }
        accentMesh.setMatrixAt(f, mat);
      }

      slabMesh.instanceMatrix.needsUpdate = true;
      coreMesh.instanceMatrix.needsUpdate = true;
      accentMesh.instanceMatrix.needsUpdate = true;

      // Seeded night window lights
      const nightActive = state.nightWeight > 0.05;
      winMesh.visible = nightActive;
      materials.towerWindowLit.opacity = clamp((state.nightWeight - 0.1) * 1.1, 0, 0.95);
      if (nightActive) {
        for (let i = 0; i < windowSlots.length; i++) {
          const slot = windowSlots[i];
          const floorBuilt = floatFloors > slot.floor + 0.9;
          const isExtractedPocket =
            slot.floor === NIVEL_09_INDEX && state.nivel09Extracted > 0.02;
          const lit =
            floorBuilt && !isExtractedPocket && state.nightWeight > slot.litThreshold;

          if (!lit) {
            mat.makeScale(0, 0, 0);
          } else {
            quat.setFromAxisAngle(up, slot.rotY);
            scale.set(slot.w, slot.h, 1);
            mat.compose(slot.pos, quat, scale);
          }
          winMesh.setMatrixAt(i, mat);
        }
        winMesh.instanceMatrix.needsUpdate = true;
      }

      // Climbing orange safety-mesh formwork shroud
      const shroudActive = state.dayProgress > 0.02 && state.dayProgress < 0.96;
      shroudMesh.visible = shroudActive;
      if (shroudActive) {
        const topFloorY = Math.max(TOWER_FLOOR_HEIGHT, activeTopY);
        shroudMesh.position.set(0, topFloorY - TOWER_FLOOR_HEIGHT * 0.4, 0);
        const fadeOut = clamp((0.96 - state.dayProgress) / 0.1, 0, 1);
        materials.towerFormwork.opacity = 0.72 * fadeOut;
      }
    },
    dispose(): void {
      slabMesh.dispose();
      coreMesh.dispose();
      accentMesh.dispose();
      winMesh.dispose();
      for (const g of geometries) {
        g.dispose();
      }
    },
  };
}
