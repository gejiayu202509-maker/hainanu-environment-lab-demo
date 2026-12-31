/* Bilingual interface. Preserve original nodes, controls and links when switching. */
(function(){
 'use strict';
 const key='hnu-site-language-v1', originals=new WeakMap(), attrs=new WeakMap();
 const attrNames=['aria-label','title','placeholder','alt'];
 const common={
  '首页':'Home','研究方向':'Research','团队成员':'Team','科研成果':'Publications',
  '团队动态':'News','加入与合作':'Join & Collaborate','科普互动':'Field Lab',
  '环境科学与工程学院':'School of Environmental Science and Engineering',
  '返回首页':'Back to home','返回团队成员':'Back to team','展开导航':'Open navigation','关闭导航':'Close navigation',
  '首页 | 海南大学':'Home | Hainan University','主导航':'Main navigation',
  '专利':'Patents','撤稿记录':'Retraction records','著作与章节':'Books and chapters',
  '研究方向与案例依据公开资料整理。':'Research directions and case studies are based on public sources.',
  '研究方向与案例依据公开资料整理。AI配图。':'Research directions and case studies are based on public sources. AI illustrations.',
  '葛成军':'Chengjun Ge','邓惠':'Hui Deng','杨兴':'Xing Yang','冯丹':'Dan Feng','黄鹏':'Peng Huang',
  '郭晓宇':'Xiaoyu Guo','孙宏飞':'Hongfei Sun','符博敏':'Bomin Fu','罗吉伟':'Jiwei Luo','张琳琳':'Linlin Zhang'
 };
 const hasChinese=/[\u3400-\u9fff]/;
 let lang='zh',observer,button;
 try{lang=localStorage.getItem(key)==='en'?'en':'zh'}catch(_){}
 function t(s){
  if(lang!=='en'||typeof s!=='string'||!hasChinese.test(s))return s;
  const k=s.trim();if(!k)return s;
  const dict=window.SiteLanguageDictionary||{};
  let v=common[k]||dict[k];
  if(!v){
   const count=k.match(/^(\d+)\s*条动态$/);
   if(count)v=count[1]+' '+(count[1]==='1'?'update':'updates');
  }
  if(!v){
   const m=k.match(/^(.+?) · (治理前|治理后)$/);
   if(m)v=(dict[m[1]]||common[m[1]]||m[1])+' · '+(dict[m[2]]||m[2]);
  }
  return v?s.replace(k,v):s;
 }
 window.SiteLanguage={get current(){return lang},t,set:setLanguage};
 function text(n){
  if(!n.parentElement||n.parentElement.closest('script,style,noscript,svg,textarea,[data-language-control]'))return;
  if(!originals.has(n))originals.set(n,n.nodeValue);
  const v=t(originals.get(n));if(n.nodeValue!==v)n.nodeValue=v;
 }
 function attributes(el){
  if(el.nodeType!==1||el.closest('script,style,svg,[data-language-control]'))return;
  let a=attrs.get(el);if(!a){a={};attrs.set(el,a)}
  for(const k of attrNames){
   if(!el.hasAttribute(k))continue;
   if(!(k in a))a[k]=el.getAttribute(k);
   const v=t(a[k]);if(el.getAttribute(k)!==v)el.setAttribute(k,v);
  }
 }
 function visit(root){
  if(root.nodeType===3){text(root);return}
  if(root.nodeType!==1&&root.nodeType!==9)return;
  if(root.nodeType===1)attributes(root);
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  let n;while((n=walk.nextNode())){if(n.nodeType===3)text(n);else attributes(n)}
 }
 function observe(){observer?.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrNames})}
 function render(){
  observer?.disconnect();document.documentElement.lang=lang==='en'?'en':'zh-CN';
  visit(document.body);
  const title=document.querySelector('title');if(title?.firstChild)text(title.firstChild);
  const desc=document.querySelector('meta[name=description]');
  if(desc){if(!desc.dataset.originalDescription)desc.dataset.originalDescription=desc.content;desc.content=t(desc.dataset.originalDescription)}
  if(button){button.textContent=lang==='en'?'中文':'EN';button.setAttribute('aria-label',lang==='en'?'切换至中文':'Switch to English');button.title=lang==='en'?'切换至中文':'Switch to English'}
  observe();document.dispatchEvent(new CustomEvent('sitelanguagechange',{detail:{language:lang}}));
 }
 function setLanguage(value){
  lang=value==='en'?'en':'zh';try{localStorage.setItem(key,lang)}catch(_){}render();
 }
 function init(){
  const nav=document.querySelector('.nav-inner');if(!nav)return;
  button=document.createElement('button');button.type='button';button.dataset.languageControl='';
  button.className='site-language-toggle';nav.append(button);
  button.addEventListener('click',()=>setLanguage(lang==='en'?'zh':'en'));
  observer=new MutationObserver(ms=>{
   observer.disconnect();
   for(const m of ms){
    if(m.type==='childList')m.addedNodes.forEach(visit);
    else if(m.type==='characterData'){originals.set(m.target,m.target.nodeValue);text(m.target)}
    else if(m.type==='attributes'){
     let a=attrs.get(m.target)||{};a[m.attributeName]=m.target.getAttribute(m.attributeName);attrs.set(m.target,a);attributes(m.target);
    }
   }
   observe();
  });
  render();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
