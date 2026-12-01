import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Skill or technology pill. Mirrors the Figma "Tag" component. */
@Component({
  selector: 'li[ss-tag]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      padding: var(--spacing-xxs) var(--spacing-sm);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-pill);
      color: var(--text-default-muted);
      font-size: var(--caption-font-size);
      line-height: var(--caption-line-height);
    }
  `,
})
export class Tag {}
