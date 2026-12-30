'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { collect, run } = require('../scripts/store_installs');

const env = {
  MS_STORE_TENANT_ID: '11111111-1111-1111-1111-111111111111',
  MS_STORE_CLIENT_ID: '22222222-2222-2222-2222-222222222222',
  MS_STORE_CLIENT_SECRET: 'mock+&=',
  MS_STORE_APP_IDS: '9example0001, 9EXAMPLE0001, 9EXAMPLE0002'
};
const response = body => ({ ok: true, json: async () => body });
const token = response({ access_token: 'mock' });
const row = (applicationId, successfulInstallCount) => ({ applicationId, successfulInstallCount });

test('authenticates once, sums monthly installs once per Store ID and replaces the prior total', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'store-test-'));
  const file = path.join(dir, 'store-installs.txt');
  t.after(() => { fs.unlinkSync(file); fs.rmdirSync(dir); });
  fs.writeFileSync(file, '10\n');
  const requests = [];
  const fetchImpl = async (url, options) => {
    assert.equal(options.redirect, 'error');
    if (!requests.length) {
      assert.equal(url, 'https://login.microsoftonline.com/' + env.MS_STORE_TENANT_ID + '/oauth2/token');
      assert.equal(options.body.get('client_secret'), env.MS_STORE_CLIENT_SECRET);
      assert.equal(options.body.get('resource'), 'https://manage.devcenter.microsoft.com');
      requests.push('auth');
      return token;
    }
    assert.equal(options.headers.Authorization, 'Bearer mock');
    assert.equal(url.origin + url.pathname, 'https://manage.devcenter.microsoft.com/v1.0/my/analytics/installs');
    assert.equal(url.searchParams.get('aggregationLevel'), 'month');
    const id = url.searchParams.get('applicationId');
    requests.push(id);
    return response({ Value: [row(id, 4), row(id, 7)], TotalCount: 2 });
  };
  await run(env, fetchImpl, file);
  assert.deepEqual(requests, ['auth', '9EXAMPLE0001', '9EXAMPLE0002']);
  assert.equal(fs.readFileSync(file, 'utf8'), '22\n');
});

test('no rows preserve a verified total until Microsoft catches up, without adding it twice', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'store-test-'));
  const file = path.join(dir, 'store-installs.txt');
  t.after(() => { fs.unlinkSync(file); fs.rmdirSync(dir); });
  const empty = response({ Value: [], TotalCount: 0 });
  const sync = async report => {
    const results = [token, empty, report];
    await run(env, async () => results.shift(), file);
  };
  await assert.rejects(sync(empty), /no verified count/);
  fs.writeFileSync(file, '1\n');
  await sync(empty);
  assert.equal(fs.readFileSync(file, 'utf8'), '1\n');
  for (const n of [1, 2]) {
    await sync(response({ Value: [row('9EXAMPLE0002', n)], TotalCount: 1 }));
    assert.equal(fs.readFileSync(file, 'utf8'), n + '\n');
  }
});

test('an explicit zero-row report does not suppress the other product', async () => {
  const results = [token, response({ Value: [], TotalCount: 0 }),
    response({ Value: [row('9EXAMPLE0002', 17)], TotalCount: 1 })];
  assert.equal(await collect(env, async () => results.shift()), 17);
});

test('failed, unconfirmed, decreasing, partial or invalid responses leave the published number intact', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'store-test-'));
  const file = path.join(dir, 'store-installs.txt');
  t.after(() => { fs.unlinkSync(file); fs.rmdirSync(dir); });
  fs.writeFileSync(file, '78\n');
  const id = '9EXAMPLE0002';
  for (const bad of [
    { ok: false, status: 403 }, response({ Value: [] }), response({ Value: [], TotalCount: 0 }), response({ Value: [row(id, -1)] }),
    response({ Value: [row(id, '3')] }), response({ Value: [row('other', 5)] }),
    response({ Value: [row(id, 2)], TotalCount: 3 }),
    response({ Value: [row(id, 2)], '@nextLink': 'https://example.com' })
  ]) {
    const results = [token, response({ value: [row('9EXAMPLE0001', 4)] }), bad];
    await assert.rejects(run(env, async () => results.shift(), file));
    assert.equal(fs.readFileSync(file, 'utf8'), '78\n');
  }
});

test('invalid configuration fails before sending credentials', async () => {
  await assert.rejects(collect({ ...env, MS_STORE_TENANT_ID: 'invalid' }, assert.fail), /credentials/);
  await assert.rejects(collect({ ...env, MS_STORE_APP_IDS: '' }, assert.fail), /APP_IDS/);
});

test('retries only the rate-limited product and respects the retry window', async () => {
  const limited = seconds => ({ status: 429, headers: new Headers({ 'Retry-After': seconds }) });
  const first = response({ Value: [row('9EXAMPLE0001', 3)] });
  const results = [token, first, limited('1'), response({ Value: [row('9EXAMPLE0002', 5)] })];
  assert.equal(await collect(env, async () => results.shift()), 8);
  await assert.rejects(collect(env, async () => limited('3600')), /retry window/);
});
