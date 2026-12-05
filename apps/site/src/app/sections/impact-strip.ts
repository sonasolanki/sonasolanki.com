import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';
import { Reveal } from '../ui/reveal';

/**
 * Four headline numbers between the hero and What I do. They slide up one at a time the first time
 * the strip scrolls into view (0.7s each, 0.15s apart); with Reduce Motion they are simply there.
 */
@Component({
  selector: 'ss-impact-strip',
  imports: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container" aria-labelledby="impact-heading">
      <h2 id="impact-heading" class="visually-hidden">{{ impact.heading }}</h2>
      <ul class="stats" role="list" ssReveal>
        @for (stat of impact.stats; track $index; let i = $index) {
          <li [style.--i]="i">
            <!-- Number and unit are separate paragraphs: VoiceOver sometimes ran adjacent spans
                 together with no space ("15+years"). -->
            <div class="figure">
              <p class="value">{{ stat.value }}</p>
              <p class="unit">{{ stat.unit }}</p>
            </div>
            <p class="t-body label">{{ stat.label }}</p>
            <p class="t-caption muted">{{ stat.where }}</p>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .stats {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--spacing-xl);
      margin: 0;
      padding: var(--spacing-xl) 0;
      list-style: none;
      border-block: 1px solid var(--border-default-default);
    }
    li {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xs);
    }
    /* Same treatment as the deck's numbers slide: the number in Newsreader, then one word in the
       italic accent (teal here, as in the hero's name; gold on the deck's teal slide). */
    .value {
      font-family: 'Newsreader', Georgia, serif;
      font-weight: 300;
      font-size: calc(var(--h2-font-size) * 1.25);
      line-height: 1;
      color: var(--text-default-default);
      white-space: nowrap;
    }
    .figure {
      display: flex;
      flex-direction: column;
    }
    .unit {
      margin-top: calc(-1 * var(--spacing-xxs));
      font-family: var(--h2-font-family), Georgia, serif;
      font-style: italic;
      font-weight: 400;
      font-size: var(--h3-font-size);
      line-height: var(--h3-line-height);
      color: var(--text-primary-default);
    }
    .armed li {
      opacity: 0;
      translate: 0 32px;
      transition:
        opacity 0.7s ease-out,
        translate 0.7s ease-out;
      transition-delay: calc(var(--i) * 0.15s);
    }
    .armed.revealed li {
      opacity: 1;
      translate: 0 0;
    }
    @media (max-width: 1023px) {
      .stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 479px) {
      .stats {
        grid-template-columns: minmax(0, 1fr);
      }
      /* One column on phones: the word sits beside the number instead of under it, so each stat
         takes less height. */
      .figure {
        flex-direction: row;
        align-items: baseline;
        gap: var(--spacing-sm);
      }
      .unit {
        margin-top: 0;
      }
    }
  `,
})
export class ImpactStrip {
  readonly impact = content.home.impact;
}
