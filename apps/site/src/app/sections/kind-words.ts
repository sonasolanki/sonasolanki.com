import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';

/** Quotes from LinkedIn recommendations, three cards in a row. */
@Component({
  selector: 'ss-kind-words',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container section" aria-labelledby="kind-heading">
      <h2 id="kind-heading" class="t-h2">{{ kind.heading }}</h2>
      <ul class="quotes" role="list">
        @for (q of kind.quotes; track q.name) {
          <li>
            <figure>
              <blockquote class="t-body-lg">“{{ q.quote }}”</blockquote>
              <figcaption>
                <p class="t-label name">{{ q.name }}</p>
                <p class="t-caption muted">{{ q.role }}</p>
              </figcaption>
            </figure>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .quotes {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--spacing-lg);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    figure {
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--spacing-xl);
      padding: var(--spacing-xl);
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-lg);
    }
    blockquote {
      margin: 0;
    }
    /* Name and role are paragraphs, not spans: VoiceOver sometimes joined the two spans with no
       space ("LaBoria LoveTeammate"). */
    figcaption {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xxs);
    }
    @media (max-width: 1023px) {
      .quotes {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class KindWords {
  readonly kind = content.home.kindWords;
}
