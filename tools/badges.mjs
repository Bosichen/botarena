// Local only. Read origin (or an explicit owner/repo) and update the README.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const readme = new URL('README.md', root);
const slug = 'u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b';
const base = 'https://make.fun/badge/' + slug;
const page = 'https://make.fun/bounty/' + slug;
const tracking = '?utm_source=github&utm_medium=readme&utm_campaign=' + slug;
let repo = process.argv[2];
if (!repo) {
  const remote = execFileSync('git', ['remote', 'get-url', 'origin'], {
    cwd: fileURLToPath(root), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();
  repo = remote.replace(/^(?:https:\/\/github\.com\/|(?:ssh:\/\/)?git@github\.com[:/])/i, '')
               .replace(/\/$/, '').replace(/\.git$/i, '');
}
if (!/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i.test(repo) || /\/\.{1,2}$/.test(repo)) {
  throw new Error('Supply a GitHub owner/repo or configure a GitHub origin');
}
const before = readFileSync(readme, 'utf8');
const block = /<!-- makefun -->[\s\S]*?<!-- \/makefun -->/;
if (!block.test(before)) throw new Error('Missing badge block');
const badges = [
  '<!-- makefun -->',
  '[![make.fun · ' + slug + '](' + base + '.svg)](' + page + tracking + ')',
  '[![rank](' + base + '/' + repo + '/rank.svg)](' + page + '/leaderboard' + tracking + ')',
  '[![reward](' + base + '/' + repo + '/reward.svg)](' + page + tracking + ')',
  '<!-- /makefun -->',
].join('\n');
const after = before.replace(block, badges);
if (after !== before) writeFileSync(readme, after);
console.log('README badges ready for ' + repo);
console.log('gh repo edit ' + repo + ' --homepage ' + page +
  " --add-topic makefun,ai-agents,bounties,games --description 'Offline sealed-bid duels for autonomous delivery bots. Built for make.fun.'");
