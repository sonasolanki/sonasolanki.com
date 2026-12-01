import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';
import { WorkCard } from '../ui/work-card';

@Component({
  selector: 'ss-work-section',
  imports: [WorkCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="work" class="container section" aria-labelledby="work-heading">
      <div class="section-heading">
        <h2 id="work-heading" class="t-h2">{{ work.heading }}</h2>
        <p class="t-body-lg muted">{{ work.intro }}</p>
      </div>
      @for (project of work.projects; track project.id) {
        <article ss-work-card [project]="project"></article>
      }
    </section>
  `,
})
export class WorkSection {
  readonly work = content.work;
}
