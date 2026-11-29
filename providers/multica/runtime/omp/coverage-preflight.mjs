#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { assertTeckCloud, clearCoverage, recordCoverage } from './extensions/lib/teck-cloud-coverage.mjs';

const [checkout, branch] = process.argv.slice(2);
if (!checkout || !branch) {
  console.error('Usage: node coverage-preflight.mjs <Teck.Cloud checkout> <target GitHub branch>');
  process.exit(2);
}
const root = assertTeckCloud(resolve(checkout));
const expectedNode = readFileSync(resolve(root, '.node-version'), 'utf8').trim();
if (process.version !== `v${expectedNode}`) throw Error(`Teck.Cloud requires Node ${expectedNode}; found ${process.version}`);
clearCoverage(branch);
const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', timeout: 30 * 60_000 });
  if (result.error) throw result.error;
  return result.status === 0;
};
if (!existsSync(resolve(root, 'node_modules', '.bin', 'nx')) && !run('bun', ['install', '--frozen-lockfile'])) process.exit(1);
const scripts = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).scripts ?? {};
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
console.log(`Coverage preflight passed for ${proof.repository} ${proof.branch}; publish the checked-out files through GitHub MCP.`);
