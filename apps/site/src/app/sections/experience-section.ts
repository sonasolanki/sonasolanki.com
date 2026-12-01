import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';
import { Button } from '../ui/button';
import { ExperienceRow } from '../ui/experience-row';
import { Certifications } from './certifications';

@Component({
  selector: 'ss-experience-section',
  imports: [Button, ExperienceRow, Certifications],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="experience" class="container section" aria-labelledby="experience-heading">
      <div class="section-heading">
        <h2 id="experience-heading" class="t-h2">{{ experience.heading }}</h2>
        <p class="t-body-lg muted">{{ experience.intro }}</p>
      </div>
      <div>
        <ul class="roles">
          @for (role of experience.roles; track role.company) {
            <li ss-experience-row [role]="role"></li>
          }
        </ul>
        <div class="earlier">
          <p class="muted">{{ experience.earlier }}</p>
          <a ss-button [href]="resume" download="Sona_Solanki_DesignEngineer.pdf">Resume</a>
        </div>
        <ss-certifications />
      </div>
    </section>
  `,
  styles: `
    .roles {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .earlier {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--spacing-md);
      padding-top: var(--spacing-xl);
      border-top: 1px solid var(--border-default-default);
    }
    @media (max-width: 767px) {
      .earlier {
        flex-direction: column;
        align-items: flex-start;
        padding-top: var(--spacing-lg);
      }
    }
  `,
})
export class ExperienceSection {
  readonly experience = content.experience;
  readonly resume = content.links.resume;
}
