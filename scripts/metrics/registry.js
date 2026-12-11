'use strict';

const fs = require('node:fs');
const path = require('node:path');
const schema = require('../../data/project-registry.schema.json');
const { metricDefinition } = require('./catalog');
const { validDay } = require('./time');

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validTimestamp = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && validDay(value.slice(0, 10)) && Number.isFinite(Date.parse(value));

// Dependency-free evaluator for the keywords used by our checked-in schema, not a
// general JSON Schema engine. Error messages contain paths/rules, never input values.
function shapeErrors(value, rule, root = schema, at = '$') {
  if (rule.$ref) return shapeErrors(value, rule.$ref.slice(2).split('/').reduce((r, k) => r[k], root), root, at);
  const errors = [], fail = message => errors.push(`${at}: ${message}`);
  if (rule.anyOf && !rule.anyOf.some(branch => !shapeErrors(value, branch, root, at).length)) fail('no permitted shape');
  if (rule.type) {
    const types = Array.isArray(rule.type) ? rule.type : [rule.type];
    const matches = type => type === 'null' ? value === null : type === 'array' ? Array.isArray(value) : type === 'object' ? isObject(value) : type === 'integer' ? Number.isSafeInteger(value) : typeof value === type;
    if (!types.some(matches)) return [...errors, `${at}: invalid type`];
  }
  if (Object.hasOwn(rule, 'const') && value !== rule.const) fail('incorrect constant');
  if (rule.enum && !rule.enum.includes(value)) fail('unsupported choice');
  if (typeof value === 'string') {
    if (rule.minLength && value.trim().length < rule.minLength) fail('too short');
    if (rule.maxLength && value.length > rule.maxLength) fail('too long');
    if (rule.pattern && !new RegExp(rule.pattern).test(value)) fail('invalid format');
    if (rule.format === 'date-time' && !validTimestamp(value)) fail('invalid timestamp');
    if (rule.format === 'uri') { try { new URL(value); } catch { fail('invalid URI'); } }
  }
  if (typeof value === 'number' && rule.minimum !== undefined && value < rule.minimum) fail('below minimum');
  if (Array.isArray(value)) {
    if (rule.minItems && value.length < rule.minItems) fail('too few items');
    if (rule.uniqueItems && new Set(value.map(v => JSON.stringify(v))).size !== value.length) fail('duplicate items');
    if (rule.items) value.forEach((item, i) => errors.push(...shapeErrors(item, rule.items, root, `${at}[${i}]`)));
  }
  if (isObject(value)) {
    for (const key of rule.required || []) if (!Object.hasOwn(value, key)) fail(`missing ${key}`);
    for (const key of Object.keys(value)) {
      if (rule.properties?.[key]) errors.push(...shapeErrors(value[key], rule.properties[key], root, `${at}.${key}`));
      else if (rule.additionalProperties === false) fail('unexpected property');
    }
  }
  if (rule.if && !shapeErrors(value, rule.if, root, at).length && rule.then) errors.push(...shapeErrors(value, rule.then, root, at));
  return errors;
}

const resourceGroups = { repository: 'repositories', website: 'websites', profile: 'profiles', channel: 'channels', project: 'projects' };
function validateRegistry(registry) {
  const errors = shapeErrors(registry, schema);
  if (errors.length) throw new Error(`Invalid project registry:\n${errors.join('\n')}`);
  const groups = Object.fromEntries(Object.entries(resourceGroups).map(([type, key]) => [type, new Map((registry[key] || []).map(item => [item.id, item]))]));
  const seen = new Set();
  for (const key of [...Object.values(resourceGroups), 'metricSources']) for (const item of registry[key] || []) {
    if (seen.has(item.id)) errors.push('IDs must be globally unique');
    seen.add(item.id);
  }
  for (const [type, identity] of [['repository', r => r.fullName?.toLowerCase()], ['website', r => r.url ? new URL(r.url).href : null], ['profile', r => r.login?.toLowerCase()], ['channel', r => r.providerId]]) {
    const identities = new Set();
    for (const resource of groups[type].values()) {
      const value = identity(resource);
      if (value && identities.has(value)) errors.push(`Duplicate ${type} identity; share the same resource ID`);
      if (value) identities.add(value);
      if (resource.verification.status === 'verified' && !value) errors.push(`Verified ${type} needs an identity`);
      if (type === 'website' && resource.url) {
        const url = new URL(resource.url);
        if (url.username || url.password || url.search || url.hash) errors.push('Website URL must not contain credentials, query or fragment');
      }
    }
  }
  const repositoryIds = new Set();
  for (const repository of registry.repositories) if (repository.providerId !== null) {
    if (repositoryIds.has(repository.providerId)) errors.push('Duplicate repository provider ID; share the same resource ID');
    repositoryIds.add(repository.providerId);
  }
  const sources = new Map(registry.metricSources.map(source => [source.id, source]));
  for (const project of registry.projects) {
    for (const [type, key] of Object.entries(resourceGroups)) {
      if (type === 'project') continue;
      for (const id of project[key] || []) if (!groups[type].has(id)) errors.push('Project references missing resource');
    }
    const ancestors = new Set([project.id]);
    let parent = project.parentId;
    while (parent) {
      if (!groups.project.has(parent)) { errors.push('Missing parent project'); break; }
      if (groups.project.get(parent).kind !== 'family') errors.push('Parent project must be an explicit family');
      if (ancestors.has(parent)) { errors.push('Project parent cycle'); break; }
      ancestors.add(parent); parent = groups.project.get(parent).parentId;
    }
    for (const id of project.metricSources) {
      const source = sources.get(id);
      if (!source) { errors.push('Project references missing metric source'); continue; }
      const ownsResource = source.resourceType === 'project'
        ? source.resourceId === project.id : (project[resourceGroups[source.resourceType]] || []).includes(source.resourceId);
      if (!ownsResource) errors.push('Metric source resource is not attached to project');
      if (source.enabled && project.verification.status !== 'verified') errors.push('Enabled binding needs a verified project mapping');
    }
  }
  const bindingKeys = new Set(), propertyKeys = new Set();
  for (const source of registry.metricSources) {
    const resource = groups[source.resourceType].get(source.resourceId);
    if (!resource) errors.push('Metric source references missing resource');
    if (source.enabled && (source.verification.status !== 'verified' || resource?.verification.status !== 'verified')) errors.push('Enabled binding needs a verified source and resource');
    if (source.enabled && !registry.projects.some(p => p.metricSources.includes(source.id))) errors.push('Enabled binding must be attached to a project');
    if (source.enabled && ['cloudflare-rum', 'google-search-console'].includes(source.provider) && !(typeof source.publicPropertyId === 'string' && source.publicPropertyId.trim())) errors.push('Enabled analytics binding requires an explicit public property identifier');
    if (source.scopeKey !== null) errors.push('Partitioned bindings require a future explicit partition definition; full-resource metrics must use null scopeKey');
    for (const metric of source.metrics) {
      try {
        const definition = metricDefinition(metric);
        if (definition.provider !== source.provider || definition.resourceType !== source.resourceType) errors.push('Metric/provider/resource compatibility mismatch');
      } catch { errors.push('Unknown metric definition'); }
      const key = JSON.stringify([source.provider, source.resourceType, source.resourceId, metric, source.scopeKey]);
      if (bindingKeys.has(key)) errors.push('Duplicate metric binding; share one binding across projects');
      bindingKeys.add(key);
      if (source.enabled && source.publicPropertyId !== null) {
        const propertyKey = JSON.stringify([source.provider, source.publicPropertyId, metric, source.scopeKey]);
        if (propertyKeys.has(propertyKey)) errors.push('Duplicate provider property metric; share one resource binding');
        propertyKeys.add(propertyKey);
      }
    }
  }
  if (errors.length) throw new Error(`Invalid project registry:\n${[...new Set(errors)].join('\n')}`);
  return registry;
}

function loadRegistry(file = path.join(__dirname, '../../data/project-registry.json')) {
  return validateRegistry(JSON.parse(fs.readFileSync(file, 'utf8')));
}

function assertLegacyMappings(registry, legacyProjects) {
  validateRegistry(registry);
  for (const project of legacyProjects) {
    const expected = ['github.repo.views', 'github.repo.clones', ...(project.releaseDownloads ? ['github.release.downloads.total'] : [])];
    for (const metric of expected) {
      const bindings = selectBindings(registry, [project.id], metric);
      if (bindings.length !== 1 || registry.repositories.find(r => r.id === bindings[0].resourceId)?.fullName !== project.github) throw new Error('Registry would change an existing collector mapping');
    }
  }
  return true;
}

// Return physical metric scopes once, even if editions/parents reference one binding.
function selectBindings(registry, projectIds = registry.projects.map(p => p.id), metric) {
  validateRegistry(registry);
  const selected = new Set(projectIds), sources = new Map(registry.metricSources.map(s => [s.id, s]));
  for (const id of selected) if (!registry.projects.some(p => p.id === id)) throw new Error('Unknown selected project');
  const result = new Map();
  for (const project of registry.projects.filter(p => selected.has(p.id))) for (const sourceId of project.metricSources) {
    const source = sources.get(sourceId);
    if (!source.enabled || metric && !source.metrics.includes(metric)) continue;
    for (const key of metric ? [metric] : source.metrics) {
      const identity = JSON.stringify([source.provider, source.resourceType, source.resourceId, key, source.scopeKey]);
      if (!result.has(identity)) result.set(identity, { ...source, metric: key, projectIds: [] });
      result.get(identity).projectIds.push(project.id);
    }
  }
  return [...result.values()];
}

module.exports = { shapeErrors, validateRegistry, loadRegistry, selectBindings, assertLegacyMappings, validTimestamp };
if (require.main === module) { const registry = loadRegistry(); assertLegacyMappings(registry, require('../project_metrics_config')); console.log(`Valid registry v${registry.schemaVersion}: ${registry.projects.length} projects; ${selectBindings(registry).length} unique enabled metric scopes. Legacy collector mappings unchanged.`); }
