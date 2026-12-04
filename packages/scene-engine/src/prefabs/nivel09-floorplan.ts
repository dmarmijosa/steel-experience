import * as THREE from 'three';
import { clamp } from '@steel/motion-engine';
import type { FloorplanStageState } from '@steel/motion-engine';
import type { RoomAnchorId } from '../contracts.js';
import type { MaterialLibrary } from '../materials/index.js';
import { setBoxInstance } from './geometry-helpers.js';
import {
  NIVEL_09_INDEX,
  TOWER_DEPTH,
  TOWER_FLOOR_HEIGHT,
  TOWER_WIDTH,
} from './residential-tower.js';

export interface RoomAnchorNode {
  readonly id: RoomAnchorId;
  readonly label: string;
  readonly object: THREE.Object3D;
}

export interface Nivel09FloorplanState {
  readonly visible: boolean;
  readonly highlightIntensity: number; // 0..1 red wireframe outline opacity
  readonly stage: FloorplanStageState;
}

export interface Nivel09FloorplanPrefab {
  readonly group: THREE.Group;
  readonly anchors: readonly RoomAnchorNode[];
  update(state: Nivel09FloorplanState): void;
  dispose(): void;
}

const EXTRACT_DISTANCE_Z = 6.8;

/**
 * Extractable Floor 09 cutaway apartment inside Residencial Las Adelfas:
 * - Glowing #DC2614 red wireframe perimeter highlight
 * - Smooth Z-axis drawer extraction
 * - Progressive build-out: Suelos -> Tabiquería -> Mobiliario
 * - 4 world-space room anchors (salon, dormitorio, cocina, terraza)
 */
export function createNivel09Floorplan(
  materials: MaterialLibrary
): Nivel09FloorplanPrefab {
  const group = new THREE.Group();
  group.name = 'Nivel09Floorplan';
  group.position.set(0, NIVEL_09_INDEX * TOWER_FLOOR_HEIGHT, 0);

  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // --- 1. Glowing Red Wireframe Highlight on Floor 09 Perimeter ---
  const wireSource = track(
    new THREE.BoxGeometry(TOWER_WIDTH + 0.95, TOWER_FLOOR_HEIGHT + 0.08, TOWER_DEPTH + 0.95)
  );
  const wireEdges = track(new THREE.EdgesGeometry(wireSource));
  const wireHighlight = new THREE.LineSegments(wireEdges, materials.floorplanWireRed);
  wireHighlight.position.y = TOWER_FLOOR_HEIGHT * 0.5;
  group.add(wireHighlight);

  // --- 2. Extractable Drawer Group (slides along +Z) ---
  const drawerGroup = new THREE.Group();
  drawerGroup.name = 'Nivel09Drawer';
  group.add(drawerGroup);

  const unitBox = track(new THREE.BoxGeometry(1, 1, 1));

  // Base structural floorplate slab (always visible once drawer starts extracting)
  const basePlate = new THREE.Mesh(
    track(new THREE.BoxGeometry(TOWER_WIDTH + 0.6, 0.16, TOWER_DEPTH + 0.6)),
    materials.towerConcrete
  );
  basePlate.position.y = 0.08;
  drawerGroup.add(basePlate);

  // Stage 1: Suelos (warm amber wood interior + cool tiled front terrace)
  const suelosGroup = new THREE.Group();
  const woodFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(TOWER_WIDTH - 0.1, 0.06, TOWER_DEPTH - 1.35)),
    materials.floorplanWood
  );
  woodFloor.position.set(0, 0.19, -0.65);
  suelosGroup.add(woodFloor);

  const terraceFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(TOWER_WIDTH + 0.45, 0.06, 1.55)),
    materials.floorplanTerrace
  );
  terraceFloor.position.set(0, 0.19, TOWER_DEPTH / 2 - 0.55);
  suelosGroup.add(terraceFloor);
  drawerGroup.add(suelosGroup);

  // Stage 2: Tabiquería (white architectural partition walls in 1 InstancedMesh)
  const wallSpecs: readonly [number, number, number, number, number, number][] = [
    // [x, y, z, sx, sy, sz]
    // Back perimeter wall (-Z)
    [0, 0.62, -TOWER_DEPTH / 2 + 0.1, TOWER_WIDTH, 0.86, 0.14],
    // Left perimeter wall (-X)
    [-TOWER_WIDTH / 2 + 0.1, 0.62, -0.6, 0.14, 0.86, TOWER_DEPTH - 1.3],
    // Right perimeter wall (+X)
    [TOWER_WIDTH / 2 - 0.1, 0.62, -0.6, 0.14, 0.86, TOWER_DEPTH - 1.3],
    // Living room / Bedroom divider
    [-0.55, 0.62, -0.85, 0.12, 0.86, 3.6],
    // Kitchen / Bedroom horizontal divider
    [1.65, 0.62, -0.5, 3.7, 0.12, 0.12],
    [1.65, 0.62, -0.5, 3.7, 0.86, 0.12],
    // Master bedroom en-suite partition
    [-2.05, 0.62, -1.65, 2.8, 0.86, 0.12],
    // Low glass/concrete terrace parapet (+Z)
    [0, 0.42, TOWER_DEPTH / 2 + 0.18, TOWER_WIDTH + 0.45, 0.44, 0.1],
  ];
  const wallsMesh = new THREE.InstancedMesh(
    unitBox,
    materials.floorplanWall,
    wallSpecs.length
  );
  wallSpecs.forEach(([x, y, z, sx, sy, sz], i) => {
    setBoxInstance(wallsMesh, i, x, y, z, sx, sy, sz);
  });
  wallsMesh.instanceMatrix.needsUpdate = true;
  drawerGroup.add(wallsMesh);

  // Stage 3: Mobiliario (red sofa + dark architectural furniture + terrace planters)
  const mobiliarioGroup = new THREE.Group();

  // Red-accented living room sectional sofa (1 InstancedMesh)
  const redFurniture = new THREE.InstancedMesh(unitBox, materials.floorplanSofaRed, 3);
  setBoxInstance(redFurniture, 0, -2.1, 0.38, 0.55, 2.1, 0.34, 0.78);   // main sofa
  setBoxInstance(redFurniture, 1, -2.85, 0.38, 1.15, 0.62, 0.34, 0.9);  // chaise return
  setBoxInstance(redFurniture, 2, -2.1, 0.55, 0.22, 2.1, 0.32, 0.18);   // backrest
  redFurniture.instanceMatrix.needsUpdate = true;
  mobiliarioGroup.add(redFurniture);

  // Dark steel/wood tables, beds, kitchen island (1 InstancedMesh)
  const darkFurniture = new THREE.InstancedMesh(unitBox, materials.floorplanFurnitureDark, 6);
  // Coffee table in Salon
  setBoxInstance(darkFurniture, 0, -1.9, 0.34, 1.35, 0.95, 0.22, 0.55);
  // Kitchen island in Cocina abierta
  setBoxInstance(darkFurniture, 1, 1.6, 0.48, 0.55, 2.1, 0.56, 0.82);
  // Kitchen back counter
  setBoxInstance(darkFurniture, 2, 1.75, 0.48, -0.22, 2.9, 0.56, 0.48);
  // Master bed in Dormitorio
  setBoxInstance(darkFurniture, 3, 1.8, 0.38, -1.75, 1.85, 0.36, 1.55);
  // Secondary bed
  setBoxInstance(darkFurniture, 4, -2.1, 0.38, -2.15, 1.55, 0.34, 1.05);
  // Terrace lounge table
  setBoxInstance(darkFurniture, 5, 0.2, 0.34, 2.25, 1.35, 0.22, 0.62);
  darkFurniture.instanceMatrix.needsUpdate = true;
  mobiliarioGroup.add(darkFurniture);

  // Terrace greenery planters (1 InstancedMesh)
  const planters = new THREE.InstancedMesh(unitBox, materials.palmFrond, 3);
  setBoxInstance(planters, 0, -3.1, 0.42, 2.35, 0.75, 0.44, 0.5);
  setBoxInstance(planters, 1, 3.1, 0.42, 2.35, 0.75, 0.44, 0.5);
  setBoxInstance(planters, 2, 1.85, 0.38, 2.45, 0.55, 0.36, 0.42);
  planters.instanceMatrix.needsUpdate = true;
  mobiliarioGroup.add(planters);

  drawerGroup.add(mobiliarioGroup);

  // --- 3. Four World-Space Room Anchors (projected to 2D HUD badges) ---
  const createAnchor = (
    id: RoomAnchorId,
    label: string,
    x: number,
    y: number,
    z: number
  ): RoomAnchorNode => {
    const obj = new THREE.Object3D();
    obj.name = `Anchor_${id}`;
    obj.position.set(x, y, z);
    drawerGroup.add(obj);
    return { id, label, object: obj };
  };

  const anchors: readonly RoomAnchorNode[] = [
    createAnchor('salon', 'Salón 49 m²', -2.0, 0.95, 0.75),
    createAnchor('dormitorio', 'Dormitorio 21 m²', 1.8, 0.95, -1.7),
    createAnchor('cocina', 'Cocina abierta', 1.6, 0.95, 0.55),
    createAnchor('terraza', 'Terraza 22 m²', 0.2, 0.75, 2.35),
  ];

  return {
    group,
    anchors,
    update(state: Nivel09FloorplanState): void {
      group.visible = state.visible;
      if (!state.visible) {
        return;
      }

      const wireOp = clamp(state.highlightIntensity, 0, 1);
      wireHighlight.visible = wireOp > 0.01;
      materials.floorplanWireRed.opacity = wireOp;

      const ext = clamp(state.stage.extracted, 0, 1);
      drawerGroup.visible = ext > 0.01;
      drawerGroup.position.z = ext * EXTRACT_DISTANCE_Z;

      suelosGroup.visible = state.stage.suelosActive;
      wallsMesh.visible = state.stage.tabiqueriaActive;
      mobiliarioGroup.visible = state.stage.mobiliarioActive;

      // Subtle vertical pop-in for walls & furniture without non-deterministic state
      if (state.stage.tabiqueriaActive) {
        wallsMesh.scale.set(1, 1, 1);
      }
      if (state.stage.mobiliarioActive) {
        mobiliarioGroup.scale.set(1, 1, 1);
      }
    },
    dispose(): void {
      wallsMesh.dispose();
      redFurniture.dispose();
      darkFurniture.dispose();
      planters.dispose();
      for (const g of geometries) {
        g.dispose();
      }
    },
  };
}
