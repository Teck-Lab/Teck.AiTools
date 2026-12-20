import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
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

export function checkNestedPush(command, cwd) {
  if (!/^git\s+-C\s+Teck\.Cloud\s+push\b/.test(command)) return;
  if (!cwd || !/^git -C Teck\.Cloud push (?:--porcelain )?origin HEAD:refs\/heads\/agent\/[\w.-]+\/[\w.-]+$/.test(command)) {
    return 'Expected one standalone managed child push.';
  }
  try {
    const root = join(cwd, 'Teck.Cloud');
    if (assertTeckCloud(root) !== root) return 'Expected the task checkout directly under the workdir.';
    const dir = git(root, ['rev-parse', '--absolute-git-dir']);
    const managed = git(root, ['config', '--file', join(dir, 'multica-identity.config'), '--get', 'remote.origin.pushurl']);
    if (!managed || git(root, ['remote', 'get-url', '--push', '--all', 'origin']) !== managed) return 'Wrong managed destination.';
    if (git(root, ['status', '--porcelain'])) return 'Publish only from a clean checkout.';
  } catch {
    return 'Cannot verify the Teck.Cloud checkout and managed Git destination.';
  }
}
