import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

/**
 * Marks an element for a one-time entrance animation. The host gets the `armed` class only when the
 * browser supports IntersectionObserver and Reduce Motion is off, so content is never hidden without
 * a way to show it again. `revealed` is added the first time the element scrolls into view.
 * Each component styles its own `.armed` / `.revealed` states.
 */
@Directive({
  selector: '[ssReveal]',
  host: { '[class.armed]': 'armed()', '[class.revealed]': 'revealed()' },
})
export class Reveal {
  protected readonly armed = signal(false);
  protected readonly revealed = signal(false);

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (
        typeof IntersectionObserver === 'undefined' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      this.armed.set(true);
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            this.revealed.set(true);
            observer.disconnect();
          }
        },
        { rootMargin: '0px 0px -15% 0px' },
      );
      observer.observe(el);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
