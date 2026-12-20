import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  Injector,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { contactHref, content } from '../../content/content';
import { Button } from '../ui/button';
import { Notification } from '../ui/notification';

type Field = 'name' | 'email' | 'message';
type Status = 'idle' | 'sending' | 'sent' | 'error';

/** Contact call to action, a message form and the footer, as one full-bleed band that runs to the bottom of the page. */
@Component({
  selector: 'ss-contact-footer',
  imports: [Button, Notification],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="contact"
      class="container contact"
      aria-labelledby="contact-heading"
    >
      <h2 id="contact-heading" class="t-h2">{{ contact.heading }}</h2>
      <p class="t-body-lg">{{ contact.body }}</p>
      <div class="actions">
        @if (contactHref) {
          <span class="sms">
            <a ss-button variant="filled" [href]="contactHref">Text me</a>
            <span class="or muted">or</span>
          </span>
        }
        <a ss-button icon="linkedin" [href]="links.linkedin" [newTab]="true"
          >Connect with me</a
        >
      </div>

      @if (showForm) {
        <div class="divider t-label muted" aria-hidden="true">
          <span>Or send a message</span>
        </div>
        <!-- Fields use aria-required, not required: Safari treats an empty required field as
             invalid even with novalidate, so VoiceOver said "invalid data" before anyone typed. -->
        <form class="form" novalidate (submit)="send($event, f)" #f>
          <h3 class="visually-hidden">Send a message</h3>

          <div class="field">
            <label class="t-label" for="cf-name">Name</label>
            <input
              id="cf-name"
              name="name"
              type="text"
              autocomplete="name"
              aria-required="true"
              [attr.aria-invalid]="errors().name ? 'true' : null"
              [attr.aria-describedby]="errors().name ? 'cf-name-error' : null"
            />
            @if (errors().name; as e) {
              <p class="error t-caption" id="cf-name-error">{{ e }}</p>
            }
          </div>

          <div class="field">
            <label class="t-label" for="cf-email">Email</label>
            <input
              id="cf-email"
              name="email"
              type="email"
              autocomplete="email"
              aria-required="true"
              [attr.aria-invalid]="errors().email ? 'true' : null"
              [attr.aria-describedby]="errors().email ? 'cf-email-error' : null"
            />
            @if (errors().email; as e) {
              <p class="error t-caption" id="cf-email-error">{{ e }}</p>
            }
          </div>

          <div class="field">
            <label class="t-label" for="cf-message">How can I help?</label>
            <textarea
              id="cf-message"
              name="message"
              rows="5"
              aria-required="true"
              [attr.aria-invalid]="errors().message ? 'true' : null"
              [attr.aria-describedby]="
                errors().message
                  ? 'cf-message-error cf-message-hint'
                  : 'cf-message-hint'
              "
            ></textarea>
            <p class="hint t-caption muted" id="cf-message-hint">
              A few lines on the project, your team, and where you could use a
              hand.
            </p>
            @if (errors().message; as e) {
              <p class="error t-caption" id="cf-message-error">{{ e }}</p>
            }
          </div>

          <!-- Honeypot: people never see or fill this, bots usually do. -->
          <div class="trap" aria-hidden="true">
            <label for="cf-website">Leave this empty</label>
            <input
              id="cf-website"
              name="website"
              type="text"
              tabindex="-1"
              autocomplete="off"
            />
          </div>

          <div class="submit">
            <button
              type="submit"
              class="send"
              [disabled]="status() === 'sending'"
            >
              {{ status() === 'sending' ? 'Sending…' : 'Send message' }}
            </button>
            <div class="status" role="status" #statusRegion>
              @switch (status()) {
                @case ('sent') {
                  <ss-notification variant="success" heading="Message sent">
                    Thanks{{ sentName() ? ', ' + sentName() : '' }}. I'll reply
                    as soon as I can.
                  </ss-notification>
                }
                @case ('error') {
                  <ss-notification variant="error" heading="Message not sent">
                    {{ failure() }}
                  </ss-notification>
                }
              }
            </div>
          </div>
        </form>
      }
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
      /* No error token in the system yet. 5.9:1 on the tint in light, ~8:1 in dark. */
      --error: var(--brand-error-text-light, #b3261e);
    }
    @media (prefers-color-scheme: dark) {
      :host-context(:root:not([data-theme='light'])) {
        --error: var(--brand-error-text-dark, #ff9f98);
      }
    }
    :host-context(:root[data-theme='dark']) {
      --error: var(--brand-error-text-dark, #ff9f98);
    }
    .contact {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
      --pad: 96px;
      padding-block: var(--pad);
      p {
        max-width: 560px;
      }
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--spacing-sm);
    }
    .or {
      padding-inline: var(--spacing-xxs);
    }
    .divider {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      max-width: 560px;
      margin-top: var(--spacing-md);
    }
    .divider::before,
    .divider::after {
      content: '';
      flex: 1;
      border-top: 1px solid var(--border-default-default);
    }
    .sms {
      display: contents;
    }
    /* Text me is an sms: link, which only does something useful on a phone. Desktop gets LinkedIn and the form. */
    @media (hover: hover) and (pointer: fine) {
      .sms {
        display: none;
      }
    }
    .form {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
      max-width: 560px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xs);
    }
    input,
    textarea {
      box-sizing: border-box;
      width: 100%;
      padding: 12px 16px;
      font: inherit;
      /* iPhone Safari zooms the page when a field's text is under 16px, and the body text is 15px on phones. */
      font-size: max(16px, 1em);
      color: var(--text-default-default);
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-strong);
      border-radius: var(--border-radius-md);
    }
    textarea {
      resize: vertical;
      min-height: 140px;
    }
    input:focus-visible,
    textarea:focus-visible {
      outline: 2px solid var(--border-primary-default);
      outline-offset: 2px;
    }
    input[aria-invalid='true'],
    textarea[aria-invalid='true'] {
      border-color: var(--error);
    }
    .hint,
    .error {
      margin: 0;
    }
    .error {
      color: var(--error);
    }
    .trap {
      position: absolute;
      left: -9999px;
      width: 1px;
      height: 1px;
      overflow: hidden;
    }
    .submit {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--spacing-md);
    }
    /* The notification sits in the section's empty bottom padding instead of pushing the footer down,
       always leaving a spacing-lg gap beneath it. */
    .status ss-notification {
      margin-bottom: calc(-1 * (var(--pad) - var(--spacing-lg)));
    }
    .status {
      flex: 1 1 100%;
      margin: 0;
      /* Keeps the notification clear of the edge and the sticky header when it is scrolled into view. */
      scroll-margin-block: var(--spacing-xxl);
    }
    .send {
      padding: 10px 18px;
      font: inherit;
      font-size: var(--button-font-size);
      line-height: var(--button-line-height);
      cursor: pointer;
      color: var(--text-on-color-primary);
      background: var(--surface-primary-default);
      border: 1px solid var(--border-primary-default);
      border-radius: var(--border-radius-pill);
      transition:
        background-color 150ms,
        border-color 150ms;
    }
    .send:hover:not(:disabled) {
      background: var(--surface-primary-hover);
      border-color: var(--surface-primary-hover);
    }
    .send:focus-visible {
      outline: 2px solid var(--border-primary-default);
      outline-offset: 2px;
    }
    .send:disabled {
      cursor: progress;
      opacity: 0.7;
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
        --pad: var(--spacing-xxl);
      }
      .footer {
        flex-direction: column;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .send {
        transition: none;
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

  /**
   * The form posts to contact.formEndpoint in site.json. Until that is set it only shows while developing,
   * so a live page never offers a form that can't deliver.
   */
  readonly showForm = !!this.contact.formEndpoint || isDevMode();

  readonly status = signal<Status>('idle');
  readonly failure = signal('');
  readonly sentName = signal('');

  private readonly injector = inject(Injector);
  private readonly statusRegion =
    viewChild<ElementRef<HTMLElement>>('statusRegion');

  constructor() {
    // The notification sits under the button, which can be below the fold on a phone, so bring it
    // into view once it has rendered (no animation for people who asked for less motion).
    effect(() => {
      const status = this.status();
      if (status !== 'sent' && status !== 'error') return;
      afterNextRender(
        () => {
          const reduce = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
          ).matches;
          this.statusRegion()?.nativeElement.scrollIntoView({
            block: 'nearest',
            behavior: reduce ? 'auto' : 'smooth',
          });
        },
        { injector: this.injector },
      );
    });
  }
  readonly errors = signal<Partial<Record<Field, string>>>({});

  protected async send(event: Event, form: HTMLFormElement): Promise<void> {
    event.preventDefault();
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();

    const errors: Partial<Record<Field, string>> = {};
    if (!value('name')) errors.name = 'Enter your name.';
    if (!value('email')) errors.email = 'Enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) {
      errors.email = 'Enter an email address like name@example.com.';
    }
    if (!value('message'))
      errors.message = 'Tell me a little about how I can help.';
    this.errors.set(errors);

    const first = (['name', 'email', 'message'] as Field[]).find(
      (f) => errors[f],
    );
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    this.sentName.set(value('name').split(/\s+/)[0]);

    // A filled honeypot means a bot: say thanks and send nothing.
    if (value('website')) {
      this.status.set('sent');
      return;
    }

    if (!this.contact.formEndpoint) {
      this.failure.set('This form is not connected yet, so nothing was sent.');
      this.status.set('error');
      return;
    }

    this.status.set('sending');
    let reason = '';
    try {
      const response = await fetch(this.contact.formEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      });
      // A static server answers unknown paths with an HTML page, so insist on the endpoint's JSON.
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (response.ok && result?.ok) {
        form.reset();
        this.status.set('sent');
        return;
      }
      // Rejections the visitor can act on (too soon, bad input) say so; anything else is generic.
      if (response.status === 400 || response.status === 429) {
        reason = result?.error ?? '';
      }
    } catch {
      // Network failure: fall through to the generic message.
    }
    this.failure.set(
      reason ||
        `Something went wrong and your message was not sent. Please email ${this.contact.email} instead.`,
    );
    this.status.set('error');
  }
}
