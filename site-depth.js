/* Subtle pointer light and photo depth. Disabled for touch and reduced motion. */
(() => {
 'use strict';
 const fine=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
 const hosts='.research-intro,.r-direction-photo,.r-study-photo,.r-habitat,.piece-image,.join-hero-art,.p-focus,.watershed-photo';
 let halo=null,active=null,frame=0,last=null;
 function deactivate(){
  if(active){active.classList.remove('depth-active');active=null}
 }
 function hide(){last=null;deactivate();if(halo)halo.classList.remove('is-visible')}
 function paint(){
  frame=0;if(!fine.matches||!last||!halo)return;
  const {x,y,target}=last;
  halo.style.transform=`translate3d(${x-110}px,${y-110}px,0)`;
  halo.classList.add('is-visible');
  const host=target?.closest?.(hosts);
  if(host!==active){deactivate();if(host&&host.querySelector('img')){active=host;host.classList.add('depth-host','depth-active')}}
  if(active){
   const r=active.getBoundingClientRect();
   const nx=Math.max(-1,Math.min(1,((x-r.left)/Math.max(r.width,1)-.5)*2));
   const ny=Math.max(-1,Math.min(1,((y-r.top)/Math.max(r.height,1)-.5)*2));
   active.style.setProperty('--depth-x',(-nx*3.5).toFixed(2)+'px');
   active.style.setProperty('--depth-y',(-ny*2.5).toFixed(2)+'px');
   active.style.setProperty('--depth-rx',(ny*.55).toFixed(2)+'deg');
   active.style.setProperty('--depth-ry',(-nx*.7).toFixed(2)+'deg');
  }
 }
 function move(e){
  if(!fine.matches||e.pointerType!=='mouse')return;
  if(e.target.closest?.('input,textarea,select,[contenteditable=true]')){hide();return}
  last={x:e.clientX,y:e.clientY,target:e.target};
  if(!frame)frame=requestAnimationFrame(paint);
 }
 function setup(){
  if(fine.matches&&!halo){
   halo=document.createElement('span');halo.className='site-pointer-light';halo.setAttribute('aria-hidden','true');
   document.body.append(halo);
  }else if(!fine.matches&&halo){hide();halo.remove();halo=null}
 }
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},{passive:true});
 window.addEventListener('blur',hide);window.addEventListener('scroll',hide,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 if(fine.addEventListener)fine.addEventListener('change',setup);else fine.addListener(setup);
 setup();
})();
