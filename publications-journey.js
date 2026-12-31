(() => {
  'use strict';
  const toggle=document.querySelector('.nav-toggle'),nav=document.getElementById('nav');
  if(toggle&&nav){
    const menu=open=>{toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'关闭导航':'展开导航');nav.classList.toggle('open',open)};
    toggle.addEventListener('click',()=>menu(!nav.classList.contains('open')));
    nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus()}});
  }
  // Scroll only updates the index's location indicator. Research cards stay static.
  const chapters=[...document.querySelectorAll('.j-chapter')],links=[...document.querySelectorAll('.j-index a')];
  let active=-2,frame=0;
  function updateIndex(){
    frame=0;
    const header=document.querySelector('.header'),index=document.querySelector('.j-index');
    if(!header||!index||!chapters.length)return;
    const line=header.getBoundingClientRect().bottom+index.getBoundingClientRect().height+24;
    let next=-1;
    chapters.forEach((chapter,i)=>{const r=chapter.getBoundingClientRect();if(r.top<=line)next=i});
    if(next!==active){
      active=next;
      links.forEach((link,i)=>{if(i===next)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(updateIndex)}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('hashchange',schedule);
  window.addEventListener('pageshow',schedule);
  updateIndex();
  // The light is local to a card and follows the pointer without moving content.
  const fine=window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const cards=[...document.querySelectorAll('.j-visual-inner')];
  function bindLight(card){
    let pending=0,point=null;
    card.addEventListener('pointerenter',e=>{
      if(!fine.matches||reduced.matches||e.pointerType==='touch')return;
      card.classList.add('is-lit');
    });
    card.addEventListener('pointermove',e=>{
      if(!fine.matches||reduced.matches||e.pointerType==='touch')return;
      point={x:e.clientX,y:e.clientY};
      if(!pending)pending=requestAnimationFrame(()=>{
        pending=0;if(!point)return;
        const r=card.getBoundingClientRect();
        card.style.setProperty('--light-x',(point.x-r.left)+'px');
        card.style.setProperty('--light-y',(point.y-r.top)+'px');
      });
    },{passive:true});
    const clear=()=>{point=null;card.classList.remove('is-lit');if(pending){cancelAnimationFrame(pending);pending=0}};
    card.addEventListener('pointerleave',clear);
    card.addEventListener('pointercancel',clear);
  }
  cards.forEach(bindLight);
})();
