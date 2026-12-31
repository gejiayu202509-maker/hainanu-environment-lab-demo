(() => {
 'use strict';
 document.querySelectorAll('[data-paper-library]').forEach(box=>{
  const input=box.querySelector('[data-paper-search]'), status=box.querySelector('.detail-search-status');
  const papers=[...box.querySelectorAll('.detail-paper')],more=box.querySelector('.detail-more');
  if(!input||!status)return;
  input.addEventListener('input',()=>{
   const q=input.value.trim().toLocaleLowerCase();let n=0;
   papers.forEach(p=>{const hit=!q||p.textContent.toLocaleLowerCase().includes(q);p.hidden=!hit;if(hit)n++});
   if(more){more.hidden=!!q&&!more.querySelector('.detail-paper:not([hidden])');if(q)more.open=true;else more.open=false}
   status.textContent=q?'找到 '+n+' 条书目':'';
  });
 });
})();
document.querySelectorAll('[data-jump-profile]').forEach(button=>button.addEventListener('click',()=>{
 const tab=document.querySelector('[data-profile-tab="'+button.dataset.jumpProfile+'"]');
 if(!tab)return;
 tab.click();document.querySelector('.p-profile-tabs')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}));
