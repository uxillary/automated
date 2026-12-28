'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const { buildDashboardData } = require('../scripts/dashboard-data.cjs');
const root = path.resolve(__dirname, '..');
const json = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

test('production projection reads current histories, counters and canonical market source', () => {
  const data = buildDashboardData();
  assert.equal(data.asOf, new Date().toISOString().slice(0, 10));
  assert.deepEqual(data.rawReleases, json('docs/metrics/github_releases_history.json'));
  assert.deepEqual(data.marketSnapshot, json('data/xmr-btc/xmr-btc.json'));
  assert.equal(data.counters.lifetimeDownloads.value, Number(fs.readFileSync(path.join(root, 'docs/release-downloads.txt'), 'utf8').trim()));
  assert.ok(data.end >= data.youtubeRaw.lastObservation);
  assert.ok(data.end >= data.publishing.lastObservation);
  assert.ok(data.end >= data.market.lastObservation);
  assert.ok(data.end >= data.observations.map(r => r.date).sort().at(-1));
  assert.ok(data.thumbnails.filter(t => t.image).every(t => t.image.startsWith('dashboard/project-previews/')));
});

test('new collector observations reach the dashboard without editing a frozen preview', () => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'automated-dashboard-'));
  try {
    for (const directory of ['docs/metrics', 'docs/youtube', 'data/xmr-btc', 'youtube', '.github/workflows', 'generated/project-previews']) {
      fs.cpSync(path.join(root, directory), path.join(fixture, directory), { recursive: true });
    }
    for (const file of ['data/project-previews.json', 'data/project-registry.json', 'docs/dashboard/design/assets/brand/concepts.json',
      'docs/repos.txt', 'docs/contributions.txt', 'docs/lifetime-contributions.txt', 'docs/release-downloads.txt',
      'docs/video-count.txt', 'docs/total-subscribers.txt', 'docs/blog-total.txt', 'docs/blog-total.csv', 'docs/xmr-btc.json']) {
      fs.mkdirSync(path.dirname(path.join(fixture, file)), { recursive: true });
      fs.copyFileSync(path.join(root, file), path.join(fixture, file));
    }
    const future = '2030-01-02';
    fs.appendFileSync(path.join(fixture, 'data/xmr-btc/history.csv'), `\n${future} 12:00:00 UTC,123.45,67890\n`);
    fs.writeFileSync(path.join(fixture, 'docs/release-downloads.txt'), '98765\n');
    const data = buildDashboardData({ root: fixture, asOf: '2030-01-03' });
    assert.equal(data.end, future);
    assert.equal(data.market.rows.at(-1).btc, 67890);
    assert.equal(data.counters.lifetimeDownloads.value, 98765);
    assert.ok(data.observations.filter(r => r.value === null).every(r => r.availability === 'unavailable'));
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});

test('published entry uses packaged assets and projects valid browser data', () => {
  const html = fs.readFileSync(path.join(root, 'docs/index.html'), 'utf8');
  assert.ok(html.includes('Public dashboard'));
  assert.ok(!html.includes('owner approval pending'));
  for (const [, url] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (/^https?:/.test(url)) continue;
    assert.ok(fs.existsSync(path.join(root, 'docs', url.split('?')[0])), 'Missing ' + url);
  }
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'docs/dashboard/data.js'), 'utf8'), context);
  const expected = buildDashboardData();
  assert.equal(context.window.AUTOMATED_DATA.end, expected.end);
  assert.equal(context.window.AUTOMATED_DATA.youtubeRaw.sourceRows, expected.youtubeRaw.sourceRows);
});

test('clone peaks join only nearby activity from the same repository', () => {
  const M09Model = require('../docs/dashboard/model');
  const window = { M09Model };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'docs/dashboard/details.js'), 'utf8'), { window });
  const date = '2026-12-15', repository = 'owner/one';
  const observation = (day, metric, value, availability = 'available') => ({
    date: day, resource: 'one', metric: `github.repo.${metric}`, value, availability,
  });
  const data = {
    start: '2026-12-12', end: '2026-12-16',
    projects: [{ id: 'one', name: 'Repo one', resources: ['one'], repository, verified: true }],
    observations: [observation(date, 'clones', 97), observation(date, 'views', 0),
      observation(date, 'unique-cloners', 40), observation('2026-12-16', 'clones', 200, 'partial')],
    rawReleaseEvents: [
      { repository, date: '2026-12-14', tag: 'v1.0', name: 'Release' },
      { repository: 'owner/two', date, tag: 'other-repo' },
      { repository, date: '2026-12-13', tag: 'outside-window' },
    ],
    workflowRuns: { [repository]: { from: '2026-12-12', through: '2026-12-17', runs: [
      { id: 42, date: '2026-12-14', name: '<Build>', trigger: 'push', status: 'success' },
    ] } },
  };
  const model = M09Model.create(data, 'all', 'all');
  const html = window.M091Details.discovery(data, {}, model, {
    date: value => value, num: value => value ?? '—', cards: () => '', chartPanel: () => '',
  });
  assert.match(html, /97 clones/);
  assert.match(html, /40 unique cloners/);
  assert.match(html, /0 repo views/);
  assert.match(html, /— asset downloads/);
  assert.match(html, /releases\/tag\/v1\.0/);
  assert.match(html, /actions\/runs\/42/);
  assert.match(html, /&lt;Build&gt;/);
  assert.doesNotMatch(html, /200 clones|other-repo|outside-window/);
});
