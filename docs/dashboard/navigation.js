/* Presentation-only navigation for the isolated review preview. */
(function(root){'use strict';
const icon=name=>M091UI.icon(name);let filterNode=null;
function prepare(){filterNode=filterNode||document.querySelector('.filters');if(filterNode)document.querySelector('.page-header').append(filterNode);}
let bound=false,mobileOpen=false;
function mobile(open){mobileOpen=open;document.querySelector('.sidebar').classList.toggle('mobile-nav-open',open);const b=document.getElementById('mobile-menu');b.innerHTML=icon(open?'close':'menu');b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',open?'Close navigation':'Open navigation');}
function apply(data,state,model,api){
 const groups=[['Workspace',[['overview','Overview','overview','indigo'],['github','GitHub','github','violet'],['youtube','YouTube','youtube','red'],['websites','Websites','web','cyan'],['projects','Projects','projects','violet'],['activity','Achievements','milestone','amber'],['settings','Settings & Trackers','settings','teal']]]];
 const active=({discovery:'github',publishing:'websites',trackers:'settings',sources:'settings',revenue:'settings',market:'settings'})[state.view]||state.view;
 const custom=new Set(['publishing','market','library']);
 document.getElementById('nav').innerHTML=groups.map(([title,items])=>'<div class="nav-group"><div class="nav-group-label">'+title+'</div>'+items.map(([view,label,i,tone])=>'<button class="nav-item" data-view="'+view+'" aria-label="'+label+'" '+(active===view?'aria-current="page"':'')+' title="'+label+'" style="--nav-accent:var(--'+tone+')"><span class="nav-icon">'+(i==='github'?'<span class="github-glyph" aria-hidden="true"></span>':custom.has(i)?icon(i):api.icon(i))+'</span><span class="nav-label">'+label+'</span><span class="nav-current" aria-hidden="true"></span></button>').join('')+'</div>').join('');
 document.getElementById('collapse').innerHTML=icon('collapse');document.getElementById('pin-count').textContent=state.pins.length;
 document.querySelectorAll('[data-nav-icon]').forEach(e=>e.innerHTML=icon(e.dataset.navIcon==='moon'?state.theme==='system'?'system':state.theme==='light'?'sun':'moon':e.dataset.navIcon));
 if(!['youtube','publishing','market','trackers','settings','sources','revenue'].includes(state.view)){const format=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});document.getElementById('scope').textContent=(state.project==='all'?'2 tracked repositories':model.selected[0]?.name||'Unresolved project')+' · '+format(model.from)+' – '+format(model.end)+' · UTC';}
 for(const [id,i]of [['project','folder'],['range','calendar']]){const label=document.getElementById(id).parentElement;if(!label.querySelector('.filter-icon')){const span=document.createElement('span');span.className='filter-icon';span.innerHTML=icon(i);label.insertBefore(span,label.querySelector('select'));}}
 mobile(mobileOpen);
 if(!bound){bound=true;document.getElementById('mobile-menu').addEventListener('click',()=>mobile(!mobileOpen));document.addEventListener('click',e=>{if(e.target.closest('[data-view],[data-project],.brand'))mobile(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileOpen){mobile(false);document.getElementById('mobile-menu').focus()}});matchMedia('(min-width:768px)').addEventListener('change',()=>mobile(false));}
}
root.M091Navigation={apply,prepare};})(window);
