'use strict';

const fs = require('node:fs');
const path = require('node:path');
const projects = require('./project_metrics_config');
const { dateRange, dayOffset, validDay } = require('./metrics/time');
const { updateHealth } = require('./metrics/health');
const registry = require('../data/project-registry.json');

const API = 'https://api.github.com';
const API_VERSION = '2022-11-28';
const METRICS = ['views', 'clones'];
const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
const dateFrom = (value) => {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) return null;
  return new Date(value).toISOString().slice(0, 10);
};

function safeError(repo, metric, status, category) {
  return `${repo} ${metric} failed (${category}${status ? `, HTTP ${status}` : ''})`;
}

function requestFailure(message, category) { return Object.assign(new Error(message), { category }); }

async function request(url, repo, metric, fetchImpl, token) {
  let response;
  try {
    response = await fetchImpl(url, { headers: {
      Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': API_VERSION, 'User-Agent': 'automated-github-discovery-metrics'
    } });
  } catch {
    throw requestFailure(safeError(repo, metric, null, 'network error'), 'network');
  }
  if (!response || response.status !== 200) {
    const status = response?.status;
    const category = status === 401 ? 'authentication failure' : status === 403 ? 'permission/rate limit failure' : status === 404 ? 'repository unavailable' : 'request failure';
    throw requestFailure(safeError(repo, metric, status, category), status === 401 ? 'authentication' : status === 403 || status === 429 ? 'permission_or_rate_limit' : status === 404 ? 'not_found' : 'request');
  }
  let body;
  try { body = await response.json(); } catch { throw new Error(safeError(repo, metric, 200, 'malformed JSON')); }
  return body;
}

function parseTraffic(body, fields, repo, metric) {
  if (!body || !Array.isArray(body[metric])) throw new Error(safeError(repo, metric, 200, 'malformed response'));
  const rows = [];
  for (const item of body[metric]) {
    const date = dateFrom(item?.timestamp);
    if (!date || !isCount(item.count) || !isCount(item.uniques)) throw new Error(safeError(repo, metric, 200, 'invalid numeric/date data'));
    rows.push({ date, [fields[0]]: item.count, [fields[1]]: item.uniques });
  }
  return rows;
}

function parseRepository(body, repo) {
  const fields = { stars: body?.stargazers_count, forks: body?.forks_count, subscribers: body?.subscribers_count };
  if (Object.values(fields).some((value) => !isCount(value))) throw new Error(safeError(repo, 'repository totals', 200, 'invalid numeric data'));
  return fields;
}

function validateHistory(history) {
  if (!history || history.version !== 1 || !Array.isArray(history.observations)) throw new Error('Existing discovery history has an unsupported or malformed schema');
  const seen = new Set();
  for (const row of history.observations) {
    if (!row || typeof row.projectId !== 'string' || !validDay(row.date)) throw new Error('Existing discovery history contains an invalid observation');
    const key = `${row.projectId}/${row.date}`;
    if (seen.has(key)) throw new Error('Existing discovery history contains duplicate project/date observations');
    seen.add(key);
    for (const field of ['views', 'uniqueVisitors', 'clones', 'uniqueCloners', 'stars', 'forks', 'subscribers']) {
      if (row[field] !== null && row[field] !== undefined && !isCount(row[field])) throw new Error(`Existing discovery history contains invalid ${field}`);
    }
  }
  return history;
}

function upsertObservations(history, updates) {
  const map = new Map(history.observations.map((row) => [`${row.projectId}/${row.date}`, { ...row }]));
  for (const update of updates) {
    const key = `${update.projectId}/${update.date}`;
    const row = map.get(key) || { projectId: update.projectId, date: update.date, views: null, uniqueVisitors: null, clones: null, uniqueCloners: null, stars: null, forks: null, subscribers: null };
    for (const [field, value] of Object.entries(update)) if (field !== 'projectId' && field !== 'date') row[field] = value;
    map.set(key, row);
  }
  return { version: 1, metricDefinitions: history.metricDefinitions, projects: history.projects, observations: [...map.values()].sort((a, b) => a.projectId.localeCompare(b.projectId) || a.date.localeCompare(b.date)) };
}

function sumField(rows, field, dates) {
  const selected = rows.filter((row) => dates.has(row.date));
  if (selected.length !== dates.size || selected.some((row) => !isCount(row[field]))) return null;
  const total = selected.reduce((total, row) => total + row[field], 0);
  if (!Number.isSafeInteger(total)) throw new Error('Discovery summary exceeds safe integer range');
  return total;
}

function buildSummary(history, { now = new Date() } = {}) {
  validateHistory(history);
  const today = now.toISOString().slice(0, 10);
  const output = [];
  for (const project of history.projects) {
    const rows = history.observations.filter(row => row.projectId === project.id).sort((a, b) => a.date.localeCompare(b.date));
    const completed = rows.filter(row => row.date < today);
    const latest = rows.at(-1) || null;
    const latestTotals = [...rows].reverse().find(row => row.date <= today && isCount(row.stars) && isCount(row.forks) && isCount(row.subscribers)) || null;
    const windowFor = field => {
      const last = [...completed].reverse().find(row => isCount(row[field])) || null;
      const dates = last ? new Set(dateRange(dayOffset(last.date, -6), last.date)) : new Set();
      const span = rows.filter(row => dates.has(row.date));
      return { last, dates, span, count: span.filter(row => isCount(row[field])).length, total: dates.size ? sumField(rows, field, dates) : null };
    };
    const views = windowFor('views'), clones = windowFor('clones');
    const latestComplete = [...completed].reverse().find(row => ['views', 'uniqueVisitors', 'clones', 'uniqueCloners'].every(field => isCount(row[field]))) || null;
    const latestTrafficDate = [views.last?.date, clones.last?.date].filter(Boolean).sort().at(-1) || null;
    const uniqueVisitorsDays = views.span.filter(row => isCount(row.uniqueVisitors)).length;
    const uniqueClonersDays = clones.span.filter(row => isCount(row.uniqueCloners)).length;
    const currentCoverage = views.count === 7 && clones.count === 7 && uniqueVisitorsDays === 7 && uniqueClonersDays === 7;
    const dataFreshness = window => !window.last ? 'unavailable' : window.last.date === dayOffset(today, -1) ? 'current' : 'delayed';
    output.push({
      projectId: project.id, label: project.label, repository: project.github,
      latestObservationDate: latest?.date || null,
      latestTrafficObservationDate: latestTrafficDate, latestCompleteTrafficDate: latestComplete?.date || null,
      latestTotalsObservationDate: latestTotals?.date || null,
      viewsWindowStartDate: views.last ? dayOffset(views.last.date, -6) : null, viewsWindowEndDate: views.last?.date || null,
      clonesWindowStartDate: clones.last ? dayOffset(clones.last.date, -6) : null, clonesWindowEndDate: clones.last?.date || null,
      latestDailyViews: views.last?.views ?? null, latestDailyUniqueVisitors: views.last?.uniqueVisitors ?? null,
      latestDailyClones: clones.last?.clones ?? null, latestDailyUniqueCloners: clones.last?.uniqueCloners ?? null,
      currentStars: latestTotals?.stars ?? null, currentForks: latestTotals?.forks ?? null, currentSubscribers: latestTotals?.subscribers ?? null,
      views7Days: views.total, uniqueVisitorsDaily7Days: views.span.filter(row => isCount(row.uniqueVisitors)).map(row => ({ date: row.date, uniqueVisitors: row.uniqueVisitors })),
      clones7Days: clones.total, uniqueClonersDaily7Days: clones.span.filter(row => isCount(row.uniqueCloners)).map(row => ({ date: row.date, uniqueCloners: row.uniqueCloners })),
      availableHistoryStart: rows[0]?.date || null, availableHistoryEnd: latest?.date || null,
      collectedAt: null,
      dataFreshness: { asOf: today, views: dataFreshness(views), clones: dataFreshness(clones) },
      coverage: { observations: rows.length, daysWithViews: views.count, daysWithClones: clones.count, expectedDaysIn7DayWindow: views.last || clones.last ? 7 : 0,
        daysWithUniqueVisitors: uniqueVisitorsDays, daysWithUniqueCloners: uniqueClonersDays,
        uniqueVisitorsDaily7DaysComplete: uniqueVisitorsDays === 7, uniqueClonersDaily7DaysComplete: uniqueClonersDays === 7,
        views7DaysComplete: views.count === 7, clones7DaysComplete: clones.count === 7,
        state: !rows.length ? 'no_data' : currentCoverage ? 'available' : 'partial' }
    });
  }
  return { version: 1, status: !output.some(item => item.latestObservationDate) ? 'no_data' : output.every(item => item.coverage.state === 'available') ? 'ready' : 'partial', projects: output };
}

function atomicWrite(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(data, null, 2)}\n`, { flag: 'w' });
  fs.renameSync(tempPath, filePath);
}

async function collectProject(project, fetchImpl, token, now = new Date()) {
  const errors = [];
  const updates = [];
  const attempts = [];
  const resourceId = registry.repositories.find(repo => repo.fullName?.toLowerCase() === project.github.toLowerCase())?.id || null;
  const identity = { source: 'github', resourceType: 'repository', resourceId, resourceKey: project.github };
  const attempt = (endpoint, status, observationDate, errorCategory = null) => attempts.push({ ...identity, endpoint, status, observationDate, errorCategory, attemptedAt: now.toISOString() });
  for (const metric of METRICS) {
    const fields = metric === 'views' ? ['views', 'uniqueVisitors'] : ['clones', 'uniqueCloners'];
    try {
      const body = await request(`${API}/repos/${project.github}/traffic/${metric}`, project.github, metric, fetchImpl, token);
      const rows = parseTraffic(body, fields, project.github, metric);
      updates.push(...rows.map(row => ({ projectId: project.id, ...row })));
      attempt(metric, 'success', rows.map(row => row.date).sort().at(-1) || null);
    } catch (error) { errors.push(error.message); attempt(metric, 'failure', null, error.category || 'invalid_data'); }
  }
  try {
    const body = await request(`${API}/repos/${project.github}`, project.github, 'repository totals', fetchImpl, token);
    const totals = parseRepository(body, project.github);
    const date = now.toISOString().slice(0, 10);
    updates.push({ projectId: project.id, date, ...totals });
    attempt('repository', 'success', date);
  } catch (error) { errors.push(error.message); attempt('repository', 'failure', null, error.category || 'invalid_data'); }
  return { updates, errors, attempts };
}

async function run(options = {}) {
  const token = options.token || process.env.METRICS_GITHUB_TOKEN;
  if (!token) throw new Error('METRICS_GITHUB_TOKEN is required');
  const fetchImpl = options.fetchImpl || global.fetch;
  const configured = options.projects || projects;
  const directory = options.outputDirectory || path.join(__dirname, '..', 'docs', 'metrics');
  const historyPath = path.join(directory, 'github_discovery_history.json');
  const summaryPath = path.join(directory, 'github_discovery_summary.json');
  let history = { version: 1, metricDefinitions: { views: 'Repository page views', uniqueVisitors: 'GitHub-reported daily unique visitors; do not sum across days', clones: 'Full repository clones, not fetches or installs', uniqueCloners: 'GitHub-reported daily unique cloners; do not sum across days', stars: 'Current stargazer count', forks: 'Current fork count', subscribers: 'Current repository notification subscribers' }, projects: configured.map((p) => ({ id: p.id, label: p.label, github: p.github })), observations: [] };
  if (fs.existsSync(historyPath)) history = validateHistory(JSON.parse(fs.readFileSync(historyPath, 'utf8')));
  history.projects = configured.map((p) => ({ id: p.id, label: p.label, github: p.github }));

  const now = options.now || new Date();
  const results = await Promise.all(configured.map((project) => collectProject(project, fetchImpl, token, now)));
  const updates = results.flatMap((result) => result.updates);
  const errors = results.flatMap((result) => result.errors);
  const priorSummary = fs.existsSync(summaryPath) ? JSON.parse(fs.readFileSync(summaryPath, 'utf8')) : null;
  const collectionHealth = updateHealth(priorSummary?.collectionHealth, results.flatMap(result => result.attempts));
  if (!updates.length) {
    atomicWrite(summaryPath, { ...buildSummary(history, { now }), collectionHealth });
    throw new Error(`GitHub discovery collection produced no valid metrics; ${errors.join('; ') || 'no data returned'}`);
  }
  const updated = upsertObservations(history, updates);
  const summary = { ...buildSummary(updated, { now }), collectionHealth };
  atomicWrite(historyPath, updated);
  atomicWrite(summaryPath, summary);
  for (const error of errors) (options.log || console.error)(error);
  if (errors.length && (options.log || console.error) === console.error) console.error(`GitHub discovery collection completed with ${errors.length} partial failure(s).`);
  return { history: updated, summary, errors };
}

module.exports = { API, METRICS, dateFrom, request, parseTraffic, parseRepository, validateHistory, upsertObservations, buildSummary, collectProject, run };

if (require.main === module) run().catch((error) => { console.error(error.message); process.exitCode = 1; });
