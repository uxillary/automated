'use strict';

const { selectBindings, validateRegistry } = require('./registry');
const { metricDefinition } = require('./catalog');
const { validDay, dateRange, dayOffset, isCount } = require('./time');
const { validateHealth, unknownEndpoint } = require('./health');

const fields = { 'github.repo.views': 'views', 'github.repo.unique-visitors': 'uniqueVisitors', 'github.repo.clones': 'clones', 'github.repo.unique-cloners': 'uniqueCloners', 'github.repo.stars': 'stars', 'github.repo.forks': 'forks', 'github.repo.subscribers': 'subscribers' };
const countOrNull = value => {
  if (value == null) return null;
  if (!isCount(value)) throw new Error('Invalid historical count; input was not changed');
  return value;
};
function bounds(dates, options) {
  const sorted = [...dates].sort();
  if (!sorted.length && !(options.from && options.to)) return [];
  return dateRange(options.from || sorted[0], options.to || sorted.at(-1));
}
function observation(binding, metric, date, value, reason, options = {}) {
  const definition = metricDefinition(metric), asOf = options.asOf || new Date().toISOString().slice(0, 10);
  if (!validDay(asOf)) throw new Error('Invalid adapter asOf date');
  const incomplete = definition.aggregation !== 'snapshot' && date >= asOf;
  return {
    schemaVersion: 1, source: definition.provider, metric, unit: definition.unit,
    scope: { resourceType: definition.resourceType, resourceId: binding.resourceId, projectIds: [...binding.projectIds].sort(), scopeKey: binding.scopeKey },
    observationPeriod: { start: `${date}T00:00:00Z`, end: `${dayOffset(date, 1)}T00:00:00Z`, timezone: 'UTC', grain: definition.aggregation === 'snapshot' ? 'snapshot_day' : 'day' },
    observationDate: date, observationPrecision: 'day', observedAt: null,
    collectedAt: null, collectionTimeReason: 'not_recorded_in_legacy_history',
    aggregation: definition.aggregation, quality: metric === 'github.release.downloads.daily' ? 'derived' : 'observed',
    value, availability: value === null ? 'unavailable' : incomplete ? 'partial' : 'available',
    reason: value === null ? reason || 'missing_observation' : incomplete ? 'incomplete_day' : null,
    coverage: { expectedObservations: 1, observedObservations: value === null ? 0 : 1, completeObservations: value === null || incomplete ? 0 : 1 },
    metricDefinition: { id: metric, version: 1, description: definition.description },
    provenance: { artifact: metric.startsWith('github.release.') ? 'github_releases_history.json' : 'github_discovery_history.json', transformationVersion: 1 }
  };
}
function healthFor(bindings, health, registry) {
  if (health) validateHealth(health);
  const endpoints = new Map();
  for (const binding of bindings) {
    const endpoint = metricDefinition(binding.metric).endpoint;
    const resourceKey = registry.repositories.find(r => r.id === binding.resourceId)?.fullName;
    const id = JSON.stringify([binding.provider, binding.resourceId, endpoint]);
    const recorded = health?.endpoints.find(e => e.source === binding.provider && e.resourceType === binding.resourceType && e.resourceId === binding.resourceId && e.resourceKey === resourceKey && e.endpoint === endpoint);
    endpoints.set(id, recorded ? { ...recorded } : unknownEndpoint({ source: binding.provider, resourceType: binding.resourceType, resourceId: binding.resourceId, resourceKey, endpoint }));
  }
  return validateHealth({ schemaVersion: 1, endpoints: [...endpoints.values()] });
}
function validateDates(rows) {
  const seen = new Set();
  for (const row of rows) {
    if (!validDay(row.date)) throw new Error('Invalid historical date');
    const key = `${row.projectId || ''}/${row.date}`;
    if (seen.has(key)) throw new Error('Duplicate historical observation');
    seen.add(key);
  }
}
function adaptDiscovery(history, registry, options = {}) {
  validateRegistry(registry);
  if (history?.version !== 1 || !Array.isArray(history.observations) || !Array.isArray(history.projects)) throw new Error('Unsupported discovery history');
  validateDates(history.observations);
  const bindings = selectBindings(registry, options.projectIds).filter(b => Object.hasOwn(fields, b.metric));
  const records = [], repositories = new Map(registry.repositories.map(r => [r.id, r]));
  const projectIds = new Set(history.projects.map(p => p.id));
  if (projectIds.size !== history.projects.length || history.observations.some(r => !projectIds.has(r.projectId))) throw new Error('Unmapped historical discovery project');
  for (const project of history.projects) {
    const registered = registry.projects.find(p => p.id === project.id);
    if (!registered || !registered.repositories.some(id => repositories.get(id)?.fullName?.toLowerCase() === project.github?.toLowerCase())) throw new Error('Historical discovery mapping mismatch');
  }
  for (const binding of bindings) {
    const repo = repositories.get(binding.resourceId);
    const legacyProjects = history.projects.filter(p => p.github?.toLowerCase() === repo.fullName.toLowerCase());
    if (legacyProjects.some(p => !binding.projectIds.includes(p.id) && !registry.projects.some(r => r.id === p.id && r.repositories.includes(repo.id)))) throw new Error('Historical discovery mapping mismatch');
    const legacyIds = new Set(legacyProjects.map(p => p.id));
    for (const p of history.projects.filter(p => binding.projectIds.includes(p.id))) if (p.github?.toLowerCase() !== repo.fullName.toLowerCase()) throw new Error('Historical discovery mapping mismatch');
    const rows = history.observations.filter(r => legacyIds.has(r.projectId));
    const indexed = new Map();
    for (const row of rows) {
      const value = countOrNull(row[fields[binding.metric]]);
      if (indexed.has(row.date) && indexed.get(row.date) !== value) throw new Error('Conflicting observations for a shared repository');
      indexed.set(row.date, value);
    }
    const dates = bounds(rows.map(r => r.date), options);
    for (const date of dates) records.push(observation(binding, binding.metric, date, indexed.get(date) ?? null, indexed.has(date) ? 'source_unavailable' : 'missing_observation', options));
  }
  return { schemaVersion: 1, records, collectionHealth: healthFor(bindings, options.health, registry) };
}
function adaptReleases(history, registry, options = {}) {
  validateRegistry(registry);
  if (history?.version !== 1 || !Array.isArray(history.snapshots)) throw new Error('Unsupported release history');
  validateDates(history.snapshots);
  const bindings = selectBindings(registry, options.projectIds, 'github.release.downloads.total');
  const repositories = new Map(registry.repositories.map(r => [r.id, r]));
  const indexed = new Map(history.snapshots.map(row => [row.date, row])), dates = bounds(history.snapshots.map(r => r.date), options);
  const records = [];
  for (const binding of bindings) {
    const repo = repositories.get(binding.resourceId).fullName;
    const assets = snapshot => Object.keys(snapshot?.assets || {}).filter(key => key.startsWith(`${repo}#`)).sort().join('|');
    for (const date of dates) {
      const current = indexed.get(date), previous = indexed.get(dayOffset(date, -1));
      const total = countOrNull(current?.repositories?.[repo]);
      records.push(observation(binding, binding.metric, date, total, current ? 'source_unavailable' : 'missing_observation', options));
      const prior = countOrNull(previous?.repositories?.[repo]);
      let delta = null, reason = !current ? 'missing_observation' : !previous ? (date === [...indexed.keys()].sort()[0] ? 'baseline' : 'gap') : total === null || prior === null ? 'source_unavailable' : total < prior ? 'counter_decrease' : assets(current) !== assets(previous) ? 'asset_scope_changed' : null;
      if (!reason) delta = total - prior;
      records.push(observation(binding, 'github.release.downloads.daily', date, delta, reason, options));
    }
  }
  return { schemaVersion: 1, records, collectionHealth: healthFor(bindings, options.health, registry) };
}

// Callers must explicitly select one compatible metric and physical resource set.
function summarizePeriod(records, { metric, from, to, resourceIds }) {
  const definition = metricDefinition(metric), dates = dateRange(from, to);
  if (definition.provider !== 'github') throw new Error('Period normalization is currently implemented for GitHub UTC metrics only');
  if (!Array.isArray(resourceIds) || !resourceIds.length || new Set(resourceIds).size !== resourceIds.length) throw new Error('Explicit unique resource IDs required');
  if (definition.aggregation === 'snapshot') throw new Error('Snapshot metrics cannot be summed across periods');
  if (definition.aggregation === 'daily_unique' && (dates.length !== 1 || resourceIds.length !== 1)) throw new Error('Daily unique counts cannot become period or cross-resource unique counts');
  const indexed = new Map();
  for (const row of records) {
    if (row.schemaVersion !== 1 || row.metric !== metric || row.source !== definition.provider || row.unit !== definition.unit || row.aggregation !== definition.aggregation || row.scope?.resourceType !== definition.resourceType || row.scope.scopeKey !== null || row.observationPeriod?.timezone !== 'UTC' || row.observationPeriod.grain !== 'day' || row.metricDefinition?.version !== 1 || row.metricDefinition.id !== metric) throw new Error('Incompatible data source, metric, unit, scope or period');
    if (!validDay(row.observationDate) || row.observationPeriod.start !== `${row.observationDate}T00:00:00Z` || row.observationPeriod.end !== `${dayOffset(row.observationDate, 1)}T00:00:00Z`) throw new Error('Invalid normalized observation period');
    countOrNull(row.value);
    if (!['available', 'partial', 'unavailable'].includes(row.availability) || row.availability === 'available' && row.value === null) throw new Error('Invalid normalized availability');
    if (!resourceIds.includes(row.scope.resourceId) || row.observationDate < from || row.observationDate > to) continue;
    const key = `${row.scope.resourceId}/${row.observationDate}`;
    const old = indexed.get(key);
    if (old && (old.value !== row.value || old.availability !== row.availability)) throw new Error('Conflicting duplicate normalized observation');
    indexed.set(key, row);
  }
  const expected = dates.length * resourceIds.length;
  const available = [...indexed.values()].filter(r => r.availability === 'available' && r.value !== null);
  const complete = available.length === expected;
  const incomplete = [...indexed.values()].filter(r => r.availability === 'partial' && r.value !== null).length;
  const sum = available.reduce((n, row) => n + row.value, 0);
  if (!Number.isSafeInteger(sum)) throw new Error('Aggregate exceeds safe integer range');
  return { schemaVersion: 1, source: definition.provider, metric, unit: definition.unit, aggregation: definition.aggregation, scope: { resourceIds: [...resourceIds].sort() }, observationPeriod: { from, to, timezone: 'UTC' }, value: complete ? sum : null, availability: complete ? 'available' : available.length || incomplete ? 'partial' : 'unavailable', coverage: { expectedObservations: expected, completeObservations: available.length, incompleteObservations: incomplete, missingObservations: expected - available.length - incomplete }, metricDefinition: { id: metric, version: 1, description: definition.description }, collectedAt: null };
}
module.exports = { adaptDiscovery, adaptReleases, summarizePeriod };
