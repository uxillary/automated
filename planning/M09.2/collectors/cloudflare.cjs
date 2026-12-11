'use strict';
const C=require('./core.cjs');
// Account/site identifiers never enter public records; only reviewed stable website IDs do.
const QUERY=`query($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) { viewer { accounts(filter: {accountTag: $account}) { rumPageloadEventsAdaptiveGroups(limit: 1, filter: $filter) { count sum { visits } avg { sampleInterval } } } } }`;
function binding(registry,site){const r=C.website(registry,site,'cloudflare.pageviews');if(!r||site.approved!==true||site.schemaVerified!==true||site.publicAggregatesApproved!==true||!/^[a-f0-9]{32}$/i.test(site.accountId)||!/^[a-f0-9]{32}$/i.test(site.siteTag))throw Error('Verified website, reviewed schema and approved public aggregates required');return r;}
function parse(body){if(body.errors?.length)throw C.fail('request');const accounts=body.data?.viewer?.accounts;if(!Array.isArray(accounts)||accounts.length!==1)throw C.fail();const rows=accounts[0].rumPageloadEventsAdaptiveGroups;if(!Array.isArray(rows)||rows.length>1)throw C.fail();if(!rows.length)return null;const row=rows[0],interval=C.finite(row.avg?.sampleInterval);if(interval<1)throw C.fail();return{pageviews:C.finite(row.count),visits:C.finite(row.sum?.visits),sampling:{method:'provider_adaptive',sampleInterval:interval,providerValuesUsedWithoutRescaling:true,unsampled:false}};}
async function collect({registry,sites,request,from,to,at=new Date().toISOString()}){
 if(!C.validTimestamp(at)||!C.validDay(from)||!C.validDay(to)||to>=at.slice(0,10))throw Error('Cloudflare requires completed UTC dates');
 const days=C.dateRange(from,to);if(days.length>31)throw Error('Backfill in <=31-day batches');const result={records:[],attempts:[]},seen=new Set();
 // Validate every site before sending any authenticated request.
 const resources=sites.map(site=>{const resource=binding(registry,site),key=site.accountId+'/'+site.siteTag;if(seen.has(key))throw Error('Shared Cloudflare property must be collected once');seen.add(key);return{site,resource};});
 for(const {site,resource}of resources)for(const date of days)await C.endpoint(result,{source:'cloudflare-rum',resource,name:'rum',at},async()=>{
  const {data}=await request('https://api.cloudflare.com/client/v4/graphql',{method:'POST',body:{query:QUERY,variables:{account:site.accountId,filter:{siteTag:site.siteTag,datetime_geq:date+'T00:00:00Z',datetime_lt:C.dayOffset(date,1)+'T00:00:00Z'}}}}),values=parse(data);
  return[['cloudflare.pageviews',values?.pageviews??null],['cloudflare.visits',values?.visits??null]].map(([metric,value])=>C.record({metric,resource,date,at,value,quality:values?'estimated':'observed',sampling:values?.sampling??null,coverage:values?'complete':'unknown'}));
 });return result;
}
module.exports={QUERY,binding,parse,collect};
