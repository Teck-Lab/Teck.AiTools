import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

// Route both the model API and Jev through the worker credential proxy.
const source = process.argv[2] ?? '/usr/local/share/teck-multica';
const destination = join(homedir(), '.omp/agent');
const browser = process.env.MULTICA_WORKER_MODE === 'leader' ? '' : `
browser:
  cdpUrl: http://127.0.0.1:9222`;
for (const [file, upstream, proxy] of [
  ['models.yml', 'https://litellm.tecklab.dk', 'http://worker-credentials:8081'],
  ['config.yml', 'https://hindsight-api.tecklab.dk', 'http://worker-credentials:8082'],
]) {
  const template = readFileSync(join(source, file), 'utf8');
  if (!template.includes(upstream)) throw new Error(`Missing worker upstream in ${file}`);
  const workerSettings = file === 'config.yml' ? `${browser}
isolation:
  backend: rcopy
` : '';
  writeFileSync(join(destination, file), template.replaceAll(upstream, proxy) + workerSettings, { mode: 0o600 });
}
