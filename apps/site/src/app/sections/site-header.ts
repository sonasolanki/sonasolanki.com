import {
  ChangeDetectionStrategy,
  computed,
  effect,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  Injector,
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
 * At the top of the page the hero's h1 is the name, so the header's name pill is hidden. As the page
 * scrolls, the h1 shrinks and slides up and left into the pill's spot, carrying its own white pill
 * behind it; when it lands, the header pill takes over and stays pinned. Scrolling back up reverses it. With reduced motion the pill simply
 * appears once the h1 has scrolled under the header.
 *
 * The current section is highlighted as you scroll, and on mobile the nav folds into a Menu button.
 */
@Component({
  selector: 'ss-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="container bar">
      <div class="brand" [class.show]="showQuick()" [class.retract]="retract()">
        <!-- Goo filter: blur, then a hard alpha threshold, so shapes that get close melt together. -->
        <svg
          class="defs"
          width="0"
          height="0"
          aria-hidden="true"
          focusable="false"
        >
          <filter
            id="ss-goo-3"
            filterUnits="userSpaceOnUse"
            x="-40"
            y="-40"
            width="700"
            height="140"
            color-interpolation-filters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
            />
          </filter>
          <filter
            id="ss-goo-2"
            filterUnits="userSpaceOnUse"
            x="-40"
            y="-40"
            width="700"
            height="140"
            color-interpolation-filters="sRGB"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="5.5"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
            />
          </filter>
          <filter
            id="ss-goo-1"
            filterUnits="userSpaceOnUse"
            x="-40"
            y="-40"
            width="700"
            height="140"
            color-interpolation-filters="sRGB"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="3.5"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
            />
          </filter>
        </svg>
        <div class="namewrap">
          <!-- The pill backgrounds, drawn as two goo layers (border colour 1px bigger, then fill) so the
             drop that pulls away from the name pill keeps its outline. -->
          <div class="goo" aria-hidden="true">
            <div class="layer edge">
              <i class="b b1"></i><i class="b b2"></i>
            </div>
            <div class="layer fill">
              <i class="b b1"></i><i class="b b2"></i>
            </div>
          </div>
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
        </div>
        <div class="quick" [attr.aria-hidden]="showQuick() ? null : 'true'">
          <a
            class="icon"
            [href]="links.resume"
            download="Sona_Solanki_DesignEngineer.pdf"
            aria-label="Download resume (PDF)"
            title="Download resume"
          >
            <svg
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
              <path
                d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"
              />
              <path d="M14 3v5h5" />
              <path d="M12 11v6M9.5 14.5 12 17l2.5-2.5" />
            </svg>
          </a>
          <a
            class="icon"
            [href]="links.linkedin"
            target="_blank"
            rel="noopener"
            aria-label="LinkedIn (opens in a new tab)"
            title="LinkedIn (opens in a new tab)"
          >
            <svg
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
              <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 1 0-4 0" />
              <path
                d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"
              />
            </svg>
          </a>
        </div>
      </div>
      <nav aria-label="Main" #nav>
        <span class="indicator" aria-hidden="true" #indicator></span>
        <div class="actions">
          <button
            type="button"
            class="menu t-label"
            [attr.aria-expanded]="open()"
            aria-controls="site-nav"
            (click)="open.set(!open())"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <span class="menu-label">Menu</span>
          </button>
        </div>
        <ul id="site-nav" class="links" [class.open]="open()">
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
    :host {
      --pill-fill: var(--surface-default-default);
      --pill-edge: var(--border-default-default);
      --pill-lift: none;
    }
    /* In dark mode the page, fill and border are one small step apart, so the pills lift with a lighter
       fill, a stronger edge and a soft shadow. */
    @media (prefers-color-scheme: dark) {
      :host-context(:root:not([data-theme='light'])) {
        --pill-fill: var(--brand-pill-fill, #2a231c);
        --pill-edge: var(--brand-pill-edge, #4d4034);
        --pill-lift: 0 6px 18px rgba(0, 0, 0, 0.5);
      }
    }
    :host-context(:root[data-theme='dark']) {
      --pill-fill: var(--brand-pill-fill, #2a231c);
      --pill-edge: var(--brand-pill-edge, #4d4034);
      --pill-lift: 0 6px 18px rgba(0, 0, 0, 0.5);
    }
    /* Once the name has docked, the header is a band in the page colour so content scrolls under it
       instead of showing between and behind the pills. Before that the hero has nothing under it. */
    :host {
      display: block;
      border-bottom: 1px solid transparent;
      transition:
        background-color 200ms,
        border-color 200ms;
    }
    :host(.docked) {
      background: color-mix(
        in srgb,
        var(--surface-default-page) 65%,
        transparent
      );
      border-bottom-color: color-mix(
        in srgb,
        var(--text-default-default) 12%,
        transparent
      );
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      backdrop-filter: blur(18px) saturate(160%);
    }
    /* Without blur, or for people who ask for less transparency, the band is nearly solid so the
       nav stays legible over the content. */
    @supports not (
      (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))
    ) {
      :host(.docked) {
        background: color-mix(
          in srgb,
          var(--surface-default-page) 94%,
          transparent
        );
      }
    }
    @media (prefers-reduced-transparency: reduce) {
      :host(.docked) {
        background: color-mix(
          in srgb,
          var(--surface-default-page) 96%,
          transparent
        );
        -webkit-backdrop-filter: none;
        backdrop-filter: none;
      }
    }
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
      background: var(--pill-fill);
      border: 1px solid var(--pill-edge);
      border-radius: var(--border-radius-pill);
    }
    .name {
      padding: calc(var(--spacing-xxs) + 2px) var(--spacing-md);
      color: var(--text-default-default);
      text-decoration: none;
      white-space: nowrap;
      letter-spacing: -0.02em;
      /* Hidden until the hero h1, with its own pill, lands exactly here; then this takes over
         in the same frame, so there is no fade to see. */
      visibility: hidden;
    }
    :host(.docked) .name {
      visibility: visible;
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
    /* Desktop: once the sliding highlight is placed, it shows the active section instead of the
       link's own fill, so moving between sections glides rather than jumps. */
    nav.has-indicator .links a.active:not(:hover) {
      background: none;
    }
    .indicator {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 0;
      width: var(--ind-w, 0);
      height: var(--ind-h, 0);
      border-radius: var(--border-radius-pill);
      background: var(--surface-primary-subtle);
      opacity: 0;
      transform: translate(var(--ind-x, 0), var(--ind-y, 0));
      pointer-events: none;
    }
    nav.has-indicator .indicator {
      opacity: 1;
    }
    /* Added a frame after the first placement, so the highlight starts in place instead of
       sliding in from the corner. */
    nav.has-indicator.glide .indicator {
      transition:
        transform 450ms cubic-bezier(0.3, 0.7, 0.2, 1),
        width 450ms cubic-bezier(0.3, 0.7, 0.2, 1);
    }
    .menu {
      display: none;
      font: inherit;
      cursor: pointer;
      background: none;
      border: 0;
    }
    /* Desktop: one pill holds the links, then the Resume and LinkedIn icon buttons. */
    nav {
      position: relative;
      box-shadow: var(--pill-lift);
      display: flex;
      align-items: center;
      gap: 2px;
      padding: var(--spacing-xxs);
      background: var(--pill-fill);
      border: 1px solid var(--pill-edge);
      border-radius: var(--border-radius-pill);
    }
    .actions {
      display: contents;
    }
    .links {
      position: relative;
      z-index: 1;
      display: flex;
      order: 1;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .brand {
      --gap: var(--spacing-md);
      /* Size of the drop: two 34px icon buttons, 2px between, 4px padding and 1px border. */
      --qw: 80px;
      --qh: 44px;
      /* How far left of its resting place the drop starts, so it is tucked inside the name pill. */
      --tuck: calc(-1 * (var(--qw) + var(--gap) + 14px));
      /* How far the drop stretches while it is pulled away (wider and flatter on desktop). */
      --sx: 1.28;
      --sy: 0.84;
      display: flex;
      align-items: center;
      gap: var(--gap);
    }
    .defs {
      position: absolute;
    }
    .namewrap {
      position: relative;
    }
    .goo,
    .layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .goo {
      z-index: 0;
      /* The shadow sits on the pill shapes only, not on .namewrap: a filter there would make the name
         its own stacking context and put it in front of the icons that tuck behind it. */
      filter: drop-shadow(var(--pill-lift));
    }
    .edge {
      --inf: 0px;
      --c: var(--pill-edge);
    }
    .fill {
      --inf: -1px;
      --c: var(--pill-fill);
    }
    .b {
      position: absolute;
      background: var(--c);
      border-radius: 999px;
    }
    .b1 {
      inset: calc(-1 * var(--inf));
    }
    .b2 {
      top: 50%;
      left: calc(100% + var(--gap) - var(--inf));
      width: calc(var(--qw) + 2 * var(--inf));
      height: calc(var(--qh) + 2 * var(--inf));
      margin-top: calc(-0.5 * var(--qh) - var(--inf));
      transform-origin: left center;
      transform: translateX(var(--tuck)) scale(0.6);
    }
    .name {
      position: relative;
      z-index: 2;
    }
    /* Resume and LinkedIn. The drop (.b2) and its icons start tucked inside the name pill. Coming
       out, the drop is pulled out like water, with a neck that stretches and snaps, overshoots, and
       wobbles to rest; going back it is drawn in again. Icons travel with it but stay sharp. */
    .quick {
      position: relative;
      z-index: 1;
      box-sizing: border-box;
      display: flex;
      gap: 2px;
      width: var(--qw);
      height: var(--qh);
      padding: var(--spacing-xxs);
      border: 1px solid transparent;
      visibility: hidden;
      transform-origin: left center;
      transform: translateX(var(--tuck)) scale(0.6);
      /* Stays visible through the return trip, then hides. */
      transition: visibility 0s linear 600ms;
    }
    .brand.show .b2,
    .brand.show .quick {
      transform: none;
    }
    .brand.show .quick {
      visibility: visible;
      transition-delay: 0s;
    }
    /* The drop starts as a smaller blob inside the name pill, which sits in front of it. It pulls
       out from behind (the goo filter draws the teardrop and the neck), the neck thins and snaps, and
       it settles as its own pill. The icons ride on the very same keyframes. The filter only runs
       during the motion, so at rest both pills are crisp. */
    .brand.show .b2,
    .brand.show .quick {
      animation: drop-out 1400ms linear both;
    }
    .brand.show .layer {
      animation: goo-on 1400ms step-end both;
    }
    .brand.retract:not(.show) .b2,
    .brand.retract:not(.show) .quick {
      animation: drop-in 600ms cubic-bezier(0.55, 0, 0.8, 0.45) both;
    }
    .brand.retract:not(.show) .layer {
      animation: goo-on 600ms step-end both;
    }
    /* Scrolled back to the hero: the header name hands over to the hero's own pill in the same frame,
       so the drop (which has nothing left to hide behind) has to go in that frame too. Fading it
       instead leaves a stray pill hanging next to the hero for a moment: a flash. In normal
       scrolling the drop has already retracted behind the name long before this point. */
    .b1 {
      opacity: 0;
    }
    :host(.docked) .b1 {
      opacity: 1;
    }
    :host(:not(.docked)) .brand .b2,
    :host(:not(.docked)) .brand .quick,
    :host(:not(.docked)) .brand .layer {
      animation: none;
    }
    :host(:not(.docked)) .b2 {
      opacity: 0;
    }
    :host(:not(.docked)) .quick {
      visibility: hidden;
      transition: none;
    }
    @keyframes drop-out {
      from {
        transform: translateX(var(--tuck)) scale(0.6);
        animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
      }
      55% {
        /* Pulled out and stretched: still joined to the name pill by a thinning neck. */
        transform: translateX(calc(-0.1 * var(--qw)))
          scale(var(--sx), var(--sy));
        animation-timing-function: cubic-bezier(0.25, 0.7, 0.3, 1);
      }
      to {
        transform: none;
      }
    }
    @keyframes drop-in {
      from {
        transform: none;
      }
      to {
        transform: translateX(var(--tuck)) scale(0.6);
      }
    }
    /* The neck: a strong blur while the drop is still pulling away, then weaker and weaker, so the
       bridge thins, snaps, and the drop travels on alone. */
    @keyframes goo-on {
      0%,
      54% {
        filter: url(#ss-goo-3);
      }
      55%,
      69% {
        filter: url(#ss-goo-2);
      }
      70%,
      99% {
        filter: url(#ss-goo-1);
      }
      100% {
        filter: none;
      }
    }
    .icon {
      position: relative;
      display: grid;
      width: 34px;
      height: 34px;
      place-items: center;
      border-radius: var(--border-radius-pill);
      color: var(--text-default-default);
    }
    /* Invisible hit area so the 34px icons take a 44px tap. */
    .icon::after {
      content: '';
      position: absolute;
      inset: -5px;
    }
    .icon:hover,
    .menu:hover {
      background: var(--surface-primary-subtle);
    }
    @media (prefers-reduced-motion: reduce) {
      :host,
      .name,
      .links,
      .menu {
        transition: none;
      }
      .b2,
      .quick,
      .layer {
        animation: none !important;
      }
      nav.has-indicator.glide .indicator {
        transition: none;
      }
    }
    @media (max-width: 767px) {
      .bar {
        gap: var(--spacing-xs);
      }
      .brand {
        --gap: var(--spacing-xs);
        --qw: 72px;
        --qh: 40px;
        --sx: 1.1;
        --sy: 0.92;
      }
      .name {
        padding: calc(var(--spacing-xxs) + 6px) var(--spacing-sm);
      }
      .icon {
        width: 30px;
        height: 30px;
      }
      /* 44px tall; side by side the icons only have 2px between them, so they widen without overlapping. */
      .icon::after {
        inset: -7px -1px;
      }
      /* One pill holding the two icon buttons and Menu, all on the same level. */
      /* The dropdown keeps a plain fill on the active link; the sliding highlight is desktop only. */
      .indicator {
        display: none;
      }
      nav.has-indicator .links a.active:not(:hover) {
        background: var(--surface-primary-subtle);
      }
      nav {
        position: static;
        box-shadow: none;
        display: block;
        padding: 0;
        background: none;
        border: 0;
      }
      .actions {
        box-shadow: var(--pill-lift);
        display: flex;
        align-items: center;
        gap: 2px;
        padding: var(--spacing-xxs);
        background: var(--pill-fill);
        border: 1px solid var(--pill-edge);
        border-radius: var(--border-radius-pill);
      }
      .menu {
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-xs);
        min-height: 34px;
        box-sizing: border-box;
        padding: 0 var(--spacing-sm);
        font-size: var(--label-font-size);
      }
      .links {
        display: none;
        position: absolute;
        z-index: 10;
        right: var(--spacing-lg);
        top: calc(100% - var(--spacing-sm));
        flex-direction: column;
        padding: var(--spacing-xxs);
        background: var(--pill-fill);
        border: 1px solid var(--pill-edge);
        border-radius: var(--border-radius-lg);
      }
      .links.open {
        display: flex;
      }
    }
    /* Very narrow phones: the hamburger stands alone and the word stays for screen readers. */
    @media (max-width: 379px) {
      .menu-label {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .menu {
        width: 34px;
        justify-content: center;
        padding: 0;
      }
    }
  `,
})
export class SiteHeader {
  readonly person = content.person;
  readonly links = content.links;
  readonly items: NavItem[] = [
    { id: 'about', label: 'About' },
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
  ];
  readonly active = signal('about');
  readonly open = signal(false);
  readonly docked = signal(false);
  /** True while the page's own Resume / LinkedIn buttons are all out of view and the hero's have been scrolled past. */
  readonly ctaOffscreen = signal(false);
  readonly showQuick = computed(() => this.docked() && this.ctaOffscreen());
  /** True only while the drop is leaving with the name still docked, the one case that plays the
   *  return trip. (Docking or un-docking with the drop already away must not play it, or the drop
   *  flashes at its resting place for a moment.) */
  readonly retract = signal(false);
  private wasShowing = false;
  private readonly nameText =
    viewChild.required<ElementRef<HTMLElement>>('nameText');
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  private readonly indicator =
    viewChild.required<ElementRef<HTMLElement>>('indicator');

  constructor() {
    const destroyRef = inject(DestroyRef);
    const injector = inject(Injector);
    // Slide the desktop highlight to the active link whenever the section changes.
    effect(() => {
      this.active();
      afterNextRender(() => this.placeIndicator(), { injector });
    });
    effect(() => {
      const show = this.showQuick();
      this.retract.set(!show && this.wasShowing && this.docked());
      this.wasShowing = show;
    });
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

      // Shortcut icons in the header show only while none of the page's own Resume / LinkedIn
      // buttons is in view. The top margin skips the strip hidden under the sticky header.
      // The hero's buttons also have to be scrolled past (above the view), not just not reached:
      // on a short screen they start below the fold, and counting that as "out of view" dropped the
      // pill out as the name docked, then pulled it back a moment later when the buttons came in.
      const visible = new Set<Element>();
      const ctas = Array.from(document.querySelectorAll('[data-quick-links]'));
      let heroCtaBelow = true;
      const update = () =>
        this.ctaOffscreen.set(
          ctas.length > 0 && visible.size === 0 && !heroCtaBelow,
        );
      const ctaObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
          }
          update();
        },
        { rootMargin: '-90px 0px 0px 0px' },
      );
      ctas.forEach((el) => ctaObserver.observe(el));
      // A root stretched far above the view: the hero's buttons "intersect" it once they are in view
      // or above it, so this fires even when a nav link jumps straight past them.
      const belowObserver = new IntersectionObserver(
        ([entry]) => {
          heroCtaBelow = !entry.isIntersecting;
          update();
        },
        { rootMargin: '100000px 0px 0px 0px' },
      );
      if (ctas[0]) belowObserver.observe(ctas[0]);

      // Layout changes (window size, web fonts arriving) move the links, so the highlight jumps to
      // match instead of sliding.
      const realign = () => this.placeIndicator(true);
      window.addEventListener('resize', realign);
      document.fonts?.ready.then(realign);

      const stopMorph = this.morphHeroName();
      destroyRef.onDestroy(() => {
        observer.disconnect();
        ctaObserver.disconnect();
        belowObserver.disconnect();
        window.removeEventListener('resize', realign);
        stopMorph();
      });
    });
  }

  /**
   * Moves the shared highlight behind the active nav link (desktop only). The first placement and
   * any `jump` land in place; after that, section changes glide (see `.glide` in the styles).
   */
  private placeIndicator(jump = false): void {
    const nav = this.nav().nativeElement;
    const indicator = this.indicator().nativeElement;
    const link = nav.querySelector<HTMLElement>('.links a.active');
    if (
      !link ||
      !link.offsetWidth ||
      getComputedStyle(indicator).display === 'none'
    ) {
      nav.classList.remove('has-indicator', 'glide');
      return;
    }
    if (jump) nav.classList.remove('glide');
    const box = nav.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    indicator.style.setProperty(
      '--ind-x',
      `${rect.left - box.left - nav.clientLeft}px`,
    );
    indicator.style.setProperty(
      '--ind-y',
      `${rect.top - box.top - nav.clientTop}px`,
    );
    indicator.style.setProperty('--ind-w', `${rect.width}px`);
    indicator.style.setProperty('--ind-h', `${rect.height}px`);
    nav.classList.add('has-indicator');
    if (!nav.classList.contains('glide')) {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => nav.classList.add('glide')),
      );
    }
  }

  /**
   * Ties the hero h1 to scroll: over the distance it takes the h1 to scroll up to the header, it
   * scales down to the name pill's size and slides left to the pill's position, with a pill drawn
   * behind it (hero.ts, h1::before) that fades in early and is sized so that, scaled down, it
   * matches the header pill exactly. Once there the h1 hides and the header pill shows. The eyebrow line above the h1 fades out over the first part of the same
   * scroll, so it's gone before the name passes it. Returns a cleanup function.
   */
  private morphHeroName(): () => void {
    const h1 = document.getElementById('hero-name');
    const target = this.nameText().nativeElement;
    const eyebrow = h1?.previousElementSibling as HTMLElement | null;
    const hostEl = target.closest('ss-site-header') as HTMLElement;
    // The h1 hides and the header pill shows in the same frame. The class is toggled directly rather
    // than through a signal, because change detection can land a frame after the h1's opacity change,
    // and that one frame with neither visible reads as a flash. The signal only drives aria and tabindex.
    const setDocked = (docked: boolean) => {
      hostEl.classList.toggle('docked', docked);
      this.docked.set(docked);
    };
    if (!h1) {
      setDocked(true);
      return () => undefined;
    }
    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    );
    // Measured with the h1 untransformed; recomputed on resize and once web fonts load.
    let m = { range: 1, dx: 0, scale: 1, opszFrom: 144, opszTo: 26 };
    let frame = 0;

    const clampOpsz = (v: number) => Math.min(144, Math.max(9, v));

    const measure = () => {
      h1.style.transform = '';
      h1.style.fontVariationSettings = '';
      const from = h1.getBoundingClientRect();
      const to = target.getBoundingClientRect(); // the header is sticky, so this is fixed in the viewport
      const pill = target.parentElement!.getBoundingClientRect();
      const fromSize = parseFloat(getComputedStyle(h1).fontSize);
      const toSize = parseFloat(getComputedStyle(target).fontSize);
      const scale = toSize / fromSize;
      // Fraunces redraws its letters for the size (the opsz axis), so 100px type is narrower and
      // finer than the same text at 26px. The h1 blends to the small size's optical size as it
      // shrinks, so at the end its letters, and its width, match the header name exactly.
      const opszFrom = clampOpsz(fromSize);
      const opszTo = clampOpsz(toSize);
      h1.style.fontVariationSettings = `'opsz' ${opszTo}`;
      const endWidth = h1.getBoundingClientRect().width;
      h1.style.fontVariationSettings = '';
      // The h1's pill, in its own unscaled pixels, so that at the end scale it covers the header pill.
      const px = (v: number) => `${v / scale}px`;
      h1.style.setProperty('--pill-left', px(to.left - pill.left));
      h1.style.setProperty(
        '--pill-right',
        px(pill.right - (to.left + endWidth * scale)),
      );
      h1.style.setProperty(
        '--pill-block',
        px((pill.height - from.height * scale) / 2),
      );
      h1.style.setProperty('--pill-border', px(1));
      // Scroll distance until the shrunken h1 is centred on the pill's text.
      const endTop = to.top + to.height / 2 - (from.height * scale) / 2;
      const startTop = from.top + window.scrollY;
      m = {
        range: Math.max(1, startTop - endTop),
        dx: to.left - from.left,
        scale,
        opszFrom,
        opszTo,
      };
      update();
    };

    const update = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / m.range));
      setDocked(p >= 1);
      // Opacity only, so it applies with reduced motion too.
      if (eyebrow)
        eyebrow.style.opacity = p === 0 ? '' : String(Math.max(0, 1 - p / 0.6));
      if (reduceMotion?.matches) {
        h1.style.transform = '';
        h1.style.fontVariationSettings = '';
        h1.style.opacity = '';
        h1.style.removeProperty('--pill');
        return;
      }
      // The pill fades in between 15% and 50% of the move, so it's there behind the name as it travels
      // but doesn't show while the h1 is still full size (where the pill would overhang the page edge).
      h1.style.setProperty(
        '--pill',
        String(Math.min(1, Math.max(0, (p - 0.15) / 0.35))),
      );
      // Ease-out, so the name decelerates into the header instead of stopping dead. The h1 already
      // scrolls up at scroll speed, so the vertical correction is range * (p - e): zero at both
      // ends, and it cancels the scroll speed exactly as the name arrives.
      const e = Math.sin((p * Math.PI) / 2);
      h1.style.transformOrigin = 'left top';
      h1.style.transform =
        p === 0
          ? ''
          : `translate(${m.dx * e}px, ${m.range * (p - e)}px) scale(${1 + (m.scale - 1) * e})`;
      h1.style.fontVariationSettings =
        p === 0 ? '' : `'opsz' ${m.opszFrom + (m.opszTo - m.opszFrom) * e}`;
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
      h1.style.fontVariationSettings = '';
      h1.style.opacity = '';
      if (eyebrow) eyebrow.style.opacity = '';
      for (const v of [
        '--pill',
        '--pill-left',
        '--pill-right',
        '--pill-block',
        '--pill-border',
      ])
        h1.style.removeProperty(v);
    };
  }
}
