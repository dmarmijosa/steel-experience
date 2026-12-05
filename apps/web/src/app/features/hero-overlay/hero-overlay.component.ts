import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, smoothstep } from '@steel/motion-engine';
import { I18nService } from '../../core/i18n.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

@Component({
  selector: 'steel-hero-overlay',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero-overlay.component.html',
  styleUrl: './hero-overlay.component.scss',
})
export class HeroOverlayComponent {
  private readonly timeline = inject(TimelineService);
  private readonly reducedMotion = inject(ReducedMotionService);
  readonly i18n = inject(I18nService);
  readonly webgl = inject(WebglCapabilityService);

  private readonly exitT = computed(() =>
    smoothstep(0.052, 0.104, this.timeline.state().progress),
  );

  private readonly cueExitT = computed(() =>
    smoothstep(0.018, 0.072, this.timeline.state().progress),
  );

  readonly opacity = computed(() => clamp(1 - this.exitT()));

  readonly cueOpacity = computed(() => clamp(1 - this.cueExitT()));

  readonly lockupTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = -64 * this.exitT();
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  readonly blurbTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = -28 * this.exitT();
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  readonly cueTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = 18 * this.cueExitT();
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  onScrollCueClick(): void {
    this.timeline.scrollToScene('S02');
  }
}
