'use strict';
const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {validDay,dayOffset,dateRange,isCount}=require('../../../scripts/metrics/time');
const {validTimestamp,validateRegistry,selectBindings}=require('../../../scripts/metrics/registry');
const {metricDefinition}=require('../../../scripts/metrics/catalog');
const {updateHealth,healthState}=require('../../../scripts/metrics/health');
const extra={
 'github.profile.public-repositories':['github','profile','repositories','snapshot'],
 'github.release.published':['github','repository','releases','event'],
 'github.repo.activity.events':['github','repository','events','event'],
 'github.actions.run':['github','repository','runs','event'],
 'github.actions.elapsed':['github','repository','seconds','event'],
 'cloudflare.visits':['cloudflare-rum','website','visits','sum'],
 'search.ctr':['google-search-console','website','ratio','ratio'],
 'search.position':['google-search-console','website','position','weighted_average']
};
function fail(category='invalid_data'){return Object.assign(new Error('Collector request failed ('+category+')'),{category});}
const count=v=>{if(!isCount(v))throw fail();return v;};
function finite(v){if(typeof v!=='number'||!Number.isFinite(v)||v<0)throw fail();return v;}
function definition(metric){try{return metricDefinition(metric)}catch{if(!extra[metric])throw fail();const [provider,resourceType,unit,aggregation]=extra[metric];return{provider,resourceType,unit,aggregation,description:metric};}}
function record({metric,resource,date,at,value,timezone='UTC',period=null,quality='observed',coverage='complete',eventId=null,dimensions={},sampling=null}){
 const d=definition(metric);if(!validTimestamp(at)||!validDay(date)||!resource?.id||d.resourceType!==resource.type||date>at.slice(0,10)||!(value===null||typeof value==='number'&&Number.isFinite(value)&&value>=0))throw fail();
 return{schemaVersion:1,source:d.provider,metric,metricDefinition:{id:metric,version:1},unit:d.unit,aggregation:d.aggregation,scope:{resourceType:resource.type,resourceId:resource.id,projectIds:[...new Set(resource.projectIds||[])].sort()},observationDate:date,observationPeriod:period||{start:date,end:dayOffset(date,1),timezone,grain:d.aggregation==='snapshot'?'snapshot':'day'},observedAt:d.aggregation==='snapshot'?at:null,collectedAt:at,value,availability:value===null?'unavailable':coverage==='complete'?'available':'partial',coverage:{state:coverage},quality,eventId,dimensions,sampling};
}
function repositories(registry){validateRegistry(registry);const selected=selectBindings(registry).filter(b=>b.resourceType==='repository');return[...new Set(selected.map(b=>b.resourceId))].map(id=>{const r=registry.repositories.find(r=>r.id===id);return{id,type:'repository',key:r.fullName,projectIds:[...new Set(selected.filter(b=>b.resourceId===id).flatMap(b=>b.projectIds))]};});}
function website(registry,site,metric){validateRegistry(registry);const bindings=selectBindings(registry,undefined,metric).filter(b=>b.resourceType==='website'&&b.resourceId===site.resourceId&&b.publicPropertyId===site.bindingId);const r=registry.websites.find(r=>r.id===site.resourceId&&r.verification.status==='verified');if(bindings.length!==1||!r||site.fullPropertyScopeApproved!==true)throw Error('Enabled verified full-property registry binding required');return{id:r.id,type:'website',key:r.url,projectIds:bindings[0].projectIds};}
function identity(source,resource,endpoint){return{source,resourceType:resource.type,resourceId:resource.id,resourceKey:resource.key,endpoint};}
async function endpoint(result,{source,resource,name,at},fn){try{const rows=await fn();result.records.push(...rows);result.attempts.push({...identity(source,resource,name),attemptedAt:at,status:'success',observationDate:rows.filter(r=>r.value!==null).map(r=>r.observationDate).sort().at(-1)||null});}catch(e){result.attempts.push({...identity(source,resource,name),attemptedAt:at,status:'failure',errorCategory:['authentication','permission_or_rate_limit','not_found','network','invalid_data','request'].includes(e.category)?e.category:'invalid_data'});}}
// Credentials stay inside transport closures; no raw bodies, URLs or headers in errors.
function transport({fetchImpl=fetch,token=null,hosts=['api.github.com'],sleep=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>Date.now(),maxRetries=2,maxWaitMs=2000}={}){
 return async function request(url,{method='GET',body=null,headers={},form=false}={}){const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||!hosts.includes(u.hostname)||u.port)throw fail('request');for(let attempt=0;;attempt++){
  let response;try{response=await fetchImpl(u.href,{method,redirect:'error',signal:AbortSignal.timeout(20000),headers:{Accept:'application/json','Content-Type':form?'application/x-www-form-urlencoded':'application/json','User-Agent':'automated-m092-inactive-collectors',...(token?{Authorization:'Bearer '+token}:{}),...headers},...(body?{body:form?new URLSearchParams(body).toString():JSON.stringify(body)}:{})});}catch{if(attempt>=maxRetries)throw fail('network');await sleep(Math.min(maxWaitMs,250*2**attempt));continue;}
  const rate=response.status===429||response.status===403&&(response.headers.get('x-ratelimit-remaining')==='0'||response.headers.get('retry-after')!=null),transient=rate||response.status>=500;
  if(!response.ok){let delay=250*2**attempt;const retry=response.headers.get('retry-after'),reset=response.headers.get('x-ratelimit-reset');if(retry!=null)delay=/^\d+(\.\d+)?$/.test(retry)?Number(retry)*1000:Date.parse(retry)-now();else if(rate&&reset)delay=Number(reset)*1000-now();if(transient&&attempt<maxRetries&&Number.isFinite(delay)&&delay>=0&&delay<=maxWaitMs){await sleep(delay);continue;}throw fail(response.status===401?'authentication':rate||response.status===403?'permission_or_rate_limit':response.status===404?'not_found':'request');}
  let data;try{data=await response.json()}catch{throw fail();}return{data,headers:response.headers};
 }};
}
async function pages(request,url,{field=null,maxPages=20}={}){const all=[];for(let page=1;page<=maxPages;page++){const u=new URL(url);u.searchParams.set('per_page','100');u.searchParams.set('page',String(page));const {data,headers}=await request(u.href),rows=field?data[field]:data;if(!Array.isArray(rows))throw fail();all.push(...rows);const next=/rel="next"/.test(headers.get('link')||'');if(rows.length<100&&!next)return all;if(page===maxPages)throw fail('request');}return all;}
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');
function business(row){const {collectedAt,...rest}=row;return rest;}
// Append-only staging journal. Lock contention fails; malformed/truncated history is never reset.
function appendJournal(file,batch){fs.mkdirSync(path.dirname(file),{recursive:true});const lock=file+'.lock';let fd;try{fd=fs.openSync(lock,'wx');const text=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';if(text&&!text.endsWith('\n'))throw Error('Incomplete staging journal; recover before collection');const previous=text.split('\n').filter(Boolean).map(line=>JSON.parse(line));const seen=new Set(previous.map(r=>r.fingerprint));const rows=[];for(const entry of [...batch.records.map(record=>({kind:'observation',record})),...batch.attempts.map(attempt=>({kind:'endpoint-attempt',attempt}))]){const fingerprint=hash(entry.kind==='observation'?business(entry.record):entry.attempt);if(!seen.has(fingerprint)){seen.add(fingerprint);rows.push({...entry,fingerprint});}}if(rows.length){const out=fs.openSync(file,'a');try{fs.writeSync(out,rows.map(r=>JSON.stringify(r)).join('\n')+'\n');fs.fsyncSync(out)}finally{fs.closeSync(out)}}return{appended:rows.length,previous:previous.length};}finally{if(fd!==undefined){fs.closeSync(fd);fs.unlinkSync(lock);}}}
function health(attempts,previous){const health=updateHealth(previous,attempts);return{health,state:healthState(health).state};}
function currentEvents(records){const latest=new Map();for(const row of records){if(row.eventId===null)continue;const key=JSON.stringify([row.source,row.metric,row.scope.resourceId,row.eventId]);if(!latest.has(key)||latest.get(key).collectedAt<row.collectedAt)latest.set(key,row);}return[...latest.values()];}
module.exports={validDay,dayOffset,dateRange,validTimestamp,count,finite,fail,definition,record,repositories,website,endpoint,identity,transport,pages,appendJournal,hash,health,currentEvents};
