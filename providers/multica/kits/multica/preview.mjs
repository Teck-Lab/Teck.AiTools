// One connector per worker. Only Cloudflare Access-validated traffic arrives on loopback.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

function socketFor(path, dir) {
  const parts = /^\/([a-f0-9]{32})\/([1-9]\d{3,4})\/[A-Za-z0-9._/-]*$/.exec(path);
  if (!parts || path.includes('..') || +parts[2] > 65535) return null;
  return join(dir, parts[1] + '-' + parts[2] + '.sock');
}

export function gateway(host, dir) {
  return createServer((req, res) => {
    const deny = () => {
      if (res.headersSent) return res.destroy();
      res.writeHead(404, { 'cache-control': 'no-store' }).end();
    };
    const path = req.url.split('?')[0];
    const socketPath = socketFor(path, dir);
    if (req.method !== 'GET' || req.headers.host !== host || !socketPath ||
        !req.headers['cf-access-jwt-assertion']) return deny();

    // Never use a request-controlled TCP destination or forward Access credentials.
    const upstream = request({
      socketPath, path, agent: false, timeout: 10000,
    }, reply => {
      if (reply.statusCode !== 200) {
        reply.resume();
        return deny();
      }
      const headers = { 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer',
        'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY' };
      for (const key of ['content-type', 'content-security-policy']) {
        if (reply.headers[key]) headers[key] = reply.headers[key];
      }
      reply.on('error', () => res.destroy());
      res.writeHead(200, headers);
      reply.pipe(res);
    });
    upstream.on('timeout', () => upstream.destroy());
    upstream.on('error', deny);
    res.on('close', () => upstream.destroy());
    upstream.end();
  });
}

// Docker Sandboxes cannot reliably resolve the SRV records used by cloudflared.
// In this mode the host owns the authenticated tunnel. Only paths cross stdin.
export async function relay(dir, marker, host, stdin = process.stdin, stdout = process.stdout) {
  const input = createInterface({input: stdin, crlfDelay: Infinity});
  const send = obj => stdout.write(JSON.stringify(obj) + '\n');
  writeFileSync(marker, host, {flag:'wx',mode:0o600});
  send({ready:host});
  try {
    for await (const line of input) {
      const {id,path} = JSON.parse(line);
      if (!Number.isSafeInteger(id) || typeof path !== 'string' || path.length > 2048) break;
      const socketPath = socketFor(path,dir);
      if (!socketPath) { send({id}); continue; }
      const req = request({socketPath, path, agent:false, timeout:12000}, response => {
        const chunks = [];
        let total = 0;
        response.on('data', chunk => {
          total += chunk.length;
          if (total > 8 * 1024 * 1024) response.destroy(new Error('Preview asset too large'));
          else chunks.push(chunk);
        });
        response.on('error', () => send({id}));
        response.on('end', () => send(response.statusCode === 200
          ? {id, type:response.headers['content-type'], body:Buffer.concat(chunks).toString('base64')}
          : {id}));
      });
      req.on('timeout', () => req.destroy());
      req.on('error', () => send({id}));
      req.end();
    }
  } finally {
    rmSync(marker, {force:true});
  }
}

async function start(host) {
  if (!/^preview-[a-z0-9-]+(?:\.[a-z0-9-]+)+\.[a-z]+$/.test(host ?? '')) throw Error('Invalid preview hostname');
  const fromHost = process.argv[3] === '--host-connector';
  const token = fromHost ? '' : readFileSync(0,'utf8').trim();
  if (!fromHost && !/^[a-zA-Z0-9+/=_-]{40,2048}$/.test(token)) throw Error('Missing connector credential on stdin');
  const dir = '/tmp/teck-preview-' + process.getuid();
  mkdirSync(dir, {recursive: true, mode: 0o700});
  const info = lstatSync(dir);
  if (!info.isDirectory() || info.uid !== process.getuid() || (info.mode & 0o077)) throw Error('Unsafe preview directory');
  const marker = join(dir,'hostname');
  if (fromHost) return relay(dir, marker, host);
  const server = gateway(host,dir);
  server.listen(48971,'127.0.0.1');
  await once(server,'listening');
  const connector = spawn('cloudflared',['tunnel','--no-autoupdate','--protocol','http2','run'], {
    env: { PATH: process.env.PATH, HOME: process.env.HOME, TUNNEL_TOKEN: token },
    stdio:['ignore','inherit','inherit'],
  });
  const stop = () => connector.kill('SIGTERM');
  process.once('SIGINT',stop);
  process.once('SIGTERM',stop);
  try {
    await once(connector, 'spawn');
    rmSync(marker, {force:true});
    writeFileSync(marker, host, {flag:'wx',mode:0o600});
    const [exit] = await once(connector,'exit');
    process.exitCode = exit ?? 1;
  } finally {
    stop();
    server.close();
    rmSync(marker, {force:true});
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await start(process.argv[2]);
}
