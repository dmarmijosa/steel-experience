import * as THREE from 'three';
import { createSeededRandom } from '@steel/motion-engine';
import type { QualityTier } from '../contracts.js';
import type { MaterialLibrary } from '../materials/index.js';

export interface CoastalEnvState {
  readonly visible: boolean;
  readonly showPalmsAndCity: boolean;
  readonly roadScrollOffset: number; // deterministic UV offset along Z
  readonly nightWeight: number;      // 0..1 for streetlamp illumination & ground tint
}

export interface CoastalEnvPrefab {
  readonly group: THREE.Group;
  update(state: CoastalEnvState): void;
  dispose(): void;
}

export function createCoastalEnv(
  materials: MaterialLibrary,
  quality: QualityTier
): CoastalEnvPrefab {
  const group = new THREE.Group();
  group.name = 'CoastalEnvironment';

  const geometries: THREE.BufferGeometry[] = [];
  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // --- 1. Ground Plane & Perspective Asphalt Highway ---
  const groundMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(260, 260)),
    materials.coastalGround
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.02;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  const roadMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(7.2, 180)),
    materials.asphaltRoad
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.01, -18);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // --- 2. Coastal Boulevard Details (Palms, Streetlamps, City Massing) ---
  const coastalDetails = new THREE.Group();
  group.add(coastalDetails);

  const rand = createSeededRandom(1042);

  // Instanced Palm Trees (trunks + 4-frond star crown = 2 draw calls)
  const palmCount = quality === 'low' ? 28 : quality === 'medium' ? 38 : 48;
  const trunkGeo = track(new THREE.CylinderGeometry(0.11, 0.22, 4.6, 6));
  trunkGeo.translate(0, 2.3, 0);

  // Stylized architectural palm crown (octahedral star cone)
  const crownGeo = track(new THREE.ConeGeometry(1.75, 1.15, 7));
  crownGeo.scale(1, 0.75, 1);

  const palmTrunks = new THREE.InstancedMesh(trunkGeo, materials.palmTrunk, palmCount);
  const palmCrowns = new THREE.InstancedMesh(crownGeo, materials.palmFrond, palmCount);
  palmTrunks.castShadow = quality === 'high';

  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const euler = new THREE.Euler();

  for (let i = 0; i < palmCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const z = 24 - row * 4.2 + (rand() - 0.5) * 0.6;
    const x = side * (5.1 + rand() * 0.9);
    const hScale = 0.85 + rand() * 0.35;
    const tiltX = (rand() - 0.5) * 0.1;
    const tiltZ = -side * (0.04 + rand() * 0.08);
    const yaw = rand() * Math.PI * 2;

    euler.set(tiltX, yaw, tiltZ);
    quat.setFromEuler(euler);
    pos.set(x, 0, z);
    scale.set(1, hScale, 1);
    mat.compose(pos, quat, scale);
    palmTrunks.setMatrixAt(i, mat);

    pos.set(x + Math.sin(tiltZ) * -4.3 * hScale, 4.55 * hScale, z);
    scale.set(0.9 + rand() * 0.25, 1, 0.9 + rand() * 0.25);
    mat.compose(pos, quat, scale);
    palmCrowns.setMatrixAt(i, mat);
  }
  palmTrunks.instanceMatrix.needsUpdate = true;
  palmCrowns.instanceMatrix.needsUpdate = true;
  coastalDetails.add(palmTrunks, palmCrowns);

  // Instanced Streetlamps (poles + emissive warm globes = 2 draw calls)
  const lampCount = 20;
  const poleGeo = track(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 6));
  poleGeo.translate(0, 2.2, 0);
  const bulbGeo = track(new THREE.SphereGeometry(0.2, 8, 6));

  const lampPoles = new THREE.InstancedMesh(poleGeo, materials.lampPole, lampCount);
  const lampBulbs = new THREE.InstancedMesh(bulbGeo, materials.lampBulb, lampCount);

  for (let i = 0; i < lampCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const z = 18 - row * 7.5;
    const x = side * 4.15;

    mat.makeTranslation(x, 0, z);
    lampPoles.setMatrixAt(i, mat);

    mat.makeTranslation(x - side * 0.35, 4.42, z);
    lampBulbs.setMatrixAt(i, mat);
  }
  lampPoles.instanceMatrix.needsUpdate = true;
  lampBulbs.instanceMatrix.needsUpdate = true;
  coastalDetails.add(lampPoles, lampBulbs);

  // Translucent White Urban City Massing (1 draw call)
  const blockCount = quality === 'low' ? 18 : 30;
  const blockGeo = track(new THREE.BoxGeometry(1, 1, 1));
  const cityBlocks = new THREE.InstancedMesh(blockGeo, materials.cityMassing, blockCount);

  for (let i = 0; i < blockCount; i++) {
    const angle = (i / blockCount) * Math.PI * 2 + rand() * 0.25;
    const radius = 24 + rand() * 34;
    let bx = Math.cos(angle) * radius;
    const bz = -16 + Math.sin(angle) * radius;
    // Keep highway corridor and main tower parcel unobstructed
    if (Math.abs(bx) < 9.5) {
      bx = bx >= 0 ? 11 + rand() * 6 : -11 - rand() * 6;
    }
    const bw = 4.5 + rand() * 6.5;
    const bd = 4.5 + rand() * 6.5;
    const bh = 3.5 + rand() * 11.5;

    pos.set(bx, bh / 2, bz);
    quat.identity();
    scale.set(bw, bh, bd);
    mat.compose(pos, quat, scale);
    cityBlocks.setMatrixAt(i, mat);
  }
  cityBlocks.instanceMatrix.needsUpdate = true;
  coastalDetails.add(cityBlocks);

  const dayGroundColor = new THREE.Color(0xedf1f5);
  const nightGroundColor = new THREE.Color(0x0f1a47);

  return {
    group,
    update(state: CoastalEnvState): void {
      group.visible = state.visible;
      if (!state.visible) {
        return;
      }
      coastalDetails.visible = state.showPalmsAndCity;

      if (materials.asphaltRoad.map) {
        materials.asphaltRoad.map.offset.y = state.roadScrollOffset;
      }

      // Streetlamp illumination & subtle ground darkening at night
      materials.lampBulb.emissiveIntensity = state.nightWeight * 2.4;
      materials.coastalGround.color.lerpColors(
        dayGroundColor,
        nightGroundColor,
        state.nightWeight * 0.85
      );
      materials.cityMassing.opacity = 0.78 - state.nightWeight * 0.34;
    },
    dispose(): void {
      palmTrunks.dispose();
      palmCrowns.dispose();
      lampPoles.dispose();
      lampBulbs.dispose();
      cityBlocks.dispose();
      for (const g of geometries) {
        g.dispose();
      }
    },
  };
}
