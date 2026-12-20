import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

/**
 * Inline notification: a soft tinted card with an icon, a title and a line of detail.
 * The dismiss button is part of the component but off by default; turn it on with `dismissible`
 * and listen for `dismissed`. Announcing it is up to the caller: put it inside an element with
 * role="status" (or "alert") that is already on the page.
 */
@Component({
  selector: 'ss-notification',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'notification',
    '[class.success]': "variant() === 'success'",
    '[class.error]': "variant() === 'error'",
  },
  template: `
    <svg
      class="icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
      @if (variant() === 'success') {
        <path d="m8 12.5 2.8 2.8L16 9.8" />
      } @else {
        <path d="M12 7.5v5.5M12 16.3v.01" />
      }
    </svg>
    <div class="body">
      <p class="title">{{ heading() }}</p>
      <p class="detail"><ng-content /></p>
    </div>
    @if (dismissible()) {
      <button
        type="button"
        class="dismiss"
        (click)="dismissed.emit()"
        aria-label="Dismiss notification"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    }
  `,
  styles: `
    /* Colours are per theme (contrast checked for AA): title 10 to 14:1, detail 6 to 9:1, icon 5 to 8:1. */
    :host {
      --n-detail: var(--brand-detail-light, #4a3d30);
      --n-bg: var(--success-200);
      --n-border: var(--success-300);
      --n-icon: var(--success-800);
      --n-shadow: 0 4px 14px rgb(13 38 38 / 0.08);
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-sm);
      box-sizing: border-box;
      max-width: 560px;
      padding: var(--spacing-md);
      color: var(--text-default-default);
      background: var(--n-bg);
      border: 1px solid var(--n-border);
      border-radius: var(--border-radius-md);
      box-shadow: var(--n-shadow);
      animation: notification-in 220ms ease-out;
    }
    :host(.error) {
      --n-bg: var(--brand-error-bg-light, #fbe4e1);
      --n-border: var(--brand-error-edge-light, #f0b4ad);
      --n-icon: var(--brand-error-text-light, #b3261e);
      --n-shadow: 0 4px 14px rgb(120 30 20 / 0.08);
    }
    @media (prefers-color-scheme: dark) {
      :host-context(:root:not([data-theme='light'])) {
        --n-detail: var(--brand-detail-dark, #c9b8a8);
        --n-bg: var(--success-900);
        --n-border: var(--success-700);
        --n-icon: var(--success-300);
        --n-shadow: none;
      }
      :host-context(:root:not([data-theme='light'])).error {
        --n-bg: var(--brand-error-bg-dark, #3b1d1b);
        --n-border: var(--brand-error-edge-dark, #6e3430);
        --n-icon: var(--brand-error-text-dark, #ff9f98);
      }
    }
    :host-context(:root[data-theme='dark']) {
      --n-detail: var(--brand-detail-dark, #c9b8a8);
      --n-bg: var(--success-900);
      --n-border: var(--success-700);
      --n-icon: var(--success-300);
      --n-shadow: none;
    }
    :host-context(:root[data-theme='dark']).error {
      --n-bg: var(--brand-error-bg-dark, #3b1d1b);
      --n-border: var(--brand-error-edge-dark, #6e3430);
      --n-icon: var(--brand-error-text-dark, #ff9f98);
    }
    .icon {
      flex: none;
      margin-top: 1px;
      color: var(--n-icon);
    }
    .body {
      flex: 1;
      min-width: 0;
    }
    p {
      margin: 0;
    }
    .title {
      font-weight: 600;
    }
    .detail {
      margin-top: var(--spacing-xxs);
      color: var(--n-detail);
    }
    .dismiss {
      flex: none;
      display: grid;
      place-items: center;
      margin: -4px -4px 0 0;
      padding: 4px;
      color: inherit;
      background: none;
      border: 0;
      border-radius: var(--border-radius-sm, 6px);
      cursor: pointer;
    }
    .dismiss:hover {
      background: rgb(0 0 0 / 0.07);
    }
    .dismiss:focus-visible {
      outline: 2px solid var(--n-icon);
      outline-offset: 1px;
    }
    @keyframes notification-in {
      from {
        opacity: 0;
        transform: translateY(6px);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
      }
    }
  `,
})
export class Notification {
  readonly variant = input<'success' | 'error'>('success');
  readonly heading = input.required<string>();
  /** Shows the dismiss (X) button. Off by default. */
  readonly dismissible = input(false);
  readonly dismissed = output<void>();
}
