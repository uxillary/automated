(function(root,factory){if(typeof module==='object')module.exports=factory();else root.M09Model=factory()})(typeof window==='object'?window:globalThis,function(){
'use strict';
const day=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const days=(from,to)=>{const out=[];for(let d=from;d<=to;d=day(d,1))out.push(d);return out};
function create(data,project='all',range='30'){
 const selected=project==='all'?data.projects.filter(p=>p.verified):data.projects.filter(p=>p.id===project),resources=[...new Set(selected.flatMap(p=>p.resources))];
 const end=data.end,from=range==='all'?data.start:day(end,1-Number(range)),dates=days(from,end);
 const index=new Map(data.observations.map(r=>[r.resource+'/'+r.metric+'/'+r.date,r]));
 function series(metric,requested=dates){if(metric.includes('unique-')&&resources.length>1)throw new Error('Daily unique counts require one physical repository');return requested.map(date=>{const rows=resources.map(id=>index.get(id+'/'+metric+'/'+date));const complete=rows.length>0&&rows.every(r=>r?.value!=null&&r.availability==='available');return{date,value:complete?rows.reduce((n,r)=>n+r.value,0):null,reason:complete?null:rows.find(r=>r?.reason)?.reason||'missing_observation'}})}
 function current(metric){const all=series(metric,days(data.start,end)).filter(r=>r.value!=null);return all.at(-1)||{date:null,value:null}}
 function recorded(metric){if(metric.includes('unique-'))throw new Error('Daily unique counts cannot be period totals');const s=series(metric),valid=s.filter(r=>r.value!=null);return{value:valid.length?valid.reduce((n,r)=>n+r.value,0):null,complete:valid.length===dates.length,valid:valid.length,expected:dates.length,series:s}}
 function comparison(metric){const now=recorded(metric),prev=series(metric,days(day(from,-dates.length),day(from,-1)));if(!now.complete||prev.some(r=>r.value==null))return null;const previous=prev.reduce((n,r)=>n+r.value,0);return{difference:now.value-previous,percent:previous===0?null:(now.value-previous)/previous*100,previous}}
 const total=current('github.release.downloads.total'),daily=series('github.release.downloads.daily'),historic=series('github.release.downloads.daily',days(data.start,end)),valid=historic.filter(r=>r.value!=null),best=valid.reduce((best,r)=>!best||r.value>best.value?r:best,null);
 const boundary=series('github.release.downloads.total',[day(from,-1)])[0];
 const invalidScope=data.observations.some(r=>resources.includes(r.resource)&&r.metric==='github.release.downloads.daily'&&r.date>=from&&r.date<=end&&['counter_decrease','asset_scope_changed'].includes(r.reason));
 const netChange=total.value!=null&&total.date===end&&boundary.value!=null&&!invalidScope?total.value-boundary.value:null;
 const thresholds=[100,250,500,1000,1500,2000,2500,5000,10000],next=total.value==null?null:thresholds.find(t=>t>total.value)||Math.ceil((total.value+1)/5000)*5000;
 const snapshots=series('github.release.downloads.total',days(data.start,end)),events=[];
 for(const threshold of thresholds){const first=snapshots.find(r=>r.value!=null);if(!first||threshold<=first.value)continue;const reached=snapshots.find(r=>r.value>=threshold);if(reached&&reached.date>=from&&reached.date<=end)events.push({date:reached.date,type:'milestone',title:threshold.toLocaleString('en-GB')+' downloads crossed',note:'First observed crossing · tracked asset total'});}
 for(const event of data.rawReleaseEvents){if(event.date>=from&&event.date<=end&&selected.some(p=>event.repository==='uxillary/'+p.id))events.push({date:event.date,type:'activity',title:event.name,note:'Published release · '+event.repository});}
 if(best&&best.date>=from&&best.date<=end)events.push({date:best.date,type:'milestone',title:'Best observed download day',note:best.value+' downloads · valid adjacent snapshots'});
 events.sort((a,b)=>b.date.localeCompare(a.date));
 return{selected,resources,end,from,dates,total,daily,historic,best,next,netChange,events,series,current,recorded,comparison};
}
return{create,day,days};
});
