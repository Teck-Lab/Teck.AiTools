import assert from 'node:assert/strict';
import test from 'node:test';
import activate from '../runtime/agent-office/omp/agent-office.mjs';
import managedPublication from '../runtime/omp/extensions/managed-publication.js';
import hideSecrets from '../runtime/omp/extensions/hide-secret-scanning-values.js';

function office() {
  const events = [];
  const handlers = {};
  const ctx = { agent: { id: 'test', kind: 'main' }, sessionManager: { getSessionId: () => 'test' } };
  activate({ on: (name, fn) => { handlers[name] = fn; } }, {
    planYolo: true,
    reporter: { publish: event => events.push(event) },
  });
  const send = (name, event) => handlers[name](event, ctx);
  return { send, events };
}

const shell = { toolName: 'bash', toolCallId: 'outer' };
const lookup = { toolName: 'mcp__github_get_commit', toolCallId: 'inner', parentToolCallId: 'outer' };

test('Agent Office observes nested commands without parsing arguments or publishing raw output', () => {
  const { send, events } = office();
  send('tool_call', shell);
  send('tool_execution_start', { ...shell, args: { command: 'private-shell' } });
  send('tool_call', { ...lookup, input: { ref: 'private-ref' } });
  send('tool_result', { ...lookup, isError: false, content: [{ type: 'text', text: 'private-output' }] });
  send('tool_result', shell);
  send('tool_execution_end', { ...shell, isError: false });
  assert.deepEqual(events.filter(e => e.kind.startsWith('tool_')).map(e => [e.kind, e.tool, e.category]), [
    ['tool_start', 'bash', 'bash'], ['tool_start', lookup.toolName, 'mcp'],
    ['tool_end', lookup.toolName, 'mcp'], ['tool_end', 'bash', 'bash'],
  ]);
  assert.doesNotMatch(JSON.stringify(events), /private-/);
});

test('interrupted nested commands retire with their parent and cannot approve a plan', () => {
  const { send, events } = office();
  const proposal = { ...lookup, toolName: 'propose' };
  send('tool_execution_start', shell);
  send('tool_call', proposal);
  send('tool_execution_end', { ...shell, isError: true });
  assert.ok(events.some(e => e.kind === 'tool_end' && e.tool === 'propose' && e.isError));
  assert.ok(!events.some(e => e.planReview === 'auto_approved'));
  send('tool_execution_start', shell);
  send('tool_call', proposal);
  send('tool_result', { ...proposal, isError: false, details: { planExists: true } });
  assert.equal(events.filter(e => e.planReview === 'auto_approved').length, 1);
});

test('ordinary nested MCP writes need no receipt and secret scanning still hides matches', () => {
  const guards = [];
  for (const register of [managedPublication, hideSecrets]) {
    register({ on: (name, hook) => { if (name === 'tool_call') guards.push(hook); } });
  }
  const [check, mask] = guards;
  assert.equal(check({ ...lookup, toolName: 'mcp__github_push_files',
    input: { owner: 'Teck-Lab', repo: 'Teck.Cloud', branch: 'test/fixture', files: [{ path: 'src/Example.cs', content: 'fixture' }] } }), undefined);
  assert.deepEqual(mask({ ...lookup, toolName: 'mcp__github_get_secret_scanning_alert',
    input: { alert_number: 1, hide_secret: false } }).input, { alert_number: 1, hide_secret: true });
});
