import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { assertTeckCloud, fingerprint, prepareProofDirectory } from './lib/teck-cloud-coverage.mjs';
import { promisify } from 'node:util';

const executeGit = promisify(execFile);

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const oid = /^[a-f0-9]{40}$/;
const read = path => JSON.parse(readFileSync(path, 'utf8'));
function requireMatch(ok, reason) {
  if (!ok) throw Error('Managed push refused: ' + reason);
}

// Host-installed assignments are independent of tool arguments and checkout contents.
// The daemon reuses a workdir across runs. Its original owner is not the current run ID.
function assignment(cwd) {
  const agent = process.env.MULTICA_AGENT_ID;
  requireMatch(uuid.test(agent) && uuid.test(process.env.MULTICA_TASK_ID), 'missing Multica run');
  const workdir = basename(cwd) === 'workdir' ? cwd : dirname(cwd);
  const owner = read(join(dirname(workdir), '.task_owner')).task_id;
  requireMatch(uuid.test(owner), 'invalid checkout owner');
  const path = '/etc/teck-multica/publications/' + owner + '.json';
  for (const part of [dirname(dirname(path)), dirname(path), path]) {
    const stat = lstatSync(part);
    requireMatch(stat.uid === 0 && !(stat.mode & 0o022) &&
      (part === path ? stat.isFile() : stat.isDirectory()), 'untrusted host assignment');
  }
  return read(path);
}

export function preparePush(cwd, input, approved, env = process.env) {
  const { checkout, branch, commit } = input;
  requireMatch(checkout === approved.checkout && realpathSync(checkout) === checkout, 'wrong checkout');
  const workdir = dirname(checkout);
  requireMatch(basename(workdir) === 'workdir' && [workdir, checkout].includes(realpathSync(cwd)), 'wrong session directory');
  const owner = read(join(dirname(workdir), '.task_owner'));
  const context = read(join(workdir, '.multica/daemon_task_context.json'));
  requireMatch(uuid.test(owner.task_id) && owner.task_id === approved.owner &&
    uuid.test(owner.workspace_id) && owner.workspace_id === env.MULTICA_WORKSPACE_ID &&
    context.managed_by === 'multica-daemon-task' && context.agent_id === env.MULTICA_AGENT_ID && context.agent_id === approved.agent &&
    uuid.test(context.issue_id) && context.issue_id === approved.issue, 'wrong task or publisher');
  requireMatch(oid.test(commit) && commit === approved.commit, 'wrong reviewed commit');
  requireMatch(branch === approved.branch && /^agent\/[a-z0-9_-]+\/[a-zA-Z0-9._-]+$/.test(branch), 'wrong child branch');
  // Docker Sandbox injects an include.path at startup. Preserve it and validate
  // the resulting effective configuration, including Multica's helper reset.
  requireMatch(!Object.keys(env).some(k => /^GIT_(?:DIR|WORK_TREE|COMMON_DIR|CONFIG_PARAMETERS|INDEX_FILE|EXEC_PATH|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|NAMESPACE|REPLACE_REF_BASE)$/.test(k)), 'Git environment override');
  const options = { cwd: checkout, encoding: 'utf8', env: { ...env, GIT_TERMINAL_PROMPT: '0', GIT_NO_REPLACE_OBJECTS: '1' } };
  const git = (...args) => execFileSync('/usr/bin/git', args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd();
  const ref = 'refs/heads/' + branch;
  git('check-ref-format', ref);
  assertTeckCloud(checkout);
  const gitDir = git('rev-parse', '--absolute-git-dir');
  requireMatch(gitDir === approved.gitDir && realpathSync(gitDir) === gitDir &&
    readFileSync(join(gitDir, 'gitdir'), 'utf8').trimEnd() === join(checkout, '.git'), 'wrong linked worktree');
  const url = git('remote', 'get-url', '--push', '--all', 'origin');
  // An offline fixture can only reach its host-assigned local receiver. A live
  // Multica assignment always requires the exact canonical HTTPS destination.
  const offline = env.GIT_ALLOW_PROTOCOL === 'file' && !env.MULTICA_TOKEN;
  requireMatch(url === approved.pushUrl && (offline
    ? url === join(dirname(workdir), 'receiver.git') && realpathSync(url) === url
    : /^https:\/\/github\.com\/teck-lab\/teck\.cloud(?:\.git)?$/i.test(url)), 'wrong effective push URL');
  const helper = join(gitDir, 'multica-credential-helper.sh');
  requireMatch(git('config', '--get-all', 'credential.https://github.com.helper') === "\n!'" + helper + "'" &&
    lstatSync(helper).isFile() && git('var', 'GIT_COMMITTER_IDENT').startsWith('teck-agent[bot] <'), 'managed bot credentials missing');
  requireMatch(git('rev-parse', 'HEAD') === commit && !git('status', '--porcelain'), 'checkout changed');
  const proof = read(join(prepareProofDirectory(), createHash('sha256').update(branch).digest('hex') + '.json'));
  requireMatch(proof.repository === 'Teck-Lab/Teck.Cloud' && proof.mode === 'full' &&
    proof.root === checkout && proof.branch === branch && proof.fingerprint === fingerprint(checkout), 'full preflight mismatch');
  // Never ask Git to resolve a mutable HEAD after validating the approved object.
  return { options, args: ['push', '--porcelain', '--no-follow-tags', '--recurse-submodules=no', 'origin', commit + ':' + ref] };
}

export default function managedGitPush(pi) {
  const z = pi.zod;
  pi.registerTool({
    name: 'managed_git_push', label: 'Managed child Git push', approval: 'exec',
    description: 'Publish an assigned Teck.Cloud child commit using its exact absolute checkout, branch (agent/...) and reviewed full SHA. Requires the host assignment and matching full preflight.',
    parameters: z.object({ checkout: z.string(), branch: z.string(), commit: z.string() }).strict(),
    async execute(_id, input, signal, _update, ctx) {
      try {
        const { options, args } = preparePush(ctx.cwd, input, assignment(ctx.cwd));
        await executeGit('/usr/bin/git', args, { ...options, timeout: 120000, signal }).catch(error => {
          const reason = /non-fast-forward|fetch first/.test(error.stdout + error.stderr) ? 'non-fast-forward' :
            'Git exit ' + (error.code ?? error.signal);
          throw Error('Managed push failed: ' + reason + '. Read back the remote ref before retrying.');
        });
        return { content: [{ type: 'text', text: 'Git accepted ' + input.commit + ' for ' + input.branch }], details: {} };
      } catch (error) {
        // Never reflect credential helper configuration, remote errors or raw Git traces.
        const text = error.message.startsWith('Managed push ') ? error.message :
          'Managed push refused: cannot verify assignment, checkout or preflight (' + (error.code ?? 'invalid') + ')';
        return { isError: true, content: [{ type: 'text', text }], details: {} };
      }
    },
  });
}
