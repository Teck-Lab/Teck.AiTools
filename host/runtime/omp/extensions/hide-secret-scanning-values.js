const secretAlertReads = new Set([
  'get_secret_scanning_alert',
  'list_secret_scanning_alerts',
]);

function isSecretAlertRead(name) {
  return typeof name === 'string' &&
    secretAlertReads.has(name.replace(/^mcp__github_+/, ''));
}

export function hideSecretScanningValues(event) {
  if (isSecretAlertRead(event.toolName)) {
    return { input: { ...event.input, hide_secret: true } };
  }

  if (event.toolName !== 'write' || typeof event.input?.path !== 'string' ||
      !event.input.path.startsWith('xd://') ||
      !isSecretAlertRead(event.input.path.slice('xd://'.length))) {
    return;
  }

  let args;
  try {
    args = JSON.parse(event.input.content);
  } catch {
    return { block: true, reason: 'Secret scanning alert reads require JSON arguments.' };
  }
  if (!args || typeof args !== 'object' || Array.isArray(args)) {
    return { block: true, reason: 'Secret scanning alert reads require an argument object.' };
  }

  return {
    input: {
      ...event.input,
      content: JSON.stringify({ ...args, hide_secret: true }),
    },
  };
}

export default function (pi) {
  pi.on('tool_call', hideSecretScanningValues);
}
