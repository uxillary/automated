'use strict';
// Manual-only, read-only diagnostics. Raw responses/records/tokens never leave memory.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const C=require('../planning/M09.2/collectors/core.cjs');
const {collect}=require('../planning/M09.2/collectors/github.cjs');
const {validateRegistry}=require('./metrics/registry');
const APPROVED=['font-size-tweak','maintenance-goblin','clipsift','zenplay','repo-doctor','automated'];
const SECRETS=['API_GITHUB','METRICS_GITHUB_TOKEN'];
const REQUIRED=['repository','releases','events','actions-runs','views','clones'];
const ROOT=path.resolve(__dirname,'..');
function diagnosticRegistry(input,at){
 const r=structuredClone(validateRegistry(input)),template=structuredClone(r.projects[0]),source=structuredClone(r.metricSources[0]);
 const verification={status:'verified',verifiedAt:at,evidence:'Owner-approved initial M09.3A batch; diagnostic overlay only. Repository eligibility is checked live.'};
 // Diagnostic overlay: never write or enable mappings in the original registry.
 r.projects.forEach(p=>p.metricSources=[]);r.metricSources=[];
 for(const id of APPROVED){let p=r.projects.find(p=>p.id===id);if(!p){p={...structuredClone(template),id,name:id,parentId:null,aliases:[],repositories:[],websites:[],metricSources:[]};r.projects.push(p);}
  const existing=r.repositories.find(repo=>repo.fullName==='uxillary/'+id),resourceId=existing?.id||id+'-repo';
  if(!existing)r.repositories.push({id:resourceId,fullName:'uxillary/'+id,providerId:null,role:'source',verification});
  else existing.verification=verification;
  const binding={...structuredClone(source),id:'diagnostic-'+id,resourceId,enabled:true,verification};r.metricSources.push(binding);
  p.repositories=[resourceId];p.metricSources=[binding.id];p.verification=verification;
 }
 const profileId='uxillary-github-profile';let profile=r.profiles?.find(p=>p.login==='uxillary');r.profiles=r.profiles||[];
 if(!profile){profile={id:profileId,login:'uxillary',verification};r.profiles.push(profile);}profile.verification=verification;
 const p=r.projects.find(p=>p.id==='uxillary-profile');if(!p)throw Error('Profile project unavailable');p.verification=verification;p.profiles=[profile.id];
 return{registry:validateRegistry(r),profileId:profile.id};
}
function route(url,method='GET'){
 const u=new URL(url);if(method!=='GET'||u.protocol!=='https:'||u.hostname!=='api.github.com'||u.port||u.username||u.password)throw C.fail('request');
 if(u.pathname==='/users/uxillary'&&!u.search)return{repository:'uxillary (profile)',endpoint:'profile'};
 const m=u.pathname.match(/^\/repos\/uxillary\/([^/]+)(?:\/(releases(?:\/\d+\/assets)?|events|actions\/runs|traffic\/views|traffic\/clones))?$/);
 if(!m||!APPROVED.includes(m[1]))throw C.fail('request');
 for(const key of u.searchParams.keys())if(!['per_page','page','per','created'].includes(key))throw C.fail('request');
 return{repository:'uxillary/'+m[1],endpoint:!m[2]?'repository':m[2].startsWith('releases/')?'release-assets':({'actions/runs':'actions-runs','traffic/views':'views','traffic/clones':'clones'})[m[2]]||m[2]};
}
async function diagnose({env={},fetchImpl=fetch,inputRegistry,at=new Date().toISOString(),sleep}={}){
 const overlay=diagnosticRegistry(inputRegistry,at),reports=[];
 for(const secretName of SECRETS){const token=env[secretName];if(!token){reports.push({secretName,available:false,checks:[],dryRun:{state:'skipped_missing_secret'}});continue;}
  const statuses=new Map();const request=C.transport({token,fetchImpl:async(url,options)=>{const id=route(url,options.method),response=await fetchImpl(url,options);const status=Number.isInteger(response.status)&&response.status>=100&&response.status<=599?response.status:null;statuses.set(id.repository+'|'+id.endpoint,status);return response;},...(sleep?{sleep}:{})});
  const result=await collect({registry:overlay.registry,profileId:overlay.profileId,request,at,includeTraffic:true});
  const resourceNames=new Map(overlay.registry.repositories.map(r=>[r.id,r.fullName]));
  const checks=result.attempts.map(a=>{const repository=a.resourceType==='profile'?'uxillary (profile)':resourceNames.get(a.resourceId);if(repository!=='uxillary (profile)'&&!APPROVED.some(n=>repository==='uxillary/'+n))throw Error('Unexpected diagnostic scope');const httpStatus=statuses.get(repository+'|'+a.endpoint)??null;return{repository,endpoint:a.endpoint,status:a.status,httpStatus,category:a.status==='success'?null:httpStatus>=200&&httpStatus<300?'validation_or_eligibility':a.errorCategory};});
  // Asset listing failures are distinct from release-list access failures.
  for(const [key,httpStatus]of statuses){const [repository,endpoint]=key.split('|');if(endpoint==='release-assets')checks.push({repository,endpoint,httpStatus,status:httpStatus>=200&&httpStatus<300?'success':'failure',category:httpStatus>=200&&httpStatus<300?null:httpStatus===401?'authentication':httpStatus===403||httpStatus===429?'permission_or_rate_limit':httpStatus===404?'not_found':'request'});}
  for(const id of APPROVED)for(const endpoint of REQUIRED)if(!checks.some(c=>c.repository==='uxillary/'+id&&c.endpoint===endpoint))checks.push({repository:'uxillary/'+id,endpoint,status:'skipped',httpStatus:null,category:'repository_guard_not_passed'});
  const dates=result.records.filter(r=>r.value!==null).map(r=>r.observationDate).sort(),fingerprints=result.records.map(C.hash),once=new Set(fingerprints),twice=new Set([...fingerprints,...fingerprints]);
  reports.push({secretName,available:true,checks,dryRun:{state:checks.some(c=>c.status!=='success')?'partial_or_failed':'validated_in_memory',validatedRecordCount:result.records.length,firstAvailableDate:dates[0]||null,lastAvailableDate:dates.at(-1)||null,inMemoryReplayDeduplicates:once.size===twice.size,persisted:false}});
 }
 const required=[...APPROVED.flatMap(n=>REQUIRED.map(endpoint=>({repository:'uxillary/'+n,endpoint}))),{repository:'uxillary (profile)',endpoint:'profile'}];
 const uncovered=required.filter(q=>!reports.some(r=>r.checks.some(c=>c.repository===q.repository&&c.endpoint===q.endpoint&&c.status==='success')));
 return{schemaVersion:1,checkedAt:at,mode:'read_only_diagnostic',credentials:reports,combinedAccess:uncovered.length?'incomplete':'verified_across_existing_tokens',uncovered,persistedObservations:false,scheduledCollectionActivated:false};
}
function summary(r){let text='# M09.3A GitHub access diagnostic\n\nRead-only; no metric files, history, public exports or schedules written.\n\n';
 for(const c of r.credentials){text+='## '+c.secretName+'\n\nSecret available: **'+(c.available?'yes':'no')+'**. Dry run: **'+c.dryRun.state+'**.\n\n';if(!c.available)continue;text+='| Approved scope | Endpoint | Result | HTTP | Safe category |\n|---|---|---|---|---|\n'+c.checks.map(x=>'| '+x.repository+' | '+x.endpoint+' | '+x.status+' | '+(x.httpStatus??'—')+' | '+(x.category||'—')+' |').join('\n')+'\n\nValidated in-memory records: '+c.dryRun.validatedRecordCount+'. No raw records, metric values or provider response bodies are included.\n\n';}
 text+='## Combined result\n\n**'+r.combinedAccess+'**. Required scopes lacking a successful check: '+r.uncovered.length+'.\n\nA 403 may be permission, SSO or rate limiting; a 404 may be selection or availability. Investigate the actual diagnostic before changing credentials. Empty accessible endpoints can succeed without supplying historical observations. One token need not have every permission if the other provides the approved access.\n';
 if(r.historyPreserved!==undefined)text+='\nProtected data/history files unchanged: **'+(r.historyPreserved?'yes':'NO')+'**.\n';return text;
}
function snapshot(root=ROOT){const files={};for(const name of ['data','docs','youtube','generated']){const base=path.join(root,name);if(!fs.existsSync(base))continue;const walk=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isSymbolicLink())throw Error('Protected path is a symlink');if(entry.isDirectory())walk(file);else if(entry.isFile())files[path.relative(root,file)]=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');}};walk(base);}return files;}
async function main(){const before=snapshot();const r=await diagnose({env:process.env,inputRegistry:JSON.parse(fs.readFileSync(path.join(ROOT,'data/project-registry.json'),'utf8'))});r.historyPreserved=C.hash(before)===C.hash(snapshot());const output=summary(r);if(process.env.GITHUB_STEP_SUMMARY){const target=path.resolve(process.env.GITHUB_STEP_SUMMARY);if(target===ROOT||target.startsWith(ROOT+path.sep))throw Error('Summary must be outside repository');fs.appendFileSync(target,output);}console.log('Diagnostic completed: '+r.combinedAccess+'; history preserved: '+r.historyPreserved+'. See Actions job summary.');if(r.combinedAccess!=='verified_across_existing_tokens'||!r.historyPreserved)process.exitCode=1;return r;}
module.exports={APPROVED,REQUIRED,diagnosticRegistry,route,diagnose,summary,snapshot};
if(require.main===module)main().catch(()=>{console.error('Diagnostic stopped safely. No raw provider errors or credentials are printed. Check workflow prerequisites and secret availability.');process.exitCode=1;});
