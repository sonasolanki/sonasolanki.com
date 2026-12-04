import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ContactFooter } from './sections/contact-footer';
import { ExperienceSection } from './sections/experience-section';
import { Hero } from './sections/hero';
import { SiteHeader } from './sections/site-header';
import { ImpactStrip } from './sections/impact-strip';
import { KindWords } from './sections/kind-words';
import { ShortStories } from './sections/short-stories';
import { WhatIDo } from './sections/what-i-do';
import { WorkSection } from './sections/work-section';

@Component({
  imports: [
    SiteHeader,
    Hero,
    ImpactStrip,
    WhatIDo,
    ShortStories,
    WorkSection,
    ExperienceSection,
    KindWords,
    ContactFooter,
  ],
  selector: 'ss-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
