// OMP retains exports across Bash calls, even after an EXIT trap removes
// a scratch Git object store. Keep the whole projection in one subshell so
// its reads, writes and cleanup see the same environment.
const objectExport = /(?:^|[;(&|\n])[ \t]*export[ \t]+(?:--[ \t]+)?GIT_(?:OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES)(?=[= \t;\r\n]|$)/;
// Wrapping a publication command could hide its prefix from OMP's approval rules.
const publication = /(?:^|[;(&|\n])[ \t]*(?:rtk[ \t]+)?(?:gh\b|git\b[^;\n&|]*?[ \t]push\b|rtk[ \t]+(?:run|bypass|proxy)\b)/;

const recovery = 'Before reporting a broken checkout, verify the working directory. If you exported scratch Git object paths, unset GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES in this session. Retry only git -C <checkout> rev-parse --verify HEAD and git -C <checkout> status --short. Verify the expected branch and files, then continue. Preserve edits and refs. Never repeat a write without checking its outcome.';

export default function gitShell(pi) {
  pi.on('tool_call', ({ toolName, input }) => {
    const command = input?.command;
    if (toolName !== 'bash' || typeof command !== 'string' || !objectExport.test(command)) return;
    if (publication.test(command)) {
      return { block: true, reason: 'Separate temporary Git object operations from publication. Use the existing standalone publication command and approval checks.' };
    }
    return {
      input: { ...input, command: `(\n${command}\n)` },
      additionalContext: 'Git object exports were scoped to this Bash call. Keep all uses of temporary objects and their cleanup in the same call.',
    };
  });

  pi.on('tool_result', ({ toolName, content }) => {
    if (toolName !== 'bash' || !content?.some(part =>
      part.type === 'text' && /^fatal: not a git repository\b/im.test(part.text))) return;
    // Keep the original error and exit status. Never execute or retry a command here.
    return { content: [...content, { type: 'text', text: recovery }] };
  });
}
