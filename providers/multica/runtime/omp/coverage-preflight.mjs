#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, statfsSync } from 'node:fs';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const [checkout, branch, option] = process.argv.slice(2);
if (!checkout || !branch || branch.startsWith('-') || branch.includes('..') || (option && option !== '--web')) {
  console.error('Usage: node coverage-preflight.mjs <Teck.Cloud checkout> <target GitHub branch> [--web]');
  process.exit(2);
}
const root = realpathSync(checkout);
const git = (...args) => execFileSync('git', args, {
  cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
}).trim();
if (realpathSync(git('rev-parse', '--show-toplevel')) !== root) {
  throw Error('Expected the Teck.Cloud checkout root');
}
if (!/^(?:https:\/\/github\.com\/|git@github\.com:)Teck-Lab\/Teck\.Cloud(?:\.git)?$/i.test(git('remote', 'get-url', 'origin'))) {
  throw Error('Checkout origin is not Teck-Lab/Teck.Cloud');
}
const expectedNode = readFileSync(resolve(root, '.node-version'), 'utf8').trim();
if (process.version !== `v${expectedNode}`) throw Error(`Teck.Cloud requires Node ${expectedNode}; found ${process.version}`);
console.log(`Running local preflight for Teck.Cloud ${branch} in ${root}`);
const { bavail, bsize } = statfsSync(root);
const freeGiB = bavail * bsize / 1024 ** 3;
if (freeGiB < 8) {
  console.warn(`Low disk space at ${root} (${freeGiB.toFixed(1)} GiB available). Check task scratch space before large builds. Preview cleanup with multica daemon gc --dry-run --artifacts-only.`);
}
const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', timeout: 30 * 60_000 });
  if (result.error) throw result.error;
  return result.status === 0;
};
if (!existsSync(resolve(root, 'node_modules', '.bin', 'nx')) && !run('bun', ['install', '--frozen-lockfile'])) process.exit(1);
const scripts = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).scripts ?? {};
if (option === '--web') {
  for (const project of ['design-tokens', 'ui', 'keycloak-theme']) {
    if (!run('bun', ['run', 'nx', 'run', project + ':test'])) process.exit(1);
  }
  if (!run('bun', ['run', 'nx', 'run-many', '-t', 'typecheck', 'lint', '--projects=design-tokens,styles,ui,keycloak-theme'])) process.exit(1);
  console.log('Shared web and theme preflight passed for ' + branch);
  process.exit(0);
}
const coverageCommand = scripts['coverage:incremental'] ? 'coverage:incremental' : 'coverage';
const summaryPath = resolve(root, '.artifacts', 'coverage', 'summary.json');
const baselinePath = resolve(root, 'tools', 'coverage-baseline.json');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
if (!run('bun', ['run', coverageCommand])) {
  if (!existsSync(summaryPath)) process.exit(1);
  const summary = read(summaryPath);
  const baseline = read(baselinePath);
  const entries = Object.entries(baseline);
  const improved = entries.some(([name, expected]) => summary[name]?.line > expected.line || summary[name]?.branch > expected.branch);
  const regressed = entries.some(([name, expected]) => !summary[name] || summary[name].line < expected.line || summary[name].branch < expected.branch);
  if (!improved || regressed || !run('bun', ['run', 'coverage:update', '--reports-only']) || !run('bun', ['run', 'coverage', '--reports-only'])) process.exit(1);
}
if (!isDeepStrictEqual(read(summaryPath), read(baselinePath))) throw Error('Coverage summary differs from the baseline');
console.log(`Coverage preflight passed for Teck.Cloud ${branch}.`);
