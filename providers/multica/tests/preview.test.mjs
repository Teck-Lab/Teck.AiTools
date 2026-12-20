import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmdirSync } from 'node:fs';
import { PassThrough } from 'node:stream';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gateway, relay } from '../kits/multica/preview.mjs';

test('route only live preview sockets, without passing through Access secrets', {skip: process.platform === 'win32'}, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'pv-'));
  const id = 'a'.repeat(32);
  const host = 'preview-local1.example.org';
  const proxy = gateway(host, dir);
  const calls = [];
  const targets = [];
  t.after(async () => {
    for (const server of [proxy, ...targets]) {
      if (server.listening) await new Promise(resolve => server.close(resolve));
    }
    rmdirSync(dir);
  });
  for (const port of [41000, 41010]) {
    const target = createServer((req, res) => {
      calls.push(req.headers);
      res.setHeader('content-type', 'text/html');
      res.setHeader('set-cookie', 'leak=1');
      res.end(String(port));
    });
    targets.push(target);
    target.listen(join(dir, id+'-'+port+'.sock'));
    await once(target, 'listening');
  }
  proxy.listen(0, '127.0.0.1');
  await once(proxy, 'listening');
  const request = async (path, method = 'GET', domain = host, assertion = 'test') => {
    const { request } = await import('node:http');
    return await new Promise((resolve,reject) => {
      request({host:'127.0.0.1', port:proxy.address().port, method, path,
        headers: {host:domain, cookie:'secret', authorization:'Bearer secret','cf-access-jwt-assertion':assertion}},
      res => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end',()=>resolve([res.statusCode,body,res.headers['set-cookie']]));
      }).on('error',reject).end();
    });
  };
  const path = '/'+id+'/41000/';
  for (const args of [['/'], ['/etc/passwd'], [path, 'POST'], [path, 'GET', 'bad.example.org'], [path+'../other'], ['/bad/41000/']]) {
    assert.equal((await request(...args))[0],404);
  }
  assert.equal((await request(path, 'GET', host, ''))[0],404);
  assert.equal(calls.length,0);
  assert.deepEqual(await request(path),[200,'41000',undefined]);
  assert.deepEqual(await request('/'+id+'/41010/'),[200,'41010',undefined]);
  assert.equal(calls.length,2);
  assert.ok(calls.every(headers => !headers.cookie && !headers.authorization && !headers['cf-access-jwt-assertion']));
  await new Promise(resolve => targets[0].close(resolve));
  assert.equal((await request(path))[0],404);
  assert.equal((await request('/'+id+'/41010/'))[1],'41010');
});

test('host connector routes only scoped paths and removes its marker at EOF', {skip: process.platform === 'win32', timeout: 5000}, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'pv-'));
  const id = 'c'.repeat(32);
  const host = 'preview-dev.example.org';
  const marker = join(dir, 'hostname');
  const stdin = new PassThrough();
  const stdout = new PassThrough();
  const calls = [];
  const target = createServer((req, res) => {
    calls.push(req.url);
    res.setHeader('content-type', 'image/png');
    res.end(Buffer.from([0, 7, 255]));
  });
  t.after(async () => {
    stdin.end();
    await new Promise(resolve => target.close(resolve));
    rmdirSync(dir);
  });
  target.listen(join(dir, id+'-41000.sock'));
  await once(target, 'listening');
  const read = async () => JSON.parse((await once(stdout, 'data'))[0].toString());
  const ready = read();
  const running = relay(dir, marker, host, stdin, stdout);
  assert.deepEqual(await ready, {ready:host});
  assert.equal(existsSync(marker), true);
  for (const [seq, path] of ['/etc/passwd', '/'+id+'/41000/../a', '/'+id+'/41001/', '/'+id+'/41000/icon.png'].entries()) {
    const reply = read();
    stdin.write(JSON.stringify({id:seq, path}) + '\n');
    assert.deepEqual(await reply, seq === 3 ? {id:seq, type:'image/png', body:'AAf/'} : {id:seq});
  }
  assert.deepEqual(calls, ['/'+id+'/41000/icon.png']);
  stdin.end();
  await running;
  assert.equal(existsSync(marker), false);
});
