import assert from 'node:assert/strict';
import test from 'node:test';
import activate from '../runtime/agent-office/omp/agent-office.mjs';
import { coordinationFromTask } from '../runtime/agent-office/omp/lib/multica-task.mjs';
import { sampleResources } from '../runtime/agent-office/omp/resources.mjs';
import managedPublication from '../runtime/omp/extensions/managed-publication.js';
import hideSecrets from '../runtime/omp/extensions/hide-secret-scanning-values.js';

test('the bundled resource sampler reads the whole Docker sandbox across execs', () => {
  const worker = '/docker/' + 'a'.repeat(64);
  const counters = { 'cpu.stat': 'usage_usec 4000000\n', 'cpu.max': 'max 100000',
    'memory.current': '12345678', 'memory.max': 'max' };
  const { resources } = sampleResources({ at: 1000, usage: 1000000 }, {
    read(path) {
      if (path === '/proc/self/cgroup') return '0::' + worker + '/sailor-exec-1234\n';
      assert.ok(path.startsWith('/sys/fs/cgroup' + worker + '/'));
      return counters[path.split('/').at(-1)];
    },
    now: () => 2000, statfs: () => ({ blocks: 10n, bfree: 4n, bsize: 1024n }),
  });
  assert.equal(resources.cpuCores, 3);
  assert.equal(resources.memoryBytes, 12345678);
});

test('office can group runs by agent without a plugin or private task content', () => {
  const task = { id: 'one', agent_id: 'a', issue_id: 'id', issue_identifier: 'APP-7',
    issue_title: 'Build', prompt: 'private' };
  const result = coordinationFromTask(task);
  assert.equal(result.agentId, 'a');
  assert.equal(result.issue, 'APP-7');
  assert.equal(result.issueTitle, 'Build');
  assert.equal(result.taskId, 'one');
  assert.doesNotMatch(JSON.stringify(result), /private/);
  assert.equal(coordinationFromTask({ ...task, restricted: true }), null);
});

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

test('Multica helper activity counts successful file targets without sending paths', () => {
  const { send, events } = office();
  for (const [id, toolName, details, isError] of [
    ['a', 'edit', { path: '/private/fixture.cs' }, false],
    ['b', 'write', { resolvedPath: '/private/fixture.cs' }, false],
    ['c', 'edit', { path: '/private/failed.cs' }, true],
    ['d', 'write', { resolvedPath: 'agent://private' }, false],
    ['e', 'write', { resolvedPath: '/private/test.cs' }, false],
  ]) {
    send('tool_execution_start', { toolCallId: id, toolName });
    send('tool_execution_end', { toolCallId: id, toolName, isError, result: { details } });
  }
  const activity = events.at(-1).activity;
  assert.equal(activity.editedFiles, 2);
  assert.equal(activity.toolCalls, 5);
  assert.equal(activity.lastTool, 'write');
  assert.doesNotMatch(JSON.stringify(events), /private/);
});

test('Agent Office observes nested commands without parsing arguments or publishing raw output', () => {
  const { send, events } = office();
  send('tool_call', shell);
  send('tool_execution_start', { ...shell, args: { command: 'private-shell' } });
  send('tool_call', { ...lookup, input: { ref: 'private-ref' } });
  send('tool_result', { ...lookup, isError: false, content: [{ type: 'text', text: 'private-output' }] });
  assert.equal(events.at(-1).activity.runningTool, 'bash');
  send('tool_result', shell);
  send('tool_execution_end', { ...shell, isError: false });
  assert.equal(events.at(-1).activity.runningTool, undefined);
  assert.equal(events.at(-1).activity.toolCalls, 2);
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
