'use strict';
const { validTimestamp } = require('./registry');
const { validDay } = require('./time');

const categories = new Set(['authentication', 'permission_or_rate_limit', 'not_found', 'network', 'invalid_data', 'request']);
const key = endpoint => JSON.stringify([endpoint.source, endpoint.resourceType, endpoint.resourceKey, endpoint.endpoint]);
const string = value => typeof value === 'string' && value.length > 0;
function validateHealth(health) {
  if (!health || health.schemaVersion !== 1 || !Array.isArray(health.endpoints)) throw new Error('Invalid source-health contract');
  if (Object.keys(health).some(k => !['schemaVersion', 'endpoints'].includes(k))) throw new Error('Unexpected source-health field');
  const keys = new Set();
  for (const endpoint of health.endpoints) {
    if (Object.keys(endpoint).some(k => !['source', 'resourceType', 'resourceId', 'resourceKey', 'endpoint', 'status', 'lastAttemptAt', 'lastSuccessAt', 'lastFailureAt', 'lastObservationDate', 'errorCategory'].includes(k))) throw new Error('Unexpected endpoint-health field');
    if (!['github', 'cloudflare-rum', 'google-search-console', 'youtube'].includes(endpoint.source) || !['repository', 'website', 'profile', 'channel'].includes(endpoint.resourceType) || !string(endpoint.resourceKey) || !string(endpoint.endpoint) || !(endpoint.resourceId === null || string(endpoint.resourceId))) throw new Error('Invalid health identity');
    if (!['unknown', 'success', 'failure'].includes(endpoint.status)) throw new Error('Invalid health status');
    for (const field of ['lastAttemptAt', 'lastSuccessAt', 'lastFailureAt']) if (endpoint[field] !== null && !validTimestamp(endpoint[field])) throw new Error('Invalid health timestamp');
    if (endpoint.lastObservationDate !== null && !validDay(endpoint.lastObservationDate)) throw new Error('Invalid health observation date');
    if (!(endpoint.errorCategory === null || categories.has(endpoint.errorCategory))) throw new Error('Invalid safe health category');
    if (endpoint.status === 'unknown' && [endpoint.lastAttemptAt, endpoint.lastSuccessAt, endpoint.lastFailureAt, endpoint.lastObservationDate, endpoint.errorCategory].some(v => v !== null)) throw new Error('Unknown health cannot imply historical attempts');
    if (endpoint.status === 'success' && (!endpoint.lastSuccessAt || endpoint.lastAttemptAt !== endpoint.lastSuccessAt || endpoint.errorCategory !== null)) throw new Error('Success health requires recorded attempt');
    if (endpoint.status === 'failure' && (!endpoint.lastFailureAt || endpoint.lastAttemptAt !== endpoint.lastFailureAt || !categories.has(endpoint.errorCategory))) throw new Error('Failure health requires a safe category');
    for (const field of ['lastSuccessAt', 'lastFailureAt']) if (endpoint[field] && (!endpoint.lastAttemptAt || Date.parse(endpoint[field]) > Date.parse(endpoint.lastAttemptAt))) throw new Error('Health timestamp ordering is invalid');
    if (endpoint.lastObservationDate && (!endpoint.lastSuccessAt || endpoint.lastObservationDate > new Date(endpoint.lastSuccessAt).toISOString().slice(0, 10))) throw new Error('Observation date requires a compatible recorded success');
    if (keys.has(key(endpoint))) throw new Error('Duplicate health endpoint');
    keys.add(key(endpoint));
  }
  return health;
}
function unknownEndpoint(identity) {
  return { source: identity.source, resourceType: identity.resourceType, resourceId: identity.resourceId ?? null, resourceKey: identity.resourceKey, endpoint: identity.endpoint, status: 'unknown', lastAttemptAt: null, lastSuccessAt: null, lastFailureAt: null, lastObservationDate: null, errorCategory: null };
}
function updateHealth(previous = { schemaVersion: 1, endpoints: [] }, attempts = []) {
  validateHealth(previous);
  // Positive field allow-list: never persist response bodies, headers or error messages.
  const endpoints = new Map(previous.endpoints.map(e => [key(e), { ...unknownEndpoint(e), status: e.status, lastAttemptAt: e.lastAttemptAt, lastSuccessAt: e.lastSuccessAt, lastFailureAt: e.lastFailureAt, lastObservationDate: e.lastObservationDate, errorCategory: e.errorCategory }]));
  for (const attempt of attempts) {
    if (!validTimestamp(attempt.attemptedAt) || !['success', 'failure'].includes(attempt.status)) throw new Error('Invalid health attempt');
    if (attempt.observationDate != null && (!validDay(attempt.observationDate) || attempt.observationDate > attempt.attemptedAt.slice(0, 10))) throw new Error('Invalid attempt observation date');
    if (attempt.status === 'failure' && !categories.has(attempt.errorCategory)) throw new Error('Invalid safe health category');
    const id = key(attempt), prior = endpoints.get(id) || unknownEndpoint(attempt);
    if (prior.lastAttemptAt && Date.parse(attempt.attemptedAt) < Date.parse(prior.lastAttemptAt)) throw new Error('Out-of-order health attempt');
    const next = { ...prior, resourceId: attempt.resourceId ?? prior.resourceId, status: attempt.status, lastAttemptAt: attempt.attemptedAt, errorCategory: attempt.status === 'success' ? null : attempt.errorCategory };
    if (attempt.status === 'success') {
      next.lastSuccessAt = attempt.attemptedAt;
      if (attempt.observationDate && (!prior.lastObservationDate || attempt.observationDate > prior.lastObservationDate)) next.lastObservationDate = attempt.observationDate;
    } else next.lastFailureAt = attempt.attemptedAt;
    endpoints.set(id, next);
  }
  return validateHealth({ schemaVersion: 1, endpoints: [...endpoints.values()].sort((a, b) => key(a).localeCompare(key(b))) });
}
function healthState(health, { now = new Date(), staleAfterMs = 36 * 3600000 } = {}) {
  validateHealth(health);
  if (!Number.isFinite(now.getTime()) || !(staleAfterMs > 0)) throw new Error('Invalid health freshness policy');
  const endpoints = health.endpoints.map(e => ({ ...e, freshness: !e.lastSuccessAt ? 'unknown' : now.getTime() - Date.parse(e.lastSuccessAt) > staleAfterMs ? 'stale' : 'current' }));
  const states = endpoints.map(e => e.status);
  const state = !states.length || states.every(s => s === 'unknown') ? 'unknown' : states.every(s => s === 'failure') ? 'error' : states.every(s => s === 'success') ? 'healthy' : 'partial';
  return { state, endpoints };
}
module.exports = { validateHealth, unknownEndpoint, updateHealth, healthState };
