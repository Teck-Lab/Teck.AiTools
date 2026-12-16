import assert from 'node:assert/strict';
import test from 'node:test';
import protectCredentials from '../runtime/omp/extensions/protect-credentials.js';

const hooks = {};
protectCredentials({ on: (name, handler) => { hooks[name] = handler; } });

test('blocks explicit config reads, including the compound RTK command used from a child checkout', () => {
  for (const [toolName, input] of [
    ['read', { path: '../.omp/mcp.json' }],
    ['bash', { command: 'rtk read /workdir/.omp/mcp.json; echo ---; multica mcp --help' }],
    ['bash', { command: 'cat "$PWD/.omp/mcp.json" | jq keys' }],
    ['eval', { code: "open('../.omp/mcp.json').read()" }],
    ['pyeval', { code: "open('/home/agent/.omp/agent/secrets.yml')" }],
    ['grep', { path: '.omp/agent/auth.json' }],
  ]) {
    assert.equal(hooks.tool_call({ toolName, input })?.block, true);
  }
});

test('allows normal discovery, MCP invocation and work on unrelated files', () => {
  for (const [toolName, input] of [
    ['bash', { command: 'multica mcp --help' }],
    ['write', { path: 'xd://mcp__github_get_commit', content: '{"ref":"main"}' }],
    ['read', { path: 'test/mcp.json.example' }],
    ['bash', { command: 'bun run generate:commerce-api' }],
  ]) assert.equal(hooks.tool_call({ toolName, input }), undefined);
});

test('masks repeated bearer values and removes duplicated trace output', () => {
  const credential = 'Bearer ' + 'x'.repeat(32);
  const content = [{ type: 'text', text: credential + '\nOK\n' + credential.toLowerCase() }];
  const details = { trace: { history: [{ text: credential }] } };
  const clean = hooks.tool_result({ content, details });
  assert.equal(clean.content[0].text, 'Bearer [redacted]\nOK\nBearer [redacted]');
  assert.deepEqual(clean.details, {});
  const truncated = [{ type: 'text', text: 'truncated' }];
  assert.deepEqual(hooks.tool_result({ content: truncated, details }), { content: truncated, details: {} });
  assert.equal(hooks.tool_result({ content: truncated, details: { exitCode: 0 } }), undefined);
});
