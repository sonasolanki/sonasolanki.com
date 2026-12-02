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
    <ul class="list" role="list" aria-labelledby="certifications-heading">
      @for (cert of certifications.items; track cert.name) {
        <li>
          @if (cert.url) {
            <a
              class="item link"
              [href]="cert.url"
              [attr.aria-label]="
                'View certificate for ' +
                cert.name +
                ' from ' +
                cert.issuer +
                ', ' +
                cert.date +
                ' (opens in a new tab)'
              "
              target="_blank"
              rel="noopener"
            >
              <span class="name">{{ cert.name }}</span>
              <span class="t-caption muted"
                >{{ cert.issuer }} · {{ cert.date }}</span
              >
              <svg
                class="arrow"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M7 17 17 7M9 7h8v8" />
              </svg>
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
      position: relative;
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
      isolation: isolate;
      color: inherit;
      text-decoration: none;
    }
    /* The tint rises from the bottom edge of the card (a clipped layer behind the text), and only
       once it has filled the card does the arrow appear. Contrast over the tint: 15.5:1 for the
       name and 5.1:1 for the caption in light, 13.3:1 and 5.7:1 in dark, so it stays WCAG 2.1 AA. */
    .link::before {
      content: '';
      position: absolute;
      inset: -1px;
      z-index: -1;
      box-sizing: border-box;
      border: 1px solid var(--border-primary-default);
      border-radius: inherit;
      background: var(--surface-primary-subtle);
      clip-path: inset(100% 0 0 0);
      transition: clip-path 300ms cubic-bezier(0.3, 0.7, 0.2, 1);
    }
    .link:hover::before,
    .link:focus-visible::before {
      clip-path: inset(0);
    }
    .link:focus-visible {
      outline: 2px solid var(--border-primary-default);
      outline-offset: 2px;
    }
    .link .name {
      padding-right: var(--spacing-lg);
    }
    .arrow {
      position: absolute;
      top: var(--spacing-md);
      right: var(--spacing-md);
      color: var(--text-primary-default);
      opacity: 0;
      transform: translate(-4px, 4px);
      transition:
        opacity 150ms ease,
        transform 150ms ease;
    }
    .link:hover .arrow,
    .link:focus-visible .arrow {
      opacity: 1;
      transform: none;
      /* Waits for the tint to finish rising. */
      transition-delay: 260ms;
    }
    @media (prefers-reduced-motion: reduce) {
      .link,
      .link::before,
      .arrow {
        transition: none !important;
      }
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
