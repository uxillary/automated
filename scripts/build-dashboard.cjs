'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { buildDashboardData } = require('./dashboard-data.cjs');
const root = path.resolve(__dirname, '..');

function buildDashboard() {
  const data = buildDashboardData();
  const out = path.join(root, 'docs/dashboard');
  fs.mkdirSync(out, { recursive: true });
  // Only the existing public artifacts enter this projection. No credentials or
  // new providers are accessed during a Pages build.
  fs.writeFileSync(path.join(out, 'data.js'), 'window.AUTOMATED_DATA=' + JSON.stringify(data) + ';\n');
  for (const thumbnail of data.thumbnails) {
    if (!thumbnail.image) continue;
    const relative = thumbnail.image.replace('dashboard/project-previews/', '');
    const source = path.resolve(root, 'generated/project-previews', relative);
    if (!source.startsWith(path.resolve(root, 'generated/project-previews') + path.sep)) {
      throw new Error('Invalid preview image path');
    }
    const destination = path.resolve(out, 'project-previews', relative);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
  }
  const index = path.join(root, 'docs/index.html');
  const html = fs.readFileSync(index, 'utf8').replace(/(src|href)="([^"?#]+)(?:\?v=[a-f0-9]+)?"/g, (match, attribute, url) => {
    if (/^(?:https?:|#)/.test(url)) return match;
    const file = path.resolve(root, 'docs', url);
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error('Missing dashboard asset: ' + url);
    const version = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12);
    return `${attribute}="${url}?v=${version}"`;
  });
  fs.writeFileSync(index, html);
  fs.writeFileSync(path.join(out, 'deployment.json'), JSON.stringify({
    builtAt: data.builtAt, commit: data.deployment, asOf: data.asOf,
    latestObservation: data.end, provenance: data.provenance,
  }, null, 2) + '\n');
  fs.writeFileSync(path.join(root, 'docs/.nojekyll'), '');
  console.log(`Built dashboard through ${data.end}: ${data.observations.length} GitHub observations, ${data.youtubeRaw.sourceRows} YouTube rows.`);
  return data;
}

module.exports = { buildDashboard };
if (require.main === module) buildDashboard();
