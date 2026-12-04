import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import { content } from '../../content/content';

/**
 * Stacking cards. Each card sticks 16px below the one before it, and the cards underneath shrink a
 * little (0.03 per card covering them) as the next one arrives. With Reduce Motion the cards are a
 * plain list. Only stories marked `shown` in site.json appear; the rest wait there to be swapped in.
 */
@Component({
  selector: 'ss-short-stories',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="stories"
      class="container section"
      aria-labelledby="stories-heading"
    >
      <div class="section-heading">
        <h2 id="stories-heading" class="t-h2">{{ stories.heading }}</h2>
        <p class="t-body-lg muted">{{ stories.intro }}</p>
      </div>
      <ol class="stack" role="list">
        @for (story of shown; track story.id; let i = $index) {
          <li [style.--i]="i">
            <article [attr.aria-labelledby]="'story-' + story.id">
              <header>
                <p class="t-label num" aria-hidden="true">{{ number(i) }}</p>
                <h3 [id]="'story-' + story.id" class="t-h3">
                  {{ story.title }}
                </h3>
                <p class="t-label where">{{ story.where }}</p>
              </header>
              <dl>
                <div>
                  <dt class="t-label">The problem</dt>
                  <dd class="t-body">{{ story.problem }}</dd>
                </div>
                <div>
                  <dt class="t-label">What I did</dt>
                  <dd class="t-body">{{ story.did }}</dd>
                </div>
                <div>
                  <dt class="t-label">What changed</dt>
                  <dd class="t-body">{{ story.changed }}</dd>
                </div>
              </dl>
            </article>
          </li>
        }
      </ol>
    </section>
  `,
  styles: `
    .stack {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xl);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    article {
      display: grid;
      grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
      gap: var(--spacing-xxl);
      padding: var(--spacing-xxl);
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-lg);
      box-shadow: 0 -8px 24px -16px rgb(0 0 0 / 0.18);
      transform-origin: 50% 0;
      scale: calc(1 - 0.03 * var(--covered, 0));
    }
    header {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    .num {
      color: var(--text-tertiary-default);
    }
    .where {
      color: var(--text-primary-default);
    }
    dl {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
      margin: 0;
    }
    dt {
      color: var(--text-default-muted);
      margin-bottom: var(--spacing-xxs);
    }
    dd {
      margin: 0;
    }
    @media (prefers-reduced-motion: no-preference) and (min-width: 768px) {
      li {
        position: sticky;
        top: calc(112px + var(--i) * 16px);
      }
    }
    @media (max-width: 1023px) {
      article {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--spacing-lg);
        padding: var(--spacing-xl);
      }
    }
  `,
})
export class ShortStories {
  readonly stories = content.home.stories;
  readonly shown = this.stories.items.filter((s) => s.shown);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof matchMedia === 'undefined') return;
      const motion = matchMedia(
        '(prefers-reduced-motion: no-preference) and (min-width: 768px)',
      );
      const items = Array.from(
        host.querySelectorAll<HTMLElement>('.stack > li'),
      );
      let frame = 0;
      // How far each later card has slid over this one (0 to 1 per card), summed.
      const update = () => {
        frame = 0;
        const on = motion.matches;
        const tops = items.map((li) => li.getBoundingClientRect().top);
        items.forEach((li, i) => {
          let covered = 0;
          if (on) {
            for (let j = i + 1; j < items.length; j++) {
              const stick = 112 + j * 16;
              const start = stick + li.offsetHeight;
              covered += Math.min(
                1,
                Math.max(0, (start - tops[j]) / (start - stick)),
              );
            }
          }
          const article = li.firstElementChild as HTMLElement;
          article.style.setProperty('--covered', covered.toFixed(3));
        });
      };
      const onScroll = () => (frame ||= requestAnimationFrame(update));
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      motion.addEventListener('change', onScroll);
      update();
      destroyRef.onDestroy(() => {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', onScroll);
        motion.removeEventListener('change', onScroll);
        cancelAnimationFrame(frame);
      });
    });
  }

  protected number(i: number): string {
    return String(i + 1).padStart(2, '0');
  }
}
