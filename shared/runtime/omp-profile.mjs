// Shared sandbox policy. Only Multica provisions a Git credential for child pushes.
export function renderOmpConfig(text, { managedCheckouts } = {}) {
  const match = text.match(/^task:(\r?\n)  isolation:\r?\n    enabled: false$/m);
  if (!match || text.match(/^task:(\r?\n)  isolation:/gm)?.length !== 1) throw Error('Shared OMP task settings changed; review task isolation');
  const nl = match[1];
  if (/^(?:git|commit|bash|secrets):/m.test(text)) throw Error('Shared OMP Git, secrets or bash settings changed; review Git policy');
  const models = {
    'teck-orchestrator': 'gpt-6.2-sol',
    'teck-advisor': 'gpt-6.2-sol',
    'teck-executor': 'deepseek-v4.1-flash:max',
    'teck-judge': 'jev-1.14',
    'teck-fast-tool': 'gpt-6-luna',
    'teck-fast-text': 'gpt-6-luna',
    'teck-researcher': 'gpt-6.3-astra',
  };
  const modelRefs = [...text.matchAll(/omniroute\/(teck-[a-z-]+)/g)];
  if (!modelRefs.length || modelRefs.some(([, id]) => !models[id])) throw Error('Shared OMP model roles changed; review model routing');
  const enabled = text.match(/^enabledModels:\r?\n(?:  - [^\r\n]+\r?\n)+/m);
  if (!enabled) throw Error('Shared OMP enabled models changed; review model routing');
  const config = text.replace(enabled[0], `enabledModels:${nl}${['gpt-6.2-sol', 'gpt-6.3-astra', 'deepseek-v4.1-flash', 'gpt-6-luna'].map(id => `  - litellm/${id}${nl}`).join('')}`)
    .replaceAll(/omniroute\/(teck-[a-z-]+)/g, (_, id) => `litellm/${models[id]}`)
    .replace(match[0], `task:${nl}  agentModelOverrides:${nl}    reviewer: litellm/gpt-6.2-sol${nl}    security-reviewer: litellm/gpt-6.2-sol${nl}  eager: preferred${nl}  isolation:${nl}    enabled: true`)
    .replace('    omniroute: 4', '    litellm: 4');
  // OMP matches the first rule and '*' includes whitespace. Reject extra refspecs and flags first.
  // Let Git report structured results directly, without a shell pipeline or redirection.
  // A wildcard after -C would also allow extra Git options.
  const nested = (managedCheckouts ?? []).map(name => {
    if (!/^[\w-][\w.-]*$/.test(name)) throw Error('Expected a literal checkout directory');
    return `git -C ${name} push`;
  });
  const childPushes = (managedCheckouts ? ['git push', ...nested] : []).flatMap(cmd =>
    [cmd, `${cmd} --porcelain`].map(push => `${push} origin HEAD:refs/heads/agent/*`));
  const patterns = [
    ...childPushes.flatMap(push => [[`${push} *`, 'deny'], [push, 'allow']]),
    ...['git push*', 'git -C * push*', 'git -c * push*', 'rtk git -C * push*', 'rtk git push*',
      'gh *', 'rtk gh *', 'rtk run*', 'rtk bypass*', 'rtk proxy*'].map(pattern => [pattern, 'deny']),
  ];
  const rules = patterns.map(([pattern, approval]) => `    - match: "${pattern}"${nl}      approval: ${approval}`);
  return [config.trimEnd(), 'secrets:', '  enabled: "on"', 'git:', '  enabled: true', 'commit:', '  enabled: true',
    'bash:', '  gitGuard: false', '  patterns:', ...rules, ''].join(nl);
}
