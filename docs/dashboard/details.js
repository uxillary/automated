(function(root){'use strict';const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function releases(data,model){const latest=data.rawReleases.snapshots.at(-1),allowed=new Set(model.selected.map(p=>p.repository));return '<section class="panel"><div class="panel-head"><h2>Release & asset snapshots</h2><span class="small muted">'+latest.date+' · selected repositories</span></div><div class="panel-body"><details><summary>Inspect releases and individual assets</summary><div class="table-scroll"><table><thead><tr><th>Release / asset</th><th>Repository</th><th class="num">Downloads</th><th>Published</th></tr></thead><tbody>'+Object.entries(data.rawReleases.metadata.releases).filter(([,r])=>allowed.has(r.repository)).map(([id,r])=>'<tr><th>'+esc(r.name)+'</th><td>'+esc(r.repository)+'</td><td class="num">'+(latest.releases[id]??'Unavailable')+'</td><td>'+esc(r.publishedAt)+'</td></tr>'+Object.entries(data.rawReleases.metadata.assets).filter(([,a])=>a.release===id).map(([id,a])=>'<tr><th class="muted">↳ '+esc(a.name)+'</th><td>'+a.size.toLocaleString()+' bytes</td><td class="num">'+(latest.assets[id]??'Unavailable')+'</td><td>Asset download count</td></tr>').join('')).join('')+'</tbody></table></div><p class="small muted">Asset downloads include archives, executables and checksums. These are not unique people or installs. Historical per-release/per-asset snapshots remain in the original JSON linked in Source health.</p></details></div></section>';}
function activity(data,state,y,api){const A=root.M091Analytics,events=[];for(const metric of ['subscribers','views','videos']){const best=A.summary(y.metrics[metric].growth).best;if(best?.value>0)events.push({date:best.date,title:metric==='subscribers'?'Subscriber record':metric==='views'?'View record':'Video-count record',value:best.value,unit:metric,icon:'milestone',record:true});}for(const e of y.activity.events.filter(r=>r.date>=y.from))events.push({date:e.date,title:'Video count',value:e.value,unit:'videos',icon:'youtube'});const dates=A.windowDates(data.publishing,state.range,data.end),changes=A.delta(A.series(A.calendarRows(data.publishing,A.day(dates[0],-1),data.end),'total'));for(const e of changes.filter(r=>r.value>0))events.push({date:e.date,title:'Publishing count',value:e.value,unit:'posts',icon:'publishing'});events.sort((a,b)=>b.date.localeCompare(a.date)||Number(!!b.record)-Number(!!a.record));const render=e=>'<div class="feed-row '+(e.record?'is-record':'')+'"><span class="feed-icon">'+api.icon(e.icon)+'</span><div class="feed-label"><strong>'+e.title+'</strong><time datetime="'+e.date+'">'+new Date(e.date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})+'</time></div><span class="feed-value">+'+e.value.toLocaleString()+'<small>'+e.unit+'</small></span></div>';return '<section class="panel compact-feed"><div class="panel-head"><h2>Creator activity</h2><span class="feed-count">'+events.length+' signals</span></div><div class="feed-list">'+events.slice(0,5).map(render).join('')+(events.length?'':'<p class="small muted">No positive intervals in this range.</p>')+'</div>'+(events.length>5?'<details class="feed-history"><summary>Earlier signals <span>'+ (events.length-5)+'</span></summary><div class="feed-list">'+events.slice(5).map(render).join('')+'</div></details>':'')+'<div class="feed-method">Observed counter changes · not exact upload dates<details><summary>Scope &amp; method</summary><p>Records are best valid intervals in the selected range, '+esc(y.source)+' YouTube family and selected channel cohort. Publishing is a separate combined-blog scope. Count rises do not establish attribution.</p></details></div></section>';}

function nearbyActions(snapshot, from, to, repoUrl, api) {
  const runs = (snapshot?.runs || []).filter(run => run.date >= from && run.date <= to)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const complete = snapshot && snapshot.from <= from && snapshot.through > to;
  if (!runs.length) {
    return `<span class="muted">${complete ? 'No listed Actions runs' : 'Actions history unavailable for this window'}</span>`;
  }
  const dates = [...new Set(runs.map(run => run.date))].map(api.date).join(', ');
  return `<details class="clone-spike-actions"><summary>${runs.length} ${runs.length === 1 ? 'Actions run' : 'Actions runs'} · ${dates}${complete ? '' : ' · partial'}</summary>
    <ul>${runs.map(run => `<li><a href="${repoUrl}/actions/runs/${run.id}">${esc(run.name)}</a>
      <small>${api.date(run.date)} · ${esc((run.trigger || 'unknown trigger').replaceAll('_',' '))} · ${esc((run.status || 'status unavailable').replaceAll('_',' '))}</small></li>`).join('')}</ul></details>`;
}

function cloneSpikes(data, model, api) {
  const selected = data.observations.filter(row => model.resources.includes(row.resource)
    && row.date >= model.from && row.date <= model.end && row.availability === 'available' && row.value != null);
  const counts = new Map(selected.map(row => [`${row.resource}/${row.date}/${row.metric}`, row.value]));
  const cloneDays = selected.filter(row => row.metric === 'github.repo.clones');
  const scale = Math.max(1, ...cloneDays.map(row => row.value));
  const panels = model.resources.map(resource => {
    const project = model.selected.find(item => item.resources.includes(resource));
    const repository = data.repositoryNames?.[resource] || project?.repository;
    if (!repository) return '';
    const repoUrl = `https://github.com/${repository.split('/').map(encodeURIComponent).join('/')}`;
    const rows = cloneDays.filter(row => row.resource === resource)
      .sort((a, b) => b.value - a.value || b.date.localeCompare(a.date));
    const middle = Math.floor(rows.length / 2);
    const typical = rows.length ? (rows[middle].value + rows[Math.floor((rows.length - 1) / 2)].value) / 2 : null;
    const peaks = rows.filter(row => row.value > 0).slice(0, 5);
    const releases = data.rawReleaseEvents.filter(release => release.repository === repository);
    return `<article class="clone-spike-repo">
      <header><div><h3>${esc(project?.resources.length === 1 ? project.name : repository)}</h3>
        <span class="small muted">${rows.length ? `${api.num(typical)} ${typical === 1 ? 'clone' : 'clones'} on a typical day · ${rows.length}/${model.dates.length} days observed` : 'No clone data in this period'}</span></div>
        <a class="small" href="${repoUrl}/graphs/traffic">GitHub Traffic ↗</a></header>
      ${peaks.length ? `<ol>${peaks.map(row => {
        const from = root.M09Model.day(row.date, -1), to = root.M09Model.day(row.date, 1);
        const count = (metric, singular, plural = `${singular}s`) => {
          const value = counts.get(`${resource}/${row.date}/${metric}`);
          return `${api.num(value)} ${value === 1 ? singular : plural}`;
        };
        const nearby = releases.filter(release => release.date >= from && release.date <= to);
        return `<li class="clone-spike">
          <div class="clone-spike-date"><time datetime="${row.date}">${api.date(row.date)}</time><strong>${count('github.repo.clones', 'clone')}</strong></div>
          <div class="clone-spike-bar" aria-hidden="true"><span style="width:${row.value / scale * 100}%"></span></div>
          <div class="clone-spike-metrics small muted"><span>${count('github.repo.unique-cloners', 'unique cloner')}</span><span>${count('github.repo.views', 'repo view')}</span><span>${count('github.release.downloads.daily', 'asset download')}</span></div>
          <div class="clone-spike-events small">${nearby.map(release => `<div><a href="${repoUrl}/releases/tag/${encodeURIComponent(release.tag)}" title="${esc(release.name)}">Release ${esc(release.tag)}</a> · ${api.date(release.date)}</div>`).join('')}
            ${nearbyActions(data.workflowRuns?.[repository], from, to, repoUrl, api)}</div>
        </li>`;
      }).join('')}</ol>` : rows.length ? '<p class="small muted">Zero clones on the observed days.</p>' : ''}
    </article>`;
  }).join('');
  return `<section class="panel clone-spikes"><div class="panel-head"><h2>Clone spikes by repository</h2><span class="small muted">Top 5 days · UTC</span></div>
    <div class="panel-body"><div class="clone-spike-grid">${panels || '<p class="small muted">No tracked repository selected.</p>'}</div>
    <details class="clone-spike-method small"><summary>How to read this</summary><p>Bars use the same clone scale across repositories. The typical day is the median of observed days, including zeros. A dash means the daily figure is unavailable. Unique cloners are GitHub’s daily counts.</p><p>Releases and public Actions runs are shown within one day on either side. Their timing can suggest a connection. GitHub does not identify the source of a clone. Actions history covers up to 90 days.</p></details></div></section>`;
}

function discovery(data,state,model,api){const rows=data.observations.filter(r=>model.resources.includes(r.resource)&&r.date>=model.from&&r.date<=model.end&&['github.repo.unique-visitors','github.repo.unique-cloners'].includes(r.metric));return '<div class="notice">Repository views ≠ website visits. Clones ≠ installs. Daily unique counts below are per repository and date; they are never added into period or cross-project people totals.</div>'+api.cards()+cloneSpikes(data,model,api)+'<div class="layout">'+api.chartPanel('traffic')+'<section class="panel"><div class="panel-head"><h2>Website & search connections</h2></div><div class="panel-body"><p class="small muted">Cloudflare, Google Search Console and Bing are unconfigured.</p><button data-view="trackers">Review tracker requirements →</button></div></section></div><section class="panel"><div class="panel-head"><h2>Daily repository uniqueness</h2></div><div class="panel-body"><details><summary>Inspect per-resource daily counts · no period aggregation</summary><div class="table-scroll"><table><thead><tr><th>UTC date</th><th>Stable resource ID</th><th>Metric</th><th>Count</th><th>Coverage</th></tr></thead><tbody>'+rows.map(r=>'<tr><th>'+r.date+'</th><td>'+esc(r.resource)+'</td><td>'+esc(r.metric.replace('github.repo.',''))+'</td><td>'+(r.value??'Unavailable')+'</td><td>'+esc(r.value==null?r.reason||'unavailable':'Observed')+'</td></tr>').join('')+'</tbody></table></div></details></div></section>';}
root.M091Details={releases,activity,discovery};})(window);
