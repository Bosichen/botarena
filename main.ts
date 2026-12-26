// Run with Node 22.18+ from any directory. The grader mounts a fresh /output.
import { chmodSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const shots = readdirSync(join(source, 'screenshots'), { withFileTypes: true });
if (shots.length < 3 || shots.length > caps.screenshots.max ||
    shots.some(s => !s.isFile() || s.name.length > 128 ||
      !/^[a-zA-Z0-9_][a-zA-Z0-9_.-]*[.](png|jpe?g)$/.test(s.name))) {
  throw new Error('Expected 3 or 4 PNG or JPEG screenshots');
}

// Create fresh readable files even when the input is read-only or the umask is private.
process.umask(0o022);
mkdirSync(output, { recursive: true });
if (readdirSync(output).length) throw new Error('Choose an empty output directory');
for (const folder of ['game', 'screenshots']) {
  const path = join(output, folder);
  mkdirSync(path);
  chmodSync(path, 0o755);
}
function publish(name: string, data: Uint8Array) {
  const path = join(output, name);
  writeFileSync(path, data, { flag: 'wx' });
  chmodSync(path, 0o644);
}
for (const name of ['game/index.html', ...shots.map(s => 'screenshots/' + s.name).sort()]) {
  publish(name, readFileSync(join(source, name)));
}
publish('dossier.json', buildDossier(output, caps));
