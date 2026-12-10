// npm run demo:video: records the demo video. Runs demo-video.spec.js (every user story
// in one browser session, slowed down, with captions) and saves the recording as
// docs/demo/video/ledgerlogic-demo.webm.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const results = 'e2e/results';
rmSync(results, { recursive: true, force: true });

const run = spawnSync('npx playwright test', {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, E2E_VIDEO: '1' },
});
if (run.status !== 0) process.exit(run.status ?? 1);

const [video] = readdirSync(results)
  .map((dir) => join(results, dir))
  .filter((dir) => statSync(dir).isDirectory())
  .flatMap((dir) =>
    readdirSync(dir)
      .filter((f) => f.endsWith('.webm'))
      .map((f) => join(dir, f)),
  );
if (!video) {
  console.error('No video was recorded.');
  process.exit(1);
}

const out = 'docs/demo/video';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(video, join(out, 'ledgerlogic-demo.webm'));
console.log(`saved ${join(out, 'ledgerlogic-demo.webm')}`);
