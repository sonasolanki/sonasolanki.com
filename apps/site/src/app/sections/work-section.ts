import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';
import { ProjectTile } from '../ui/project-tile';
import { WorkCard } from '../ui/work-card';

@Component({
  selector: 'ss-work-section',
  imports: [WorkCard, ProjectTile],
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
      @if (work.inFlight; as inFlight) {
        <div class="in-flight" role="group" aria-labelledby="in-flight-heading">
          <div class="in-flight-heading">
            <h3 id="in-flight-heading" class="t-h3">{{ inFlight.heading }}</h3>
            <p class="muted">{{ inFlight.intro }}</p>
          </div>
          <div class="tiles">
            @for (item of inFlight.items; track item.id) {
              <article ss-project-tile [project]="item"></article>
            }
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    .in-flight {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
      margin-top: var(--spacing-xl);
    }
    .in-flight-heading {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xs);
    }
    .tiles {
      display: grid;
      /* Two across on desktop (a 2 by 2 grid for four cards), one on narrow screens. */
      grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr));
      gap: var(--spacing-lg);
    }
    @media (max-width: 767px) {
      .in-flight {
        margin-top: 0;
      }
      .tiles {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class WorkSection {
  readonly work = content.work;
}
