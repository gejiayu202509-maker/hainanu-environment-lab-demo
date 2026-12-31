(() => {
 const toggle = document.querySelector('.nav-toggle');
 const nav = document.getElementById('nav');
 if (toggle && nav) {
  const set = (open) => {nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'收起导航':'展开导航')};
  toggle.addEventListener('click',()=>set(!nav.classList.contains('open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);toggle.focus()}});
 }
 // Real profile page metadata is authored in HTML and must not be overwritten.
 const tabs = Array.from(document.querySelectorAll('[data-profile-tab]'));
 const panels = Array.from(document.querySelectorAll('[data-profile-panel]'));
 if (!tabs.length || !panels.length) return;
 const valid = tabs.map(tab => tab.dataset.profileTab);
 let selected = null;
 function activate(key, updateHash, focus) {
  if (!valid.includes(key)) key = valid[0];
  if (selected === key && !focus) return;
  selected = key;
  tabs.forEach(tab => {
   const active = tab.dataset.profileTab === key;
   tab.setAttribute('aria-selected',String(active));
   tab.tabIndex = active ? 0 : -1;
   tab.classList.toggle('is-active',active);
   if (active && focus) tab.focus({preventScroll:true});
  });
  panels.forEach(panel => {
   const active = panel.dataset.profilePanel === key;
   panel.hidden = !active;
   panel.classList.toggle('is-active',active);
  });
  if (updateHash) history.replaceState(null,'','#profile-'+key);
 }
 function getHash() {
  const key = location.hash.replace(/^#profile-/,'');
  return valid.includes(key)?key:valid[0];
 }
 tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>activate(tab.dataset.profileTab,true,false));
  tab.addEventListener('keydown',event=>{
   let next;
   if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%tabs.length;
   else if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index-1+tabs.length)%tabs.length;
   else if(event.key==='Home')next=0;
   else if(event.key==='End')next=tabs.length-1;
   else return;
   event.preventDefault();activate(tabs[next].dataset.profileTab,true,true);
  });
 });
 activate(getHash(),false,false);
 window.addEventListener('hashchange',()=>activate(getHash(),false,false));
})();
