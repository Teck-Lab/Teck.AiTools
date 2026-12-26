import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { desktopRpc } from './orca-desktop-rpc.mjs';

const sourceRoot = () => join(homedir(), '.teck-orca-native-ssh');
export function projectSshAlias(projectId) {
  if (typeof projectId !== 'string' || !projectId.trim() || projectId !== projectId.trim() || /[\r\n\0]/.test(projectId)) throw Error('Invalid sandbox project identity');
  return `teck-orca-ssh-${createHash('sha256').update(projectId).digest('hex').slice(0, 12)}.sbx`;
}
export async function findPersistentProjectHost(projectId, { rpc = desktopRpc } = {}) {
  const alias = projectSshAlias(projectId), result = await rpc('ssh.listEditableTargets');
  if (!Array.isArray(result.targets)) throw Error('Cannot verify saved sandbox SSH hosts');
  const matches = result.targets.filter(t => t.host === alias && t.configHost === alias && t.port === 22 && t.username === '_default_user_');
  if (matches.length > 1) throw Error('Multiple persistent SSH hosts already claim this project sandbox');
  return matches[0] ?? null;
}
export async function ensurePersistentProjectHost(project, { rpc = desktopRpc, stateRoot = sourceRoot() } = {}) {
  const alias = projectSshAlias(project.projectId), folder = join(stateRoot, alias.slice(0, -4));
  const statePath = join(folder, 'state.json');
  if (lstatSync(folder).isSymbolicLink() || lstatSync(statePath).isSymbolicLink()) throw Error('Unsafe sandbox SSH ownership path');
  const state = JSON.parse(readFileSync(statePath, 'utf8'));
  if (state.version !== 1 || state.projectId !== project.projectId || state.sandboxId !== project.id || state.sandboxName !== project.name ||
      state.sandboxName + '.sbx' !== alias || state.projectRoot !== '/home/agent/project' || state.phase !== 'ready') throw Error('Sandbox SSH ownership changed');
  const status = await rpc('status.get');
  if (status.desktopWindowStatus !== 'available' && status.desktopWindowStatus !== 'blocked') throw Error('Sandbox SSH registration needs the Orca desktop');
  if (!status.capabilities?.includes('ssh.target-management.v1')) throw Error('Update Orca to enable sandbox SSH registration');
  let target = await findPersistentProjectHost(project.projectId, { rpc });
  const marker = join(folder, 'ssh-target.json');
  if (existsSync(marker)) {
    if (lstatSync(marker).isSymbolicLink()) throw Error('Unsafe sandbox SSH target record');
    const saved = JSON.parse(readFileSync(marker, 'utf8'));
    if (saved.version !== 1 || saved.projectId !== project.projectId || saved.targetId !== target?.id)
      throw Error('Sandbox SSH registration changed; retained its ownership record');
  }
  if (!target) {
    const added = await rpc('ssh.addTarget', { target: { label: `${state.displayName} sandbox`, configHost: alias, host: alias,
      port: 22, username: '_default_user_', allowRemoteCliControl: true } });
    target = added.target;
    if (!target?.id || target.host !== alias) throw Error('Cannot verify registered sandbox SSH target');
  }
  mkdirSync(folder, { recursive: true });
  const temporary = marker + '.' + process.pid + '.tmp';
  writeFileSync(temporary, JSON.stringify({ version: 1, projectId: project.projectId, sandboxId: project.id, targetId: target.id }) + '\n', { mode: 0o600 });
  renameSync(temporary, marker);
  const current = await rpc('ssh.getState', { targetId: target.id });
  let connection = current.state ?? current;
  // Automatic connect respects cancelled sign-in and uses Docker's existing SSH
  // configuration. Orca owns its daemon and the durable host registration.
  if (connection.status !== 'connected') {
    const connected = await rpc('ssh.connect', { targetId: target.id, automatic: true }, { timeoutMs: 120_000 });
    connection = connected.state ?? connected;
  }
  if (connection.status !== 'connected') throw Error('Persistent sandbox SSH target has not connected yet');
  return { targetId: target.id, label: target.label, connection };
}
// Orca still needs the recipe environment while it checks the VM and creates
// its first worktree. Only Orca owns the lifetime of that connection.
export function createProjectHostManager({ ensure = ensurePersistentProjectHost, log = () => {} } = {}) {
  const pending = new Map(), done = new Set();
  return { sync(projects) {
    for (const p of projects) {
      if (p.state !== 'running' || done.has(p.id) || pending.has(p.id)) continue;
      const task = ensure(p).then(() => { done.add(p.id); log(`Persistent sandbox SSH host ready for ${p.title}`); })
        .catch(error => {
          let reason = error.code || error.message || 'unavailable';
          if (error.stdout) try { const response = JSON.parse(error.stdout); reason = response.error?.message || response.error?.code || reason; } catch { reason = error.message; }
          else if (error.stderr) reason = String(error.stderr).trim();
          log(`Persistent sandbox SSH host unavailable for ${p.title}: ${String(reason).replace(/[\r\n]/g, ' ').replace(/Bearer\s+\S+/gi, '[redacted]').slice(0, 180)}; retained existing connections`);
        })
        .finally(() => pending.delete(p.id));
      pending.set(p.id, task);
    }
    return Promise.allSettled([...pending.values()]);
  } };
}
