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
      border: 1px solid var(--tag-edge, var(--border-default-default));
      background: var(--tag-fill, transparent);
      border-radius: var(--border-radius-pill);
      color: var(--tag-text, var(--text-default-muted));
      font-size: var(--caption-font-size);
      line-height: var(--caption-line-height);
    }
    /* Burnt orange (the tertiary colour) gives the tag a tinted fill, a visible edge and text that
       reads on both themes. Light uses the deep orange text on the pale peach tint; dark uses an
       orange wash with cream-orange text. */
    :host {
      --tag-text: var(--text-tertiary-default);
      --tag-fill: var(--surface-tertiary-subtle);
      --tag-edge: var(
        --brand-tag-edge-light,
        color-mix(in srgb, var(--text-tertiary-default) 35%, transparent)
      );
    }
    @media (prefers-color-scheme: dark) {
      :host-context(:root:not([data-theme='light'])) {
        --tag-text: var(--brand-tag-text-dark, #f0c2b0);
        --tag-fill: var(
          --brand-tag-fill-dark,
          color-mix(in srgb, #bd552c 16%, transparent)
        );
        --tag-edge: var(
          --brand-tag-edge-dark,
          color-mix(in srgb, #bd552c 55%, transparent)
        );
      }
    }
    :host-context(:root[data-theme='dark']) {
      --tag-text: var(--brand-tag-text-dark, #f0c2b0);
      --tag-fill: var(
          --brand-tag-fill-dark,
          color-mix(in srgb, #bd552c 16%, transparent)
        );
      --tag-edge: var(
          --brand-tag-edge-dark,
          color-mix(in srgb, #bd552c 55%, transparent)
        );
    }
  `,
})
export class Tag {}
