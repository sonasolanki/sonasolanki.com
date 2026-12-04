import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import type { Role } from '../../content/content';
import { Tag } from './tag';

/** One job in the Experience list. Mirrors the Figma "Experience Row" component. */
@Component({
  selector: 'li[ss-experience-row]',
  imports: [Tag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Title first in reading order, so jumping by heading lands on the job before its dates.
         The grid still shows the dates in the left column. -->
    <h3 class="t-h4">{{ role().title }}</h3>
    <p class="t-label company">{{ role().company }}</p>
    @if (role().summary) {
      <p class="t-body summary">{{ role().summary }}</p>
    }
    <div class="meta">
      <p class="t-label">{{ role().dates }}</p>
      <p class="t-caption muted">{{ role().location }}</p>
    </div>
    <ul class="bullets" role="list">
      @for (bullet of bullets(); track bullet.lead) {
        <!-- The plain-English part reads first; the technical detail after the dash is muted. -->
        <li>
          {{ bullet.lead }}
          @if (bullet.detail) {
            <span class="detail">— {{ bullet.detail }}</span>
          }
        </li>
      }
    </ul>
    <ul class="skills" role="list" aria-label="Skills">
      @for (skill of role().skills; track skill) {
        <li ss-tag>{{ skill }}</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
      align-content: start;
      column-gap: var(--spacing-xxxl);
      row-gap: var(--spacing-sm);
      padding-block: var(--spacing-xl);
      border-top: 1px solid var(--border-default-default);
    }
    :host > * {
      grid-column: 2;
      margin: 0;
    }
    .meta {
      grid-column: 1;
      grid-row: 1 / span 5;
      align-self: start;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xxs);
    }
    .company {
      color: var(--text-primary-default);
    }
    .summary {
      margin-bottom: var(--spacing-xs);
    }
    ul {
      padding: 0;
      list-style: none;
    }
    .bullets {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xs);
    }
    .detail {
      color: var(--text-default-muted);
    }
    .skills {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-xs);
    }
    @media (max-width: 767px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
        padding-block: var(--spacing-lg);
      }
      :host > * {
        grid-column: 1;
      }
      /* Dates sit above the title on phones, with the larger gap the row had before. */
      .meta {
        grid-row: 1;
        margin-bottom: calc(var(--spacing-md) - var(--spacing-sm));
      }
    }
  `,
})
export class ExperienceRow {
  readonly role = input.required<Role>();

  /** Splits each bullet at its first " — " into the plain-English lead and the technical detail. */
  protected readonly bullets = computed(() =>
    this.role().bullets.map((text) => {
      const i = text.indexOf(' — ');
      return i < 0
        ? { lead: text, detail: '' }
        : { lead: text.slice(0, i), detail: text.slice(i + 3) };
    }),
  );
}
