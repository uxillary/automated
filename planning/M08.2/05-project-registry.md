# Unified project registry proposal

Use a versioned, data-only JSON registry; keep collectors on the existing JS configuration until migration is approved. The accompanying [Draft 2020-12 JSON Schema](project-registry.schema.json) is a proposal, not a production loader. It separates projects, repositories, websites and provider bindings so multiple editions can share resources without double counting.

## Entity and verification rules

- Stable project `id` never changes with a display name. Preserve existing `font-size-tweak` and `maintenance-goblin` IDs. Add aliases/parent IDs rather than renaming history. `kind` distinguishes product, family, website and profile. `status` describes lifecycle, independently of verification.
- Resource arrays support many repositories and sites per project, with role and optional edition key. GitHub repository numeric ID can be added after a real lookup; `fullName` is nullable until verified. Website canonical URLs and aliases require explicit verification, not inference from similar names.
- `metricSources` bind an explicit provider and metric list to project/site/repository resource IDs; an optional scope key distinguishes edition or profile. Only verified bindings may be enabled. Put runtime credentials and private business identifiers in separate private deployment configuration, never this public registry. A public registry may say a private source is planned without exposing its account/product IDs.
- `verification` records status, evidence and verification date. “Repository configured” is distinct from owner-confirmed canonical identity. The schema enforces verified/enabled consistency; a future semantic validator must enforce unique IDs, reference existence, provider/resource compatibility and valid parent relationships.
- Icons use local reviewed assets or a monogram fallback. Nullable fields mean unresolved. Empty lists mean no configured binding, not proof the project has no website/repository. Private source bindings are omitted entirely from public exports.

## Mapping inventory for the requested projects

These are research candidates, not activation instructions. No new URL or repository name is inferred.

| Requested identity | Evidence available | Proposed treatment / owner decision |
|---|---|---|
| Font Size Tweak Free | Existing `font-size-tweak` metric ID → `uxillary/font-size-tweak`; preview config → `https://uxillary.github.io/font-size-tweak/` | Preserve aggregate ID. Owner must confirm whether this repo is Free only or a family. Until then do not reattribute its downloads to Free. |
| Font Size Tweak Pro | No separate verified repo/site/provider ID in inspected config | Proposed child `font-size-tweak-pro`, disabled bindings, nullable IDs. Confirm shared/separate assets and edition split. |
| Zenplay | No verified identifiers found | Proposed `zenplay`, unresolved. |
| Ember | No verified identifiers found | Proposed `ember`, unresolved; don't match similarly named repos automatically. |
| Maintenance Goblin | Metric config → `uxillary/maintenance-goblin`; preview → `https://uxillary.github.io/maintenance-goblin/` | Preserve metric ID; owner confirms canonical site. |
| Hex Labs | Preview config → `https://hex-labs.pages.dev` | Proposed `hex-labs`; configured URL is evidence, not ownership proof; repository/provider IDs unresolved. |
| Infinite Curios | Blog counter includes `https://infinite-curios.pages.dev/posts-count.txt`; preview registry associates this host with `404cache` | Proposed `infinite-curios`; conflicting identity mapping must be resolved before joining metrics. |
| 404Cache | Preview slug/name `404cache` points at Infinite Curios; another entry named Virtual Stock Market points at `https://404cache.pages.dev` | Proposed `404cache`, no verified canonical binding until owner resolves the mismatch. Preserve existing preview filenames for consumers. |
| Repo Doctor | No verified identifiers found | Proposed `repo-doctor`, unresolved. |
| Uxillary profile | Lifetime script fixes username `uxillary`; README links `https://github.com/uxillary` | Proposed `uxillary-profile`, kind profile; profile metrics are not a synthetic repository. Website/provider links unresolved. |

`data/project-previews.json` also contains other projects (ClipSift, Get Optimized, Astrogenesis, tracker, Virtual Stock Market). Don't delete or silently remap them when seeding the new registry. Preview manifest reports Astrogenesis DNS failure with an existing preview retained; old capturedAt values on successful unchanged images do not mean the latest capture attempt failed. Current preview config uses `colorScheme` on 404cache while defaults use `theme`; audit supported options before normalization.

## Example, intentionally not enabled

```json
{
  "schemaVersion": 1,
  "projects": [{
    "id": "font-size-tweak",
    "name": "Font Size Tweak",
    "kind": "family",
    "status": "active",
    "parentId": null,
    "aliases": ["FontSize Tweak"],
    "icon": {"path": null, "monogram": "Ft"},
    "repositories": ["fst-repo"],
    "websites": [],
    "metricSources": ["fst-traffic"],
    "verification": {"status": "configured", "evidence": "scripts/project_metrics_config.js; edition scope needs owner confirmation", "verifiedAt": null}
  }],
  "repositories": [{
    "id": "fst-repo", "fullName": "uxillary/font-size-tweak", "providerId": null,
    "role": "source", "verification": {"status": "configured", "evidence": "scripts/project_metrics_config.js", "verifiedAt": null}
  }],
  "websites": [],
  "metricSources": [{
    "id": "fst-traffic", "provider": "github", "resourceType": "repository", "resourceId": "fst-repo",
    "metrics": ["repo.views", "repo.clones"], "scopeKey": null, "enabled": false,
    "publicPropertyId": null,
    "verification": {"status": "configured", "evidence": "Existing traffic binding; formal registry migration pending", "verifiedAt": null}
  }]
}
```

Registry migrations must be reversible: generate current release/discovery configs from verified bindings and compare their output to today's allow-list before switching. Histories retain their original IDs; adapters perform explicit joins. Repository-level metrics belong to one aggregate resource, even if two project editions reference it. Portfolio summation deduplicates by provider resource and metric scope; only verified asset/product mapping permits an edition-specific breakdown. Parent totals are not added again to child totals.
