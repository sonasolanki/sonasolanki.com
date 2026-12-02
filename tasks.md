# Tasks: sonasolanki.com

Project task list, written to be read by other projects (for example A Bit Past or the case-study log).
Source of truth while working is the shared Task Board artifact (https://claude.ai/artifact/HK2ENJq3hNLyWs3hE8cBqG, project `sonasolanki.com`). This file is a snapshot of it plus open items from the site build. Last updated 2026-12-01.

**Owners:** `sona` = needs a decision or action only Sona can do. `claude` = Claude can do it.
**Status:** `todo`, `doing`, `later`, `done`.

## Project facts

- Repo: `sonasolanki/sonasolanki.com` (public). Build work is on branch `site-v1.0.0`; the coming-soon page stays on `main`.
- Stack: Angular 22 + Nx 24 monorepo, pnpm, Vitest. Build and test: `pnpm exec nx run-many -t build test -p site --output-style=static`.
- Content lives in `apps/site/src/content/site.json`. Design tokens come from the Style Dictionary package (default theme Teak and teal, second theme Plum).
- Test site: https://test.sonasolanki.com (password protected, contact form works end to end). Production sonasolanki.com still shows the coming-soon page.
- Contact form: `apps/site/public/contact.php`, sends through SMTP using the `site@sonasolanki.com` mailbox. The password is kept in `smtp-config.php` one folder above `public_html` on the server and is never committed.

## Open

| ID | Owner | Status | Task | Notes |
|---|---|---|---|---|
| ss-push-commits | sona | todo | Say yes to push `site-v1.0.0` to GitHub | About 29 commits are local only. The repo is public, so nothing is pushed without an explicit yes. |
| ss-prerender-deploy | claude | todo | Prerender the site and deploy it to production | Add static prerendering (SSR/prerender is not enabled yet), then upload `dist/apps/site/browser` to `public_html`. PDFs are gitignored, so deploy from this machine. Replaces the coming-soon page, so confirm first. Needs `og-image.png` and the resume PDF live, plus its own `smtp-config.php` above the public folder. |
| ss-rfg-card-copy | sona | todo | Check the Roll for Glory work card copy | Written from what I knew: pass-and-play dice game for 1 to 4 players, React + TypeScript + Vite, Sass, How to Play modal, Figma design system. Live at roll-for-glory.vercel.app. |
| ss-reset-site-password | sona | todo | Reset the `site@sonasolanki.com` mailbox password in hPanel | It appeared in a chat. After resetting, tell Claude so the server config can be updated. |
| ss-webmail-filter | sona | todo | Add a Hostinger webmail filter that keeps mail from `site@sonasolanki.com` in the Inbox | Safety net while the new mailbox builds a sending history. Contact form mail now lands in the main inbox. |
| ss-dates-overlap | sona | todo | Check the Capital One and USAA date overlap in the experience section | Dates currently overlap. |
| ss-first-citizens | sona | todo | Decide wording for First Citizens: "supported" or "owned" | |
| ss-credential-links | sona | todo | Provide the credential link for Masters of Design Systems | The only certification card still without a link. AI In Design is now Become an AI Designer, linked 2026-12-02. WCAG Basics and Fundamentals added and linked 2026-12-02. LinkedIn only links Masters to the uicollective.co home page, so a certificate ID is still needed. |
| ss-base-zero-modes | claude | todo | Reconcile Base Zero Figma mode names with the case study | |
| ss-figma-header | claude | todo | Update Figma header frames to show the new header icons, drop and Menu | |
| ss-lock-phpmailer | claude | later | Deny web access to `/phpmailer` with `.htaccess` for production | Harmless on the test site, worth doing for production. |
| ss-remove-probe | claude | later | Remove the stray `zz-probe.txt` next to `public_html` on the test host | |

## Done

| ID | Owner | Task | Notes |
|---|---|---|---|
| ss-pick-palette | sona | Pick a new colour palette | Teak and teal, picked 2026-11-30. Plum kept as a second theme. |
| ss-teak-tokens | claude | Add the Teak and teal theme to the token package | Default is `data-brand='teak'`. |
| ss-build-components | claude | Build the Angular components, JSON data file and page sections | Copy is in `site.json`; the contact link is in gitignored `private.json`. |
| ss-photo-figma | sona | Put the photo in the Figma hero placeholders | Site uses the same image exported from Figma. |
| ss-work-links | sona | Send Figma frame links for the work card screenshots | La Bella, A Bit Past, Base Zero, Roll for Glory. |
| base-zero-showcase | claude | Build brand-neutral Base Zero foundation pages for the work card screenshot | Showcase and Thumbnail pages in the Base Zero Figma file. |
| ss-abp-case-study-link | sona | Decide how visitors open the A Bit Past case study | PDFs for La Bella, A Bit Past and Roll for Glory are under `/case-studies/`. |
| ss-base-zero-links | sona | Decide links for the Base Zero card | Links `case-studies/base-zero.pdf`. |
| ss-cert-hover | claude | Certification card hover wipe and aria-labels | Tint wipes up from the bottom including the border, then the arrow shows. Commit 7a5dd4a. |
| ss-contact-form | claude | Contact section: Text me / Connect with me, message form, PHP endpoint | Test site works; delivery verified in the main inbox. |
| ss-notification | claude | Reusable `ss-notification` card (success/error, light and dark, optional dismiss) | Used by the contact form with no dismiss button. |
| ss-footer-push | claude | Stop the footer jumping when the notification appears | Commit 70b353d. About 18px of movement on desktop, 62px on a phone. |

## Notes for other projects

- Anything with project `A Bit Past` on the Task Board belongs to that project, not this one.
- Do not copy secrets from this repo or from `smtp-config.php` into other projects.
