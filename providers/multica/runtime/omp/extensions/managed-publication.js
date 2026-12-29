import { checkNestedPush, pushGuidance } from './lib/teck-cloud-git.mjs';

const fileWrite = /^mcp__github_(?:push_files|create_or_update_file|delete_file)$/;

// Only recovery snapshots have a task-specific file policy. Ordinary file
// publications never need to match a local copy of the MCP payload.
function checkCheckpoint({ toolName, input }) {
  if (toolName === 'write') {
    if (typeof input?.path !== 'string' || !input.path.startsWith('xd://')) return;
    toolName = input.path.slice('xd://'.length);
    if (!fileWrite.test(toolName)) return;
    try { input = JSON.parse(input.content); } catch { return; }
  } else if (!fileWrite.test(toolName)) return;
  if (typeof input?.branch !== 'string' || !input.branch.startsWith('checkpoint/') ||
      !/^teck-lab$/i.test(input.owner) || !/^teck\.cloud$/i.test(input.repo)) return;
  const task = process.env.MULTICA_TASK_ID;
  if (toolName === 'mcp__github_push_files' &&
      /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(task ?? '') &&
      input.branch === `checkpoint/${task}` &&
      Array.isArray(input.files) && input.files.length > 0 &&
      input.files.every(file => typeof file?.path === 'string' && typeof file.content === 'string' &&
        !file.path.includes('\\') && !file.path.toLowerCase().startsWith('.github/') &&
        !file.path.split('/').some(part => !part || part === '.' || part === '..'))) return;
  return 'Recovery requires push_files on this task’s checkpoint/<MULTICA_TASK_ID> with ordinary files only.';
}

export default function managedPublication(pi) {
  // OMP can deny a Bash pattern before tool_call. Keep the denial intact
  // and supply a static hint at the next step without replaying the input.
  pi.on('tool_execution_end', ({ toolName, isError, result }) => {
    if (toolName !== 'bash' || !isError) return;
    const denied = /Blocked by bash pattern: (?:rtk )?git (?:-[Cc] \* )?push\*/;
    if (result?.content?.some(part => part.type === 'text' && denied.test(part.text))) {
      pi.sendMessage({ customType: 'managed-push-denied', content: pushGuidance, display: true }, { deliverAs: 'aside' });
    }
  });

  pi.on('tool_call', (event, ctx) => {
    const reason = event.toolName === 'bash'
      ? checkNestedPush(event.input?.command, ctx?.cwd)
      : checkCheckpoint(event);
    if (reason) return { block: true, reason };
  });
}
