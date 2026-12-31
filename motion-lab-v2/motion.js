(()=>{'use strict';
const mq=matchMedia('(prefers-reduced-motion: reduce)'),compare=document.querySelector('#compare'),pause=document.querySelector('#pause');
let original=mq.matches,paused=mq.matches,entries=[],then=0,t=0,raf=0;
const v='attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const f=`precision highp float;varying vec2 q;uniform sampler2D tex;uniform vec2 dim;uniform float t;uniform float k;
float green(vec3 c){return smoothstep(.015,.12,c.g-c.b)*smoothstep(-.07,.15,c.g-c.r+.05)*smoothstep(.13,.34,c.g);}
float noise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
vec2 u=q;float ar=dim.x/dim.y;if(ar>1.5)u.y=(u.y-.5)*1.5/ar+.5;else u.x=(u.x-.5)*ar/1.5+.5;
vec3 base=texture2D(tex,u).rgb;vec2 off=vec2(0.);float light=0.;
if(k<.5){
float water=(1.-smoothstep(.26,.50,u.x))*(1.-smoothstep(.29,.56,u.y));
float surface=water*(1.-smoothstep(.07,.25,u.y));
off=surface*.0035*vec2(sin(u.y*67.+t*1.6),sin(u.x*49.-t*1.2));
float caustic=pow(max(0.,sin(u.x*37.+sin(u.y*33.+t*.5)*1.8+t*.8)),8.);
light=surface*caustic*.028;
}else if(k<1.5){
/* Per-color and habitat mask; displacement diminishes near roots. Two traveling wave modes. */
float plant=1.;float root=1.-smoothstep(.48,.86,u.y);float tip=root*root;
float gust=sin(t*1.05+u.y*10.+u.x*3.)+.34*sin(t*1.46-u.x*11.+u.y*15.);
off.x=tip*gust*.0075*plant;off.y=tip*.00065*cos(t*.97+u.x*16.)*plant;
light=(1.-smoothstep(.1,.67,u.y))*pow(max(0.,sin(u.x*27.+u.y*7.+t*.76)),10.)*.032;
}else{
float leaf=1.-smoothstep(.10,.28,u.y);
off.x=leaf*.0025*sin(t*.82+u.y*17.);light=.012*(.5+.5*sin(t*.35+u.x*6.));
}
vec3 c=texture2D(tex,clamp(u+off,0.,1.)).rgb;gl_FragColor=vec4(c+light*vec3(.77,.91,.69),1.);
}`;
function shader(gl,kind,src){const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
const fish=new Image(),fishTint=document.createElement('canvas');fish.onload=()=>{fishTint.width=fish.naturalWidth;fishTint.height=fish.naturalHeight;const tint=fishTint.getContext('2d');tint.filter='brightness(.88) saturate(.78) sepia(.07)';tint.drawImage(fish,0,0);};fish.src='assets/fish.png';
function overlay(entry){
 const {ctx,w,h}=entry;if(!ctx)return;ctx.clearRect(0,0,w,h);const a=w/h;
 // Normalize coordinates to the underlying photograph, independent of cover crop.
 const fit=(x,y)=>a>1.5?[x*w,((y-.5)*a/1.5+.5)*h]:[((x-.5)*1.5/a+.5)*w,y*h];
 const seed=i=>{const x=Math.sin(i*91.7+17.3)*19341.21;return x-Math.floor(x)};
 for(let i=0;i<21;i++){
 const x=.035+((seed(i)+t*(.003+seed(i+70)*.004))%1)*.36,y=.16+seed(i+11)*.29+.012*Math.sin(t*.5+i);
 const [px,py]=fit(x,y),r=(.0005+seed(i+34)*.0012)*w;ctx.fillStyle='rgba(213,233,201,'+(0.11+seed(i+80)*.18)+')';ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();
 }
 if(!fishTint.width||!fish.complete||!fish.naturalWidth)return;
 // Fish pass through open water only, fading into shaded background instead of crossing roots.
 for(let i=0;i<2;i++){
 const z=(t*(.028+i*.003)+i*.26)%1,x=-.055+.47*z,y=.30+i*.047+.014*Math.sin(t*.85+i*2.3),[px,py]=fit(x,y);
 if(x>.365)continue;
 const fw=w*(.055-i*.012),fh=fw*fish.naturalHeight/fish.naturalWidth,alpha=Math.sin(Math.PI*z)*Math.max(0,Math.min(1,(.365-x)/.10))*(.75-i*.12);
 ctx.save();ctx.translate(px,py);ctx.globalAlpha=Math.max(0,alpha);
 const n=20,sx=fish.naturalWidth/n;
 // Original image head faces left; flip horizontally to face travel direction.
 ctx.scale(-1,1);
 for(let j=0;j<n;j++){
 const tail=Math.pow(j/n,3),dy=Math.sin(t*(7+i*.3)-j*.18)*fh*.14*tail;
 ctx.drawImage(fishTint,j*sx,0,sx+1,fish.naturalHeight,-fw/2+j*fw/n,-fh/2+dy,fw/n+1,fh);
 }
 ctx.restore();
 }
}
function init(img,k){
const stage=img.parentElement,c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;stage.append(c);
try{const p=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link');gl.useProgram(p);
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
const tl=gl.getUniformLocation(p,'t'),dl=gl.getUniformLocation(p,'dim');gl.uniform1f(gl.getUniformLocation(p,'k'),k);
const e={stage,c,w:0,h:0,visible:true,good:true};entries.push(e);
if(k===0){e.over=document.createElement('canvas');e.ctx=e.over.getContext('2d');stage.append(e.over);e.over.classList.add('ready')}
const resize=()=>{const r=stage.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,1.25);e.w=Math.round(r.width*scale);e.h=Math.round(r.height*scale);c.width=e.w;c.height=e.h;if(e.over){e.over.width=e.w;e.over.height=e.h}gl.viewport(0,0,e.w,e.h);};resize();if('ResizeObserver'in window)new ResizeObserver(()=>{resize();e.draw?.(t)}).observe(stage);
e.draw=time=>{if(!e.good)return;gl.uniform2f(dl,e.w,e.h);gl.uniform1f(tl,time);gl.drawArrays(gl.TRIANGLES,0,6);c.classList.add('ready');if(e.over)overlay(e);};e.draw(0);c.addEventListener('webglcontextlost',ev=>{ev.preventDefault();e.good=false;c.classList.remove('ready');e.over?.classList.remove('ready')});if(io)io.observe(stage);
}catch(err){c.remove();console.warn('Motion fallback',err.message)}
}
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(obs=>{const e=entries.find(n=>n.stage===obs.target);if(e)e.visible=obs.isIntersecting}),{rootMargin:'50px'}):null;
document.querySelectorAll('.gallery-piece .piece-image img, .scene img').forEach((img,i)=>{if(img.complete&&img.naturalWidth)init(img,i);else img.addEventListener('load',()=>init(img,i),{once:true})});
function frame(n){raf=0;if(original||paused||document.hidden)return;if(!then)then=n;if(n-then>32){t+=Math.min((n-then)/1000,.09);then=n;entries.forEach(e=>{if(e.visible)e.draw(t)})}raf=requestAnimationFrame(frame)}
function sync(){document.body.classList.toggle('original',original);pause.textContent=paused?'播放动态':'暂停动态';pause.setAttribute('aria-pressed',String(paused));compare.textContent=original?'返回动态':'对照原图';compare.setAttribute('aria-pressed',String(original));if(raf)cancelAnimationFrame(raf);raf=0;then=0;if(!original&&!paused&&!document.hidden)raf=requestAnimationFrame(frame)}
pause.onclick=()=>{paused=!paused;if(!paused)original=false;sync()};compare.onclick=()=>{original=!original;sync()};mq.addEventListener('change',()=>{original=paused=mq.matches;sync()});document.addEventListener('visibilitychange',sync);sync();
})();
