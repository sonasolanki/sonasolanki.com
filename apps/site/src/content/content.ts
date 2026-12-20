import data from './site.json';
import privateData from './private.json';

export interface Role {
  dates: string;
  location: string;
  title: string;
  company: string;
  /** One plain-English line: the problem the team had and what I did about it. */
  summary?: string;
  bullets: string[];
  skills: string[];
}

export interface ProjectLink {
  label: string;
  href: string;
  style: 'filled' | 'secondary';
  newTab?: boolean;
  /** Open in a separate browser window (used for the case study PDFs). */
  newWindow?: boolean;
  /** Shown but not clickable, for a page that isn't live yet. */
  disabled?: boolean;
}

export interface Project {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  tags: string[];
  /** Screenshot path under public/. Shows a placeholder until set. */
  image?: string;
  imageAlt?: string;
  /** 'cover' fills the image area (default); 'contain' insets the whole image. */
  imageFit?: 'cover' | 'contain';
  links: ProjectLink[];
}

/** A smaller card for work that is still being built, with no screenshot or links yet. */
export interface InFlightProject {
  id: string;
  status: string;
  eyebrow: string;
  title: string;
  description: string;
  tags: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  /** Link to the credential; when set, the card opens it in a new tab. */
  url?: string;
}

/** A short row in the Earlier experience list: no bullets or skills. */
export interface EarlierRole {
  dates: string;
  title: string;
  company: string;
}

export interface Stat {
  value: string;
  /** Word set under the number in the italic accent, like the deck: years, faster, apps. */
  unit: string;
  label: string;
  where: string;
}

export interface WhatIDoCard {
  id: string;
  title: string;
  description: string;
  /** The principle behind this part of the job. */
  principle: { title: string; body: string };
  where: string[];
}

/** A short problem / what I did / what changed story. Only stories marked shown appear on the page. */
export interface Story {
  id: string;
  shown: boolean;
  title: string;
  where: string;
  problem: string;
  did: string;
  changed: string;
}

export interface Quote {
  quote: string;
  name: string;
  role: string;
}

export interface HomeContent {
  impact: { heading: string; stats: Stat[] };
  whatIDo: { heading: string; intro: string; cards: WhatIDoCard[] };
  stories: { heading: string; intro: string; items: Story[] };
  kindWords: { heading: string; quotes: Quote[] };
}

export interface SiteContent {
  person: {
    name: string;
    firstName: string;
    lastName: string;
    eyebrow: string;
    intro: string[];
    photo: string;
    photoAlt: string;
    domain: string;
    /** What I'm doing now, shown under the intro. */
    currently?: string;
  };
  links: { resume: string; linkedin: string };
  home: HomeContent;
  experience: {
    heading: string;
    intro: string;
    roles: Role[];
    earlier?: { heading: string; roles: EarlierRole[] };
  };
  certifications: { heading: string; items: Certification[] };
  work: {
    heading: string;
    intro: string;
    projects: Project[];
    inFlight?: { heading: string; intro: string; items: InFlightProject[] };
  };
  contact: {
    heading: string;
    body: string;
    email: string;
    formEndpoint: string;
  };
}

/** All site copy lives in site.json so experience and projects can be edited without touching templates. */
export const content = data as SiteContent;

/**
 * The "Contact me" link lives in private.json, which is gitignored so the phone number stays
 * out of the public repo. It is null when the file was created without one; the button is then hidden.
 */
export const contactHref: string | null = (
  privateData as { contact: string | null }
).contact;
