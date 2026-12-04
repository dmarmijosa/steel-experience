import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { defaultMotionEngine } from '@steel/motion-engine';

@Component({
  selector: 'steel-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="steel-shell">
      <h1>NIVEL — Grupo Constructor</h1>
      <p>Scene: {{ state().activeScene }} · Frame {{ state().frame }} / {{ totalFrames }}</p>
    </main>
  `,
  styles: `
    .steel-shell {
      min-height: 100dvh;
      display: grid;
      place-content: center;
      text-align: center;
      gap: 0.75rem;
    }
  `,
})
export class AppComponent {
  readonly progress = signal(0);
  readonly totalFrames = defaultMotionEngine.totalFrames;
  readonly state = computed(() => defaultMotionEngine.evaluateAtProgress(this.progress()));
}
