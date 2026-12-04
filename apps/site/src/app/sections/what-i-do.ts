import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { content } from '../../content/content';

/**
 * Two columns: the heading and a small dot navigation stay in view on the left while the three cards
 * scroll past on the right. The dot for the card in view gets a ring and glow and the other labels
 * fade back. An observer sets aria-current on the link for the card in view and the highlight is
 * styled from that, so VoiceOver and the visible ring always agree. (scroll-target-group with
 * :target-current picked a different card than the observer and lit two dots at once.)
 */
@Component({
  selector: 'ss-what-i-do',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container layout" aria-labelledby="what-heading">
      <div class="rail">
        <div class="section-heading">
          <h2 id="what-heading" class="t-h2">{{ what.heading }}</h2>
          <p class="t-body-lg muted">{{ what.intro }}</p>
        </div>
        <nav class="dots" aria-label="What I do">
          <ol role="list">
            @for (card of what.cards; track card.id; let i = $index) {
              <li>
                <a
                  class="t-label"
                  [href]="'#what-' + card.id"
                  [attr.aria-current]="current() === card.id ? 'true' : null"
                  ><span class="dot" aria-hidden="true"></span
                  ><span class="num" aria-hidden="true">{{ number(i) }}</span>
                  {{ card.title }}</a
                >
              </li>
            }
          </ol>
        </nav>
      </div>
      <ol class="cards" role="list">
        @for (card of what.cards; track card.id; let i = $index) {
          <li [id]="'what-' + card.id" [attr.data-card]="card.id">
            <p class="t-label num" aria-hidden="true">{{ number(i) }}</p>
            <h3 class="t-h3">{{ card.title }}</h3>
            <p class="t-body-lg">{{ card.description }}</p>
            <p class="t-body principle">
              <strong>{{ card.principle.title }}</strong>
              {{ card.principle.body }}
            </p>
            <div class="t-caption where">
              <p class="t-label muted">Where I've done it</p>
              <p>{{ card.where.join(' · ') }}</p>
            </div>
          </li>
        }
      </ol>
    </section>
  `,
  styles: `
    .layout {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
      gap: var(--spacing-xxxl);
      padding-block: var(--spacing-section);
    }
    .rail {
      position: sticky;
      top: 120px;
      align-self: start;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xl);
    }
    ol {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .dots ol {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    .dots a {
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-sm);
      text-decoration: none;
      color: var(--text-default-muted);
      transition: color 0.3s ease;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--border-default-strong);
      box-shadow: 0 0 0 0 transparent;
      transition:
        background 0.3s ease,
        box-shadow 0.3s ease;
    }
    .num {
      color: var(--text-tertiary-default);
    }
    .dots a[aria-current] {
      color: var(--text-default-default);
    }
    .dots a[aria-current] .dot {
      background: var(--surface-primary-default);
      box-shadow:
        0 0 0 4px var(--surface-default-page),
        0 0 0 6px var(--border-primary-default),
        0 0 16px 6px
          color-mix(in srgb, var(--surface-primary-default) 35%, transparent);
    }
    .cards {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xl);
    }
    .cards li {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
      padding: var(--spacing-xxl);
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-lg);
      scroll-margin-top: 120px;
    }
    /* The principle behind the card, set apart with a rule in the brand color. */
    .principle {
      padding-left: var(--spacing-md);
      border-left: 2px solid var(--border-primary-default);
      color: var(--text-default-muted);
      strong {
        font-weight: 500;
        color: var(--text-default-default);
      }
    }
    /* Two paragraphs, not two spans: VoiceOver sometimes joined adjacent spans with no space
       ("Where I've done itFirst Citizens Bank"). Separate paragraphs always read as two items. */
    .where {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xxs);
      padding-top: var(--spacing-md);
      border-top: 1px solid var(--border-default-default);
    }
    @media (prefers-reduced-motion: reduce) {
      .dots a,
      .dot {
        transition: none;
      }
    }
    @media (max-width: 1023px) {
      .layout {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--spacing-xl);
        padding-block: var(--spacing-xxl);
      }
      .rail {
        position: static;
      }
      /* On one column the cards follow straight after the intro, so the dot nav isn't needed. */
      .dots {
        display: none;
      }
      .cards li {
        padding: var(--spacing-xl);
      }
    }
  `,
})
export class WhatIDo {
  readonly what = content.home.whatIDo;
  protected readonly current = signal(this.what.cards[0].id);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              this.current.set((e.target as HTMLElement).dataset['card']!);
            }
          }
        },
        { rootMargin: '-40% 0px -55% 0px' },
      );
      host
        .querySelectorAll('[data-card]')
        .forEach((el: Element) => observer.observe(el));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected number(i: number): string {
    return String(i + 1).padStart(2, '0');
  }
}
