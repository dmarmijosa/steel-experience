import * as THREE from 'three';
import type { MaterialLibrary } from '../materials/index.js';
import { setBoxInstance } from './geometry-helpers.js';

export interface IBeamModulePrefab {
  readonly group: THREE.Group;
  update(options: {
    readonly position: THREE.Vector3;
    readonly rotationY: number;
    readonly swayAngle: number;
    readonly emissiveIntensity: number;
    readonly visible: boolean;
  }): void;
  dispose(): void;
}

/**
 * Suspended anthracite steel cube housing an illuminated #F06418 I-beam glyph.
 * Uses InstancedMesh for structural frame & I-beam flanges to stay at 2 draw calls.
 */
export function createIBeamModule(materials: MaterialLibrary): IBeamModulePrefab {
  const group = new THREE.Group();
  group.name = 'IBeamModule';

  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  // 1. Anthracite steel body + corner reinforcement flanges (1 draw call)
  const steelMesh = new THREE.InstancedMesh(unitBox, materials.steelDark, 9);
  steelMesh.castShadow = true;
  steelMesh.receiveShadow = true;

  // Core steel cube (1.6 x 1.6 x 1.6)
  setBoxInstance(steelMesh, 0, 0, 0, 0, 1.56, 1.56, 1.56);

  // 4 top/bottom heavy frame rails
  setBoxInstance(steelMesh, 1, 0, 0.78, 0.78, 1.68, 0.14, 0.14);
  setBoxInstance(steelMesh, 2, 0, -0.78, 0.78, 1.68, 0.14, 0.14);
  setBoxInstance(steelMesh, 3, 0, 0.78, -0.78, 1.68, 0.14, 0.14);
  setBoxInstance(steelMesh, 4, 0, -0.78, -0.78, 1.68, 0.14, 0.14);

  // 4 corner rigging shackles on top face
  setBoxInstance(steelMesh, 5, -0.7, 0.88, -0.7, 0.14, 0.16, 0.14);
  setBoxInstance(steelMesh, 6, 0.7, 0.88, -0.7, 0.14, 0.16, 0.14);
  setBoxInstance(steelMesh, 7, 0.7, 0.88, 0.7, 0.14, 0.16, 0.14);
  setBoxInstance(steelMesh, 8, -0.7, 0.88, 0.7, 0.14, 0.16, 0.14);
  steelMesh.instanceMatrix.needsUpdate = true;
  group.add(steelMesh);

  // 2. Illuminated #F06418 I-beam glyph on front (+Z) and back (-Z) faces (1 draw call)
  const glyphMesh = new THREE.InstancedMesh(unitBox, materials.forgeOrangeEmissive, 6);
  // Front I-beam (+Z = 0.80)
  setBoxInstance(glyphMesh, 0, 0, 0.42, 0.8, 0.68, 0.15, 0.08);   // top flange
  setBoxInstance(glyphMesh, 1, 0, 0, 0.8, 0.2, 0.72, 0.08);       // web
  setBoxInstance(glyphMesh, 2, 0, -0.42, 0.8, 0.68, 0.15, 0.08);  // bottom flange
  // Back I-beam (-Z = -0.80)
  setBoxInstance(glyphMesh, 3, 0, 0.42, -0.8, 0.68, 0.15, 0.08);
  setBoxInstance(glyphMesh, 4, 0, 0, -0.8, 0.2, 0.72, 0.08);
  setBoxInstance(glyphMesh, 5, 0, -0.42, -0.8, 0.68, 0.15, 0.08);
  glyphMesh.instanceMatrix.needsUpdate = true;
  group.add(glyphMesh);

  return {
    group,
    update({ position, rotationY, swayAngle, emissiveIntensity, visible }): void {
      group.visible = visible;
      if (!visible) {
        return;
      }
      group.position.copy(position);
      group.rotation.set(0, rotationY, swayAngle);
      materials.forgeOrangeEmissive.emissiveIntensity = emissiveIntensity;
    },
    dispose(): void {
      steelMesh.dispose();
      glyphMesh.dispose();
      unitBox.dispose();
    },
  };
}
