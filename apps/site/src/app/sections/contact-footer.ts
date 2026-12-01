import { ChangeDetectionStrategy, Component } from '@angular/core';
import { contactHref, content } from '../../content/content';
import { Button } from '../ui/button';

/** Contact call to action and the footer, as one full-bleed band that runs to the bottom of the page. */
@Component({
  selector: 'ss-contact-footer',
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" class="container contact" aria-labelledby="contact-heading">
      <h2 id="contact-heading" class="t-h2">{{ contact.heading }}</h2>
      <p class="t-body-lg">{{ contact.body }}</p>
      <div class="actions" data-quick-links>
        @if (contactHref) {
          <a ss-button variant="filled" [href]="contactHref">Contact me</a>
        }
        <a ss-button icon="linkedin" [href]="links.linkedin" [newTab]="true">LinkedIn</a>
      </div>
    </section>
    <footer>
      <div class="container footer t-caption muted">
        <span>© {{ year }} {{ person.name }}</span>
        <span>{{ person.domain }}</span>
      </div>
    </footer>
  `,
  styles: `
    :host {
      display: block;
      background: var(--surface-primary-subtle);
    }
    .contact {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
      padding-block: 96px;
      p {
        max-width: 560px;
      }
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-sm);
    }
    footer {
      border-top: 1px solid var(--border-default-default);
    }
    .footer {
      display: flex;
      gap: var(--spacing-xs);
      padding-block: var(--spacing-lg);
    }
    @media (max-width: 767px) {
      .contact {
        padding-block: var(--spacing-xxl);
      }
      .footer {
        flex-direction: column;
      }
    }
  `,
})
export class ContactFooter {
  readonly contact = content.contact;
  readonly links = content.links;
  readonly contactHref = contactHref;
  readonly person = content.person;
  readonly year = new Date().getFullYear();
}
