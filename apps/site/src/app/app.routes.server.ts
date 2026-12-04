import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Every page is prerendered to static HTML at build time, so search engines and link previews see
 * the full content without running JavaScript. The site is still plain static files on Hostinger.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Prerender },
];
