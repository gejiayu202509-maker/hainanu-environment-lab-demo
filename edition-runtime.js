/* Keep an explicitly selected review edition through internal page navigation. */
(() => {
 'use strict';
 const q=new URLSearchParams(location.search),edition=window.HNU_EDITION||'00';
 const review=q.get('review')==='1'||q.has('edition');
 // The final edition centralizes image provenance instead of repeating a badge on every image.
 if(edition==='12'&&!location.pathname.endsWith('/image-notes.html')){
   const main=document.querySelector('main');
   if(main){
     const walk=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
     const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
     nodes.forEach(n=>{
       if(n.parentElement?.closest('script,style'))return;
       if(/AI\s*配图/.test(n.nodeValue))n.nodeValue=n.nodeValue
         .replace(/\s*[·｜|]\s*AI\s*配图/g,'').replace(/AI\s*配图。?/g,'');
     });
     main.querySelectorAll('figcaption,.gallery-bottom > span').forEach(el=>{
       if(!el.textContent.trim())el.hidden=true;
     });
     // Put the disclosure in the page's existing navigation, never in a second footer.
     const link=document.createElement('a');link.href='image-notes.html';
     link.className='source-note-link';link.textContent='AI配图与资料说明';
     const footer=document.querySelector('footer:not(.image-note-link)');
     const host=footer?.firstElementChild || document.querySelector('.dispatch-end') ||
       document.querySelector('.home-page .film-label');
     if(host){
       const previous=Array.from(host.children).find(el=>el.tagName==='A');
       const group=document.createElement('span');group.className='source-note-links';
       if(previous){previous.replaceWith(group);group.append(previous)}
       group.append(link);host.append(group);
     }
   }
 }
 // A source-aware return on the notes page, with a normal home link as fallback.
 const notesBack=document.querySelector('#notes-back');
 if(notesBack){
   try{
     const ref=new URL(document.referrer);
     if(ref.origin===location.origin && ref.pathname!==location.pathname && history.length>1){
       notesBack.textContent='← 返回上一页';
       notesBack.addEventListener('click',e=>{e.preventDefault();history.back()});
     }
   }catch(_){}
 }
 const base=new URL('.',location.href);
 if(!review)return;
 function adapt(a){
   if(!a||a.hasAttribute('download'))return;
   let u;try{u=new URL(a.getAttribute('href'),location.href)}catch(_){return}
   if(u.protocol!==base.protocol||u.host!==base.host||
      u.pathname.slice(0,u.pathname.lastIndexOf('/')+1)!==base.pathname||
      !/\.html$/i.test(u.pathname)||u.pathname.endsWith('/design-review.html'))return;
   // Fragment-only links already inherit this document's edition.
   if(a.getAttribute('href').startsWith('#'))return;
   u.searchParams.set('edition',edition);u.searchParams.set('review','1');a.href=u.href;
 }
 document.querySelectorAll('a[href]').forEach(adapt);
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a)adapt(a)},true);
 const observer=new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{
   if(n.nodeType!==1)return;if(n.matches('a[href]'))adapt(n);n.querySelectorAll?.('a[href]').forEach(adapt);
 })));
 observer.observe(document.body,{childList:true,subtree:true});
 const bar=document.createElement('a');bar.className='edition-review-return';
 bar.href=new URL('design-review.html',base).href;
 bar.style.cssText='display:block;width:fit-content;margin:16px 5vw 24px auto;padding:5px 9px;border:1px solid #a8b7ab;border-radius:6px;background:#f7f3e8;color:#263c34;font:600 12px/1.5 system-ui,sans-serif;text-decoration:none';
 bar.style.setProperty('position','static','important');
 bar.textContent='评审 · '+edition+' / 版本索引';
 bar.setAttribute('aria-label','返回版本评审索引，当前第 '+edition+' 版');
 document.body.append(bar);
})();
