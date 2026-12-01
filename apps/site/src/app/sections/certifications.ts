import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';

/** Current certifications, shown at the end of the Experience section. */
@Component({
  selector: 'ss-certifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3 id="certifications-heading" class="t-h4">
      {{ certifications.heading }}
    </h3>
    <ul class="list" aria-labelledby="certifications-heading">
      @for (cert of certifications.items; track cert.name) {
        <li>
          @if (cert.url) {
            <a
              class="item link"
              [href]="cert.url"
              target="_blank"
              rel="noopener"
            >
              <span class="name">{{ cert.name }}</span>
              <span class="t-caption muted"
                >{{ cert.issuer }} · {{ cert.date }}</span
              >
              <span class="visually-hidden">(opens in a new tab)</span>
            </a>
          } @else {
            <div class="item">
              <span class="name">{{ cert.name }}</span>
              <span class="t-caption muted"
                >{{ cert.issuer }} · {{ cert.date }}</span
              >
            </div>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
      padding-top: var(--spacing-xl);
    }
    h3 {
      margin: 0;
    }
    .list {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--spacing-md);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .item {
      box-sizing: border-box;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xxs);
      padding: var(--spacing-md);
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-md);
    }
    .link {
      color: inherit;
      text-decoration: none;
      transition: border-color 120ms ease;
    }
    .link:hover {
      border-color: var(--border-default-strong);
    }
    .link:hover .name {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .name {
      font-weight: 500;
    }
    @media (max-width: 1023px) {
      .list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 767px) {
      :host {
        padding-top: var(--spacing-lg);
      }
      .list {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class Certifications {
  readonly certifications = content.certifications;
}
