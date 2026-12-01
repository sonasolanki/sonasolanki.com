import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';
import { ExperienceRow } from '../ui/experience-row';
import { Certifications } from './certifications';

@Component({
  selector: 'ss-experience-section',
  imports: [ExperienceRow, Certifications],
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
  `,
})
export class ExperienceSection {
  readonly experience = content.experience;
}
