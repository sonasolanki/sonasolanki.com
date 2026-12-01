import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';

interface NavItem {
  id: string;
  label: string;
}

/**
 * Name plus the pill nav. The header is sticky (see app.scss) with no background; once the
 * page scrolls the name and nav each sit in their own pill at the top left and right. The
 * current section is highlighted as you scroll, and on mobile the nav folds into a Menu button.
 */
@Component({
  selector: 'ss-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.scrolled]': 'scrolled()' },
  template: `
    <header class="container bar">
      <a class="t-label name" href="#top">Sona Solanki</a>
      <nav aria-label="Main">
        <button
          type="button"
          class="pill menu t-label"
          [attr.aria-expanded]="open()"
          aria-controls="site-nav"
          (click)="open.set(!open())"
        >
          Menu
        </button>
        <ul id="site-nav" class="pill links" [class.open]="open()">
          @for (item of items; track item.id) {
            <li>
              <a
                class="t-label"
                [href]="'#' + item.id"
                [class.active]="active() === item.id"
                [attr.aria-current]="active() === item.id ? 'true' : null"
                (click)="open.set(false)"
                >{{ item.label }}</a
              >
            </li>
          }
        </ul>
      </nav>
    </header>
  `,
  styles: `
    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-block: var(--spacing-lg);
      position: relative;
      /* The bar spans the page; only its contents take clicks so the content underneath stays usable. */
      pointer-events: none;
    }
    .bar > * {
      pointer-events: auto;
    }
    /* At the top the name sits flush with the page edge as plain text. Once the page scrolls it
       stays pinned on the left and slides into a pill that matches the nav, so it reads over content. */
    .name {
      display: block;
      padding: calc(var(--spacing-xs) + var(--spacing-xxs)) var(--spacing-md);
      margin-inline-start: calc(-1 * (var(--spacing-md) + 1px));
      border: 1px solid transparent;
      border-radius: var(--border-radius-pill);
      color: var(--text-default-default);
      text-decoration: none;
    }
    :host(.scrolled) .name {
      margin-inline-start: 0;
      background: var(--surface-default-default);
      border-color: var(--border-default-default);
    }
    .name,
    .links,
    .menu {
      transition-property: margin, background-color, border-color, box-shadow;
      transition-duration: 200ms;
    }
    :host(.scrolled) .name,
    :host(.scrolled) .links,
    :host(.scrolled) .menu {
      box-shadow: 0 4px 16px color-mix(in srgb, var(--text-default-default) 12%, transparent);
    }
    @media (prefers-reduced-motion: reduce) {
      .name,
      .links,
      .menu {
        transition: none;
      }
    }
    .pill {
      display: flex;
      margin: 0;
      padding: var(--spacing-xxs);
      list-style: none;
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-pill);
    }
    .links a,
    .menu {
      display: block;
      padding: var(--spacing-xs) var(--spacing-md);
      border-radius: var(--border-radius-pill);
      text-decoration: none;
      color: var(--text-default-default);
    }
    .links a:hover,
    .links a.active {
      background: var(--surface-primary-subtle);
    }
    .menu {
      display: none;
      font: inherit;
      cursor: pointer;
    }
    @media (max-width: 767px) {
      .menu {
        display: block;
        background: var(--surface-default-default);
        border: 1px solid var(--border-default-default);
        padding: calc(var(--spacing-xs) + var(--spacing-xxs)) calc(var(--spacing-md) + var(--spacing-xxs));
        font-size: var(--label-font-size);
      }
      .links {
        display: none;
        position: absolute;
        z-index: 10;
        right: var(--spacing-lg);
        top: calc(100% - var(--spacing-sm));
        flex-direction: column;
        border-radius: var(--border-radius-lg);
      }
      .links.open {
        display: flex;
      }
    }
  `,
})
export class SiteHeader {
  readonly items: NavItem[] = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'work', label: 'Work' },
  ];
  readonly active = signal('about');
  readonly open = signal(false);
  readonly scrolled = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) this.active.set(entry.target.id);
          }
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      for (const item of this.items) {
        const el = document.getElementById(item.id);
        if (el) observer.observe(el);
      }
      const onScroll = () => this.scrolled.set(window.scrollY > 8);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => {
        observer.disconnect();
        window.removeEventListener('scroll', onScroll);
      });
    });
  }
}
