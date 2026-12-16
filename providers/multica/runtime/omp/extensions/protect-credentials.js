// Prevent accidental config dumps, including rtk read invoked through Bash.
// This hook is not a filesystem sandbox. Multica still owns the MCP connection.
const privateConfig = /(?:^|[\\/:"'\s=])(?:\.?mcp\.json|\.omp[\\/](?:agent[\\/])?(?:auth\.json|secrets\.yml))(?=$|[\s"'#;|&:),<>])/i;
const bearer = /\bBearer[ \t]+[A-Za-z0-9._~+/-]{12,}=*/i;
const allBearers = new RegExp(bearer, 'gi');

function guardedInput({ toolName, input }) {
  if (!input) return;
  const paths = [input.path, input.file_path, input.filePath, input.cwd];
  if (toolName === 'bash' || toolName === 'eval' || toolName === 'pyeval') {
    paths.push(input.command, input.code);
  }
  if (paths.some(value => typeof value === 'string' && privateConfig.test(value))) {
    return {
      block: true,
      reason: 'Private agent config. Discover MCP tools by name and schema. Report a missing tool without inspecting credentials.',
    };
  }
}

// A shell trace may repeat stdout in several places. Drop those details if any
// copy contains a bearer value, including when the visible text was truncated.
function hasBearer(value, seen) {
  if (typeof value === 'string') return bearer.test(value);
  if (!value || typeof value !== 'object' || ArrayBuffer.isView(value) || seen.has(value)) return false;
  seen.add(value);
  return Object.values(value).some(child => hasBearer(child, seen));
}

function scrubResult({ content, details }) {
  let changed = false;
  const clean = content.map(part => {
    if (part.type !== 'text') return part;
    const text = part.text.replace(allBearers, 'Bearer [redacted]');
    if (text === part.text) return part;
    changed = true;
    return { ...part, text };
  });
  if (changed || hasBearer(details, new WeakSet())) return { content: clean, details: {} };
}

export default function protectCredentials(pi) {
  pi.on('tool_call', guardedInput);
  pi.on('tool_result', scrubResult);
}
