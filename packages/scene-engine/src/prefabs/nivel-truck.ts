import * as THREE from 'three';
import type { MaterialLibrary } from '../materials/index.js';

export interface NivelTruckState {
  readonly position: THREE.Vector3;
  readonly rotationY: number;
  readonly doorOpenProgress: number; // 0 (closed) -> 1 (180 deg open)
  readonly portalGlow: number;       // 0..1 intensity of cobalt/cyan portal
  readonly visible: boolean;
}

export interface NivelTruckPrefab {
  readonly group: THREE.Group;
  update(state: NivelTruckState): void;
  dispose(): void;
}

/**
 * NIVEL 3-axle heavy transport truck:
 * - Forward faces +X (cab at +X, rear double doors at -X) so rotationY = -Math.PI/2
 *   faces front toward +Z camera in S02, rotationY = 0 shows right-facing profile in S03,
 *   and rear doors face -X (or +Z when rotated +Math.PI/2) for the S04 highway chase.
 */
export function createNivelTruck(materials: MaterialLibrary): NivelTruckPrefab {
  const group = new THREE.Group();
  group.name = 'NivelTruck';

  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // --- 1. Chassis & 3-Axle Wheel Assembly ---
  const chassis = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.6, 0.36, 2.2)),
    materials.steelDark
  );
  chassis.position.set(0, 0.72, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // 6 wheels (3 axles) via InstancedMesh (2 draw calls: tires + rims)
  const tireGeo = track(new THREE.CylinderGeometry(0.52, 0.52, 0.36, 18));
  tireGeo.rotateX(Math.PI / 2);
  const rimGeo = track(new THREE.CylinderGeometry(0.28, 0.28, 0.38, 12));
  rimGeo.rotateX(Math.PI / 2);

  const wheelPositions: readonly [number, number, number][] = [
    [2.85, 0.52, 1.08],
    [2.85, 0.52, -1.08],
    [-1.65, 0.52, 1.08],
    [-1.65, 0.52, -1.08],
    [-3.0, 0.52, 1.08],
    [-3.0, 0.52, -1.08],
  ];

  const tires = new THREE.InstancedMesh(tireGeo, materials.tireRubber, 6);
  const rims = new THREE.InstancedMesh(rimGeo, materials.cabMetallic, 6);
  tires.castShadow = true;
  const mat4 = new THREE.Matrix4();
  wheelPositions.forEach(([x, y, z], i) => {
    mat4.makeTranslation(x, y, z);
    tires.setMatrixAt(i, mat4);
    rims.setMatrixAt(i, mat4);
  });
  tires.instanceMatrix.needsUpdate = true;
  rims.instanceMatrix.needsUpdate = true;
  group.add(tires, rims);

  // --- 2. Metallic Cab (+X front) ---
  const cabBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.15, 2.25, 2.34)),
    materials.cabMetallic
  );
  cabBody.position.set(2.95, 2.02, 0);
  cabBody.castShadow = true;
  cabBody.receiveShadow = true;
  group.add(cabBody);

  // Dark wraparound windshield & front grille
  const windshield = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.92, 2.18)),
    materials.glassDark
  );
  windshield.position.set(4.0, 2.48, 0);
  group.add(windshield);

  const grille = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.12, 0.68, 1.78)),
    materials.steelDark
  );
  grille.position.set(4.02, 1.48, 0);
  group.add(grille);

  // Roof beacons (forge orange)
  const beaconGeo = track(new THREE.BoxGeometry(0.24, 0.14, 0.34));
  const beaconL = new THREE.Mesh(beaconGeo, materials.forgeOrangeEmissive);
  beaconL.position.set(3.2, 3.22, 0.72);
  const beaconR = new THREE.Mesh(beaconGeo, materials.forgeOrangeEmissive);
  beaconR.position.set(3.2, 3.22, -0.72);
  group.add(beaconL, beaconR);

  // --- 3. Corrugated Black Cargo Container (open at -X rear for portal) ---
  const boxLen = 6.0;
  const boxH = 2.65;
  const boxW = 2.46;
  const boxCenterX = -1.25;
  const boxCenterY = 2.24;

  // Left (+Z) and Right (-Z) side walls with NIVEL livery texture
  const sideGeo = track(new THREE.PlaneGeometry(boxLen, boxH));
  const sidePlusZ = new THREE.Mesh(sideGeo, materials.truckSideLivery);
  sidePlusZ.position.set(boxCenterX, boxCenterY, boxW / 2);
  sidePlusZ.castShadow = true;
  group.add(sidePlusZ);

  const sideMinusZ = new THREE.Mesh(sideGeo, materials.truckSideLivery);
  sideMinusZ.position.set(boxCenterX, boxCenterY, -boxW / 2);
  sideMinusZ.rotation.y = Math.PI;
  sideMinusZ.castShadow = true;
  group.add(sideMinusZ);

  // Roof & Front bulkhead of container
  const roofMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(boxLen, 0.12, boxW)),
    materials.truckBody
  );
  roofMesh.position.set(boxCenterX, boxCenterY + boxH / 2, 0);
  roofMesh.castShadow = true;
  group.add(roofMesh);

  const frontWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, boxH, boxW)),
    materials.truckBody
  );
  frontWall.position.set(boxCenterX + boxLen / 2, boxCenterY, 0);
  group.add(frontWall);

  // --- 4. Glowing Cobalt/Cyan Portal Tunnel Interior ---
  const portalGroup = new THREE.Group();
  portalGroup.position.set(boxCenterX, boxCenterY, 0);
  group.add(portalGroup);

  const innerW = boxW - 0.16;
  const innerH = boxH - 0.16;
  const innerLen = boxLen - 0.18;

  // Cobalt tunnel shell (4 interior walls + back wall)
  const tunnelMat = materials.portalWall;
  const tunnelBoxGeo = track(new THREE.BoxGeometry(innerLen, innerH, innerW));
  const tunnelMesh = new THREE.Mesh(tunnelBoxGeo, tunnelMat);
  // Flip faces inward via negative scale on BackSide-safe DoubleSide mesh
  tunnelMesh.scale.set(0.99, 0.99, 0.99);
  portalGroup.add(tunnelMesh);

  // 4 glowing cyan (#38BDF8) perspective edge strips along the tunnel depth
  const stripGeo = track(new THREE.BoxGeometry(innerLen - 0.1, 0.06, 0.06));
  const strips = new THREE.InstancedMesh(stripGeo, materials.portalCyanGlow, 8);
  const stripCoords: readonly [number, number, number][] = [
    [0, innerH / 2 - 0.08, innerW / 2 - 0.08],
    [0, innerH / 2 - 0.08, -innerW / 2 + 0.08],
    [0, -innerH / 2 + 0.08, innerW / 2 - 0.08],
    [0, -innerH / 2 + 0.08, -innerW / 2 + 0.08],
  ];
  stripCoords.forEach(([x, y, z], i) => {
    mat4.makeTranslation(x, y, z);
    strips.setMatrixAt(i, mat4);
  });
  // Rear glowing frame (vertical + horizontal neon edges at -X opening)
  const rearX = -innerLen / 2 + 0.08;
  const vScale = new THREE.Vector3(1 / (innerLen - 0.1), innerH / 0.06, 1);
  const hScale = new THREE.Vector3(1 / (innerLen - 0.1), 1, innerW / 0.06);
  const qIdentity = new THREE.Quaternion();
  mat4.compose(new THREE.Vector3(rearX, 0, innerW / 2 - 0.08), qIdentity, vScale);
  strips.setMatrixAt(4, mat4);
  mat4.compose(new THREE.Vector3(rearX, 0, -innerW / 2 + 0.08), qIdentity, vScale);
  strips.setMatrixAt(5, mat4);
  mat4.compose(new THREE.Vector3(rearX, innerH / 2 - 0.08, 0), qIdentity, hScale);
  strips.setMatrixAt(6, mat4);
  mat4.compose(new THREE.Vector3(rearX, -innerH / 2 + 0.08, 0), qIdentity, hScale);
  strips.setMatrixAt(7, mat4);
  strips.instanceMatrix.needsUpdate = true;
  portalGroup.add(strips);

  // Far-end vertical white light slit (+X inside portal)
  const whiteSlit = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.42, innerH * 0.84)),
    materials.portalWhiteSlit
  );
  whiteSlit.position.set(innerLen / 2 - 0.25, 0, 0);
  whiteSlit.rotation.y = -Math.PI / 2;
  portalGroup.add(whiteSlit);

  // --- 5. Hinged 180° Rear Doors (-X end) ---
  // Single-material box + exterior textured decal plane per door (4 draw calls vs 12)
  const doorW = boxW / 2;
  const doorGeo = track(new THREE.BoxGeometry(0.08, boxH, doorW));
  const doorDecalGeo = track(new THREE.PlaneGeometry(doorW, boxH));
  const rearEndX = boxCenterX - boxLen / 2;

  // Left door hinge at (-X, -Z edge)
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(rearEndX, boxCenterY, -boxW / 2);
  const leftDoorMesh = new THREE.Mesh(doorGeo, materials.truckBody);
  leftDoorMesh.position.set(0, 0, doorW / 2);
  const leftDoorDecal = new THREE.Mesh(doorDecalGeo, materials.truckRearLeft);
  leftDoorDecal.position.set(-0.044, 0, doorW / 2);
  leftDoorDecal.rotation.y = -Math.PI / 2;
  leftDoorPivot.add(leftDoorMesh, leftDoorDecal);
  group.add(leftDoorPivot);

  // Right door hinge at (-X, +Z edge)
  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(rearEndX, boxCenterY, boxW / 2);
  const rightDoorMesh = new THREE.Mesh(doorGeo, materials.truckBody);
  rightDoorMesh.position.set(0, 0, -doorW / 2);
  const rightDoorDecal = new THREE.Mesh(doorDecalGeo, materials.truckRearRight);
  rightDoorDecal.position.set(-0.044, 0, -doorW / 2);
  rightDoorDecal.rotation.y = -Math.PI / 2;
  rightDoorPivot.add(rightDoorMesh, rightDoorDecal);
  group.add(rightDoorPivot);

  return {
    group,
    update(state: NivelTruckState): void {
      group.visible = state.visible;
      if (!state.visible) {
        return;
      }
      group.position.copy(state.position);
      group.rotation.y = state.rotationY;

      // Doors swing outward 0 -> 175 degrees (clean clearance without z-fighting side walls)
      const angle = THREE.MathUtils.clamp(state.doorOpenProgress, 0, 1) * (Math.PI * 0.96);
      leftDoorPivot.rotation.y = angle;
      rightDoorPivot.rotation.y = -angle;

      portalGroup.visible = state.portalGlow > 0.01;
      const glow = THREE.MathUtils.clamp(state.portalGlow, 0, 1);
      whiteSlit.scale.set(0.5 + glow * 1.4, 0.8 + glow * 0.2, 1);
    },
    dispose(): void {
      tires.dispose();
      rims.dispose();
      strips.dispose();
      for (const g of geometries) {
        g.dispose();
      }
    },
  };
}
