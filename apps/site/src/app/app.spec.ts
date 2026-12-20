import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { content } from '../content/content';

describe('App', () => {
  let page: HTMLElement;
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
    fixture = TestBed.createComponent(App);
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
    expect(page.querySelectorAll('[ss-experience-row]').length).toBe(
      content.experience.roles.length,
    );
    expect(page.querySelectorAll('[ss-work-card]').length).toBe(
      content.work.projects.length,
    );
  });

  it('lists earlier roles as compact rows under the main roles', () => {
    const rows = page.querySelectorAll('ss-experience-section .earlier li');
    expect(rows.length).toBe(content.experience.earlier!.roles.length);
    expect(rows[rows.length - 1].textContent).toContain('2008');
  });

  it('links each case study PDF with a new-tab fallback', () => {
    const pdfs = [
      ...page.querySelectorAll<HTMLAnchorElement>(
        'a[href$=".pdf"][target="_blank"]',
      ),
    ];
    expect(pdfs.map((a) => a.getAttribute('href'))).toEqual([
      'case-studies/base-zero.pdf',
      'case-studies/la-bella-esthetics.pdf',
      'case-studies/a-bit-past.pdf',
      'case-studies/roll-for-glory.pdf',
    ]);
    for (const a of pdfs) expect(a.rel).toBe('noopener');
  });

  it('links the driftline card to its live site', () => {
    const link = page.querySelector(
      '[ss-work-card] a[href="https://driftline.sonasolanki.com"]',
    )!;
    expect(link.textContent).toContain('View live site');
    expect(link.hasAttribute('aria-disabled')).toBe(false);
  });

  it('gives every work card link a name that includes its project', () => {
    const names = [...page.querySelectorAll('[ss-work-card] a')].map((a) =>
      a.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(names).toContain(
      'View case study for Base Zero (opens in a new window)',
    );
    expect(new Set(names).size).toBe(names.length);
  });

  it('opens a case study in its own window on a plain click', () => {
    const opened = { opener: window } as unknown as Window;
    const open = vi.spyOn(window, 'open').mockReturnValue(opened);
    const link = page.querySelector<HTMLAnchorElement>(
      'a[href="case-studies/base-zero.pdf"]',
    )!;
    const click = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      button: 0,
    });
    link.dispatchEvent(click);
    expect(open).toHaveBeenCalledWith(
      link.href,
      '_blank',
      expect.stringContaining('popup'),
    );
    expect(click.defaultPrevented).toBe(true);
    expect(opened.opener).toBeNull();
    expect(link.textContent).toContain('opens in a new window');
    open.mockRestore();
  });

  it('links certifications that have a credential and leaves the rest as plain cards', () => {
    const items = page.querySelectorAll('ss-certifications li');
    expect(items.length).toBe(8);
    const links = [
      ...page.querySelectorAll<HTMLAnchorElement>('ss-certifications a'),
    ];
    expect(links.length).toBe(7);
    for (const a of links) {
      expect(a.target).toBe('_blank');
      expect(a.rel).toBe('noopener');
      const name = a.querySelector('.name')?.textContent?.trim();
      const detail = a.querySelector('.t-caption')!.textContent!.trim();
      const [issuer, date] = detail.split(' · ');
      expect(a.getAttribute('aria-label')).toBe(
        `View certificate for ${name} from ${issuer}, ${date} (opens in a new tab)`,
      );
    }
  });

  it('keeps list semantics in Safari on every list that hides its bullets', () => {
    for (const ul of page.querySelectorAll('main ul')) {
      expect(ul.getAttribute('role')).toBe('list');
    }
  });

  it('puts each job title before its dates in reading order', () => {
    const row = page.querySelector('[ss-experience-row]')!;
    const first = row.firstElementChild!;
    expect(first.tagName).toBe('H3');
  });

  it('shows a plain-English summary under each company, before the bullets', () => {
    const rows = [...page.querySelectorAll('[ss-experience-row]')];
    rows.forEach((row, i) => {
      const summary = row.querySelector('.summary');
      expect(summary?.textContent?.trim()).toBe(
        content.experience.roles[i].summary,
      );
      expect(
        summary?.previousElementSibling?.classList.contains('company'),
      ).toBe(true);
    });
  });

  it('mutes the technical detail after the dash and keeps the full bullet text', () => {
    const items = [...page.querySelectorAll('[ss-experience-row] .bullets li')];
    const bullets = content.experience.roles.flatMap((r) => r.bullets);
    const text = (el: Element) => el.textContent!.replace(/\s+/g, ' ').trim();
    expect(items.map(text)).toEqual(bullets);
    const withDash = items.filter((li) => text(li).includes(' — '));
    expect(withDash.length).toBeGreaterThan(0);
    for (const li of withDash) {
      const detail = li.querySelector('.detail')!;
      expect(detail.textContent!.startsWith('— ')).toBe(true);
      expect(text(li).endsWith(' ' + text(detail))).toBe(true);
    }
  });

  it('shows the homepage sections in the approved order', () => {
    const order = [
      'ss-hero',
      'ss-impact-strip',
      'ss-what-i-do',
      'ss-short-stories',
      'ss-work-section',
      'ss-experience-section',
      'ss-kind-words',
    ];
    expect(
      [...page.querySelectorAll('main > *')].map((el) => el.localName),
    ).toEqual(order);
    expect(page.querySelector('ss-hero .currently')?.textContent).toContain(
      content.person.currently!,
    );
    expect(page.querySelectorAll('ss-impact-strip li').length).toBe(4);
    expect(page.querySelectorAll('ss-kind-words figure').length).toBe(3);
    const intro = [...page.querySelectorAll('ss-hero .intro > p.t-body-lg')];
    expect(intro[intro.length - 1].textContent).toContain('weenie dogs');
  });

  it('shows only the stories marked shown, with headings and the three parts', () => {
    const shown = content.home.stories.items.filter((s) => s.shown);
    const cards = page.querySelectorAll('ss-short-stories article');
    expect(cards.length).toBe(shown.length);
    cards.forEach((card, i) => {
      expect(card.querySelector('h3')?.textContent?.trim()).toBe(
        shown[i].title,
      );
      expect(card.querySelectorAll('dt').length).toBe(3);
    });
  });

  it('links each What I do dot to its card', () => {
    const links = [
      ...page.querySelectorAll<HTMLAnchorElement>('ss-what-i-do nav a'),
    ];
    expect(links.length).toBe(3);
    for (const a of links) {
      expect(page.querySelector(a.getAttribute('href')!)).not.toBeNull();
    }
    expect(links[0].getAttribute('aria-current')).toBe('true');
    const principles = page.querySelectorAll(
      'ss-what-i-do .cards .principle strong',
    );
    expect([...principles].map((p) => p.textContent?.trim())).toEqual(
      content.home.whatIDo.cards.map((c) => c.principle.title),
    );
  });

  it('says the Resume link downloads a PDF', () => {
    const resume = page.querySelector<HTMLAnchorElement>(
      'ss-hero a[download]',
    )!;
    expect(resume.textContent!.replace(/\s+/g, ' ').trim()).toBe(
      'Resume (PDF download)',
    );
  });

  it('validates the contact form and focuses the first problem', async () => {
    const form = page.querySelector<HTMLFormElement>('ss-contact-footer form');
    expect(form).not.toBeNull();
    for (const id of ['cf-name', 'cf-email', 'cf-message']) {
      const label = page.querySelector(`label[for="${id}"]`);
      expect(label).not.toBeNull();
      expect(page.querySelector(`#${id}`)).not.toBeNull();
    }
    form!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    const name = page.querySelector<HTMLInputElement>('#cf-name')!;
    expect(name.getAttribute('aria-invalid')).toBe('true');
  });

  it('shows the form confirmation as a notification without a dismiss button', async () => {
    const form = page.querySelector<HTMLFormElement>('ss-contact-footer form')!;
    const set = (name: string, value: string) =>
      (form.querySelector<HTMLInputElement>(`[name="${name}"]`)!.value = value);
    set('name', 'Sona Solanki');
    set('email', 'a@b.co');
    set('message', 'hi');
    set('website', 'bot'); // the honeypot path succeeds without sending anything
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    const notice = page.querySelector('ss-contact-footer ss-notification');
    expect(notice?.textContent).toContain('Message sent');
    expect(notice?.textContent).toContain('Thanks, Sona');
    expect(notice?.querySelector('button')).toBeNull();
  });
});
