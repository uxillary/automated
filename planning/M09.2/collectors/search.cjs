'use strict';
const C=require('./core.cjs');
function parseGsc(data,date){if(data.responseAggregationType&&data.responseAggregationType!=='byProperty')throw C.fail();if(data.rows==null)return null;if(!Array.isArray(data.rows)||data.rows.length>1)throw C.fail();if(!data.rows.length)return null;const r=data.rows[0];if(!Array.isArray(r.keys)||r.keys.length!==1||r.keys[0]!==date)throw C.fail();const clicks=C.finite(r.clicks),impressions=C.finite(r.impressions),position=impressions?C.finite(r.position):null;if(clicks>impressions)throw C.fail();return{clicks,impressions,ctr:impressions?clicks/impressions:null,position};}
async function collectGsc({registry,sites,request,from,to,at=new Date().toISOString()}){
 if(!C.validTimestamp(at)||!C.validDay(from)||!C.validDay(to)||to>C.dayOffset(at.slice(0,10),-3))throw Error('Use finalized reporting dates at least three days behind UTC now');const days=C.dateRange(from,to);if(days.length>31)throw Error('Backfill in <=31-day batches');const out={records:[],attempts:[]},seen=new Set();
 const resources=sites.map(site=>{const resource=C.website(registry,site,'search.clicks');if(site.approved!==true||site.propertyVerified!==true||site.publicAggregatesApproved!==true||typeof site.property!=='string'||!site.property.length)throw Error('Verified property and public aggregate approval required');if(seen.has(site.property))throw Error('Shared property must be collected once');seen.add(site.property);return{site,resource};});
 for(const {site,resource}of resources)for(const date of days)await C.endpoint(out,{source:'google-search-console',resource,name:'searchanalytics',at},async()=>{
  const {data}=await request('https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(site.property)+'/searchAnalytics/query',{method:'POST',body:{startDate:date,endDate:date,dimensions:['date'],type:'web',dataState:'final',aggregationType:'byProperty',rowLimit:1}}),value=parseGsc(data,date);
  return[['search.clicks','clicks'],['search.impressions','impressions'],['search.ctr','ctr'],['search.position','position']].map(([metric,field])=>C.record({metric,resource,date,at,value:value?.[field]??null,timezone:'America/Los_Angeles',quality:field==='ctr'?'derived':'observed',dimensions:{searchType:'web',aggregationType:'byProperty'},coverage:value?'complete':'unknown'}));
 });return out;
}
// Bing's current REST schema/auth must first be verified against the owner's account.
// Pure normalization only; no legacy SOAP/POX endpoint or arbitrary query payload retained.
function normalizeBingAggregate(row){if(!C.validDay(row.date))throw C.fail();const clicks=C.finite(row.clicks),impressions=C.finite(row.impressions);if(clicks>impressions)throw C.fail();return{date:row.date,clicks,impressions,ctr:impressions?clicks/impressions:null,averagePosition:impressions&&row.averagePosition!=null?C.finite(row.averagePosition):null};}
module.exports={parseGsc,collectGsc,normalizeBingAggregate};
