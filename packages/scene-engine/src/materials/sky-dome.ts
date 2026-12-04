import * as THREE from 'three';
import type { SkyPhaseState } from '@steel/motion-engine';
import { PALETTE } from './palette.js';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uDayHorizon;
  uniform vec3 uDayZenith;
  uniform vec3 uDuskHorizon;
  uniform vec3 uDuskZenith;
  uniform vec3 uNightHorizon;
  uniform vec3 uNightZenith;
  uniform float uDayWeight;
  uniform float uDuskWeight;
  uniform float uNightWeight;
  uniform vec3 uSunDir;

  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    float skyGrad = smoothstep(0.42, 0.92, h);

    vec3 dayCol = mix(uDayHorizon, uDayZenith, skyGrad);
    vec3 duskCol = mix(uDuskHorizon, uDuskZenith, smoothstep(0.45, 0.88, h));
    vec3 nightCol = mix(uNightHorizon, uNightZenith, smoothstep(0.45, 0.92, h));

    // Subtle warm sun glow near horizon during golden dusk
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunGlow = pow(sunDot, 12.0) * 0.35 * uDuskWeight;
    duskCol += vec3(1.0, 0.72, 0.42) * sunGlow;

    float totalW = max(uDayWeight + uDuskWeight + uNightWeight, 0.0001);
    vec3 finalCol = (
      dayCol * uDayWeight +
      duskCol * uDuskWeight +
      nightCol * uNightWeight
    ) / totalW;

    // Ground hemisphere blend to keep reflections/horizon seamless
    float groundMask = smoothstep(0.50, 0.38, h);
    vec3 groundCol = mix(
      uDayHorizon * 0.94,
      mix(uDuskHorizon * 0.65, uNightZenith * 0.85, uNightWeight),
      clamp(uDuskWeight + uNightWeight, 0.0, 1.0)
    );
    finalCol = mix(finalCol, groundCol, groundMask * 0.6);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

export interface SkyDome {
  readonly mesh: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  update(skyPhase: SkyPhaseState): void;
  getHorizonColor(skyPhase: SkyPhaseState, target: THREE.Color): THREE.Color;
  dispose(): void;
}

export function createSkyDome(radius = 220): SkyDome {
  const geometry = new THREE.SphereGeometry(radius, 24, 16);

  const dayHorizon = new THREE.Color(PALETTE.skyDay);
  const dayZenith = new THREE.Color(PALETTE.skyDayZenith);
  const duskHorizon = new THREE.Color(PALETTE.skyDuskHorizon);
  const duskZenith = new THREE.Color(PALETTE.skyDuskZenith);
  const nightHorizon = new THREE.Color(PALETTE.skyNightHorizon);
  const nightZenith = new THREE.Color(PALETTE.skyNightZenith);

  const material = new THREE.ShaderMaterial({
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uDayHorizon: { value: dayHorizon },
      uDayZenith: { value: dayZenith },
      uDuskHorizon: { value: duskHorizon },
      uDuskZenith: { value: duskZenith },
      uNightHorizon: { value: nightHorizon },
      uNightZenith: { value: nightZenith },
      uDayWeight: { value: 1.0 },
      uDuskWeight: { value: 0.0 },
      uNightWeight: { value: 0.0 },
      uSunDir: { value: new THREE.Vector3(-0.6, 0.14, -0.78).normalize() },
    },
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'ProceduralSkyDome';
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;

  return {
    mesh,
    update(skyPhase: SkyPhaseState): void {
      material.uniforms['uDayWeight'].value = skyPhase.dayWeight;
      material.uniforms['uDuskWeight'].value = skyPhase.duskWeight;
      material.uniforms['uNightWeight'].value = skyPhase.nightWeight;
    },
    getHorizonColor(skyPhase: SkyPhaseState, target: THREE.Color): THREE.Color {
      const total = Math.max(
        skyPhase.dayWeight + skyPhase.duskWeight + skyPhase.nightWeight,
        0.0001
      );
      target.setRGB(
        (dayHorizon.r * skyPhase.dayWeight +
          duskHorizon.r * skyPhase.duskWeight +
          nightHorizon.r * skyPhase.nightWeight) /
          total,
        (dayHorizon.g * skyPhase.dayWeight +
          duskHorizon.g * skyPhase.duskWeight +
          nightHorizon.g * skyPhase.nightWeight) /
          total,
        (dayHorizon.b * skyPhase.dayWeight +
          duskHorizon.b * skyPhase.duskWeight +
          nightHorizon.b * skyPhase.nightWeight) /
          total
      );
      return target;
    },
    dispose(): void {
      geometry.dispose();
      material.dispose();
    },
  };
}
