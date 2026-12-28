'use strict';

const fs = require('node:fs');
const path = require('node:path');
const projects = require('./project_metrics_config');
const { dayOffset, validDay } = require('./metrics/time');

const outputFile = path.resolve(__dirname, '../docs/metrics/github_workflow_runs.json');

async function repositoryRuns(repository, from, through, fetchImpl) {
  const runs = new Map();
  for (let page = 1; page <= 10; page++) {
    const url = new URL(`https://api.github.com/repos/${repository}/actions/runs`);
    url.search = new URLSearchParams({ created: `${from}..${through}`, per_page: '100', page: String(page) });
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    if (!Array.isArray(body.workflow_runs) || !Number.isSafeInteger(body.total_count) || body.total_count < 0) {
      throw new Error('Invalid workflow run response');
    }
    for (const run of body.workflow_runs) {
      const date = run.created_at?.slice(0, 10);
      if (!Number.isSafeInteger(run.id) || !validDay(date) || date < from || date > through) {
        throw new Error('Invalid workflow run');
      }
      runs.set(run.id, {
        id: run.id, date, name: run.name || 'Workflow run', trigger: run.event,
        status: run.conclusion || run.status,
      });
    }
    if (!/rel="next"/.test(response.headers.get('link') || '')) {
      if (runs.size >= body.total_count && runs.size < 1000) {
        return { from, through, runs: [...runs.values()] };
      }
      break;
    }
  }
  throw new Error('Incomplete workflow run listing');
}

async function collect({ file = outputFile, now = new Date(), fetchImpl = fetch } = {}) {
  const through = now.toISOString().slice(0, 10);
  const from = dayOffset(through, -89);
  const previous = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).repositories : {};
  const repositories = [...new Set(projects.map(project => project.github))];
  const results = await Promise.all(repositories.map(async repository => {
    try {
      return [repository, await repositoryRuns(repository, from, through, fetchImpl)];
    } catch (error) {
      console.warn(`${repository} Actions: ${error.message}. Keeping any previous snapshot.`);
      return [repository, previous[repository] || null];
    }
  }));
  const data = { version: 1, repositories: Object.fromEntries(results) };
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  return data;
}

module.exports = { collect };
if (require.main === module) collect().catch(error => { console.error(error.message); process.exitCode = 1; });
