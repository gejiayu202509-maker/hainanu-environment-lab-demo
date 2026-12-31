(() => {
  'use strict';
  const toggle=document.querySelector('.nav-toggle'), nav=document.getElementById('nav');
  if(toggle&&nav){
    function menu(open){toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'关闭导航':'展开导航');nav.classList.toggle('open',open)}
    toggle.addEventListener('click',()=>menu(!nav.classList.contains('open')));
    nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus()}});
  }
  const results=document.getElementById('pub-results'); if(!results)return;
  const form=document.getElementById('pub-filter-form'), search=document.getElementById('pub-search'),
    order=document.getElementById('pub-order'), count=document.getElementById('pub-result-count'),
    pagination=document.getElementById('pub-pagination'), panel=document.getElementById('pub-filter-panel'),
    filterToggle=document.querySelector('.pub-filter-toggle'), guide=document.querySelector('.pub-year-guide');
  const data=Array.isArray(window.HNU_PUBLICATIONS)?window.HNU_PUBLICATIONS:[];
  const themes=['赋存特征与溯源分析','界面行为与迁移归趋','环境风险与健康效应','防控技术集成'];
  const memberPages={'葛成军':'chengjun-ge','邓惠':'hui-deng','杨兴':'xing-yang','冯丹':'dan-feng','黄鹏':'peng-huang','郭晓宇':'xiaoyu-guo','孙宏飞':'hongfei-sun','符博敏':'bomin-fu','罗吉伟':'jiwei-luo','张琳琳':'linlin-zhang'};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:''}catch{return ''}};
  const years=[...new Set(data.map(d=>Number(d.year)).filter(y=>y>1900&&y<2100))].sort((a,b)=>b-a);
  const types=[...new Set(data.map(d=>d.type||'科研论文'))];
  function options(el,values){values.forEach(v=>{const o=document.createElement('option');o.value=String(v);o.textContent=String(v);el.append(o)})}
  options(form.elements.year,years);
  options(form.elements.person,Object.keys(memberPages).filter(n=>data.some(d=>(d.members||[]).includes(n))));
  options(form.elements.type,types);
  guide.replaceChildren();const guideLabel=document.createElement('span');guideLabel.textContent='年份';guide.append(guideLabel);
  ['',...years.slice(0,5).map(String)].forEach(y=>{const b=document.createElement('button');b.type='button';b.dataset.year=y;b.textContent=y||'全部';b.setAttribute('aria-pressed',String(!y));b.addEventListener('click',()=>{form.elements.year.value=y;refresh()});guide.append(b)});
  const stat=document.querySelector('.pub-archive-stat strong');if(stat)stat.textContent=String(data.length);
  const perPage=8;let page=1;
  function query(){
    const f=new FormData(form),term=search.value.toLocaleLowerCase().trim();
    return data.filter(d=>{
      if(d.status==='已撤稿'&&!f.get('includeRetracted'))return false;
      if(f.get('theme')&&d.theme!==f.get('theme'))return false;
      if(f.get('year')&&String(d.year)!==f.get('year'))return false;
      if(f.get('person')&&!(d.members||[]).includes(f.get('person')))return false;
      if(f.get('type')&&(d.type||'科研论文')!==f.get('type'))return false;
      const haystack=[d.title,d.journal,d.doi,d.theme,...(d.authors||[]),...(d.members||[])].join(' ').toLocaleLowerCase();
      return !term||haystack.includes(term);
    }).sort((a,b)=>{
      if(!a.year&&b.year)return 1;if(a.year&&!b.year)return -1;
      return (order.value==='new'?Number(b.year)-Number(a.year):Number(a.year)-Number(b.year))||String(a.title).localeCompare(String(b.title));
    });
  }
  function card(d,i){
    const t=themes.indexOf(d.theme)+1, authors=Array.isArray(d.authors)?d.authors:[];
    const short=authors.length>3?authors.slice(0,3).join(', ')+' et al.':authors.join(', ');
    const members=(d.members||[]).filter(n=>memberPages[n]);
    const links=members.map(n=>'<a class="pub-member-link" href="person-'+memberPages[n]+'.html">'+esc(n)+'</a>').join(' ');
    const url=safeUrl(d.url),source=safeUrl(d.source);
    const linkLabel=d.status==='已撤稿'?'查看撤稿原文 ↗':d.linkKind==='original'?'查看原文 ↗':'查看来源记录 ↗';
    return '<article class="pub-result pub-result-theme-'+(t>0?t:0)+'"><div class="pub-result-top"><span class="pub-type-tag">'+esc(d.status||d.type||'科研论文')+'</span><span class="pub-result-index">'+String(i+1).padStart(2,'0')+'<small> / RECORD</small></span></div>'+
      '<div class="pub-result-body"><div class="pub-result-theme"><span aria-hidden="true"></span>'+esc(d.theme||'其他研究')+'</div><h3>'+esc(d.title)+'</h3>'+
      '<p class="pub-citation-authors">'+esc(short||'作者见校方书目')+'</p><div class="pub-result-meta"><strong>'+esc(d.year||'年份待核')+'</strong><span>'+esc(d.journal||'来源信息见原始记录')+'</span></div></div>'+
      '<details><summary>查看详情 <span aria-hidden="true" class="pub-plus">+</span></summary><dl><dt>作者</dt><dd>'+esc(authors.join('; ')||'见校方书目')+'</dd>'+
      '<dt>团队成员</dt><dd>'+links+'</dd><dt>来源</dt><dd>'+esc(d.journal||'见校方书目')+'</dd>'+
      (d.doi?'<dt>DOI</dt><dd>'+esc(d.doi)+'</dd>':'')+'</dl><div class="pub-record-links">'+
      (url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+linkLabel+'</a>':'')+
      (source&&source!==url?'<a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">资料来源 ↗</a>':'')+(safeUrl(d.notice)?'<a href="'+esc(safeUrl(d.notice))+'" target="_blank" rel="noopener noreferrer">撤稿公告 ↗</a>':'')+'</div></details></article>';
  }
  function button(label,dest,disabled,current){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;if(current)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=dest;render();results.scrollIntoView({block:'start',behavior:'auto'})});return b}
  function render(){
    const f=new FormData(form);
    document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===f.get('theme'))));
    guide.querySelectorAll('[data-year]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.year===form.elements.year.value)));
    const filtered=query(),pages=Math.max(1,Math.ceil(filtered.length/perPage));page=Math.min(page,pages);
    const start=(page-1)*perPage;
    count.textContent=filtered.length?'共 '+filtered.length+' 条 · '+(start+1)+'–'+Math.min(start+perPage,filtered.length)+' 条':'暂无匹配成果';
    results.innerHTML=filtered.length?filtered.slice(start,start+perPage).map((d,i)=>card(d,start+i)).join(''):'<div class="pub-empty"><h3>没有匹配的成果</h3><p>试试清除关键词或修改筛选条件。</p></div>';
    pagination.replaceChildren();
    if(pages>1){pagination.append(button('上一页',page-1,page===1,false));
      const shown=new Set([1,pages,page-1,page,page+1].filter(n=>n>=1&&n<=pages));
      let last=0;[...shown].sort((a,b)=>a-b).forEach(n=>{if(last&&n-last>1){const s=document.createElement('span');s.textContent='…';pagination.append(s)}pagination.append(button(String(n),n,false,n===page));last=n});
      pagination.append(button('下一页',page+1,page===pages,false));}
  }
  function refresh(){page=1;render()}
  document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{const r=[...form.querySelectorAll('[name="theme"]')].find(x=>x.value===b.dataset.theme);if(r){r.checked=true;refresh()}}));
  form.addEventListener('change',refresh);form.addEventListener('submit',e=>e.preventDefault());search.addEventListener('input',refresh);order.addEventListener('change',refresh);
  document.querySelector('.pub-reset').addEventListener('click',()=>{form.reset();search.value='';order.value='new';refresh()});
  filterToggle.addEventListener('click',()=>{const open=panel.classList.toggle('is-open');filterToggle.setAttribute('aria-expanded',String(open));filterToggle.querySelector('span').textContent=open?'−':'+'});
  const requested=new URLSearchParams(location.search).get('member');if(requested&&[...form.elements.person.options].some(o=>o.value===requested))form.elements.person.value=requested;
  render();
})();
