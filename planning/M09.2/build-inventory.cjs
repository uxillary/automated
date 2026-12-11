'use strict';
const fs=require('node:fs'),path=require('node:path'),data=require('./public-repositories.json'),sites=require('./public-sites.json');
const r=data.repositories,excluded=r.filter(r=>r.fork||r.archived||r.disabled),escape=s=>String(s).replaceAll('|','\\|');
const intro=`# Verified project inventory

Public repository metadata captured **${data.capturedAt}** through GitHub's public REST API, cross-checked against connected repository access. [Raw public inventory](public-repositories.json). No private repository identifiers, credential permissions or private content are exported.

**${r.length} public owned repositories; ${r.filter(r=>r.fork).length} forks; ${r.filter(r=>r.archived).length} archived; ${excluded.length} excluded by the union of fork/archive/disabled flags.** Two existing allow-listed repositories remain unchanged. There are ${r.filter(r=>r.tracking==='candidate_requires_owner_approval').length} other public, non-fork, unarchived candidates, not an approved tracking list. Recent push dates indicate source activity, not product relevance or ownership of a website. Stars/forks here are current inventory facts, not backdated metric observations.

## Concrete mapping decisions

| Identity | Evidence | Decision |
|---|---|---|
| FontSize Tweak aggregate | Existing registry and public uxillary/font-size-tweak repository; public homepage agrees with configured GitHub Pages target | Keep historical ID/binding. Website binding still needs owner approval. No Free/Pro attribution |
| Maintenance Goblin | Existing registry and public repository; README describes the desktop utility; configured Pages preview | Keep historical ID/binding. Canonical website/source-property confirmation outstanding |
| Zenplay | Public uxillary/zenplay, non-fork/unarchived; README explicitly describes ZenPlay games | Strong repository candidate; owner confirms assignment to unresolved zenplay identity. README says no tracking: do not add web tracking without reviewing that promise |
| Repo Doctor | Public uxillary/repo-doctor; README calls it an early skeleton with two checks | Repository candidate, not evidence of package publication or a mature release series |
| ClipSift | Public uxillary/clipsift; README describes alpha CCTV review app; existing configured Pages target | Candidate project identity/repository; confirm website and intended analytics scope |
| Astro Genesis | Public uxillary/astro-genesis; README describes bioscience dossier PWA; existing astrogenesis.wiki target unverified | Do not assume this repository is the configured website solely from similar names |
| Uxillary profile | Public owner login and uxillary/uxillary repository exist | Confirm stable profile resource and project attachment. Profile followers and profile-repository stars are different metrics |
| Hex Labs / Get Optimized | Existing configured Pages targets and beacon evidence | No verified repository/resource relationship yet; owner confirmation needed |
| Infinite Curios / 404Cache / Virtual Stock Market | Existing preview slug 404cache points to infinite-curios.pages.dev; virtual-stock-market points to 404cache.pages.dev | Conflicting configured associations retained as evidence only. No source binding or data reassignment |
| Font Size Tweak Free / Pro; Ember | Existing unresolved registry identities; insufficient verified repository/edition evidence | Remain unresolved; no guessed IDs or parent mappings |

[Public README evidence](readme-evidence.json) contains short excerpts/source blob SHAs for selected candidates. It is not automatic canonical mapping approval. Other recently pushed owned candidates such as adamj-link, greg-ai, tray-xmr, reddi and synthtax remain unassigned pending relevance confirmation. Forks and all archived entries are excluded even if recently updated. Existing registry websites/channels/profiles arrays are empty; no Cloudflare/GSC/Bing binding is configured locally.

## Configured websites and analytics evidence

Single HTML reads, captured **${sites.capturedAt}**. This was not an uptime-history collection and scripts were not executed. A beacon in returned HTML supports setup investigation only; it does not verify API permissions, site tags, account/plan or retained data. Absence in one HTML response does not prove analytics is disabled (injection/SPA/deployment can differ). No beacon identifier was retained.

| Configured preview slug | Existing target | HTML evidence | Canonical source mapping |
|---|---|---|---|
${sites.sites.map(s=>`| ${s.slug} | ${s.configuredUrl} | ${s.beaconInReturnedHtml===true?'Cloudflare beacon found':s.beaconInReturnedHtml===false?'No beacon in returned HTML':'Unverified: network/redirect failure'} | Awaiting confirmation |`).join('\n')}

All nine original preview entries and thumbnails remain untouched. Four targets merit urgent Cloudflare account/retention verification. No new website/property was created.

## Complete public repository inventory

Status “candidate” always requires owner approval; it is not an enabled binding. Archived and forked states are independent and can overlap. Branch/push data is public metadata from the captured response.

| Repository | Disposition | Default branch | Last push | Stars / forks |
|---|---|---|---|---|
${r.map(x=>`| [${escape(x.fullName)}](${x.url}) | ${x.fork?'Excluded: fork':''}${x.fork&&x.archived?'; ':''}${x.archived?'Excluded: archived':''}${x.disabled?'; disabled':''}${!x.fork&&!x.archived&&!x.disabled?(x.tracking==='existing_allowlist'?'Existing allow-list':'Candidate; unapproved'):''} | ${escape(x.defaultBranch)} | ${x.pushedAt?.slice(0,10)||'unknown'} | ${x.stars} / ${x.forks} |`).join('\n')}
`;
fs.writeFileSync(path.join(__dirname,'project-inventory.md'),intro);console.log('Built verified public inventory document without changing mappings.');
