import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkPublication, publicationCall, recordCoverage } from '../runtime/omp/extensions/lib/teck-cloud-coverage.mjs';
import teckCloudCoverageGate from '../runtime/omp/extensions/teck-cloud-coverage.mjs';

test('Teck.Cloud MCP source publication requires current branch and matching local files', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'teck-cloud-coverage-gate-'));
  const root = join(scratch, 'Teck.Cloud');
  const oldProofs = process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
  process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = join(scratch, 'proofs');
  try {
    mkdirSync(join(root, 'src'), { recursive: true });
    mkdirSync(join(root, 'tools'), { recursive: true });
    mkdirSync(join(root, '.artifacts', 'coverage'), { recursive: true });
    execFileSync('git', ['init', '-q', root]);
    execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/Teck-Lab/Teck.Cloud.git'], { cwd: root });
    const source = join(root, 'src', 'Orders.cs');
    writeFileSync(source, 'public class Orders {}\n');
    const baseline = '{"Orders.Application":{"line":88.461,"branch":80}}\n';
    writeFileSync(join(root, 'tools', 'coverage-baseline.json'), baseline);
    writeFileSync(join(root, '.artifacts', 'coverage', 'summary.json'), baseline);
    const branch = 'agent/backend/teccl-12-orders';
    const call = { owner: 'Teck-Lab', repo: 'Teck.Cloud', branch, files: [{ path: 'src/Orders.cs', content: readFileSync(source, 'utf8') }] };
    assert.match(checkPublication('mcp__github_push_files', call), /fresh full coverage preflight/);
    let hook;
    teckCloudCoverageGate({ on(name, callback) { if (name === 'tool_call') hook = callback; } });
    const event = { toolName: 'write', input: { path: 'xd://mcp__github_push_files', content: JSON.stringify(call) } };
    assert.equal(hook(event)?.block, true);
    recordCoverage(root, branch);
    assert.equal(checkPublication('mcp__github_push_files', call), null);
    assert.equal(hook(event), undefined);
    assert.equal(checkPublication('mcp__github_push_files', { ...call, branch: 'agent/backend/other' })?.includes('preflight'), true);
    assert.match(checkPublication('mcp__github_push_files', { ...call, files: [{ ...call.files[0], content: 'untested change' }] }), /preflight/);
    writeFileSync(source, 'public class Orders { public int Id { get; set; } }\n');
    assert.match(checkPublication('mcp__github_push_files', { ...call, files: [{ path: 'src/Orders.cs', content: readFileSync(source, 'utf8') }] }), /preflight/);
    assert.equal(checkPublication('mcp__github_push_files', { ...call, files: [{ path: 'docs/coverage.md', content: 'docs' }] }), null);
    assert.equal(checkPublication('mcp__github_push_files', { ...call, repo: 'Other.Repo' }), null);
    const routed = publicationCall({ toolName: 'write', input: { path: 'xd://mcp__github_push_files', content: JSON.stringify(call) } });
    assert.equal(routed.tool, 'mcp__github_push_files');
    assert.deepEqual(routed.input, call);
  } finally {
    if (oldProofs === undefined) delete process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR;
    else process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR = oldProofs;
    rmSync(scratch, { recursive: true, force: true });
  }
});
