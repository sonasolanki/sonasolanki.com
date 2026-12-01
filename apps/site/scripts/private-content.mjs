// Makes sure apps/site/src/content/private.json exists before a build, serve or test.
// That file holds details kept out of the public repo (it is gitignored), such as the
// "Contact me" link. If it is missing, it is created from the SITE_CONTACT environment
// variable, or with contact set to null, which hides the button. An existing file is never
// overwritten.
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), '../src/content/private.json');

if (!existsSync(file)) {
  const contact = process.env.SITE_CONTACT?.trim() || null;
  writeFileSync(file, JSON.stringify({ contact }, null, 2) + '\n');
  console.log(
    contact
      ? 'Created private.json from SITE_CONTACT.'
      : 'Created private.json without a contact link; the Contact me button is hidden. Set it in apps/site/src/content/private.json.',
  );
}
