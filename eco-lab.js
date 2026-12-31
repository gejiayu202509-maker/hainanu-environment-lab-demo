(() => {
 'use strict';
 const M=window.EcoModel,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 if(!M)return;
 const characters=[
  {name:'水稻',asset:'rice',story:'雨水可能把田里的多余肥料和遗留薄膜冲进河里。田边种草能减慢水流，回收薄膜能减少塑料从源头进入河流。',
   nutrient:'肥料能帮助水稻生长，但用得过多，雨水可能把多余养分带进河里。田边草带能减慢水流，留住一部分养分。',
   plastic:'留在田里的农用薄膜会逐渐破成小片，可能随雨水进入河流。把用过的薄膜收走，能从源头减少塑料。'},
  {name:'红树',asset:'mangrove',story:'河水流过我的根系，一部分物质会留在湿地，另一部分仍会流向海边。保护红树林有帮助，但上游减量同样重要。',
   nutrient:'红树林湿地能留住一部分养分，但不是无限的过滤器。上游输入太多时，剩余养分仍可能进入海湾。',
   plastic:'漂浮垃圾可能卡在红树根间，也可能被潮水带走。河口拦截能收走部分漂浮垃圾，仍需要上游减少塑料。'},
  {name:'海草',asset:'seagrass',story:'海草需要阳光。河水带来的养分太多时，藻类可能遮住光；塑料也可能滞留在海草床。减少上游污染和清理海岸各有作用。',
   nutrient:'养分太多可能促使藻类繁殖，遮住海草需要的阳光。减少上游肥料流失，有助于减轻海草床的压力。',
   plastic:'塑料碎片可能随河水来到海草床并滞留。清理海岸能减少本地垃圾，但上游持续输入还会带来新的碎片。'}
 ];
 let zone=0,chosen=[],result=null,mode='before';
 const baseline=M.simulate(),list=$('#action-list'),run=$('#run-plan');
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const scrollTo=el=>{el.focus({preventScroll:true});el.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'})};
 const percent=(a,b)=>b?Math.max(0,Math.round((b-a)/b*100)):0;
 function renderMetrics(after){
  const values=after?result[zone]:baseline[zone];
  $('#concentration-zone').textContent=M.zones[zone].name+(result?(after?' · 治理后':' · 治理前'):' · 治理前');
  for(const kind of ['nutrient','plastic']){
   const row=$('[data-metric="'+kind+'"]'),v=values[kind],base=baseline[zone][kind];
   const change=after?v-base:0;
   row.querySelector('.metric-value').textContent=v+' / 100'+(after?'（'+(change>0?'+':'')+change+'）':'');
   const track=row.querySelector('.metric-track');
   track.setAttribute('aria-valuenow',String(v));
   track.querySelector('i').style.width=Math.min(100,v)+'%';
  }
 }
 function renderScene(){
  const c=characters[zone],z=M.zones[zone],after=!!result&&mode==='after';
  all('[data-zone]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.zone===zone)));
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  $('#scene-mode').hidden=!result;
  $('#score-overview').hidden=!result;
  if(result){
   const grade=M.grade(chosen),score=grade.score;
   $('#score-number').textContent=score;
   $('.score-dial').style.setProperty('--score',score+'%');
   $('#score-grade').textContent=score>=85?'成效突出':score>=60?'有明显帮助':'还有改进空间';
   $('#score-summary').textContent='相对于本场景预算内的最佳方案。';
   const labels=grade.best.map(id=>M.actions.find(a=>a.id===id).name).join(' + ');
   $('#best-suggestion').textContent='本场景的高分组合：'+labels+'。你也可以调整方案试试。';
  }

  renderMetrics(after);
  const img=$('#zone-character'),src='assets/eco-character-'+c.asset+'.webp';
  if(img.getAttribute('src')!==src)img.src=src;
  $('#zone-name').textContent=z.name;
  if(!after){$('#zone-explainer').textContent=c.story;return}
  const n=percent(result[zone].nutrient,baseline[zone].nutrient);
  const p=percent(result[zone].plastic,baseline[zone].plastic);
  $('#zone-explainer').textContent=c.story+' '+(n||p?
   '这次方案使这里的多余养分减少约 '+n+'%，塑料垃圾减少约 '+p+'%。':
   '这次方案在这里的指数变化不大，可以换一个地点看看。');
 }
 function renderChoices(){
  const spent=chosen.reduce((n,id)=>n+M.actions.find(a=>a.id===id).cost,0);
  $('#budget-left').textContent=M.budget-spent;
  all('#action-list [data-action]').forEach(b=>{
   const a=M.actions.find(x=>x.id===b.dataset.action),active=chosen.includes(a.id);
   b.setAttribute('aria-pressed',String(active));
   b.disabled=!active&&(chosen.length>=M.maxActions||spent+a.cost>M.budget);
   b.querySelector('.choice-indicator').textContent=active?'✓':'+';
  });
  run.disabled=!chosen.length;$('#clear-plan').disabled=!chosen.length;
  $('#plan-hint').textContent=!chosen.length?'先选一项，就可以看结果。':
   chosen.length===M.maxActions?'已选两项，可再点一次取消。':'还可选一项，或直接查看结果。';
 }
 list.innerHTML=M.actions.map(a=>`<button type="button" class="action-card" data-action="${a.id}" aria-pressed="false">
  <span class="choice-indicator" aria-hidden="true">+</span><span class="action-copy"><strong>${a.name}</strong><span class="action-desc">${a.desc}</span></span>
  <span class="action-meta">${a.place} · ${a.cost} 点</span></button>`).join('');
 list.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
  const id=b.dataset.action;chosen=chosen.includes(id)?chosen.filter(x=>x!==id):[...chosen,id];renderChoices();
 });
 all('[data-zone]').forEach(b=>b.addEventListener('click',()=>{
  zone=+b.dataset.zone;renderScene();
  if(matchMedia('(max-width:950px)').matches){
   const story=$('.zone-story'),r=story.getBoundingClientRect();
   if(r.top>0&&r.bottom>innerHeight)story.scrollIntoView({block:'nearest',behavior:reduced()?'auto':'smooth'});
  }
 }));
 all('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;renderScene()}));
 $('#clear-plan').addEventListener('click',()=>{chosen=[];renderChoices()});
 run.addEventListener('click',()=>{
  if(!chosen.length)return;
  result=M.simulate(chosen);mode='after';zone=2;
  $('.lab-plan').hidden=true;$('#lab-result').hidden=false;
  $('#map-title').textContent='看看水里的变化';
  $('#map-help').textContent='切换治理前后，再点地点查看。';
  $('#result-reasons').innerHTML=chosen.map(id=>`<li>${M.actions.find(a=>a.id===id).why}</li>`).join('');
  $('#real-actions').innerHTML=chosen.map(id=>{const a=M.actions.find(x=>x.id===id);return `<li><strong>${a.name}</strong>：${a.how}</li>`}).join('');
  renderScene();scrollTo($('#score-overview'));
 });
 function backToPlan(reset){
  result=null;mode='before';if(reset){chosen=[];zone=0}
  $('.lab-plan').hidden=false;$('#lab-result').hidden=true;
  $('#map-title').textContent='跟着河流走';$('#map-help').textContent='点选场景中的地点，听植物讲讲这里发生什么。';
  renderChoices();renderScene();scrollTo(reset?$('#map-title'):$('#plan-title'));
 }
 $('#revise-plan').addEventListener('click',()=>backToPlan(false));
 $('#restart-lab').addEventListener('click',()=>backToPlan(true));
 renderChoices();renderScene();
})();
