import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Role } from '../../content/content';
import { Tag } from './tag';

/** One job in the Experience list. Mirrors the Figma "Experience Row" component. */
@Component({
  selector: 'li[ss-experience-row]',
  imports: [Tag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="meta">
      <p class="t-label">{{ role().dates }}</p>
      <p class="t-caption muted">{{ role().location }}</p>
    </div>
    <div class="main">
      <h3 class="t-h4">{{ role().title }}</h3>
      <p class="t-label company">{{ role().company }}</p>
      <ul class="bullets">
        @for (bullet of role().bullets; track bullet) {
          <li>{{ bullet }}</li>
        }
      </ul>
      <ul class="skills" aria-label="Skills">
        @for (skill of role().skills; track skill) {
          <li ss-tag>{{ skill }}</li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
      gap: var(--spacing-xxxl);
      padding-block: var(--spacing-xl);
      border-top: 1px solid var(--border-default-default);
    }
    .meta {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xxs);
    }
    .main {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    .company {
      color: var(--text-primary-default);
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
    .skills {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-xs);
    }
    @media (max-width: 767px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--spacing-md);
        padding-block: var(--spacing-lg);
      }
    }
  `,
})
export class ExperienceRow {
  readonly role = input.required<Role>();
}
