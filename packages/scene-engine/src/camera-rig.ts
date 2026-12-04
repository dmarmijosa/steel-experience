import * as THREE from 'three';
import {
  clamp,
  easeInOutCubic,
  easeOutPower3,
  easeOutPower4,
  inverseLerp,
  lerp,
} from '@steel/motion-engine';

export interface CameraPose {
  readonly position: THREE.Vector3;
  readonly lookAt: THREE.Vector3;
  readonly fovOffset: number;
}

export class CameraRig {
  private readonly pos = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly forward = new THREE.Vector3();
  private readonly tempA = new THREE.Vector3();
  private readonly tempB = new THREE.Vector3();

  private parallaxX = 0;
  private parallaxY = 0;
  private viewportWidth = 1920;

  setViewportWidth(width: number): void {
    this.viewportWidth = Math.max(1, width);
  }

  setPointerParallax(nx: number, ny: number): void {
    this.parallaxX = clamp(nx, -1, 1);
    this.parallaxY = clamp(ny, -1, 1);
  }

  /**
   * Responsive base FOV matching docs/DESIGN_SYSTEM.md §7.
   */
  getResponsiveBaseFov(): number {
    if (this.viewportWidth < 768) {
      return 52;
    }
    if (this.viewportWidth < 1024) {
      return 46;
    }
    if (this.viewportWidth < 1440) {
      return 44;
    }
    return 40;
  }

  /**
   * Deterministic camera pose evaluation for normalized scroll progress [0, 1].
   */
  apply(
    camera: THREE.PerspectiveCamera,
    progress: number,
    time: number,
    reducedMotion: boolean
  ): void {
    const p = clamp(progress);
    let fovOffset = 0;

    if (p < 0.115) {
      // S01: Hero & Tower Crane Rigging (static front elevation -> slight downward track)
      const t = easeInOutCubic(inverseLerp(0.0, 0.115, p));
      const dropTrack = easeInOutCubic(inverseLerp(0.075, 0.115, p));
      this.pos.set(0, lerp(4.2, 3.1, dropTrack), lerp(12.2, 12.8, t));
      this.target.set(0, lerp(3.9, 2.3, dropTrack), 0);
    } else if (p < 0.235) {
      // S02: Crane Drop & Structural Steel Spec Band (truck centered in upper 52% viewport)
      const t = easeOutPower3(inverseLerp(0.115, 0.235, p));
      this.pos.set(0, lerp(3.1, 2.3, t), lerp(12.8, 14.0, t));
      this.target.set(0, lerp(2.3, 0.45, t), 0);
    } else if (p < 0.345) {
      // S03: Fleet Profile (truck rotates 90 deg into side elevation above dark band)
      const t = easeInOutCubic(inverseLerp(0.235, 0.345, p));
      this.pos.set(lerp(0, 0.3, t), lerp(2.3, 1.95, t), lerp(14.0, 12.6, t));
      this.target.set(0, lerp(0.45, 0.35, t), 0);
    } else if (p < 0.44) {
      // S04: Highway Chase & 180-deg Rear-Door Portal Push
      const orbitT = easeInOutCubic(inverseLerp(0.345, 0.395, p));
      const pushT = easeInOutCubic(inverseLerp(0.395, 0.44, p));

      if (p < 0.395) {
        // Sweep from elevated rear-3/4 to directly behind the rear bumper
        this.pos.set(
          lerp(-5.6, 0, orbitT),
          lerp(4.4, 2.28, orbitT),
          lerp(11.6, 9.8, orbitT)
        );
        this.target.set(0, lerp(1.9, 2.24, orbitT), lerp(0, -1.0, orbitT));
      } else {
        // Linear Z-axis push straight into the glowing cobalt/cyan cargo portal
        this.pos.set(0, 2.28, lerp(9.8, -1.6, pushT));
        this.target.set(0, 2.24, lerp(-1.0, -14.0, pushT));
        fovOffset = lerp(0, 12, pushT);
      }
    } else if (p < 0.52) {
      // S05: Coastal Boulevard Glide -> Elevated 3/4 Site Overview
      const glideT = easeInOutCubic(inverseLerp(0.44, 0.48, p));
      const liftT = easeInOutCubic(inverseLerp(0.475, 0.52, p));
      if (p < 0.475) {
        this.pos.set(
          lerp(0, 3.2, glideT),
          lerp(2.4, 3.8, glideT),
          lerp(22.0, 11.5, glideT)
        );
        this.target.set(0, lerp(2.2, 3.2, glideT), -16.0);
      } else {
        this.pos.set(
          lerp(3.2, 14.2, liftT),
          lerp(3.8, 9.2, liftT),
          lerp(11.5, 5.5, liftT)
        );
        this.target.set(0, lerp(3.2, 5.0, liftT), -16.0);
      }
    } else if (p < 0.69) {
      // S06: 15-Story Procedural Tower Assembly (crane-up + gentle 15-deg orbital drift)
      const t = inverseLerp(0.52, 0.69, p);
      const smoothT = easeInOutCubic(t);
      const angle = lerp(0.58, 0.84, smoothT); // ~33 deg -> ~48 deg
      const radius = lerp(25.8, 28.2, smoothT);
      this.pos.set(
        Math.sin(angle) * radius,
        lerp(9.2, 13.8, smoothT),
        -16.0 + Math.cos(angle) * radius
      );
      this.target.set(0, lerp(5.0, 8.4, smoothT), -16.0);
    } else if (p < 0.855) {
      // S07: Night Inspection & Nivel 09 Cutaway Floorplan
      const focusT = easeInOutCubic(inverseLerp(0.69, 0.74, p));
      const pitchDownT = easeOutPower4(inverseLerp(0.74, 0.805, p));

      // Focus on mid-tower Nivel 09
      this.tempA.set(
        lerp(20.9, 13.4, focusT),
        lerp(13.8, 10.6, focusT),
        lerp(2.8, -1.8, focusT)
      );
      // Overhead ~55-deg dollhouse cutaway view onto extracted Floor 09 drawer
      this.tempB.set(2.4, 19.2, 0.2);

      this.pos.lerpVectors(this.tempA, this.tempB, pitchDownT);

      this.tempA.set(0, 8.6, -16.0);
      this.tempB.set(0, 8.6, -9.8);
      this.target.lerpVectors(this.tempA, this.tempB, pitchDownT);
    } else if (p < 0.955) {
      // S08: Heavy Machinery Editorial (Wheel Loader)
      const t = inverseLerp(0.855, 0.955, p);
      this.pos.set(
        lerp(4.8, 4.1, t),
        lerp(2.45, 2.65, t),
        lerp(8.8, 8.2, t)
      );
      this.target.set(0.35, 1.45, 0);
    } else {
      // S09: Own Fleet Hero Outro (Close-up 3/4 NIVEL truck)
      const t = inverseLerp(0.955, 1.0, p);
      const breathe = reducedMotion ? 0 : Math.sin(time * 1.4) * 0.08;
      this.pos.set(
        lerp(6.4, 5.8, t) + breathe,
        lerp(2.45, 2.35, t) + breathe * 0.35,
        lerp(7.6, 7.1, t)
      );
      this.target.set(0.75, 1.85, 0);
    }

    // Apply subtle bounded pointer parallax (disabled under reducedMotion or when 0)
    if (!reducedMotion && (this.parallaxX !== 0 || this.parallaxY !== 0)) {
      this.forward.subVectors(this.target, this.pos).normalize();
      this.right.crossVectors(this.forward, this.up).normalize();
      const strength = p >= 0.39 && p < 0.445 ? 0.08 : 0.32;
      this.pos.addScaledVector(this.right, this.parallaxX * strength);
      this.pos.y += this.parallaxY * strength * 0.55;
    }

    camera.position.copy(this.pos);
    camera.lookAt(this.target);

    const nextFov = this.getResponsiveBaseFov() + fovOffset;
    if (Math.abs(camera.fov - nextFov) > 0.01) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }
}
