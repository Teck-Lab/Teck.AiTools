import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { accessSync, constants, existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve, sep } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const repository = 'Teck-Lab/Teck.Cloud';
const publicationTools = new Set([
  'mcp__github_push_files',
  'mcp__github_create_or_update_file',
  'mcp__github_delete_file',
]);
const coverageInput = /^(?:src\/|tests\/|tools\/(?:coverage(?:-lib|-cache)?|ci-scope)\.mjs$|tools\/coverage-baseline\.json$|\.github\/workflows\/ci\.yml$|(?:package\.json|bun\.lock|global\.json|Directory\.(?:Build\.props|Packages\.props)|Teck\.Cloud\.slnx|nx\.json|nuget\.config)$)/;
const webInput = /^src\/(?:apps\/keycloak-theme\/(?:src\/|public\/|tailwind\.)|packages\/(?:ui|styles|design-tokens)\/)/;

export function proofDirectory() {
  const dir = process.env.TECK_CLOUD_COVERAGE_PROOFS_DIR ?? join(homedir(), '.cache', 'teck-cloud-coverage');
  if (!isAbsolute(dir)) throw Error('TECK_CLOUD_COVERAGE_PROOFS_DIR must be an absolute path');
  return dir;
}

export function prepareProofDirectory() {
  const dir = proofDirectory();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const stat = lstatSync(dir);
  if (!stat.isDirectory() || (process.platform !== 'win32' && (stat.uid !== process.getuid() || (stat.mode & 0o077)))) {
    throw Error(`Coverage receipt directory must be private and owned by the current user: ${dir}`);
  }
  accessSync(dir, constants.R_OK | constants.W_OK | constants.X_OK);
  return dir;
}
const proofPath = branch => join(proofDirectory(), `${createHash('sha256').update(branch).digest('hex')}.json`);
const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();

export function assertTeckCloud(root) {
  root = realpathSync(root);
  if (git(root, ['rev-parse', '--show-toplevel']).replaceAll('\\', '/').toLowerCase() !== root.replaceAll('\\', '/').toLowerCase()) {
    throw Error('Coverage must run from the Teck.Cloud checkout root');
  }
  if (!/^(?:https:\/\/github\.com\/|git@github\.com:)Teck-Lab\/Teck\.Cloud(?:\.git)?$/i.test(git(root, ['remote', 'get-url', 'origin']))) {
    throw Error('Coverage checkout origin is not Teck-Lab/Teck.Cloud');
  }
  return root;
}

export function fingerprint(root) {
  const paths = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root })
    .toString('utf8').split('\0').filter(path => coverageInput.test(path.replaceAll('\\', '/'))).sort();
  const hash = createHash('sha256');
  for (const path of paths) {
    const file = join(root, path);
    hash.update(path).update('\0');
    if (!existsSync(file)) hash.update('deleted');
    else {
      if (!lstatSync(file).isFile()) throw Error(`Coverage input is not a regular file: ${path}`);
      hash.update(readFileSync(file));
    }
    hash.update('\0');
  }
  return hash.digest('hex');
}

export function recordCoverage(root, branch, mode = 'full') {
  if (typeof branch !== 'string' || !branch || branch.includes('..') || branch.startsWith('-')) throw Error('An explicit target branch is required');
  root = assertTeckCloud(resolve(root));
  if (mode === 'full') {
    const summary = JSON.parse(readFileSync(join(root, '.artifacts', 'coverage', 'summary.json'), 'utf8'));
    const baseline = JSON.parse(readFileSync(join(root, 'tools', 'coverage-baseline.json'), 'utf8'));
    if (!isDeepStrictEqual(summary, baseline)) throw Error('Coverage summary differs from the committed baseline');
  } else if (mode !== 'web') throw Error('Unknown verification mode');
  const proof = { repository, branch, root, mode, fingerprint: fingerprint(root) };
  prepareProofDirectory();
  writeFileSync(proofPath(branch), `${JSON.stringify(proof)}\n`, { mode: 0o600 });
  return proof;
}

export function clearCoverage(branch) {
  rmSync(proofPath(branch), { force: true });
}

function localContentMatches(root, tool, input) {
  const files = tool === 'mcp__github_push_files' ? input.files : [input];
  if (!Array.isArray(files) || !files.length) return false;
  return files.every(file => {
    if (typeof file?.path !== 'string' || !file.path || isAbsolute(file.path)) return false;
    const path = resolve(root, file.path);
    if (!path.startsWith(`${root}${sep}`)) return false;
    if (tool === 'mcp__github_delete_file') return !existsSync(path);
    return typeof file.content === 'string' && existsSync(path) && readFileSync(path, 'utf8') === file.content;
  });
}

// Only this run's dedicated snapshot can skip delivery preflight. Never mint a receipt.
function isRecoverySnapshot(tool, branch, files) {
  const task = process.env.MULTICA_TASK_ID;
  return tool === 'mcp__github_push_files' &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(task ?? '') &&
    branch === `checkpoint/${task}` &&
    Array.isArray(files) && files.length > 0 &&
    files.every(file => typeof file?.path === 'string' && typeof file.content === 'string' &&
      !file.path.includes('\\') && !file.path.toLowerCase().startsWith('.github/') &&
      !file.path.split('/').some(part => !part || part === '.' || part === '..'));
}

export function checkPublication(tool, input) {
  if (!publicationTools.has(tool) || input?.owner?.toLowerCase() !== 'teck-lab' || input?.repo?.toLowerCase() !== 'teck.cloud') return null;
  const files = tool === 'mcp__github_push_files' ? input.files : [input];
  if (typeof input.branch === 'string' && input.branch.startsWith('checkpoint/')) {
    return isRecoverySnapshot(tool, input.branch, files) ? null :
      'Recovery requires push_files on this task’s checkpoint/<MULTICA_TASK_ID> with ordinary files only.';
  }
  if (!Array.isArray(files) || !files.some(file => typeof file?.path === 'string' && coverageInput.test(file.path.replaceAll('\\', '/')))) return null;
  const branch = input.branch;
  return checkReceipt(branch, () => files.every(file => webPath(file?.path)), root =>
    localContentMatches(root, tool, input) ? null : 'Publication payload differs from the tested files. Compare paths and bytes before sending.');
}

const webPath = path => typeof path === 'string' && !path.split('/').includes('..') &&
  (webInput.test(path) || /^(?:docs|openspec)\//.test(path)) && !path.includes('\\');

// Bash rules constrain the command shape. The existing preflight knows which
// checkout and child ref were tested. This hook only vetoes, it never runs a push.
export function checkNestedPush(command, cwd) {
  if (!/^git\s+-C\s+Teck\.Cloud\s+push\b/.test(command)) return null;
  const match = /^git -C Teck\.Cloud push (?:--porcelain )?origin HEAD:refs\/heads\/(agent\/[\w.-]+\/[\w.-]+)$/.exec(command);
  if (!match || !cwd) return 'Expected one standalone managed child push.';
  const branch = match[1];
  const root = join(cwd, 'Teck.Cloud');
  return checkReceipt(branch, () => {
    const changed = git(root, ['diff', '--no-renames', '--name-only', '-z', 'refs/remotes/origin/' + branch, 'HEAD', '--']);
    return changed.split('\0').filter(Boolean).every(webPath);
  }, tested => {
    if (tested !== root) return 'The nested checkout differs from the preflight checkout.';
    const dir = git(root, ['rev-parse', '--absolute-git-dir']);
    const managed = git(root, ['config', '--file', join(dir, 'multica-identity.config'), '--get', 'remote.origin.pushurl']);
    if (!managed || git(root, ['remote', 'get-url', '--push', '--all', 'origin']) !== managed) return 'Wrong managed destination.';
    if (git(root, ['status', '--porcelain'])) return 'Publish only from a clean checkout.';
    return null;
  });
}

function checkReceipt(branch, webOnly, validate) {
  const reason = detail => 'Teck.Cloud coverage preflight blocked publication. ' + detail;
  if (typeof branch !== 'string' || !branch) return reason('Specify the target branch.');
  let directory;
  try {
    directory = prepareProofDirectory();
  } catch (error) {
    return reason(error.message);
  }
  let proof;
  try {
    proof = JSON.parse(readFileSync(proofPath(branch), 'utf8'));
  } catch (error) {
    const problem = error.code === 'ENOENT' ? 'Missing receipt' : 'Unreadable receipt';
    return reason(`${problem} in ${directory}. Compare the branch and startup directory with the preflight output before rerunning.`);
  }
  if (proof?.repository !== repository || proof.branch !== branch) return reason('Receipt repository or branch mismatch.');
  try {
    const root = assertTeckCloud(proof.root);
    const mismatch = validate(root);
    if (mismatch) return reason(mismatch);
    if (proof.mode !== 'full' && !(proof.mode === 'web' && webOnly())) return reason('These paths require full coverage.');
    if (fingerprint(root) !== proof.fingerprint) return reason('Coverage inputs changed. Run a fresh coverage preflight on the final checkout.');
    return null;
  } catch (error) {
    return reason(`Cannot validate the tested checkout (${error.code ?? 'invalid checkout or input'}). Check its location, origin and file access.`);
  }
}

export function publicationCall(event) {
  if (event.toolName !== 'write') return { tool: event.toolName, input: event.input };
  const match = /^xd:\/\/(mcp__github_(?:push_files|create_or_update_file|delete_file))$/.exec(event.input?.path ?? '');
  if (!match) return null;
  try { return { tool: match[1], input: JSON.parse(event.input.content) }; }
  catch { return { tool: match[1], input: {} }; }
}
