(() => {
  'use strict';
  const root=document.querySelector('.research-exhibition');
  if(!root)return;
  const pieces=[...root.querySelectorAll('.gallery-piece')];
  const rooms=[...root.querySelectorAll('.reading-room')];
  const read=root.querySelector('#read-current');
  const count=root.querySelector('#reading-count');
  if(pieces.length!==rooms.length||!pieces.length||!read||!count)return;
  let current=0;
  function select(i){
    if(i<0||i>=rooms.length)return;
    current=i;
    pieces.forEach((p,n)=>p.setAttribute('aria-pressed',String(n===i)));
    rooms.forEach((r,n)=>{r.hidden=n!==i});
    read.setAttribute('href','#'+rooms[i].id);
    count.textContent=String(i+1).padStart(2,'0')+' / '+String(rooms.length).padStart(2,'0');
  }
  function fromHash(){
    const hash=location.hash.slice(1);
    const i=rooms.findIndex(r=>r.id===hash||r.id==='exhibit-'+hash);
    if(i>=0){select(i);requestAnimationFrame(()=>rooms[i].scrollIntoView({block:'start'}));}
  }
  pieces.forEach((p,i)=>{
    p.addEventListener('click',()=>select(i));
    p.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const n=e.key==='Home'?0:e.key==='End'?pieces.length-1:Math.max(0,Math.min(pieces.length-1,i+(e.key==='ArrowRight'?1:-1)));
      select(n);pieces[n].focus();
    });
    p.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const r=p.getBoundingClientRect();
      p.style.setProperty('--lx',(e.clientX-r.left)+'px');
      p.style.setProperty('--ly',(e.clientY-r.top)+'px');
    },{passive:true});
    p.addEventListener('pointerleave',()=>{p.style.removeProperty('--lx');p.style.removeProperty('--ly')});
  });
  read.addEventListener('click',()=>{
    const heading=rooms[current].querySelector('h2');
    if(heading)requestAnimationFrame(()=>heading.focus({preventScroll:true}));
  });
  window.addEventListener('hashchange',fromHash);
  select(0);fromHash();
})();
