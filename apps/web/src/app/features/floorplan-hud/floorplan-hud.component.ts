import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, smoothstep } from '@steel/motion-engine';
import type { ProjectedAnchor } from '@steel/scene-engine';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

interface FallbackRoomBadge {
  readonly id: string;
  readonly label: string;
  readonly leftPct: number;
  readonly topPct: number;
}

const FALLBACK_ROOM_BADGES: readonly FallbackRoomBadge[] = [
  { id: 'salon', label: 'Salón 49 m²', leftPct: 44, topPct: 42 },
  { id: 'dormitorio', label: 'Dormitorio 21 m²', leftPct: 62, topPct: 36 },
  { id: 'cocina', label: 'Cocina abierta', leftPct: 38, topPct: 58 },
  { id: 'terraza', label: 'Terraza 22 m²', leftPct: 58, topPct: 62 },
];

@Component({
  selector: 'steel-floorplan-hud',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './floorplan-hud.component.html',
  styleUrl: './floorplan-hud.component.scss',
})
export class FloorplanHudComponent {
  private readonly timeline = inject(TimelineService);
  private readonly webgl = inject(WebglCapabilityService);
  private readonly reducedMotion = inject(ReducedMotionService);

  readonly fallbackBadges = FALLBACK_ROOM_BADGES;

  readonly floorplan = computed(() => this.timeline.state().telemetry.floorplan);

  // Enters after TowerTelemetry finishes at 0.690; exits before MachineryEditorial enters at 0.852
  readonly sceneOpacity = computed(() => {
    const p = this.timeline.state().progress;
    const enter = smoothstep(0.692, 0.712, p);
    const exit = smoothstep(0.838, 0.852, p);
    return clamp(enter * (1 - exit));
  });

  private readonly preExtractExitT = computed(() =>
    smoothstep(0.732, 0.758, this.timeline.state().progress),
  );

  readonly preExtractOpacity = computed(() => clamp(1 - this.preExtractExitT()));

  readonly preExtractTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = -16 * this.preExtractExitT();
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  readonly cutawayCardOpacity = computed(() =>
    smoothstep(0.752, 0.782, this.timeline.state().progress),
  );

  readonly cutawayCardTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = (1 - this.cutawayCardOpacity()) * 16;
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  readonly badgesOpacity = computed(() =>
    smoothstep(0.772, 0.806, this.timeline.state().progress),
  );

  readonly clampedProjectedAnchors = computed<readonly ProjectedAnchor[]>(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1920;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 1080;
    const isMobile = vw < 768;
    const padX = isMobile ? 74 : 96;
    const minY = (isMobile ? 56 : 64) + 28;
    const maxY = isMobile ? vh - 196 : vh - 36;

    return this.timeline
      .projectedAnchors()
      .filter((anchor) => anchor.visible && anchor.opacity > 0.02)
      .map((anchor) => {
        const clampedX = clamp(anchor.x, padX, Math.max(padX, vw - padX));
        let clampedY = clamp(anchor.y, minY, Math.max(minY, maxY));

        // Keep desktop/tablet badges clear of the bottom-left cutaway card
        if (!isMobile && clampedX < 344 && clampedY > vh - 216) {
          clampedY = Math.max(minY, vh - 216);
        }

        return {
          ...anchor,
          x: Math.round(clampedX),
          y: Math.round(clampedY),
        };
      });
  });

  readonly hasProjectedAnchors = computed(
    () => !this.webgl.shouldUseFallback() && this.clampedProjectedAnchors().length > 0,
  );

  onExtractClick(): void {
    this.timeline.extractFloorplan();
  }
}
