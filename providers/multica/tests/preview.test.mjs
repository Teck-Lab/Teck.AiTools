import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtempSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gateway } from '../kits/multica/preview.mjs';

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
