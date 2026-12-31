/* Spectral top-edge sweep, shared by all real pages and replayable on demand. */
(() => {
 'use strict';
 const base=new URL('.',location.href),key='hnu-prism-navigation-v4',duration=620;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
 const ranks=['index.html','research.html','people.html','publications.html','news-preview.html','join.html'];
 const rank=u=>{const f=u.pathname.split('/').pop();return f==='eco-lab.html'?1.5:f.startsWith('person-')?2:f==='publications-library.html'?3:f==='news-archive.html'?4:ranks.indexOf(f)};
 const local=u=>u.protocol===base.protocol&&u.host===base.host&&u.pathname.slice(0,u.pathname.lastIndexOf('/')+1)===base.pathname&&/\.html$/i.test(u.pathname);
 const read=()=>{try{return JSON.parse(sessionStorage.getItem(key)||'null')}catch(_){return null}};
 const save=v=>{try{sessionStorage.setItem(key,JSON.stringify(v))}catch(_){}};
 const clear=()=>{try{sessionStorage.removeItem(key)}catch(_){}};
 let beam=null,beamTimer=0,navTimer=0,loadingTimer=0,watch=0,indicator=null,pending=null;
 function removeBeam(){
   clearTimeout(beamTimer);if(beam)beam.remove();beam=null;delete root.dataset.prismArrival;
 }
 function prism(dir,elapsed=0,arriving=false){
   removeBeam();if(reduced.matches)return;
   if(arriving)root.dataset.prismArrival='';
   beam=document.createElement('div');beam.className='flow-prism';beam.dataset.dir=dir<0?'back':'forward';
   beam.setAttribute('aria-hidden','true');beam.style.setProperty('--prism-delay',-Math.max(0,elapsed)+'ms');
   const streak=document.createElement('i');streak.append(document.createElement('b'));beam.append(streak);
   root.append(beam);
   beamTimer=setTimeout(removeBeam,Math.max(duration-elapsed,100)+60);
 }
 function stopLoading(){
   clearTimeout(loadingTimer);clearTimeout(watch);if(indicator)indicator.remove();indicator=null;
 }
 function reset(){
   clearTimeout(navTimer);navTimer=0;pending=null;stopLoading();removeBeam();
 }
 const entry=read();
 if(entry&&entry.url===location.href&&Date.now()-entry.start<15000){
   clear();
   // Keep a visible continuation even when the network took longer than the sweep.
   prism(entry.dir,Math.min(Math.max(0,Date.now()-entry.start),240),true);
 }else if(performance.getEntriesByType('navigation')[0]?.type==='back_forward')prism(-1,0,true);
 function loading(){
   if(indicator||reduced.matches)return;
   indicator=document.createElement('div');indicator.className='flow-loading';indicator.setAttribute('aria-hidden','true');root.append(indicator);
 }
 function direction(url){
   const from=rank(new URL(location.href)),to=rank(url);return from>=0&&to>=0&&to<from?-1:1;
 }
 function navigate(url){
   if(reduced.matches){clear();location.assign(url.href);return}
   if(navTimer)clearTimeout(navTimer);
   stopLoading();const dir=direction(url),start=Date.now();pending=url;
   prism(dir,0,false);
   // Switch as the light crosses the navigation, then continue it on the destination.
   navTimer=setTimeout(()=>{
     const target=pending;if(!target)return;
     save({url:target.href,dir,start});
     loadingTimer=setTimeout(loading,260);
     try{location.assign(target.href)}catch(_){clear();reset()}
     watch=setTimeout(()=>{clear();reset()},7000);
   },190);
 }
 document.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
   let u;try{u=new URL(a.href,location.href)}catch(_){return}
   if(!local(u)||reduced.matches)return;
   if(u.pathname===location.pathname){
     if(a.getAttribute('aria-current')==='page'&&!u.hash){
       e.preventDefault();prism(1,0,true);window.dispatchEvent(new Event('hnu:replay'));
     }
     return;
   }
   e.preventDefault();navigate(u);
 });
 window.addEventListener('pagehide',reset);
 window.addEventListener('pageshow',e=>{if(e.persisted){reset();clear();prism(-1,0,true)}});
 const onMotion=()=>{if(reduced.matches){reset();clear()}};
 if(reduced.addEventListener)reduced.addEventListener('change',onMotion);else if(reduced.addListener)reduced.addListener(onMotion);
 const saveData=!!navigator.connection?.saveData,seen=new Set(),hints=new Set();
 function hint(url){if(hints.has(url))return;hints.add(url);const l=document.createElement('link');l.rel='prefetch';l.href=url;document.head.append(l)}
 function warm(raw){
   if(saveData||location.protocol==='file:')return;
   let u;try{u=new URL(raw,location.href)}catch(_){return}
   if(!local(u)||u.pathname===location.pathname||seen.has(u.href))return;seen.add(u.href);
   fetch(u.href,{credentials:'same-origin',cache:'force-cache'}).then(r=>r.ok?r.text():'').then(html=>{
     if(!html)return;const doc=new DOMParser().parseFromString(html,'text/html');
     const image=[...doc.querySelectorAll('img[src]')].find(im=>/\.(webp|jpe?g|png)(?:$|\?)/i.test(im.getAttribute('src'))&&!/crest|logo/i.test(im.getAttribute('src')));
     if(image){const asset=new URL(image.getAttribute('src'),u.href);if(asset.origin===location.origin)hint(asset.href)}
     for(const el of doc.querySelectorAll('link[rel="stylesheet"][href],script[src]')){
       const asset=new URL(el.getAttribute('href')||el.getAttribute('src'),u.href);
       if(asset.origin===location.origin&&/\.(css|js)$/i.test(asset.pathname))hint(asset.href);
     }
   }).catch(()=>{});
 }
 const nearby=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)warm(a.href)};
 document.addEventListener('pointerover',nearby,{passive:true});document.addEventListener('focusin',nearby);document.addEventListener('touchstart',nearby,{passive:true});
 function warmNav(){const links=[...document.querySelectorAll('header nav a[href]')];let i=0;function next(){if(i>=links.length||document.hidden)return;warm(links[i++].href);setTimeout(next,180)}next()}
 if(!saveData){if('requestIdleCallback'in window)requestIdleCallback(warmNav,{timeout:2500});else setTimeout(warmNav,900)}
 window.addEventListener('message',e=>{
   if(e.source!==parent||parent===window||e.data?.type!=='hnu-flow-next')return;
   if(location.origin!=='null'&&e.origin!==location.origin)return;
   navigate(new URL(location.pathname.endsWith('/index.html')?'research.html':'index.html',location.href));
 });
})();
