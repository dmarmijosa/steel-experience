import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp, smoothstep } from '@steel/motion-engine';
import { I18nService } from '../../core/i18n.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

@Component({
  selector: 'steel-machinery-editorial',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './machinery-editorial.component.html',
  styleUrl: './machinery-editorial.component.scss',
})
export class MachineryEditorialComponent {
  private readonly timeline = inject(TimelineService);
  private readonly reducedMotion = inject(ReducedMotionService);
  readonly i18n = inject(I18nService);
  readonly webgl = inject(WebglCapabilityService);

  // Enters after S07 exits at 0.852; exits cleanly at 0.954 before S09 enters
  private readonly enterT = computed(() =>
    easeOutPower4(inverseLerp(0.852, 0.884, this.timeline.state().progress)),
  );

  private readonly exitT = computed(() =>
    smoothstep(0.936, 0.954, this.timeline.state().progress),
  );

  readonly isVisible = computed(() => {
    const p = this.timeline.state().progress;
    return p >= 0.85 && p <= 0.956;
  });

  readonly sectionOpacity = computed(() => clamp(this.enterT() * (1 - this.exitT())));

  readonly spreadOpacity = computed(() =>
    clamp(smoothstep(0.86, 0.888, this.timeline.state().progress)),
  );

  readonly sectionTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const enterY = (1 - this.enterT()) * 100;
    const exitY = -this.exitT() * 18;
    return `translate3d(0, ${(enterY + exitY).toFixed(2)}%, 0)`;
  });

  readonly redWipeTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'skewX(-14deg)';
    }
    const p = this.timeline.state().progress;
    const localT = inverseLerp(0.855, 0.955, p);
    const parallaxY = (0.5 - localT) * 24;
    return `skewX(-14deg) translate3d(0, ${parallaxY.toFixed(1)}px, 0)`;
  });
}
