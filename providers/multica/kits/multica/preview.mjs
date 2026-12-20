// One connector per worker. Only Cloudflare Access-validated traffic arrives on loopback.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export function gateway(host, dir) {
  return createServer((req, res) => {
    const deny = () => {
      if (res.headersSent) return res.destroy();
      res.writeHead(404, { 'cache-control': 'no-store' }).end();
    };
    const path = req.url.split('?')[0];
    const parts = /^\/([a-f0-9]{32})\/([1-9]\d{3,4})\/[A-Za-z0-9._/-]*$/.exec(path);
    if (req.method !== 'GET' || req.headers.host !== host || !parts ||
        !req.headers['cf-access-jwt-assertion'] || path.includes('..') || +parts[2] > 65535) return deny();

    // Never use a request-controlled TCP destination or forward Access credentials.
    const upstream = request({
      socketPath: join(dir, parts[1] + '-' + parts[2] + '.sock'), path, agent: false, timeout: 10000,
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

async function start(host) {
  if (!/^preview-[a-z0-9-]+(?:\.[a-z0-9-]+)+\.[a-z]+$/.test(host ?? '')) throw Error('Invalid preview hostname');
  const token = readFileSync(0,'utf8').trim();
  if (!/^[a-zA-Z0-9+/=_-]{40,2048}$/.test(token)) throw Error('Missing connector credential on stdin');
  const dir = '/tmp/teck-preview-' + process.getuid();
  mkdirSync(dir, {recursive: true, mode: 0o700});
  const info = lstatSync(dir);
  if (!info.isDirectory() || info.uid !== process.getuid() || (info.mode & 0o077)) throw Error('Unsafe preview directory');
  const server = gateway(host,dir);
  server.listen(48971,'127.0.0.1');
  await once(server,'listening');
  const marker = join(dir,'hostname');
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
