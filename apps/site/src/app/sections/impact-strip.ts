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
        @for (stat of impact.stats; track stat.value; let i = $index) {
          <li [style.--i]="i">
            <p class="value" [class.long]="stat.value.length > 9">
              {{ stat.value }}
            </p>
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
    .value {
      font-family: var(--h2-font-family), Georgia, serif;
      font-weight: 300;
      font-size: var(--h2-font-size);
      line-height: var(--h2-line-height);
      color: var(--text-primary-default);
      white-space: nowrap;
    }
    /* "WCAG 2.1 AA" is wider than the column at full size, so it gets a smaller size of its own
       and stays on one line. */
    .value.long {
      font-size: calc(var(--h2-font-size) * 0.73);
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
    }
  `,
})
export class ImpactStrip {
  readonly impact = content.home.impact;
}
