import * as THREE from 'three';
import type { MaterialLibrary } from '../materials/index.js';

export interface WheelLoaderState {
  readonly visible: boolean;
  readonly position: THREE.Vector3;
  readonly rotationY: number;
  readonly bucketLift: number; // 0..1 lift arm angle
}

export interface WheelLoaderPrefab {
  readonly group: THREE.Group;
  update(state: WheelLoaderState): void;
  dispose(): void;
}

/**
 * Articulated orange-and-black NIVEL front-end wheel loader (pala cargadora) for S08-S09.
 */
export function createWheelLoader(materials: MaterialLibrary): WheelLoaderPrefab {
  const group = new THREE.Group();
  group.name = 'WheelLoader';

  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // --- 1. Heavy Chassis & Engine Hood ---
  const chassis = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.4, 0.65, 1.95)),
    materials.loaderBlack
  );
  chassis.position.set(-0.2, 1.05, 0);
  chassis.castShadow = true;
  group.add(chassis);

  const engineHood = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.1, 1.35, 1.85)),
    materials.loaderOrange
  );
  engineHood.position.set(-1.35, 1.85, 0);
  engineHood.castShadow = true;
  group.add(engineHood);

  // Rear counterweight bumper
  const counterweight = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.65, 0.95, 2.05)),
    materials.loaderBlack
  );
  counterweight.position.set(-2.5, 1.35, 0);
  group.add(counterweight);

  // --- 2. ROPS Operator Cab ---
  const cabFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.55, 1.65, 1.65)),
    materials.loaderBlack
  );
  cabFrame.position.set(0.15, 2.45, 0);
  cabFrame.castShadow = true;
  group.add(cabFrame);

  const cabGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.4, 1.15, 1.7)),
    materials.glassDark
  );
  cabGlass.position.set(0.2, 2.55, 0);
  group.add(cabGlass);

  const cabRoof = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.75, 0.16, 1.8)),
    materials.loaderOrange
  );
  cabRoof.position.set(0.15, 3.34, 0);
  group.add(cabRoof);

  // --- 3. 4 Heavy Tread Tires + Orange Rims (InstancedMesh: 2 draw calls) ---
  const tireGeo = track(new THREE.CylinderGeometry(0.82, 0.82, 0.56, 20));
  tireGeo.rotateX(Math.PI / 2);
  const rimGeo = track(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 14));
  rimGeo.rotateX(Math.PI / 2);

  const wheelCoords: readonly [number, number, number][] = [
    [1.35, 0.82, 1.18],
    [1.35, 0.82, -1.18],
    [-1.45, 0.82, 1.18],
    [-1.45, 0.82, -1.18],
  ];

  const tires = new THREE.InstancedMesh(tireGeo, materials.tireRubber, 4);
  const rims = new THREE.InstancedMesh(rimGeo, materials.loaderOrange, 4);
  tires.castShadow = true;
  const mat = new THREE.Matrix4();
  wheelCoords.forEach(([x, y, z], i) => {
    mat.makeTranslation(x, y, z);
    tires.setMatrixAt(i, mat);
    rims.setMatrixAt(i, mat);
  });
  tires.instanceMatrix.needsUpdate = true;
  rims.instanceMatrix.needsUpdate = true;
  group.add(tires, rims);

  // --- 4. Articulated Lift Arms & Black Hydraulic Bucket ---
  const armPivot = new THREE.Group();
  armPivot.position.set(1.25, 1.75, 0);
  group.add(armPivot);

  const armGeo = track(new THREE.BoxGeometry(2.15, 0.28, 0.22));
  const leftArm = new THREE.Mesh(armGeo, materials.loaderOrange);
  leftArm.position.set(0.95, -0.25, 0.68);
  leftArm.rotation.z = -0.28;
  leftArm.castShadow = true;

  const rightArm = new THREE.Mesh(armGeo, materials.loaderOrange);
  rightArm.position.set(0.95, -0.25, -0.68);
  rightArm.rotation.z = -0.28;
  rightArm.castShadow = true;

  // Hydraulic bucket
  const bucketBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 1.18, 2.55)),
    materials.loaderBlack
  );
  bucketBack.position.set(2.15, -0.68, 0);
  bucketBack.rotation.z = 0.22;
  bucketBack.castShadow = true;

  const bucketFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.15, 0.16, 2.55)),
    materials.loaderBlack
  );
  bucketFloor.position.set(2.68, -1.18, 0);
  bucketFloor.castShadow = true;

  armPivot.add(leftArm, rightArm, bucketBack, bucketFloor);

  return {
    group,
    update(state: WheelLoaderState): void {
      group.visible = state.visible;
      if (!state.visible) {
        return;
      }
      group.position.copy(state.position);
      group.rotation.y = state.rotationY;
      armPivot.rotation.z = THREE.MathUtils.clamp(state.bucketLift, 0, 1) * 0.42;
    },
    dispose(): void {
      tires.dispose();
      rims.dispose();
      for (const g of geometries) {
        g.dispose();
      }
    },
  };
}
