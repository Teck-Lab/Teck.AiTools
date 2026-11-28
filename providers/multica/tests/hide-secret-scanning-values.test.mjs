import assert from 'node:assert/strict';
import test from 'node:test';
import hideSecretScanningValues from '../runtime/omp/extensions/hide-secret-scanning-values.js';

let handler;
hideSecretScanningValues({ on(event, callback) {
  assert.equal(event, 'tool_call');
  handler = callback;
} });

for (const name of ['get_secret_scanning_alert', 'list_secret_scanning_alerts']) {
  test(`${name} always hides matched values in direct MCP calls`, () => {
    for (const hide_secret of [undefined, false, true]) {
      const input = { owner: 'Teck-Lab', repo: 'Teck.Cloud', hide_secret };
      const result = handler({ toolName: `mcp__github_${name}`, input });
      assert.equal(result.input.hide_secret, true);
      assert.equal(result.input.owner, input.owner);
      assert.equal(input.hide_secret, hide_secret);
    }
  });

  test(`${name} always hides matched values in xd device calls`, () => {
    for (const hide_secret of [undefined, false, true]) {
      const input = {
        path: `xd://mcp__github_${name}`,
        content: JSON.stringify({ owner: 'Teck-Lab', repo: 'Teck.Cloud', hide_secret }),
      };
      const result = handler({ toolName: 'write', input });
      assert.equal(JSON.parse(result.input.content).hide_secret, true);
      assert.equal(JSON.parse(input.content).hide_secret, hide_secret);
    }
  });
}

test('invalid alert arguments fail closed without affecting other GitHub tools', () => {
  const invalid = handler({
    toolName: 'write',
    input: { path: 'xd://mcp__github_get_secret_scanning_alert', content: '{' },
  });
  assert.equal(invalid.block, true);
  assert.equal(handler({
    toolName: 'write',
    input: { path: 'xd://mcp__github_update_secret_scanning_alert', content: '{}' },
  }), undefined);
});
