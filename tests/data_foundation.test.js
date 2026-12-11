'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadRegistry, validateRegistry, selectBindings, assertLegacyMappings } = require('../scripts/metrics/registry');
const { adaptDiscovery, adaptReleases, summarizePeriod } = require('../scripts/metrics/adapters');
const { unknownEndpoint, updateHealth, validateHealth, healthState } = require('../scripts/metrics/health');
const discovery = require('../scripts/github_discovery_metrics');
const { dayOffset } = require('../scripts/metrics/time');

const registry = () => structuredClone(loadRegistry());
const projectId = 'font-size-tweak', resourceId = 'font-size-tweak-repo';
const legacy = { id: projectId, label: 'FontSize Tweak', github: 'uxillary/font-size-tweak' };
const row = (date, values = {}) => ({ projectId, date, views: 0, uniqueVisitors: 0, clones: 2, uniqueCloners: 1, stars: 3, forks: 0, subscribers: 1, ...values });
const history = rows => ({ version: 1, metricDefinitions: {}, projects: [legacy], observations: rows });
const options = { projectIds: [projectId], from: '2026-12-01', to: '2026-12-03', asOf: '2026-12-04' };
const metricRows = (output, metric) => output.records.filter(r => r.metric === metric);
const period = (records, metric, from = '2026-12-01', to = '2026-12-03', resources = [resourceId]) => summarizePeriod(records, { metric, from, to, resourceIds: resources });
function freeze(value) { Object.freeze(value); for (const item of Object.values(value)) if (item && typeof item === 'object') freeze(item); return value; }

test('registry preserves both historical IDs and exact existing collector bindings', () => {
  const r = registry();
  assertLegacyMappings(r, require('../scripts/project_metrics_config'));
  assert.equal(selectBindings(r, ['font-size-tweak', 'maintenance-goblin'], 'github.release.downloads.total').length, 2);
  assert.equal(r.projects.length, 11);
  for (const p of r.projects.slice(2)) {
    assert.equal(p.verification.status, 'unresolved');
    assert.equal(p.parentId, null);
    assert.deepEqual([p.repositories, p.websites, p.metricSources], [[], [], []]);
  }
  const changed = registry(); changed.repositories[0].fullName = 'uxillary/different';
  assert.throws(() => assertLegacyMappings(changed, require('../scripts/project_metrics_config')), /change an existing/);
});

for (const [name, mutate, pattern] of [
  ['duplicate global IDs', r => { r.projects[2].id = r.repositories[0].id; }, /globally unique/],
  ['duplicate repository aliases', r => { r.repositories.push({ ...r.repositories[0], id: 'alias-repo', fullName: 'UXILLARY/FONT-SIZE-TWEAK' }); }, /Duplicate repository/],
  ['duplicate numeric repository identity', r => { r.repositories[0].providerId = 123; r.repositories[1].providerId = 123; }, /Duplicate repository provider ID/],
  ['dangling resource', r => { r.projects[0].repositories.push('missing'); }, /missing resource/],
  ['dangling binding', r => { r.projects[0].metricSources.push('missing'); }, /missing metric source/],
  ['wrong resource relationship', r => { r.projects[0].repositories = []; }, /not attached/],
  ['incompatible provider', r => { r.metricSources[0].provider = 'youtube'; }, /compatibility/],
  ['unknown metric', r => { r.metricSources[0].metrics = ['unknown.metric']; }, /Unknown metric/],
  ['unverified enabled source', r => { r.metricSources[0].verification.status = 'configured'; }, /incorrect constant|verified/],
  ['unverified enabled resource', r => { r.repositories[0].verification.status = 'configured'; }, /verified source and resource/],
  ['unresolved edition activation', r => { r.projects[2].repositories = [resourceId]; r.projects[2].metricSources = [r.metricSources[0].id]; }, /verified project/],
  ['missing parent', r => { r.projects[0].parentId = 'missing'; }, /Missing parent/],
  ['parent cycle', r => { r.projects[0].kind = 'family'; r.projects[0].parentId = projectId; }, /cycle/],
  ['non-family parent', r => { r.projects[2].parentId = projectId; }, /explicit family/],
  ['missing source resource', r => { r.metricSources[0].resourceId = 'missing'; }, /missing resource|not attached/],
  ['duplicate physical binding', r => { r.metricSources.push({ ...r.metricSources[0], id: 'duplicate-binding' }); }, /Duplicate metric binding/],
  ['unsupported partition', r => { r.metricSources[0].scopeKey = 'free'; }, /Partitioned bindings/],
  ['invalid verification timestamp', r => { r.repositories[0].verification.verifiedAt = 'yesterday'; }, /timestamp/],
  ['unexpected credential field', r => { r.metricSources[0].secret = 'sensitive-never-echo'; }, /unexpected property/]
]) test(`registry rejects ${name}`, () => {
  const r = registry(); mutate(r);
  assert.throws(() => validateRegistry(r), error => { assert.match(error.message, pattern); assert.doesNotMatch(error.message, /sensitive-never-echo/); return true; });
});

test('disabled unresolved bindings are permitted but cannot participate in aggregation', () => {
  const r = registry(); r.metricSources[0].enabled = false; r.metricSources[0].verification.status = 'unresolved'; r.repositories[0].verification.status = 'unresolved';
  validateRegistry(r);
  assert.deepEqual(selectBindings(r, [projectId]), []);
});

test('future website/search and channel/YouTube resources attach explicitly to stable IDs', () => {
  const r = registry(), verification = r.projects[0].verification;
  r.websites.push({ id: 'test-site', url: 'https://example.invalid/', role: 'primary', aliases: [], verification });
  r.channels.push({ id: 'test-channel', providerId: 'synthetic-channel-id', verification });
  r.projects[0].websites.push('test-site'); r.projects[0].channels = ['test-channel'];
  for (const [id, provider, resourceType, rid, metrics] of [
    ['test-search', 'google-search-console', 'website', 'test-site', ['search.clicks']],
    ['test-rum', 'cloudflare-rum', 'website', 'test-site', ['cloudflare.pageviews']],
    ['test-video', 'youtube', 'channel', 'test-channel', ['youtube.views.total']]
  ]) {
    r.metricSources.push({ id, provider, resourceType, resourceId: rid, metrics, scopeKey: null, enabled: true, publicPropertyId: provider === 'youtube' ? null : 'synthetic-public-property-id', verification });
    r.projects[0].metricSources.push(id);
  }
  validateRegistry(r);
  r.metricSources.at(-1).resourceType = 'website'; r.metricSources.at(-1).resourceId = 'test-site';
  assert.throws(() => validateRegistry(r), /compatibility/);
});

test('one analytics property cannot be counted through different website resource aliases', () => {
  const r = registry(), verification = r.projects[0].verification;
  for (const [id, url] of [['site-one', 'https://one.example.invalid'], ['site-two', 'https://two.example.invalid']]) {
    r.websites.push({ id, url, role: 'primary', aliases: [], verification });
    r.projects[0].websites.push(id);
    r.metricSources.push({ id: `${id}-source`, provider: 'google-search-console', resourceType: 'website', resourceId: id, metrics: ['search.clicks'], scopeKey: null, publicPropertyId: 'sc-domain:example.invalid', enabled: true, verification });
    r.projects[0].metricSources.push(`${id}-source`);
  }
  assert.throws(() => validateRegistry(r), /Duplicate provider property metric/);
  r.metricSources.at(-1).publicPropertyId = null; // An enabled analytics binding must identify its property.
  assert.throws(() => validateRegistry(r), /explicit public property identifier/);
});

test('shared repository is selected once and normalized with all selected project aliases', () => {
  const r = registry(), edition = { ...structuredClone(r.projects[0]), id: 'test-edition', name: 'Synthetic edition' };
  r.projects.push(edition);
  const bindings = selectBindings(r, [projectId, edition.id], 'github.repo.views');
  assert.equal(bindings.length, 1);
  assert.deepEqual(bindings[0].projectIds, [projectId, edition.id]);
  const output = adaptDiscovery(history([row('2026-12-01', { views: 6 })]), r, { ...options, projectIds: [projectId, edition.id], to: '2026-12-01' });
  const views = metricRows(output, 'github.repo.views');
  assert.equal(views.length, 1);
  assert.equal(period([...views, ...views], 'github.repo.views', '2026-12-01', '2026-12-01').value, 6);
});

test('discovery adapter never mutates histories and preserves zero, missing rows and unknown collection time', () => {
  const h = freeze(history([row('2026-12-01'), row('2026-12-03', { views: null })]));
  const before = JSON.stringify(h), output = adaptDiscovery(h, registry(), options), views = metricRows(output, 'github.repo.views');
  assert.equal(JSON.stringify(h), before);
  assert.deepEqual(views.map(r => r.value), [0, null, null]);
  assert.deepEqual(views.map(r => r.reason), [null, 'missing_observation', 'source_unavailable']);
  assert.equal(views[0].availability, 'available');
  assert.equal(views[0].unit, 'views');
  assert.equal(views[0].collectedAt, null);
  assert.equal(views[0].observedAt, null);
  assert.equal(views[0].observationPrecision, 'day');
  assert.ok(output.collectionHealth.endpoints.every(e => e.status === 'unknown' && e.lastSuccessAt === null));
  assert.equal(period(views, 'github.repo.views').value, null);
  assert.equal(period(views, 'github.repo.views').coverage.completeObservations, 1);
});

test('complete observed zero periods remain zero; an entirely missing period is unavailable', () => {
  const output = adaptDiscovery(history([row('2026-12-01'), row('2026-12-02'), row('2026-12-03')]), registry(), options);
  assert.equal(period(metricRows(output, 'github.repo.views'), 'github.repo.views').value, 0);
  const empty = adaptDiscovery(history([]), registry(), options);
  assert.equal(period(metricRows(empty, 'github.repo.views'), 'github.repo.views').availability, 'unavailable');
});

test('current traffic day remains partial and cannot complete a period', () => {
  const output = adaptDiscovery(history([row('2026-12-01')]), registry(), { ...options, to: '2026-12-01', asOf: '2026-12-01' });
  const views = metricRows(output, 'github.repo.views');
  assert.equal(views[0].value, 0); assert.equal(views[0].availability, 'partial');
  assert.equal(period(views, 'github.repo.views', '2026-12-01', '2026-12-01').value, null);
});

test('daily uniques cannot become period uniques or cross-repository unique people', () => {
  const records = metricRows(adaptDiscovery(history([row('2026-12-01'), row('2026-12-02')]), registry(), options), 'github.repo.unique-visitors');
  assert.equal(period(records, 'github.repo.unique-visitors', '2026-12-01', '2026-12-01').value, 0);
  assert.throws(() => period(records, 'github.repo.unique-visitors'), /Daily unique counts/);
  assert.throws(() => period(records, 'github.repo.unique-visitors', '2026-12-01', '2026-12-01', [resourceId, 'maintenance-goblin-repo']), /Daily unique counts/);
});

for (const [label, mutate] of [
  ['provider', r => { r.source = 'youtube'; }], ['unit', r => { r.unit = 'people'; }],
  ['timezone', r => { r.observationPeriod.timezone = 'America/Los_Angeles'; }],
  ['grain', r => { r.observationPeriod.grain = 'week'; }], ['aggregation', r => { r.aggregation = 'snapshot'; }],
  ['resource type', r => { r.scope.resourceType = 'website'; }], ['definition version', r => { r.metricDefinition.version = 2; }]
]) test(`period aggregation rejects incompatible ${label}`, () => {
  const records = metricRows(adaptDiscovery(history([row('2026-12-01')]), registry(), options), 'github.repo.views');
  mutate(records[0]); assert.throws(() => period(records, 'github.repo.views'), /Incompatible/);
});

test('snapshot metrics cannot be summed and conflicting duplicate scopes cannot be merged', () => {
  const output = adaptDiscovery(history([row('2026-12-01')]), registry(), options);
  assert.throws(() => period(metricRows(output, 'github.repo.stars'), 'github.repo.stars'), /Snapshot metrics/);
  const records = metricRows(output, 'github.repo.views'), conflict = structuredClone(records[0]); conflict.value = 1;
  assert.throws(() => period([...records, conflict], 'github.repo.views'), /Conflicting duplicate/);
});

test('future metric definitions cannot accidentally enable unimplemented provider period normalization', () => {
  assert.throws(() => summarizePeriod([], { metric: 'search.clicks', from: '2026-12-01', to: '2026-12-03', resourceIds: ['test-site'] }), /GitHub UTC metrics only/);
});

test('adapters reject malformed dates, duplicate rows, invalid counts and changed historical mappings', () => {
  for (const h of [history([row('2026-02-30')]), history([row('2026-12-01'), row('2026-12-01')]), history([row('2026-12-01', { views: -1 })]), { ...history([]), projects: [{ ...legacy, github: 'uxillary/different' }] }]) assert.throws(() => adaptDiscovery(h, registry(), options), /Invalid historical|Duplicate historical|mapping mismatch/);
});

test('release adapter keeps baseline, missing dates, gaps, decreases and asset-scope changes unavailable', () => {
  const snap = (date, value, assets = {}) => ({ date, total: value, repositories: { 'uxillary/font-size-tweak': value }, assets, releases: {} });
  const h = freeze({ version: 1, metadata: {}, snapshots: [snap('2026-12-01', 10), snap('2026-12-02', 13), snap('2026-12-04', 20), snap('2026-12-05', 18), snap('2026-12-06', 19, { 'uxillary/font-size-tweak#1#1': 19 }), snap('2026-12-07', 20, { 'uxillary/font-size-tweak#1#1': 20 })] });
  const before = JSON.stringify(h), output = adaptReleases(h, registry(), { ...options, to: '2026-12-07', asOf: '2026-12-08' });
  assert.equal(JSON.stringify(h), before);
  const daily = metricRows(output, 'github.release.downloads.daily');
  assert.deepEqual(daily.map(r => r.value), [null, 3, null, null, null, null, 1]);
  assert.deepEqual(daily.map(r => r.reason), ['baseline', null, 'missing_observation', 'gap', 'counter_decrease', 'asset_scope_changed', null]);
  assert.equal(metricRows(output, 'github.release.downloads.total')[4].value, 18);
  assert.ok(output.collectionHealth.endpoints.every(e => e.lastSuccessAt === null));
});

function sevenDays(end = '2026-12-07') { return Array.from({ length: 7 }, (_, i) => row(dayOffset(end, -i), { views: 2 })); }
test('summary anchors completed traffic independently of newer totals and historical nulls', () => {
  const h = history([...sevenDays(), row('2026-11-01', { views: null, clones: null }), row('2026-12-08', { views: null, clones: null, stars: 10 })]);
  const summary = discovery.buildSummary(h, { now: new Date('2026-12-08T12:00:00Z') }).projects[0];
  assert.equal(summary.latestObservationDate, '2026-12-08');
  assert.equal(summary.viewsWindowEndDate, '2026-12-07');
  assert.equal(summary.latestTotalsObservationDate, '2026-12-08');
  assert.equal(summary.views7Days, 14); assert.equal(summary.clones7Days, 14);
  assert.equal(summary.coverage.state, 'available');
});

test('summary excludes today even with nonzero reported traffic and never fills an internal gap', () => {
  const h = history([...sevenDays().filter(r => r.date !== '2026-12-04'), row('2026-12-08', { views: 500 })]);
  const summary = discovery.buildSummary(h, { now: new Date('2026-12-08T12:00:00Z') }).projects[0];
  assert.equal(summary.viewsWindowEndDate, '2026-12-07');
  assert.equal(summary.views7Days, null); assert.equal(summary.coverage.daysWithViews, 6);
});

test('views and clones retain independent period dates and metadata-only collection is not ready', () => {
  const h = history([...sevenDays(), row('2026-12-08', { views: 0, clones: null, uniqueCloners: null })]);
  const summary = discovery.buildSummary(h, { now: new Date('2026-12-09T12:00:00Z') }).projects[0];
  assert.equal(summary.viewsWindowEndDate, '2026-12-08'); assert.equal(summary.clonesWindowEndDate, '2026-12-07');
  assert.equal(summary.latestDailyViews, 0); assert.equal(summary.dataFreshness.clones, 'delayed');
  assert.equal(discovery.buildSummary(history([row('2026-12-08', { views: null, clones: null })])).status, 'partial');
});

test('missing daily unique observations remain visible even when view/clone totals are complete', () => {
  const h = history(sevenDays().map(r => ({ ...r, uniqueVisitors: null })));
  const summary = discovery.buildSummary(h, { now: new Date('2026-12-08T12:00:00Z') }).projects[0];
  assert.equal(summary.views7Days, 14);
  assert.equal(summary.coverage.uniqueVisitorsDaily7DaysComplete, false);
  assert.equal(summary.coverage.state, 'partial');
  assert.deepEqual(summary.uniqueVisitorsDaily7Days, []);
});

const identity = { source: 'github', resourceType: 'repository', resourceId, resourceKey: legacy.github, endpoint: 'views' };
const attempt = (status, date = '2026-12-08T12:00:00Z', extra = {}) => ({ ...identity, status, attemptedAt: date, observationDate: status === 'success' ? '2026-12-07' : null, errorCategory: status === 'failure' ? 'permission_or_rate_limit' : null, ...extra });
test('health starts unknown and keeps attempt history separate from data observation dates', () => {
  const unknown = { schemaVersion: 1, endpoints: [unknownEndpoint(identity)] };
  assert.equal(healthState(unknown).state, 'unknown');
  const first = updateHealth(unknown, [attempt('success')]);
  const second = updateHealth(first, [attempt('failure', '2026-12-09T12:00:00Z')]);
  assert.equal(second.endpoints[0].lastSuccessAt, '2026-12-08T12:00:00Z');
  assert.equal(second.endpoints[0].lastObservationDate, '2026-12-07');
  assert.equal(second.endpoints[0].lastFailureAt, '2026-12-09T12:00:00Z');
  assert.equal(healthState(second).state, 'error');
  assert.equal(first.endpoints[0].status, 'success');
});

test('health represents partial endpoint failure, successful empty responses, stale success and safe redaction', () => {
  const h = updateHealth(undefined, [attempt('success', undefined, { rawError: 'secret-never-output' }), attempt('failure', undefined, { endpoint: 'clones' })]);
  assert.equal(healthState(h).state, 'partial');
  assert.doesNotMatch(JSON.stringify(h), /secret-never-output|rawError/);
  const next = updateHealth(h, [attempt('success', '2026-12-09T12:00:00Z', { observationDate: null })]);
  assert.equal(next.endpoints.find(e => e.endpoint === 'views').lastObservationDate, '2026-12-07');
  assert.equal(healthState(next, { now: new Date('2026-12-12T12:00:00Z') }).endpoints.find(e => e.endpoint === 'views').freshness, 'stale');
  assert.throws(() => updateHealth(h, [attempt('failure', '2026-12-01T12:00:00Z')]), /Out-of-order/);
  assert.throws(() => updateHealth(h, [attempt('failure', undefined, { errorCategory: 'arbitrary-sensitive-error' })]), /safe health category/);
  assert.throws(() => validateHealth({ schemaVersion: 1, endpoints: [{ ...unknownEndpoint(identity), lastSuccessAt: '2026-12-01T12:00:00Z' }] }), /Unknown health/);
});

test('collector records live partial and total failures without rewriting history on total failure', async t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'foundation-health-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const historyPath = path.join(directory, 'github_discovery_history.json'), summaryPath = path.join(directory, 'github_discovery_summary.json');
  fs.writeFileSync(historyPath, JSON.stringify(history(sevenDays())));
  const reply = (status, body) => ({ status, json: async () => body });
  const result = await discovery.run({ projects: [legacy], token: 'secret-never-persist', outputDirectory: directory, now: new Date('2026-12-08T12:00:00Z'), log() {}, fetchImpl: async url => url.endsWith('/traffic/views') ? reply(200, { views: [] }) : url.endsWith('/traffic/clones') ? reply(403, { message: 'secret-never-persist' }) : reply(200, { stargazers_count: 3, forks_count: 0, subscribers_count: 1 }) });
  assert.equal(healthState(result.summary.collectionHealth).state, 'partial');
  const before = fs.readFileSync(historyPath, 'utf8');
  await assert.rejects(discovery.run({ projects: [legacy], token: 'secret-never-persist', outputDirectory: directory, now: new Date('2026-12-09T12:00:00Z'), log() {}, fetchImpl: async () => reply(401, { message: 'secret-never-persist' }) }), /no valid metrics/);
  assert.equal(fs.readFileSync(historyPath, 'utf8'), before);
  const saved = fs.readFileSync(summaryPath, 'utf8'); assert.doesNotMatch(saved, /secret-never-persist|Authorization/);
  assert.equal(healthState(JSON.parse(saved).collectionHealth).state, 'error');
  const adapted = adaptDiscovery(history(sevenDays()), registry(), { ...options, health: result.summary.collectionHealth });
  assert.equal(adapted.collectionHealth.endpoints.find(e => e.endpoint === 'clones').status, 'failure');
});
