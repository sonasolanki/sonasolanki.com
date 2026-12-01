import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { content } from '../../content/content';

interface NavItem {
  id: string;
  label: string;
}

/**
 * Sticky header (see app.scss) with no background: a name pill on the left and the pill nav on the right.
 *
 * At the top of the page the hero's h1 is the name, so the header's name pill is empty. As the page
 * scrolls, the h1 shrinks and slides up and left into the pill's spot while the pill's white fill fades
 * up behind it; when the h1 arrives the pill's own text takes over and stays pinned. Scrolling back up reverses it. With reduced motion the pill simply
 * appears once the h1 has scrolled under the header.
 *
 * The current section is highlighted as you scroll, and on mobile the nav folds into a Menu button.
 */
@Component({
  selector: 'ss-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.docked]': 'docked()' },
  template: `
    <header class="container bar">
      <a
        class="pill name t-h4"
        href="#top"
        [attr.aria-hidden]="docked() ? null : 'true'"
        [attr.tabindex]="docked() ? null : -1"
      >
        <span #nameText
          >{{ person.firstName }} <em>{{ person.lastName }}</em></span
        >
      </a>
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
    .pill {
      display: flex;
      margin: 0;
      padding: var(--spacing-xxs);
      list-style: none;
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      border-radius: var(--border-radius-pill);
    }
    .name {
      padding: calc(var(--spacing-xxs) + 2px) var(--spacing-md);
      color: var(--text-default-default);
      text-decoration: none;
      white-space: nowrap;
      letter-spacing: -0.02em;
      position: relative;
      isolation: isolate;
      /* The pill's fill and border are drawn by ::before so they can fade on their own. */
      background: none;
      border-color: transparent;
    }
    /* The white pill fades up behind the name as the hero h1 shrinks into it. Its opacity
       (--name-fill, 0 to 1) follows the same scroll progress as the h1. */
    .name::before {
      content: '';
      position: absolute;
      inset: -1px;
      z-index: -1;
      border-radius: inherit;
      background: var(--surface-default-default);
      border: 1px solid var(--border-default-default);
      opacity: var(--name-fill, 0);
    }
    /* The pill's own text takes over from the h1 once it arrives. */
    .name span {
      opacity: 0;
      transition: opacity 150ms ease;
    }
    :host(.docked) .name span {
      opacity: 1;
    }
    .bar > .name {
      pointer-events: none;
    }
    :host(.docked) .bar > .name {
      pointer-events: auto;
    }
    em {
      color: var(--text-primary-default);
      font-style: italic;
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
    @media (prefers-reduced-motion: reduce) {
      .name,
      .links,
      .menu {
        transition: none;
      }
    }
    @media (max-width: 767px) {
      .name {
        padding-block: calc(var(--spacing-xxs) + 6px);
      }
      .menu {
        display: block;
        background: var(--surface-default-default);
        border: 1px solid var(--border-default-default);
        padding: calc(var(--spacing-xs) + var(--spacing-xxs))
          calc(var(--spacing-md) + var(--spacing-xxs));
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
  readonly person = content.person;
  readonly items: NavItem[] = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'work', label: 'Work' },
  ];
  readonly active = signal('about');
  readonly open = signal(false);
  readonly docked = signal(false);
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly nameText =
    viewChild.required<ElementRef<HTMLElement>>('nameText');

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

      const stopMorph = this.morphHeroName();
      destroyRef.onDestroy(() => {
        observer.disconnect();
        stopMorph();
      });
    });
  }

  /**
   * Ties the hero h1 to scroll: over the distance it takes the h1 to scroll up to the header, it
   * scales down to the name pill's size and slides left to the pill's position. Once there it hides
   * and the pill shows. The eyebrow line above the h1 fades out over the first part of the same
   * scroll, so it's gone before the name passes it. Returns a cleanup function.
   */
  private morphHeroName(): () => void {
    const h1 = document.getElementById('hero-name');
    const target = this.nameText().nativeElement;
    const eyebrow = h1?.previousElementSibling as HTMLElement | null;
    if (!h1) {
      this.docked.set(true);
      this.host.style.setProperty('--name-fill', '1');
      return () => undefined;
    }
    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    );
    // Measured with the h1 untransformed; recomputed on resize and once web fonts load.
    let m = { range: 1, dx: 0, scale: 1 };
    let frame = 0;

    const measure = () => {
      h1.style.transform = '';
      const from = h1.getBoundingClientRect();
      const to = target.getBoundingClientRect(); // the header is sticky, so this is fixed in the viewport
      const scale =
        parseFloat(getComputedStyle(target).fontSize) /
        parseFloat(getComputedStyle(h1).fontSize);
      // Scroll distance until the shrunken h1 is centred on the pill's text.
      const endTop = to.top + to.height / 2 - (from.height * scale) / 2;
      const startTop = from.top + window.scrollY;
      m = {
        range: Math.max(1, startTop - endTop),
        dx: to.left - from.left,
        scale,
      };
      update();
    };

    const update = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / m.range));
      this.docked.set(p >= 1);
      this.host.style.setProperty('--name-fill', String(p));
      // Opacity only, so it applies with reduced motion too.
      if (eyebrow)
        eyebrow.style.opacity = p === 0 ? '' : String(Math.max(0, 1 - p / 0.6));
      if (reduceMotion?.matches) {
        h1.style.transform = '';
        h1.style.opacity = '';
        return;
      }
      h1.style.transformOrigin = 'left top';
      h1.style.transform =
        p === 0
          ? ''
          : `translateX(${m.dx * p}px) scale(${1 + (m.scale - 1) * p})`;
      h1.style.opacity = p >= 1 ? '0' : '';
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    reduceMotion?.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      reduceMotion?.removeEventListener('change', update);
      h1.style.transform = '';
      h1.style.opacity = '';
      if (eyebrow) eyebrow.style.opacity = '';
      this.host.style.removeProperty('--name-fill');
    };
  }
}
