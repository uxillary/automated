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
