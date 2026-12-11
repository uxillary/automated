'use strict';

// Public metric semantics. Adding a provider requires an explicit compatible definition.
const definition = (provider, resourceType, unit, aggregation, endpoint, description) =>
  Object.freeze({ provider, resourceType, unit, aggregation, endpoint, description });
const definitions = Object.freeze({
  'github.release.downloads.total': definition('github', 'repository', 'downloads', 'snapshot', 'releases', 'Cumulative uploaded release-asset downloads, including auxiliary assets; not installs or unique people.'),
  'github.release.downloads.daily': definition('github', 'repository', 'downloads', 'sum', 'releases', 'Difference between consecutive UTC-date cumulative snapshots; unavailable at baseline, gaps, scope changes or decreases.'),
  'github.repo.views': definition('github', 'repository', 'views', 'sum', 'views', 'Repository page views, not website visits.'),
  'github.repo.unique-visitors': definition('github', 'repository', 'people', 'daily_unique', 'views', 'GitHub daily unique repository visitors; never sum across dates or repositories.'),
  'github.repo.clones': definition('github', 'repository', 'clones', 'sum', 'clones', 'Full repository clones; not fetches, installs or active users.'),
  'github.repo.unique-cloners': definition('github', 'repository', 'people', 'daily_unique', 'clones', 'GitHub daily unique cloners; never sum across dates or repositories.'),
  'github.repo.stars': definition('github', 'repository', 'stars', 'snapshot', 'repository', 'Observed current stargazer count; decreases remain valid.'),
  'github.repo.forks': definition('github', 'repository', 'forks', 'snapshot', 'repository', 'Observed current fork count.'),
  'github.repo.subscribers': definition('github', 'repository', 'subscribers', 'snapshot', 'repository', 'Repository notification subscribers, not profile followers.'),
  'github.profile.followers': definition('github', 'profile', 'followers', 'snapshot', 'profile', 'Observed profile followers; no collector implemented here.'),
  'cloudflare.pageviews': definition('cloudflare-rum', 'website', 'pageviews', 'sum', 'rum', 'Beacon pageviews; preserve sampling metadata, distinct from edge HTTP requests.'),
  'search.clicks': definition('google-search-console', 'website', 'clicks', 'sum', 'searchanalytics', 'Search clicks in the provider timezone, not attributed installs.'),
  'search.impressions': definition('google-search-console', 'website', 'impressions', 'sum', 'searchanalytics', 'Search impressions in the provider timezone.'),
  'youtube.views.total': definition('youtube', 'channel', 'views', 'snapshot', 'channels', 'Observed cumulative channel view count, not unique audience.'),
  'youtube.subscribers.total': definition('youtube', 'channel', 'subscribers', 'snapshot', 'channels', 'Observed channel subscriber count; retain provider rounding/visibility semantics.')
});

function metricDefinition(metric) {
  if (!Object.hasOwn(definitions, metric)) throw new Error('Unknown metric definition');
  return definitions[metric];
}

module.exports = { definitions, metricDefinition };
