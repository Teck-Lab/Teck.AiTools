import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';

const git = (root, args) => execFileSync('git', args, {
  cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
}).trim();

export function assertTeckCloud(root) {
  root = realpathSync(root);
  if (realpathSync(git(root, ['rev-parse', '--show-toplevel'])) !== root) {
    throw Error('Expected the Teck.Cloud checkout root');
  }
  if (!/^(?:https:\/\/github\.com\/|git@github\.com:)Teck-Lab\/Teck\.Cloud(?:\.git)?$/i.test(git(root, ['remote', 'get-url', 'origin']))) {
    throw Error('Checkout origin is not Teck-Lab/Teck.Cloud');
  }
  return root;
}

// One trusted list drives the literal OMP rules, RTK exclusions and runtime checks.
const nestedOrigins = new Map([['Teck.Cloud', 'Teck-Lab/Teck.Cloud']]);
export const managedCheckouts = [...nestedOrigins.keys()];

const guidance = 'Local policy blocked the push before GitHub. Verify the assigned child branch, checkout and preflight. A separate cd can reset between calls. Omit absolute paths, wrappers, pipes, redirects and extra arguments.';

class CheckoutError extends Error {}

function verifyCheckout(cwd, name) {
  const root = name ? join(cwd, name) : cwd;
  if (realpathSync(root) !== root || realpathSync(git(root, ['rev-parse', '--show-toplevel'])) !== root) {
    throw new CheckoutError('Expected the managed checkout root.');
  }
  const url = git(root, ['remote', 'get-url', 'origin']);
  const repo = /^(?:https:\/\/github\.com\/|git@github\.com:)([\w.-]+\/[\w.-]+?)(?:\.git)?$/i.exec(url)?.[1];
  if (!repo || (name && repo.toLowerCase() !== nestedOrigins.get(name)?.toLowerCase())) {
    throw new CheckoutError('Unexpected checkout origin.');
  }
  const dir = git(root, ['rev-parse', '--absolute-git-dir']);
  const managed = git(root, ['config', '--file', join(dir, 'multica-identity.config'), '--get', 'remote.origin.pushurl']);
  if (!managed || git(root, ['remote', 'get-url', '--push', '--all', 'origin']) !== managed) {
    throw new CheckoutError('Wrong managed destination.');
  }
  if (git(root, ['status', '--porcelain'])) throw new CheckoutError('Publish only from a clean checkout.');
  return root;
}

export function pushGuidance(cwd) {
  const stop = guidance + ' Could not verify a single managed child branch. Stop and report the gap to Coordination.';
  if (!cwd) return stop;
  const candidates = ['', ...managedCheckouts].filter(name => existsSync(join(cwd, name, '.git')));
  if (candidates.length !== 1) return stop;
  const [name] = candidates;
  try {
    const root = verifyCheckout(cwd, name);
    const branch = git(root, ['symbolic-ref', '--short', 'HEAD']);
    if (!/^agent\/[\w.-]+\/[\w.-]+$/.test(branch)) return stop;
    git(root, ['rev-parse', '--verify', 'HEAD']);
    const cmd = name ? `git -C ${name}` : 'git';
    return guidance + ' If this is your authorized ref, run the following command alone in one Bash call from the task workdir.' +
      `\n\n\`${cmd} push origin HEAD:refs/heads/${branch}\`\n\nVerify the remote SHA before proceeding.`;
  } catch {
    return stop;
  }
}

export function checkNestedPush(command, cwd) {
  const name = /^git\s+-C\s+(\S+)\s+push\b/.exec(command)?.[1];
  if (!name) return;
  if (!cwd || !nestedOrigins.has(name) ||
      !/^git -C [\w.-]+ push (?:--porcelain )?origin HEAD:refs\/heads\/agent\/[\w.-]+\/[\w.-]+$/.test(command)) {
    return pushGuidance(cwd);
  }
  try {
    verifyCheckout(cwd, name);
  } catch (error) {
    return error instanceof CheckoutError ? error.message : 'Cannot verify the assigned checkout and managed Git destination.';
  }
}
