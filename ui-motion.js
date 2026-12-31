/* Progressive enhancement: stagger real content on entry, reveal sections on scroll. */
(() => {
 'use strict';
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const stacks=[
   '.home-page .hero-content','.research-page .r-hero-main',
   '.research-page .r-path-steps','.research-page .r-ecosystems',
   '.people-page .p-intro','.person-page .p-person-hero',
   '.research-exhibition .ex-intro','.pub-page .pub-hero-text',
   '.dispatch-page .dispatch-mast > div','.dispatch-page .lead-copy',
   '.join-page .join-hero-copy'
 ];
 const blocks=[
   '.home-page .hero-bottom',
   '.research-page .r-hero-top','.research-page .r-hero-foot',
   '.research-page .r-section-head','.research-page .r-direction',
   '.research-page .r-materials','.research-page .r-atlas-head',
   '.research-page .r-study','.research-page .r-sources',
   '.people-page .p-lead','.people-page .p-section-head','.people-page .p-member',
   '.person-page .p-profile-tabs','.person-page .p-panel-head',
   '.person-page .p-focus','.person-page .detail-block',
   '.research-exhibition .gallery-rail','.research-exhibition .gallery-piece',
   '.research-exhibition .gallery-bottom','.research-exhibition .reading-head',
   '.research-exhibition .dossier','.research-exhibition .finding',
   '.research-exhibition .method-strip','.research-exhibition .reading-section',
   '.pub-page .pub-archive-intro','.pub-page .pub-theme-jump','.pub-page .pub-result',
   '.dispatch-page .folio-art','.dispatch-page .archive-heading',
   '.dispatch-page .filter-bar','.dispatch-page .story-entry',
   '.join-page .join-hero-art','.join-page .jv-section-head','.join-page .path-tabs',
   '.join-page .path-panel','.join-page .contact-copy','.join-page .contact-actions',
   '.join-page .faq-list details'
 ];
 let observer=null,mutation=null,initialized=false,queued=false;
 const stackQuery=stacks.join(','),blockQuery=blocks.join(',');
 function show(el,instant=false){
   if(!el.hasAttribute('data-ui-enter'))return;
   if(instant)el.setAttribute('data-ui-instant','');
   el.dataset.uiState='shown';
   if(observer)observer.unobserve(el);
   // Keep a focused element visible; clear this flag only on an explicit replay.
 }
 function visible(el){
   const r=el.getBoundingClientRect();
   return !!el.getClientRects().length&&r.bottom>0&&r.top<innerHeight*.96&&r.right>0&&r.left<innerWidth;
 }
 function add(el,kind){
   if(el.hasAttribute('data-ui-enter')||el.parentElement?.closest('[data-ui-enter]'))return;
   // Avoid observing a container and its own descendants twice.
   if(el.querySelector('[data-ui-enter]'))return;
   el.dataset.uiEnter=kind;el.dataset.uiState='waiting';
   let index=0;
   for(let p=el.previousElementSibling;p;p=p.previousElementSibling)
     if(p.hasAttribute('data-ui-enter'))index++;
   el.style.setProperty('--ui-delay',Math.min(index,4)*45+'ms');
   if(visible(el))requestAnimationFrame(()=>show(el));
   else if(observer)observer.observe(el);
   else show(el,true);
 }
 function scan(scope){
   if(mq.matches)return;
   const select=(q,kind)=>{
     if(scope.nodeType===1&&scope.matches(q))add(scope,kind);
     if(scope.querySelectorAll)scope.querySelectorAll(q).forEach(el=>add(el,kind));
   };
   select(stackQuery,'stack');select(blockQuery,'block');
 }
 function replayVisible(){
   if(mq.matches)return;
   const els=[...document.querySelectorAll('[data-ui-enter]')].filter(visible);
   for(const el of els){
     el.dataset.uiState='waiting';el.removeAttribute('data-ui-instant');
   }
   requestAnimationFrame(()=>requestAnimationFrame(()=>els.forEach(el=>show(el))));
 }
 function init(){
   if(initialized||mq.matches)return;
   initialized=true;
   if('IntersectionObserver'in window){
     observer=new IntersectionObserver(entries=>{
       for(const e of entries)if(e.isIntersecting)show(e.target);
     },{rootMargin:'0px 0px -4% 0px',threshold:0});
   }
   scan(document);
   document.addEventListener('focusin',e=>{
     let el=e.target.closest?.('[data-ui-enter]');
     while(el){if(el.dataset.uiState==='waiting')show(el,true);el=el.parentElement?.closest('[data-ui-enter]')}
   });
   // The archive renders filtered records dynamically. Only scan added subtrees.
   mutation=new MutationObserver(()=>{
     if(queued)return;
     queued=true;requestAnimationFrame(()=>{queued=false;const results=document.querySelector('#pub-results');if(results)scan(results)});
   });
   const results=document.querySelector('#pub-results');
   if(results)mutation.observe(results,{childList:true});
 }
 function swap(el){
   if(!el||mq.matches)return;
   el.classList.remove('ui-swap-in');
   void el.offsetWidth;el.classList.add('ui-swap-in');
   const done=e=>{if(e.target===el){el.classList.remove('ui-swap-in');el.removeEventListener('animationend',done)}};
   el.addEventListener('animationend',done);
 }
 document.addEventListener('click',e=>{
   const t=e.target.closest?.('button,a,[role="tab"],summary');if(!t)return;
   if(t.matches('[data-step],[data-habitat],[data-ecosystem],[data-entry],[data-select],[data-layer],[data-profile-tab],.gallery-piece,.path-tabs a,.ex-next,.ex-prev,.pub-theme-jump,.filter-list button')){
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
       document.querySelectorAll('.r-direction:not([hidden]),.r-habitat-detail:not([hidden]),.p-profile-panel.is-active,.path-panel.is-active,.reading-room:not([hidden]),.lead-copy,.ex-story-copy').forEach(el=>{
         if(visible(el))swap(el);
       });
     }));
   }
 });
 document.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
   if(!e.target.matches?.('[data-step],[data-habitat],[data-profile-tab],.gallery-piece,[data-layer],[data-path]'))return;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     document.querySelectorAll('.r-direction:not([hidden]),.r-habitat-detail:not([hidden]),.p-profile-panel.is-active,.path-panel.is-active,.reading-room:not([hidden])').forEach(el=>{if(visible(el))swap(el)});
   }));
 });
 window.addEventListener('hnu:replay',replayVisible);
 window.addEventListener('pageshow',e=>{if(e.persisted)replayVisible()});
 const changed=()=>{
   if(mq.matches){
     observer?.disconnect();mutation?.disconnect();
     document.querySelectorAll('[data-ui-enter]').forEach(el=>{
       el.removeAttribute('data-ui-enter');el.removeAttribute('data-ui-state');el.style.removeProperty('--ui-delay');
     });
     initialized=false;
   }else init();
 };
 if(mq.addEventListener)mq.addEventListener('change',changed);else if(mq.addListener)mq.addListener(changed);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
