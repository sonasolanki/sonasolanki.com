import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Project } from '../../content/content';
import { Button } from './button';
import { Tag } from './tag';

/** One project in the Work list. Mirrors the Figma "Work Card" component. */
@Component({
  selector: 'article[ss-work-card]',
  imports: [Button, Tag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="image" [class.contain]="project().imageFit === 'contain'">
      @if (project().image; as src) {
        <img [src]="src" [alt]="project().imageAlt ?? ''" loading="lazy" />
      } @else {
        <span class="t-label muted">Screenshot coming soon</span>
      }
    </div>
    <div class="content">
      <p class="t-label eyebrow">{{ project().eyebrow }}</p>
      <h3 class="t-h3">{{ project().title }}</h3>
      <p class="muted">{{ project().description }}</p>
      <ul class="bullets" role="list">
        @for (bullet of project().bullets; track bullet) {
          <li>{{ bullet }}</li>
        }
      </ul>
      <ul class="tags" role="list" aria-label="Built with">
        @for (tag of project().tags; track tag) {
          <li ss-tag>{{ tag }}</li>
        }
      </ul>
      @if (project().links.length) {
        <div class="actions">
          @for (link of project().links; track link.href) {
            <a
              ss-button
              [attr.href]="link.disabled ? null : link.href"
              [disabled]="!!link.disabled"
              [variant]="link.style"
              [newTab]="!!link.newTab"
              [newWindow]="!!link.newWindow"
              >{{ link.label
              }}<span class="visually-hidden">
                for {{ project().title }}</span
              ></a
            >
          }
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 560px minmax(0, 1fr);
      overflow: hidden;
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-lg);
    }
    .image {
      position: relative;
      display: grid;
      place-items: center;
      min-height: 100%;
      overflow: hidden;
      background: var(--surface-primary-subtle);
      /* Screenshots fill the image area and are cropped to it, never pushing past the card. */
      img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center top;
      }
      /* A square artwork shown whole, inset on the subtle background. */
      &.contain {
        padding: var(--spacing-xl);
        img {
          position: static;
          width: auto;
          max-width: 100%;
          max-height: 360px;
          object-fit: contain;
          border-radius: var(--border-radius-lg);
        }
      }
    }
    .content {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-md);
      padding: var(--spacing-xxl);
    }
    .eyebrow {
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
    .tags,
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-xs);
    }
    .actions {
      gap: var(--spacing-sm);
    }
    @media (max-width: 1023px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
      }
      .image {
        height: 240px;
        &.contain {
          padding: var(--spacing-lg);
          img {
            max-height: 192px;
          }
        }
      }
      .content {
        padding: var(--spacing-lg);
      }
    }
  `,
})
export class WorkCard {
  readonly project = input.required<Project>();
}
