import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ContactFooter } from './sections/contact-footer';
import { ExperienceSection } from './sections/experience-section';
import { Hero } from './sections/hero';
import { SiteHeader } from './sections/site-header';
import { WorkSection } from './sections/work-section';

@Component({
  imports: [SiteHeader, Hero, ExperienceSection, WorkSection, ContactFooter],
  selector: 'ss-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
