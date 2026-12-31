(() => {
 'use strict';
 const nav=document.querySelector('#nav'),toggle=document.querySelector('.nav-toggle');
 if(nav&&toggle){
  const set=open=>{nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'关闭导航':'展开导航')};
  toggle.addEventListener('click',()=>set(!nav.classList.contains('open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);toggle.focus()}});
 }
 const tabs=[...document.querySelectorAll('[data-path]')],panels=[...document.querySelectorAll('.path-panel')];
 const compose=document.querySelector('#compose-email'),tabList=document.querySelector('.path-tabs');
 const subjects={graduate:'研究生研究兴趣咨询',academic:'学术交流咨询',industry:'产学研合作咨询'};
 function activate(key,update=false,focus=false){
  if(!tabs.some(t=>t.dataset.path===key))key='graduate';
  tabs.forEach(t=>{let selected=t.dataset.path===key;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;if(selected&&focus)t.focus({preventScroll:true})});
  panels.forEach(p=>{p.hidden=p.id!==key;p.classList.toggle('is-active',p.id===key)});
  if(compose)compose.href='mailto:990963@hainanu.edu.cn?subject='+encodeURIComponent(subjects[key]);
  const selected=tabs.find(t=>t.dataset.path===key);
  if(selected&&tabList&&tabList.scrollWidth>tabList.clientWidth){
   const a=selected.getBoundingClientRect(),b=tabList.getBoundingClientRect();
   const delta=a.left<b.left?a.left-b.left-4:a.right>b.right?a.right-b.right+4:0;
   if(delta)tabList.scrollTo({left:tabList.scrollLeft+delta,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  if(update)history.replaceState(null,'','#'+key);
 }
 tabs.forEach((t,i)=>{
  t.addEventListener('click',e=>{e.preventDefault();activate(t.dataset.path,true)});
  t.addEventListener('keydown',e=>{
   let n;
   if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%tabs.length;
   else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i+tabs.length-1)%tabs.length;
   else if(e.key==='Home')n=0;
   else if(e.key==='End')n=tabs.length-1;
   else if(e.key===' '){e.preventDefault();activate(t.dataset.path,true);return}
   else return;
   e.preventDefault();activate(tabs[n].dataset.path,true,true);
  });
  t.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const r=t.getBoundingClientRect();t.style.setProperty('--lx',e.clientX-r.left+'px');t.style.setProperty('--ly',e.clientY-r.top+'px');
  },{passive:true});
 });
 if(tabs.length)activate(location.hash.slice(1));
 window.addEventListener('hashchange',()=>{const key=location.hash.slice(1);if(tabs.some(t=>t.dataset.path===key))activate(key)});
 const art=document.querySelector('.join-hero-art');
 if(art){
  art.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const r=art.getBoundingClientRect();art.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*5+'px');art.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*4+'px');
  },{passive:true});
  art.addEventListener('pointerleave',()=>{art.style.removeProperty('--px');art.style.removeProperty('--py')});
 }
 const copy=document.querySelector('#copy-email'),status=document.querySelector('#copy-status');
 if(copy&&status){
  const original=copy.innerHTML;let resetTimer=0;
  const confirmCopy=()=>{
   clearTimeout(resetTimer);status.textContent='';
   copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
   copy.classList.add('is-copied');copy.setAttribute('aria-label','已复制');
   resetTimer=setTimeout(()=>{
    copy.innerHTML=original;copy.classList.remove('is-copied');copy.setAttribute('aria-label','复制邮箱');
   },1400);
  };
  copy.addEventListener('click',async()=>{
   const email='990963@hainanu.edu.cn';status.textContent='';
   try{
    if(!navigator.clipboard)throw Error('unavailable');
    await navigator.clipboard.writeText(email);confirmCopy();return;
   }catch{}
   const link=document.querySelector('#email-link'),sel=window.getSelection(),range=document.createRange();
   range.selectNodeContents(link);sel.removeAllRanges();sel.addRange(range);
   try{if(document.execCommand('copy')){sel.removeAllRanges();confirmCopy();return}}catch{}
   status.textContent='请手动复制选中的邮箱。';
  });
 }
})();
