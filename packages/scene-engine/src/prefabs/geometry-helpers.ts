import * as THREE from 'three';

const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat = new THREE.Matrix4();

/**
 * Writes an oriented box/cylinder strut connecting points `a` and `b`
 * into an InstancedMesh at `index`.
 */
export function setStrutMatrix(
  mesh: THREE.InstancedMesh,
  index: number,
  a: THREE.Vector3,
  b: THREE.Vector3,
  thickness: number
): void {
  _dir.subVectors(b, a);
  const length = _dir.length();
  if (length < 1e-5) {
    _mat.makeScale(0, 0, 0);
    mesh.setMatrixAt(index, _mat);
    return;
  }
  _mid.addVectors(a, b).multiplyScalar(0.5);
  _dir.normalize();
  _quat.setFromUnitVectors(_up, _dir);
  _scale.set(thickness, length, thickness);
  _mat.compose(_mid, _quat, _scale);
  mesh.setMatrixAt(index, _mat);
}

/**
 * Helper to compose a TRS matrix into an InstancedMesh slot.
 */
export function setBoxInstance(
  mesh: THREE.InstancedMesh,
  index: number,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  rotY = 0
): void {
  _mid.set(x, y, z);
  _quat.setFromAxisAngle(_up, rotY);
  _scale.set(sx, sy, sz);
  _mat.compose(_mid, _quat, _scale);
  mesh.setMatrixAt(index, _mat);
}
