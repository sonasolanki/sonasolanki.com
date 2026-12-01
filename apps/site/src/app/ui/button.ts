import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Pill link styled as a button. Mirrors the Figma "Button" component (Style=Filled | Secondary). */
@Component({
  selector: 'a[ss-button]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ss-button',
    '[class.filled]': "variant() === 'filled'",
    '[attr.target]': "newTab() ? '_blank' : null",
    '[attr.rel]': "newTab() ? 'noopener' : null",
  },
  template: `
    @if (icon() === 'linkedin') {
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
        stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 1 0-4 0" />
        <path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" />
      </svg>
    }
    <ng-content />
    @if (newTab()) {
      <span class="visually-hidden"> (opens in a new tab)</span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-xs);
      padding: 10px 18px;
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-pill);
      color: var(--text-default-default);
      font-size: var(--button-font-size);
      line-height: var(--button-line-height);
      text-decoration: none;
      white-space: nowrap;
      transition: background-color 150ms, border-color 150ms;
    }
    :host(:hover) {
      border-color: var(--border-default-strong);
    }
    :host(.filled) {
      background: var(--surface-primary-default);
      border-color: var(--border-primary-default);
      color: var(--text-on-color-primary);
    }
    :host(.filled:hover) {
      background: var(--surface-primary-hover);
      border-color: var(--surface-primary-hover);
    }
  `,
})
export class Button {
  readonly variant = input<'filled' | 'secondary'>('secondary');
  readonly icon = input<'linkedin' | null>(null);
  readonly newTab = input(false);
}
