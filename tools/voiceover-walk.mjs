// Walks a page with the real macOS VoiceOver and writes down everything it says.
// Usage: node tools/voiceover-walk.mjs [url] [maxSteps] [outFile]
// Needs Guidepup setup (npx @guidepup/setup), VoiceOver's AppleScript setting, and the
// terminal app allowed Full Disk Access + Automation for VoiceOver.
// Emergency stop: Ctrl-C here, or ⌘F5 turns VoiceOver off.
import { voiceOver, macOSActivate } from '@guidepup/guidepup';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { appendFileSync, writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'http://localhost:4200/';
const maxSteps = Number(process.argv[3] ?? 20);
const out = process.argv[4] ?? 'vo-transcript.txt';
// About 2–3 seconds per step, so give long runs room.
const maxMinutes = Math.max(5, Math.ceil((maxSteps * 3) / 60));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

let started = false;
let stopping = false;
async function cleanup(reason) {
  if (stopping) return;
  stopping = true;
  if (reason) {
    console.log(`\nStopping: ${reason}`);
    appendFileSync(out, `# stopped: ${reason}\n`);
  }
  // voiceOver.stop() also unmounts Guidepup's preferences disk.
  if (started) await voiceOver.stop().catch((e) => console.error('stop failed:', e.message));
  console.log(`Transcript: ${out}`);
}
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () => {
    await cleanup('interrupted');
    process.exit(130);
  });
}
const timer = setTimeout(async () => {
  await cleanup(`hit the ${maxMinutes}-minute limit`);
  process.exit(1);
}, maxMinutes * 60_000);

// Scripted VoiceOver moves don't count as user activity, so on a long run macOS sleeps the
// display and locks the screen. Keep it awake only while this script runs.
spawn('caffeinate', ['-d', '-i', '-w', String(process.pid)], { stdio: 'ignore' }).unref();
const nudge = () => execFile('caffeinate', ['-u', '-t', '2'], () => {});

writeFileSync(out, `# ${url} · ${new Date().toISOString()}\n# step\titem\tspoken\n`);

try {
  execFileSync('open', ['-a', 'Safari', url]);
  await wait(4000);
  await voiceOver.start();
  started = true;
  await macOSActivate('Safari');
  await wait(1500);
  // Find Safari's web content area and step into it once. Interacting anywhere else traps
  // "next": on the skip link it stays inside the link; outside the page it never enters it.
  await voiceOver.perform(voiceOver.keyboardCommands.moveToFirst);
  await wait(500);
  let inPage = false;
  for (let i = 0; i < 15 && !inPage; i++) {
    const here = `${await voiceOver.itemText()} ${await voiceOver.lastSpokenPhrase()}`;
    if (/web content|html content/i.test(here)) {
      await voiceOver.interact();
      await wait(800);
      inPage = true;
    } else {
      await voiceOver.next();
    }
  }
  if (!inPage) throw new Error("Couldn't find Safari's web content area");
  appendFileSync(out, `0\t${await voiceOver.itemText()}\t${await voiceOver.lastSpokenPhrase()}\n`);

  const recent = [];
  for (let i = 1; i <= maxSteps && !stopping; i++) {
    nudge();
    await voiceOver.next();
    const item = (await voiceOver.itemText()).trim();
    const spoken = (await voiceOver.lastSpokenPhrase()).trim();
    appendFileSync(out, `${i}\t${item}\t${spoken}\n`);
    console.log(`${String(i).padStart(3)}  ${spoken || item}`);

    // Loop guard: the same item 3 times running, or 4 times in the last 8 steps.
    const key = norm(item || spoken);
    recent.push(key);
    if (recent.length > 8) recent.shift();
    const last3 = recent.slice(-3);
    if (last3.length === 3 && last3.every((k) => k === key)) {
      await cleanup(`stuck on "${item || spoken}"`);
      break;
    }
    if (recent.filter((k) => k === key).length >= 4) {
      await cleanup(`kept returning to "${item || spoken}"`);
      break;
    }
  }
} catch (e) {
  console.error(e.message);
  appendFileSync(out, `# error: ${e.message}\n`);
} finally {
  clearTimeout(timer);
  await cleanup();
}
