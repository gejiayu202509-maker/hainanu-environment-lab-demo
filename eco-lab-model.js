/* Teaching model only: unitless illustrative loads, not field measurements. */
(function(root){
 'use strict';
 const zones=[
  {name:'上游农田',plain:'下雨时，田里的多余肥料和遗落的塑料可能被冲进河里。'},
  {name:'河口红树林',plain:'河水来到红树林。这里能留住一部分物质，但污染仍可能继续流向海边。'},
  {name:'近岸海草床',plain:'河水进入近岸。这里既受上游来水影响，也会受到海岸本地垃圾的影响。'}
 ];
 const actions=[
  {id:'buffer',name:'农田种草带',cost:3,place:'上游农田',desc:'在田边种草，减少雨水带走的多余养分。',effect:{nutrient:[.62,1,1]},why:'草带减缓地表径流，减少从农田进入河流的养分。',how:'与种植者商量，在田边合适的位置保留植被缓冲带，并按作物需要合理施肥。'},
  {id:'film',name:'回收农用薄膜',cost:2,place:'上游农田',desc:'把用过的薄膜收走，减少塑料进入水里。',effect:{plastic:[.48,1,1]},why:'先收走薄膜，能减少从上游进入河流的塑料。',how:'收集用过的地膜，按当地回收要求交给回收点，不要随意丢弃或焚烧。'},
  {id:'mangrove',name:'修复红树林',cost:4,place:'河口红树林',desc:'让恢复后的红树林帮助留住部分污染物。',effect:{passN:[.70,1],passP:[.85,1]},why:'在这个简化情景中，恢复后的红树林让较少污染继续向下游移动。',how:'先请专业人员评估潮汐、地形和现有植被，再制定修复方案，不要自行到滩涂种树。'},
  {id:'trap',name:'河口拦截垃圾',cost:3,place:'河口红树林',desc:'在河口收集漂浮垃圾，减少流向海岸的塑料。',effect:{passP:[.67,1]},why:'河口拦截能减少继续漂向海岸的塑料，但不能代替上游减量。',how:'向当地水务或管理部门反馈漂浮垃圾位置，由专业人员评估拦截和清运方式。'},
  {id:'shore',name:'清理海岸垃圾',cost:2,place:'近岸海草床',desc:'清走海岸本地垃圾，帮助保护海草床周边。',effect:{plastic:[1,1,.25]},why:'清理减少海岸本地的塑料；如果上游仍有输入，垃圾还可能再次出现。',how:'在安全开放的海岸捡拾普通垃圾并分类交运；遇到尖锐或不明物品，通知管理人员处理。'}
 ];
 function simulate(ids=[]){
  const n=[62,12,8],p=[52,22,22],pn=[.78,.70],pp=[.80,.75];
  for(const a of actions.filter(a=>ids.includes(a.id))){
   const e=a.effect;
   for(const [key,arr] of [['nutrient',n],['plastic',p],['passN',pn],['passP',pp]])
    if(e[key])e[key].forEach((v,i)=>arr[i]*=v);
  }
  for(let i=1;i<3;i++){n[i]+=n[i-1]*pn[i-1];p[i]+=p[i-1]*pp[i-1]}
  return zones.map((z,i)=>({nutrient:Math.round(n[i]),plastic:Math.round(p[i])}));
 }
 // Compare each of the six simulated pressures with the same baseline.
 // The best feasible one- or two-action plan is the 100-point reference.
 const budget=6,maxActions=2,base=simulate();
 function impact(ids){
  const next=simulate(ids);
  return next.reduce((sum,z,i)=>sum+['nutrient','plastic'].reduce((n,k)=>
   n+(base[i][k]?(base[i][k]-z[k])/base[i][k]:0),0),0)/6;
 }
 const candidates=[];
 for(let i=0;i<actions.length;i++){
  candidates.push([actions[i].id]);
  for(let j=i+1;j<actions.length;j++)
   if(actions[i].cost+actions[j].cost<=budget)candidates.push([actions[i].id,actions[j].id]);
 }
 const best=candidates.reduce((a,b)=>impact(b)>impact(a)?b:a,[]);
 const bestImpact=impact(best);
 function grade(ids=[]){
  const value=impact(ids),score=bestImpact?Math.min(100,Math.max(0,Math.round(100*value/bestImpact))):0;
  return {score,impact:value,best:[...best],bestImpact};
 }
 const api={zones,actions,simulate,grade,budget,maxActions,level:v=>v<25?'较低':v<50?'中等':'较高'};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.EcoModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
