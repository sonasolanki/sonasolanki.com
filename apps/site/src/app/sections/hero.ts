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
        <div class="actions">
          <a
            ss-button
            [href]="links.resume"
            download="Sona_Solanki_DesignEngineer.pdf"
            >Resume</a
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
    }
    em {
      color: var(--text-primary-default);
      font-style: italic;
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
