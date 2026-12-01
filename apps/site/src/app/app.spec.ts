import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { content } from '../content/content';

describe('App', () => {
  let page: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    page = fixture.nativeElement as HTMLElement;
  });

  it('renders the name as the only h1', () => {
    const h1s = page.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent).toContain('Sona');
    expect(h1s[0].textContent).toContain('Solanki');
  });

  it('renders a row for every role and a card for every project', () => {
    expect(page.querySelectorAll('[ss-experience-row]').length).toBe(content.experience.roles.length);
    expect(page.querySelectorAll('[ss-work-card]').length).toBe(content.work.projects.length);
  });

  it('links each case study PDF and opens it in a new tab', () => {
    const pdfs = [...page.querySelectorAll<HTMLAnchorElement>('a[href$=".pdf"][target="_blank"]')];
    expect(pdfs.map((a) => a.getAttribute('href'))).toEqual([
      'case-studies/la-bella-esthetics.pdf',
      'case-studies/base-zero.pdf',
      'case-studies/a-bit-past.pdf',
      'case-studies/roll-for-glory.pdf',
    ]);
    for (const a of pdfs) expect(a.rel).toBe('noopener');
  });
});
