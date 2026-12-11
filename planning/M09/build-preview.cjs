'use strict';
// Local, deterministic assets/data build. Writes only inside planning/M09.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const sharp = require('sharp');
const { loadRegistry } = require('../../scripts/metrics/registry');
const { adaptDiscovery, adaptReleases } = require('../../scripts/metrics/adapters');
const { dayOffset } = require('../../scripts/metrics/time');
const ROOT = path.resolve(__dirname, '../..');
const read = file => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const save = (file, value) => { fs.mkdirSync(path.dirname(path.join(__dirname, file)), { recursive: true }); fs.writeFileSync(path.join(__dirname, file), value); };
const tracked = () => cp.execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' }).trim().split(/\r?\n/).filter(p => !p.startsWith('planning/')).map(file => ({ file, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex') }));
const concepts = {
  a: { name: 'Resonance', direction: 'Activity pulse / waveform', mark: '<path d="M12 34h9l5-14 8 28 7-22 5 8h6" fill="none" stroke="url(#brand)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>' },
  b: { name: 'Ascent', direction: 'Ascending analytics / growth', mark: '<path d="M12 49V34h10V25h10V16h10v-6l12 12H43v12H33v9H23v6Z" fill="url(#brand)"/>' },
  c: { name: 'Signal A', direction: 'A monogram with an activity waveform', mark: '<path d="m10 49 17-36h10l17 36H43L32 25 21 49Z" fill="url(#brand)"/><path d="M12 39h9l5-7 7 13 7-10h12" fill="none" stroke="#67e8f9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' }
};
const defs = '<defs><linearGradient id="brand" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#a78bfa"/><stop offset=".52" stop-color="#818cf8"/><stop offset="1" stop-color="#67e8f9"/></linearGradient><linearGradient id="tile" x2="1" y2="1"><stop stop-color="#1d2446"/><stop offset="1" stop-color="#101728"/></linearGradient></defs>';
function svg(mark, tile = false, maskable = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}${tile ? `<rect width="64" height="64" rx="${maskable ? 0 : 16}" fill="url(#tile)"/>` : ''}${maskable ? `<g transform="translate(10.24 10.24) scale(.68)">${mark}</g>` : mark}</svg>`;
}
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16); header.writeUInt16LE(1, 2); header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => { const n = 6 + i * 16; header[n] = size; header[n + 1] = size; header.writeUInt16LE(1, n + 4); header.writeUInt16LE(32, n + 6); header.writeUInt32LE(data.length, n + 8); header.writeUInt32LE(offset, n + 12); offset += data.length; });
  return Buffer.concat([header, ...images.map(i => i.data)]);
}
async function build() {
  if (!fs.existsSync(path.join(__dirname, 'baseline.json'))) save('baseline.json', JSON.stringify({ capturedAt: new Date().toISOString(), files: tracked() }, null, 2) + '\n');
  for (const [id, concept] of Object.entries(concepts)) {
    const dir = `assets/brand/${id}`;
    save(`${dir}/logo.svg`, svg(concept.mark)); save(`${dir}/logo-light.svg`, svg(concept.mark).replaceAll('#a78bfa','#7955cd').replaceAll('#818cf8','#485dc2').replaceAll('#67e8f9','#087b8b')); save(`${dir}/favicon.svg`, svg(concept.mark, true));
    save(`${dir}/wordmark.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 64">${defs}${concept.mark}<text x="78" y="43" font-family="Segoe UI,Arial,sans-serif" font-size="35" font-weight="650" letter-spacing="-1" fill="#e5e9f1">Automated</text></svg>`);
    save(`${dir}/wordmark-light.svg`, fs.readFileSync(path.join(__dirname, dir, 'wordmark.svg'), 'utf8').replace('#e5e9f1', '#17223c'));
    const pngs = [];
    for (const size of [16, 32, 48, 192, 512]) {
      const data = await sharp(Buffer.from(svg(concept.mark, true))).resize(size, size).png().toBuffer();
      save(`${dir}/icon-${size}.png`, data); if (size <= 48) pngs.push({ size, data });
    }
    save(`${dir}/favicon.ico`, ico(pngs));
    save(`${dir}/maskable-512.png`, await sharp(Buffer.from(svg(concept.mark, true, true))).resize(512, 512).png().toBuffer());
  }
  const registry = loadRegistry(), release = read('docs/metrics/github_releases_history.json'), discovery = read('docs/metrics/github_discovery_history.json');
  const asOf = '2026-12-09', end = release.snapshots.map(s => s.date).sort().at(-1);
  const releases = adaptReleases(release, registry, { asOf });
  const summary = read('docs/metrics/github_discovery_summary.json');
  const traffic = adaptDiscovery(discovery, registry, { asOf, ...(summary.collectionHealth ? { health: summary.collectionHealth } : {}) });
  const observations = [...releases.records, ...traffic.records].map(r => ({ date: r.observationDate, metric: r.metric, resource: r.scope.resourceId, value: r.value, availability: r.availability, reason: r.reason }));
  const youtube = read('docs/metrics/youtube_summary.json');
  const csv = fs.readFileSync(path.join(ROOT, 'docs/youtube/youtube-history-summed.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
  const ytDays = new Map(); for (const line of csv) { const [date, subs, videos, views] = line.split(','); const day = date.slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(day) && [subs, videos, views].every(v => /^\d+$/.test(v))) ytDays.set(day, { date: day, subscribers: +subs, videos: +videos, views: +views }); }
  const data = { schemaVersion: 1, asOf, end, start: release.snapshots.map(s => s.date).sort()[0], projects: registry.projects.map(p => ({ id: p.id, name: p.name, mono: p.icon.monogram, verified: p.verification.status === 'verified', resources: p.repositories })), observations, health: traffic.collectionHealth, youtube: { date: youtube.last_updated.slice(0, 10), ...youtube.current, history: [...ytDays.values()].sort((a, b) => a.date.localeCompare(b.date)) }, concepts: Object.entries(concepts).map(([id, c]) => ({ id, name: c.name, direction: c.direction })), sources: ['docs/metrics/github_releases_history.json', 'docs/metrics/github_discovery_history.json', 'docs/metrics/youtube_summary.json', 'docs/youtube/youtube-history-summed.csv'], rawReleaseEvents: Object.values(release.metadata.releases || {}).map(r => ({ repository: r.repository, name: r.name || r.tag, date: r.publishedAt?.slice(0, 10) })).filter(r => r.date), builtFrom: tracked().filter(x => /^(docs\/metrics|docs\/youtube\/|data\/project-registry)/.test(x.file)) };
  save('data.js', `// Actual public snapshot; built via read-only M08.3 adapters. No API calls.\nwindow.AUTOMATED_DATA = ${JSON.stringify(data)};\n`);
  save('assets/brand/concepts.json', JSON.stringify(data.concepts, null, 2) + '\n');
  const source = fs.readFileSync(path.join(__dirname, 'preview.js'), 'utf8').match(/const paths=(\{[\s\S]*?\});\nconst icon/)[1];
  save('icons-data.js', `window.M09_ICONS=${JSON.stringify(Function('return (' + source + ')')())};\n`);
  console.log(`Built three SVG/ICO/PNG candidate families and ${observations.length} normalized public observations. Data ends ${end}; no production writes.`);
}
if (require.main === module) build().catch(e => { console.error(e); process.exitCode = 1; });
module.exports = { build, tracked, concepts };
