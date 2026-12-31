/* Local-only motion study. Static images remain the fallback. No network/API. */
(() => {
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches, original=reduce.matches, last=0, raf=0, elapsed=0;
const pause=document.querySelector('#pause'), compare=document.querySelector('#compare');
const entries=[];
const vertex='attribute vec2 p; varying vec2 v; void main(){v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.);}';
const helpers=`
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 fish(vec3 col, vec2 uv, float time, float offset){
 float phase=time*.29+offset;
 vec2 center=vec2(.205+.105*sin(phase),.165+.024*sin(phase*1.7+offset));
 float dir=cos(phase)>0.?1.:-1.;
 float turn=.35+.65*abs(cos(phase));
 vec2 p=(uv-center)/vec2(.0135*turn,.0065);
 p.x*=dir;
 if(abs(p.x)>1.8||abs(p.y)>1.5)return col;
 float bend=.18*sin(time*6.+p.x*2.)*max(0.,-p.x);
 p.y-=bend;
 float body=1.-smoothstep(.78,1.,length(vec2(p.x*.94,p.y*(1.18-.22*p.x))));
 float tail=(1.-smoothstep(.78,1.,abs(p.y)/(max(.04,(-p.x-.65)*1.5))))*smoothstep(-1.75,-1.52,p.x)*(1.-smoothstep(-.75,-.62,p.x));
 float fin=(1.-smoothstep(.6,1.,length(vec2((p.x+.18)*2.6,(p.y+.75)*2.1))))*.35;
 float eye=1.-smoothstep(.07,.16,length(p-vec2(.61,-.13)));
 float sheen=exp(-pow((p.y+.28)*5.,2.))*.10; float grain=sin(p.x*55.+p.y*18.)*.012; vec3 shade=mix(vec3(.13,.20,.17),vec3(.44,.48,.34),clamp(p.y*.55+.52,0.,1.))+vec3(sheen+grain);
 shade=mix(shade,vec3(.06,.08,.06),eye);
 return mix(col,shade,clamp(max(body,tail*.62)+fin,0.,1.)*.46);
}
`;
const fragment='precision highp float;\n'+helpers+` varying vec2 v; uniform sampler2D tex; uniform vec2 size; uniform float t; uniform float kind; void main(){ vec2 u=v; float a=size.x/size.y; float ia=1.5; if(a>ia){u.y=(u.y-.5)*ia/a+.5;}else{u.x=(u.x-.5)*a/ia+.5;} vec2 q=u; float m=0.; if(kind<.5){m=(1.-smoothstep(.25,.58,u.x))*(1.-smoothstep(.16,.48,u.y)); q.y+=m*.0022*sin(u.x*36.+u.y*21.+t*1.15); q.x+=m*.0015*sin(u.y*32.-t*.8); }else if(kind<1.5){m=(1.-smoothstep(.53,.87,u.y))*smoothstep(.02,.18,u.y); q.x+=m*(.0035*sin(u.y*12.+t*1.25)+.0018*sin(u.x*32.+u.y*7.-t*.7)); q.y+=m*.0008*sin(u.x*25.+t*.8); }else{m=(1.-smoothstep(.18,.32,u.y)); q.x+=m*.0016*sin(u.y*13.+t*.9); } vec4 c=texture2D(tex,clamp(q,0.,1.)); float ca=sin(u.x*24.+u.y*13.+t*.65)+sin(u.x*39.-u.y*21.-t*.48); float light=(kind<.5 ? (1.-smoothstep(.23,.58,u.y))*.024 : kind<1.5 ? .014 : .008); c.rgb+=max(0.,ca)*light*vec3(.78,.91,.73); if(kind<.5){
 vec2 drift=u*vec2(65.,42.)+vec2(-t*.075,t*.05);
 vec2 cell=floor(drift), f=fract(drift);
 float h=hash(cell);vec2 pt=vec2(fract(h*17.31),fract(h*41.9))*.7+.15;
 float dust=(1.-smoothstep(.018,.065,length(f-pt)))*step(.78,h)*m;
 c.rgb+=dust*vec3(.13,.14,.10);
 c.rgb=fish(c.rgb,u,t,0.);
 c.rgb=fish(c.rgb,(u-vec2(-.03,.105))/.72,t*.83,2.7);
 }gl_FragColor=vec4(c.rgb,1.); }`;
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw Error('shader');}return s;}
function init(img,kind){
 const stage=img.parentElement, canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');stage.append(canvas);
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false});
 if(!gl){canvas.remove();return;}
 try{
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl,gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl,gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('link');gl.useProgram(prog);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(gl.getError()!==gl.NO_ERROR)throw Error('texture');
 const timeLoc=gl.getUniformLocation(prog,'t'), sizeLoc=gl.getUniformLocation(prog,'size');gl.uniform1f(gl.getUniformLocation(prog,'kind'),kind);
 const entry={stage,canvas,gl,timeLoc,sizeLoc,visible:true,kind,width:0,height:0};entries.push(entry);
 const resize=()=>{const rect=stage.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.25);entry.width=Math.max(1,Math.round(rect.width*d));entry.height=Math.max(1,Math.round(rect.height*d));};resize();
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(stage);else addEventListener('resize',resize,{passive:true});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.classList.remove('ready');entry.visible=false;});
 entry.draw=t=>{const w=entry.width,h=entry.height;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}gl.useProgram(prog);gl.uniform2f(sizeLoc,w,h);gl.uniform1f(timeLoc,t);gl.drawArrays(gl.TRIANGLES,0,6);canvas.classList.add('ready');};
 entry.draw(0);
 }catch(e){canvas.remove();}
}
document.querySelectorAll('.scene img').forEach((img,i)=>{const go=()=>init(img,i);if(img.complete&&img.naturalWidth)go();else img.addEventListener('load',go,{once:true});});
const observer='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{const item=entries.find(x=>x.stage===e.target);if(item)item.visible=e.isIntersecting;}),{rootMargin:'80px'}):null;
function observe(){if(observer)entries.forEach(e=>{if(!e.observed){observer.observe(e.stage);e.observed=true;}});}
let painted=0;function loop(now){raf=0;observe();if(!paused&&!original&&!document.hidden){if(last)elapsed+=Math.min(50,now-last)/1000;last=now;if(now-painted>=32){entries.forEach(e=>{if(e.visible&&e.draw)e.draw(elapsed);});painted=now;}raf=requestAnimationFrame(loop);}else last=0;}
function sync(){document.body.classList.toggle('original',original);pause.textContent=paused?'播放动态':'暂停动态';pause.setAttribute('aria-pressed',String(paused));compare.textContent=original?'返回动态':'查看原图';compare.setAttribute('aria-pressed',String(original));if(raf)cancelAnimationFrame(raf);raf=0;last=0;if(!paused&&!original&&!document.hidden)raf=requestAnimationFrame(loop);}
pause.addEventListener('click',()=>{paused=!paused;if(!paused)original=false;sync();});compare.addEventListener('click',()=>{original=!original;sync();});reduce.addEventListener('change',()=>{paused=reduce.matches;original=reduce.matches;sync();});document.addEventListener('visibilitychange',sync);sync();
})();
