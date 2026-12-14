#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statfsSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertTeckCloud, clearCoverage, prepareProofDirectory, recordCoverage } from './extensions/lib/teck-cloud-coverage.mjs';

const [checkout, branch, option] = process.argv.slice(2);
if (!checkout || !branch || (option && option !== '--web')) {
  console.error('Usage: node coverage-preflight.mjs <Teck.Cloud checkout> <target GitHub branch> [--web]');
  process.exit(2);
}
const root = assertTeckCloud(resolve(checkout));
const expectedNode = readFileSync(resolve(root, '.node-version'), 'utf8').trim();
if (process.version !== `v${expectedNode}`) throw Error(`Teck.Cloud requires Node ${expectedNode}; found ${process.version}`);
console.log(`Coverage receipt directory for ${branch}: ${prepareProofDirectory()}`);
clearCoverage(branch);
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
  recordCoverage(root, branch, 'web');
  console.log('Web preflight passed. This proof applies only to shared web and theme files on ' + branch);
  process.exit(0);
}
const coverageCommand = scripts['coverage:incremental'] ? 'coverage:incremental' : 'coverage';
const passed = run('bun', ['run', coverageCommand]);
if (!passed) {
  const summaryPath = resolve(root, '.artifacts', 'coverage', 'summary.json');
  if (!existsSync(summaryPath)) process.exit(1);
  const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
  const baseline = JSON.parse(readFileSync(resolve(root, 'tools', 'coverage-baseline.json'), 'utf8'));
  const entries = Object.entries(baseline);
  const improved = entries.some(([name, expected]) => summary[name]?.line > expected.line || summary[name]?.branch > expected.branch);
  const regressed = entries.some(([name, expected]) => !summary[name] || summary[name].line < expected.line || summary[name].branch < expected.branch);
  if (!improved || regressed || !run('bun', ['run', 'coverage:update', '--reports-only']) || !run('bun', ['run', 'coverage', '--reports-only'])) process.exit(1);
}
const proof = recordCoverage(root, branch);
console.log(`Coverage preflight passed for ${proof.repository} ${proof.branch}.`);
