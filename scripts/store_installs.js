'use strict';

const fs = require('node:fs');
class StoreError extends Error {}
const service = 'https://manage.devcenter.microsoft.com';
const installs = service + '/v1.0/my/analytics/installs';

async function request(fetchImpl, url, options, context, attempt = 0) {
  const response = await fetchImpl(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(30000) });
  if (response.status === 429 && attempt < 3) {
    const retry = response.headers.get('retry-after');
    const delay = !retry ? [10, 30, 65][attempt] :
      /^\d+$/.test(retry) ? Number(retry) : Math.ceil((Date.parse(retry) - Date.now()) / 1000);
    if (!Number.isFinite(delay) || delay > 180) throw new StoreError(context + ' rate limited beyond retry window');
    const seconds = Math.max(1, delay);
    console.log(context + ' rate limited; retrying in ' + seconds + 's.');
    await response.body?.cancel();
    await new Promise(resolve => setTimeout(resolve, seconds * 1000));
    return request(fetchImpl, url, options, context, attempt + 1);
  }
  if (!response.ok) throw new StoreError(context + ' returned HTTP ' + response.status);
  return response.json();
}

async function collect(env, fetchImpl = fetch, now = new Date()) {
  const { MS_STORE_TENANT_ID: tenant, MS_STORE_CLIENT_ID: client, MS_STORE_CLIENT_SECRET: secret } = env;
  const ids = new Set((env.MS_STORE_APP_IDS || '').trim().toUpperCase().split(/[,\s]+/));
  if (![...ids].every(id => /^[A-Z0-9]{12}$/.test(id))) throw new StoreError('Check MS_STORE_APP_IDS');
  const guid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
  if (!guid.test(tenant) || !guid.test(client) || !secret) throw new StoreError('Check Store credentials');

  const auth = await request(fetchImpl, 'https://login.microsoftonline.com/' + tenant + '/oauth2/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'client_credentials', client_id: client, client_secret: secret, resource: service
    })
  }, 'Microsoft sign-in');
  if (!auth.access_token) throw new StoreError('Missing Microsoft access token');

  let total = 0;
  let hasRows = false;
  for (const applicationId of ids) {
    // Monthly grouping keeps a full history well below the 10,000 row page limit.
    const url = new URL(installs);
    url.search = new URLSearchParams({
      applicationId, startDate: '2015-07-29', endDate: now.toISOString().slice(0, 10),
      groupby: 'date', aggregationLevel: 'month', top: '10000'
    });
    const result = await request(fetchImpl, url, {
      headers: { Authorization: 'Bearer ' + auth.access_token }
    }, 'Install report for ' + applicationId);
    const rows = result.Value ?? result.value;
    const count = result.TotalCount ?? result.totalCount;
    if (!Array.isArray(rows)) throw new StoreError('Missing Store rows for ' + applicationId);
    if (result['@nextLink'] || result['@odata.nextLink'] ||
        (count != null && count !== rows.length)) {
      throw new StoreError('Incomplete Store report for ' + applicationId + ' (' + rows.length + ' rows)');
    }
    if (!rows.length) {
      // TotalCount measures rows. No rows does not confirm zero installs.
      if (count !== 0) throw new StoreError('Unconfirmed empty report for ' + applicationId);
      console.log('No install rows reported for ' + applicationId + ' (TotalCount 0).');
      continue;
    }
    hasRows = true;
    for (const row of rows) {
      const n = row.successfulInstallCount;
      if (row.applicationId?.toUpperCase() !== applicationId || !Number.isSafeInteger(n) || n < 0 ||
          !Number.isSafeInteger(total + n)) throw new StoreError('Invalid Store install data');
      total += n;
    }
  }
  return hasRows ? total : null;
}

async function run(env = process.env, fetchImpl = fetch, file = 'docs/store-installs.txt') {
  const total = await collect(env, fetchImpl);
  if (total === null) {
    if (!fs.existsSync(file)) {
      console.warn('::warning::No install rows from Microsoft yet. Store counter remains unpublished.');
      return;
    }
    const prior = fs.readFileSync(file, 'utf8').trim();
    if (!/^\d+$/.test(prior) || !Number.isSafeInteger(Number(prior))) {
      throw new StoreError('Invalid previous Store counter');
    }
    console.warn('::warning::No Store install rows. Retaining the previous API total of ' + prior + '.');
    return;
  }
  if (fs.existsSync(file) && Number(fs.readFileSync(file, 'utf8')) > total) {
    throw new StoreError('Store total decreased; keeping the prior count pending review');
  }
  fs.writeFileSync(file, total + '\n');
  console.log('Microsoft Store installs: ' + total);
}

module.exports = { collect, run };
if (require.main === module) run().catch(error => {
  // Never log response bodies, tokens or client credentials.
  console.error(error instanceof StoreError ? error.message : 'Check Store configuration and install reports.');
  process.exitCode = 1;
});
