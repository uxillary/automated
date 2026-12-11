# Recommended initial selection

All repository names below are under `uxillary/`. Selection is proposed, not enabled. Forks, archived/private repositories and unrelated experiments are excluded by default; the 67-repository inventory is not an allow-list.

| Repository / identity | Category | Recommendation |
|---|---|---|
| `font-size-tweak` | Downloadable Windows app — Free | Keep existing tracking and historical ID. Free display/alias references this one physical resource |
| `maintenance-goblin` | Downloadable Windows app | Keep existing tracking |
| `clipsift` | Downloadable app, alpha | Add repository engagement, traffic, events, Actions and published releases/downloads when present; confirm new project ID `clipsift` |
| `zenplay` | Website/PWA games | Add GitHub engagement, traffic, events and Actions; confirm unresolved `zenplay` → this repository. No visitor tracking or beacon insertion |
| `repo-doctor` | Developer tool, early stage | Add GitHub engagement, traffic, events and Actions; releases only if actually present. Confirm unresolved `repo-doctor` mapping; no assumed npm package |
| `automated` | Developer analytics infrastructure | Add engagement, traffic and Actions reliability; keep its metrics separate from product downloads; confirm new project ID `automated` |
| `uxillary` profile (login) | Portfolio/account | Add follower and public-repository-count snapshots. Confirm proposed resource `uxillary-github-profile` attached to the existing Uxillary project. This is not the profile README repository's traffic |

Hold `astro-genesis` pending website/project identity clarification; hold `tray-xmr`, `greg-ai`, `adamj-link`, `reddi`, `synthtax` and other candidates pending relevance confirmation. Hex Labs, Ember and Infinite Curios/404Cache/stock-site mappings remain unresolved. No private project or guessed Pro repository is included.

## Font Size Tweak attribution

[Current README](https://github.com/uxillary/font-size-tweak/blob/main/README.md) explicitly states this is the free, open-source utility and describes Pro as a separate edition. Current public releases `v1.1.0` and `v1.0.0` contain FontSizeTweak executables/archives (and a checksum); they do not identify Pro distribution. Source SHA and asset identities are in [evidence](font-size-evidence.json).

Recommended resolution: identify the current repository resource as **Free**, preserve `font-size-tweak` as the canonical historical metric ID, and reference that resource from a Free alias/view only after approval. Never copy old observations into `font-size-tweak-free`, add both totals to portfolio totals, or attribute them to Pro. Preserve the original historical scope/definition rather than relabelling past observations as installs. Pro has no verified GitHub release mapping here and gets no download/traffic allocation. The README's Pro website link is evidence of a separate edition, not permission to activate website analytics or assign a GitHub repository.

## Public metric scope proposed for approval

Publish aggregate repository stars/forks/notification subscribers; views/clones and daily uniqueness **per repository/date only**; release publish/version facts and asset download counts for downloadable products; public event IDs/types/dates without actors or payload text; workflow/run/attempt status and sanitized reliability aggregates; profile follower/public repository counts.

No cross-date or cross-repository unique-person totals; no installs/users inferred from downloads/clones; no combined audience. Product download rollups include only the approved downloadable applications with actual assets. Current release counts include auxiliary assets, matching the legacy definition; changing that definition would require a separately named metric.

Daily collection is recommended. The two legacy repositories retain the existing release/discovery histories as authoritative for overlapping metrics. The new collection must skip their overlapping writes or use an explicit deduplicated read-through adapter. Proposed staging release totals/events are not a second addition to existing totals. New resource histories live in dedicated files; event/run revisions must be reduced by physical identity before counting. No existing writer is retired until approved replacement/parity verification.
