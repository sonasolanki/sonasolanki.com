import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';
import { ExperienceRow } from '../ui/experience-row';
import { Certifications } from './certifications';

@Component({
  selector: 'ss-experience-section',
  imports: [ExperienceRow, Certifications],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="experience"
      class="container section"
      aria-labelledby="experience-heading"
    >
      <div class="section-heading">
        <h2 id="experience-heading" class="t-h2">{{ experience.heading }}</h2>
        <p class="t-body-lg muted">{{ experience.intro }}</p>
      </div>
      <div>
        <ul class="roles" role="list">
          @for (role of experience.roles; track role.company) {
            <li ss-experience-row [role]="role"></li>
          }
        </ul>
        @if (experience.earlier; as earlier) {
          <div class="earlier">
            <h3 id="earlier-heading" class="t-h4">{{ earlier.heading }}</h3>
            <ul role="list" aria-labelledby="earlier-heading">
              @for (role of earlier.roles; track role.company) {
                <li>
                  <p class="t-label dates">{{ role.dates }}</p>
                  <p>
                    <span class="title">{{ role.title }}</span>
                    <span class="company">{{ role.company }}</span>
                  </p>
                </li>
              }
            </ul>
          </div>
        }
        <ss-certifications />
      </div>
    </section>
  `,
  styles: `
    .roles,
    .earlier ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* Compact rows on the same two-column grid as the main roles: dates, then title and company. */
    .earlier {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
      padding-block: var(--spacing-xl);
      border-top: 1px solid var(--border-default-default);
    }
    .earlier li {
      display: grid;
      grid-template-columns: 280px minmax(0, 1fr);
      gap: var(--spacing-xxxl);
      padding-block: var(--spacing-sm);
      border-top: 1px solid var(--border-default-default);
    }
    .earlier li:first-child {
      border-top: 0;
    }
    .earlier p {
      margin: 0;
    }
    .dates {
      color: var(--text-default-muted);
    }
    .title {
      font-weight: 500;
    }
    .company {
      color: var(--text-primary-default);
    }
    .company::before {
      content: ' · ';
      color: var(--text-default-muted);
    }
    @media (max-width: 767px) {
      .earlier li {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--spacing-xxs);
      }
      .title,
      .company {
        display: block;
      }
      .company::before {
        content: none;
      }
    }
  `,
})
export class ExperienceSection {
  readonly experience = content.experience;
}
