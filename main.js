(()=>{'use strict';
const header=document.getElementById('header'),menu=document.getElementById('nav'),toggle=document.querySelector('.nav-toggle');
if(header&&menu&&toggle){
 const setMenu=open=>{toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'关闭导航':'展开导航');menu.classList.toggle('open',open)};
 toggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
 menu.querySelectorAll('a[href]').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);toggle.focus()}});
 document.addEventListener('click',e=>{if(menu.classList.contains('open')&&!header.contains(e.target))setMenu(false)});
 addEventListener('resize',()=>{if(innerWidth>960)setMenu(false)},{passive:true});
 const sync=()=>header.classList.toggle('stuck',scrollY>70);sync();addEventListener('scroll',sync,{passive:true});
}
const video=document.getElementById('film'),pause=document.getElementById('pause');if(!video||!pause)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),saveData=Boolean(navigator.connection&&navigator.connection.saveData);let userPaused=reduced.matches||saveData,visible=true;
const update=()=>{pause.setAttribute('aria-label',userPaused?'播放背景视频':'暂停背景视频');pause.setAttribute('aria-pressed',String(userPaused));pause.querySelector('span').textContent=userPaused?'播放背景':'暂停背景';pause.querySelector('svg').innerHTML=userPaused?'<path d="m8 5 12 7-12 7Z"/>':'<path d="M9 5v14M15 5v14"/>'};
const playback=()=>{if(userPaused||!visible||document.hidden){video.pause();return}const source=video.querySelector('source');if(!source.getAttribute('src')){source.src=matchMedia('(max-width: 720px)').matches?source.dataset.mobileSrc:source.dataset.src;video.load()}video.play().catch(err=>{if(err&&err.name==='AbortError'||userPaused||!visible||document.hidden)return;userPaused=true;update()})};
pause.addEventListener('click',()=>{userPaused=!userPaused;update();playback()});
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;playback()},{threshold:.07}).observe(document.querySelector('.hero'));
document.addEventListener('visibilitychange',playback);reduced.addEventListener('change',()=>{userPaused=reduced.matches||saveData;update();playback()});update();playback();
})();
