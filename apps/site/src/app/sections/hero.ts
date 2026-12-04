import { ChangeDetectionStrategy, Component } from '@angular/core';
import { content } from '../../content/content';
import { Button } from '../ui/button';

/**
 * Intro with the ringed photo. On desktop the photo sits in its own column; on mobile a smaller copy
 * floats right inside the first paragraph so the text wraps around and then under it.
 */
@Component({
  selector: 'ss-hero',
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" class="container hero" aria-labelledby="hero-name">
      <div class="intro">
        <p class="t-label eyebrow">{{ person.eyebrow }}</p>
        <h1 id="hero-name" class="t-display">
          {{ person.firstName }} <em>{{ person.lastName }}</em>
        </h1>
        <p class="t-body-lg">
          <span class="photo inline"
            ><img [src]="person.photo" alt="" width="112" height="112"
          /></span>
          {{ person.intro[0] }}
        </p>
        @for (paragraph of person.intro.slice(1); track $index) {
          <p class="t-body-lg">{{ paragraph }}</p>
        }
        @if (person.currently) {
          <p class="currently t-body">
            <span class="t-label tag"
              ><span class="dot" aria-hidden="true"></span>Currently<span
                class="visually-hidden"
                >:</span
              ></span
            >
            <span>{{ person.currently }}</span>
          </p>
        }
        <div class="actions" data-quick-links>
          <a
            ss-button
            [href]="links.resume"
            download="Sona_Solanki_DesignEngineer.pdf"
            >Resume<span class="visually-hidden"> (PDF download)</span></a
          >
          <a ss-button icon="linkedin" [href]="links.linkedin" [newTab]="true"
            >LinkedIn</a
          >
        </div>
      </div>
      <figure class="photo side">
        <img
          [src]="person.photo"
          [alt]="person.photoAlt"
          width="420"
          height="420"
          fetchpriority="high"
        />
      </figure>
    </section>
  `,
  styles: `
    .hero {
      /* The hero starts below the header, so a plain jump to #about (the About link) stopped short of
         the page top and left the name pill caught mid-morph. A margin taller than any offset makes
         every jump here land at the very top; the browser clamps it at 0. */
      scroll-margin-top: 100vh;
      display: flex;
      align-items: center;
      gap: var(--spacing-xxxl);
      padding-top: var(--spacing-xxxl);
      padding-bottom: var(--spacing-section);
    }
    .intro {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
      flex: 0 1 660px;
    }
    .eyebrow {
      color: var(--text-tertiary-default);
    }
    /* Above the sticky header (z-index 30) so it stays visible as it shrinks into the name pill. */
    h1 {
      position: relative;
      z-index: 31;
      width: fit-content;
    }
    /* The pill that travels with the name into the header. site-header.ts sets its size and opacity
       as the page scrolls; at the top of the page it's invisible. */
    h1::before {
      content: '';
      position: absolute;
      inset: calc(-1 * var(--pill-block, 0px)) calc(-1 * var(--pill-right, 0px))
        calc(-1 * var(--pill-block, 0px)) calc(-1 * var(--pill-left, 0px));
      z-index: -1;
      border-radius: 9999px;
      background: var(--surface-default-default);
      border: var(--pill-border, 1px) solid var(--border-default-default);
      opacity: var(--pill, 0);
      pointer-events: none;
    }
    em {
      color: var(--text-primary-default);
      font-style: italic;
    }
    .currently {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      padding: var(--spacing-xs) var(--spacing-md);
      background: var(--surface-secondary-subtle);
      border: 1px solid
        color-mix(in srgb, var(--surface-secondary-default) 55%, transparent);
      border-radius: var(--border-radius-lg);
    }
    .tag {
      flex: none;
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-xs);
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-sm);
    }
    .photo {
      flex: none;
      padding: 2px;
      border: 2px solid var(--text-default-default);
      border-radius: 50%;
      img {
        border-radius: 50%;
        object-fit: cover;
        background: var(--surface-primary-subtle);
      }
    }
    .side {
      margin-left: auto;
      img {
        width: 420px;
        height: 420px;
      }
    }
    .inline {
      display: none;
    }
    @media (max-width: 1023px) {
      .side img {
        width: 300px;
        height: 300px;
      }
    }
    @media (max-width: 767px) {
      .hero {
        padding-top: var(--spacing-xl);
        padding-bottom: var(--spacing-xxl);
      }
      .side {
        display: none;
      }
      .inline {
        display: block;
        float: right;
        shape-outside: circle(50%);
        margin: 0 0 var(--spacing-xs) var(--spacing-md);
        img {
          width: 112px;
          height: 112px;
        }
      }
    }
  `,
})
export class Hero {
  readonly person = content.person;
  readonly links = content.links;
}
