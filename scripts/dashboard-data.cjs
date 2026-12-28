'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const A=require('./dashboard/adapters.cjs'),{loadRegistry}=require('./metrics/registry'),{adaptDiscovery,adaptReleases}=require('./metrics/adapters');
function buildDashboardData({root=path.resolve(__dirname,'..'),asOf=new Date().toISOString().slice(0,10)}={}) {
const ROOT=root,read=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),json=f=>JSON.parse(read(f));
const registry=loadRegistry(path.join(ROOT,'data/project-registry.json')),releases=json('docs/metrics/github_releases_history.json'),discovery=json('docs/metrics/github_discovery_history.json');
const releaseRecords=adaptReleases(releases,registry,{asOf}),discoveryRecords=adaptDiscovery(discovery,registry,{asOf});
const source=f=>({file:f,sha256:crypto.createHash('sha256').update(read(f)).digest('hex')});
const raw=A.youtubeChannels(read('youtube/youtube-history.csv'),'youtube/youtube-history.csv'),published=A.youtubeChannels(read('docs/youtube/youtube-history-sum.csv'),'docs/youtube/youtube-history-sum.csv');
const counterSpecs={repositories:['docs/repos.txt','public owner repository count','repositories'],rollingContributions:['docs/contributions.txt','GraphQL default contribution window, not lifetime','contributions'],lifetimeContributions:['docs/lifetime-contributions.txt','authenticated owner lifetime contribution-calendar total','contributions'],lifetimeDownloads:['docs/release-downloads.txt','current release assets in all owned non-fork repositories, not tracked-only','downloads'],videoCount:['docs/video-count.txt','last raw channel-date aggregate','videos'],subscribers:['docs/total-subscribers.txt','summed snapshot channel aggregate','subscribers'],blogTotal:['docs/blog-total.txt','combined configured blog counters','posts']};
const counters=Object.fromEntries(Object.entries(counterSpecs).map(([id,[file,scope,unit]])=>[id,A.counter(read(file),file,scope,unit)]));
const workflowFiles=fs.readdirSync(path.join(ROOT,'.github/workflows')).filter(f=>/\.ya?ml$/.test(f));const workflows=workflowFiles.map(file=>{const text=read('.github/workflows/'+file);return{file,name:text.match(/^name:\s*(.+)$/m)?.[1]||file,schedules:[...text.matchAll(/cron:\s*['"]([^'"]+)/g)].map(m=>m[1]),health:'unknown'}});
const manifest=json('generated/project-previews/manifest.json'),previewConfig=json('data/project-previews.json');
const thumbnails=previewConfig.projects.map(p=>{const entry=manifest.projects[p.slug];return{slug:p.slug,name:p.name,configuredUrl:p.url,canonicalVerified:false,status:entry?.status??'unavailable',capturedAt:entry?.capturedAt??null,retainedImage:!!entry?.existingPreview,image:entry?.image&&fs.existsSync(path.join(ROOT,'generated/project-previews',entry.image))?'dashboard/project-previews/'+entry.image:null}});
const enrichedLines=read('docs/metrics/youtube_enriched.csv').trim().split(/\r?\n/),enrichedColumns=enrichedLines.shift().split(',');
const enriched=enrichedLines.map(line=>Object.fromEntries(line.split(',').map((value,i)=>[enrichedColumns[i],i===0?value.slice(0,10):value===''?null:Number(value)])));
const data={schemaVersion:1,asOf,end:releases.snapshots.at(-1).date,start:releases.snapshots[0].date,projects:registry.projects.map(p=>({id:p.id,name:p.name,mono:p.icon.monogram,verified:p.verification.status==='verified',resources:p.repositories,repository:p.repositories.map(id=>registry.repositories.find(r=>r.id===id)?.fullName).find(Boolean)??null})),observations:[...releaseRecords.records,...discoveryRecords.records].map(r=>({date:r.observationDate,metric:r.metric,resource:r.scope.resourceId,value:r.value,availability:r.availability,reason:r.reason})),health:discoveryRecords.collectionHealth,counters,workflows,thumbnails,youtubeRaw:raw,youtubePublished:published,youtubeReported:A.reportedYoutube(read('docs/youtube/youtube-history-summed.csv'),'docs/youtube/youtube-history-summed.csv'),youtubeStored:json('docs/metrics/youtube_summary.json'),youtubeEnriched:{source:'docs/metrics/youtube_enriched.csv',canonicalInput:json('docs/metrics/youtube_summary.json').source_csv,method:'legacy row-window calculations; not calendar-day means',rows:enriched},publishing:A.publishing(read('docs/blog-total.csv')),market:A.market(read('data/xmr-btc/history.csv')),marketSnapshot:json('data/xmr-btc/xmr-btc.json'),staleMarketSnapshot:json('docs/xmr-btc.json'),rawReleases:releases,rawReleaseEvents:Object.values(releases.metadata.releases||{}).map(r=>({repository:r.repository,name:r.name||r.tag,date:r.publishedAt?.slice(0,10),tag:r.tag})).filter(r=>r.date),concepts:json('docs/dashboard/design/assets/brand/concepts.json')};
const latest=raw.rows.filter(r=>r.date===raw.lastObservation),total=metric=>latest.length===raw.channels.length&&latest.every(r=>r[metric]!=null)?latest.reduce((n,r)=>n+r[metric],0):null;data.youtube={date:raw.lastObservation,subscribers:total('subscribers'),views:total('views'),videos:total('videos'),history:data.youtubeReported.rows};
data.provenance=['docs/metrics/github_releases_history.json','docs/metrics/github_discovery_history.json','youtube/youtube-history.csv','docs/youtube/youtube-history-sum.csv','docs/youtube/youtube-history-summed.csv','docs/metrics/youtube_enriched.csv','docs/metrics/youtube_summary.json','data/xmr-btc/history.csv','data/xmr-btc/xmr-btc.json','data/project-registry.json','docs/blog-total.csv','generated/project-previews/manifest.json',...Object.values(counterSpecs).map(v=>v[0])].map(source);

const workflowRunsFile='docs/metrics/github_workflow_runs.json';
data.repositoryNames=Object.fromEntries(registry.repositories.map(repository=>[repository.id,repository.fullName]));
data.workflowRuns={};
if(fs.existsSync(path.join(ROOT,workflowRunsFile))){
  data.workflowRuns=json(workflowRunsFile).repositories;
  data.provenance.push(source(workflowRunsFile));
}
const dates=[...data.observations.map(r=>r.date),raw.lastObservation,published.lastObservation,data.youtubeReported.lastObservation,data.market.lastObservation,data.publishing.lastObservation].filter(Boolean).sort();
data.end=dates.at(-1)||data.end;
data.builtAt=new Date().toISOString();
data.deployment=process.env.GITHUB_SHA||null;
return data;
}
module.exports={buildDashboardData};
