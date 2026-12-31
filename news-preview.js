(() => {
'use strict';
const nav=document.querySelector('#nav'),toggle=document.querySelector('.nav-toggle');
if(nav&&toggle){
 const setMenu=open=>{nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'关闭导航':'展开导航')};
 toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
 nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);toggle.focus()}});
}
const list=document.querySelector('#timeline'), count=document.querySelector('#result-count'), sort=document.querySelector('#sort-order');
const filters=[...document.querySelectorAll('[data-filter]')], entries=[...document.querySelectorAll('.story-entry')];
const groups=[...document.querySelectorAll('.year-group')];
const dialog=document.querySelector('#story-dialog'), close=document.querySelector('#close-dialog');
let filter='all', lastFocus=null, openedFromHash=false, closingFromHistory=false;
entries.forEach(e=>{e.id='story-'+e.dataset.id});
function openStory(id,trigger,fromHash=false){
 const entry=entries.find(e=>e.dataset.id===id);
 if(!entry||!dialog||typeof dialog.showModal!=='function')return false;
 const summary=entry.querySelector('summary'),detail=entry.querySelector('.story-detail');
 if(!summary||!detail)return false;
 lastFocus=trigger||document.activeElement;openedFromHash=fromHash;
 document.querySelector('#dialog-title').textContent=summary.querySelector('strong').textContent;
 document.querySelector('#dialog-meta').textContent=entry.dataset.date.replaceAll('-','.')+' · '+entry.dataset.category;
 document.querySelector('#dialog-body').replaceChildren(detail.cloneNode(true));
 if(!dialog.open)dialog.showModal();
 close.focus();
 if(!fromHash)history.pushState({newsStory:true},'','#story-'+id);
 return true;
}
entries.forEach(entry=>{
 const summary=entry.querySelector('summary');
 summary.addEventListener('click',e=>{if(openStory(entry.dataset.id,summary))e.preventDefault()});
});
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openStory(b.dataset.open,b)));
if(close)close.addEventListener('click',()=>dialog.close());
if(dialog){
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{
  if(location.hash.startsWith('#story-')&&!closingFromHistory){
   if(openedFromHash)history.replaceState(null,'',location.pathname+location.search);
   else history.back();
  }
  if(lastFocus&&lastFocus.isConnected)lastFocus.focus();
  lastFocus=null;openedFromHash=false;
 });
}
function syncHash(){
 const id=location.hash.startsWith('#story-')?location.hash.slice(7):'';
 if(id&&!dialog?.open)openStory(id,null,true);
 else if(!id&&dialog?.open){closingFromHistory=true;dialog.close();closingFromHistory=false}
}
window.addEventListener('popstate',syncHash);
window.addEventListener('hashchange',syncHash);
function render(){
 let n=0;
 entries.forEach(e=>{
  const show=filter==='all'||e.dataset.category===filter;
  e.hidden=!show;if(show)n++;
 });
 groups.forEach(g=>{
  const visible=[...g.querySelectorAll('.story-entry')].filter(e=>!e.hidden).length;
  g.hidden=!visible;
  const label=g.querySelector('.year-count');if(label)label.textContent=visible+' 条动态';
  if(filter!=='all'&&visible)g.open=true;
 });
 const reverse=sort?.value==='old';
 if(groups.length){
  groups.sort((a,b)=>reverse?a.dataset.year.localeCompare(b.dataset.year):b.dataset.year.localeCompare(a.dataset.year));
  groups.forEach(g=>{const sub=g.querySelector('.year-timeline');[...sub.querySelectorAll('.story-entry')].sort((a,b)=>reverse?a.dataset.date.localeCompare(b.dataset.date):b.dataset.date.localeCompare(a.dataset.date)).forEach(e=>sub.appendChild(e));list.appendChild(g)});
 }else{
  [...entries].sort((a,b)=>reverse?a.dataset.date.localeCompare(b.dataset.date):b.dataset.date.localeCompare(a.dataset.date)).forEach(e=>list.appendChild(e));
 }
 if(count)count.textContent=n+' 条动态';
}
filters.forEach(b=>b.addEventListener('click',()=>{
 filter=b.dataset.filter;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();
}));
if(sort)sort.addEventListener('change',render);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function bindLight(el){
 el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches)return;
 const r=el.getBoundingClientRect();el.style.setProperty('--rx',e.clientX-r.left+'px');el.style.setProperty('--ry',e.clientY-r.top+'px')},{passive:true});
}
document.querySelectorAll('.story-row').forEach(bindLight);
const hero=document.querySelector('.lead-story'),art=document.querySelector('.folio-art');
if(hero&&art){
 hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches)return;
  const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  hero.style.setProperty('--light-x',x*100+'%');hero.style.setProperty('--light-y',y*100+'%');
  art.style.setProperty('--tilt-x',(x-.5)*2+'deg');art.style.setProperty('--tilt-y',(x-.5)*5+'deg');art.style.setProperty('--shine-x',x*100+'%');art.style.setProperty('--shine-y',y*100+'%');art.classList.add('is-lit');
 },{passive:true});
 hero.addEventListener('pointerleave',()=>{art.classList.remove('is-lit');['--tilt-x','--tilt-y','--shine-x','--shine-y'].forEach(k=>art.style.removeProperty(k));hero.style.removeProperty('--light-x');hero.style.removeProperty('--light-y')});
}
render();syncHash();
})();
