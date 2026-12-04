import { DestroyRef, Injectable, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ReducedMotionService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly _prefersReducedMotion = signal(false);

  readonly prefersReducedMotion = this._prefersReducedMotion.asReadonly();

  constructor() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this._prefersReducedMotion.set(mediaQuery.matches);

    const onChange = (event: MediaQueryListEvent): void => {
      this._prefersReducedMotion.set(event.matches);
    };

    mediaQuery.addEventListener('change', onChange);
    this.destroyRef.onDestroy(() => {
      mediaQuery.removeEventListener('change', onChange);
    });
  }
}
