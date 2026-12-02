import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { InFlightProject } from '../../content/content';
import { Tag } from './tag';

/** A smaller card for a project that is still being built: status, title, one line and tags. */
@Component({
  selector: 'article[ss-project-tile]',
  imports: [Tag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="status t-label">
      <span class="dot" aria-hidden="true"></span>{{ project().status }}
    </p>
    <div class="heading">
      <p class="t-label eyebrow">{{ project().eyebrow }}</p>
      <h4 class="t-h4">{{ project().title }}</h4>
    </div>
    <p class="muted">{{ project().description }}</p>
    <ul class="tags" role="list" aria-label="Built with">
      @for (tag of project().tags; track tag) {
        <li ss-tag>{{ tag }}</li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--spacing-md);
      padding: var(--spacing-xl);
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-lg);
    }
    p,
    h4 {
      margin: 0;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-xs);
      padding: var(--spacing-xxs) var(--spacing-sm);
      color: var(--text-default-muted);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-pill);
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--surface-tertiary-default);
      /* Same pulse as the coming-soon page: a slow fade and shrink, so it reads as live, not urgent. */
      animation: pulse 2.4s ease-in-out infinite;
    }
    @keyframes pulse {
      50% {
        opacity: 0.3;
        transform: scale(0.8);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .dot {
        animation: none;
      }
    }
    .heading {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xxs);
    }
    .eyebrow {
      color: var(--text-primary-default);
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-xs);
      margin: auto 0 0;
      padding: 0;
      list-style: none;
    }
    @media (max-width: 767px) {
      :host {
        padding: var(--spacing-lg);
      }
    }
  `,
})
export class ProjectTile {
  readonly project = input.required<InFlightProject>();
}
