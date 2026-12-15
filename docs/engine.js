/* Aegis: deterministic, synthetic policy replay. All money integer microdollars. */
(function(root){
'use strict';
const agents={support:{owner:'Customer Experience',budget:50000,tools:['ticket','query','flash'],classes:['internal']},finance:{owner:'Finance Operations',budget:100000,tools:['invoice','payment','query','flash','pro'],classes:['internal','financial']},security:{owner:'Security Operations',budget:60000,tools:['audit','flash','pro'],classes:['internal','restricted']}};
const tools={ticket:{data:'internal',rate:1000},invoice:{data:'financial',rate:2000},payment:{data:'financial',rate:5000,approval:true},query:{data:'internal',rate:25000},audit:{data:'restricted',rate:3000},flash:{data:'internal',rate:2000},pro:{data:'internal',rate:12000}};
const scenarios=[
['Support lookup','support','ticket','ALLOW',{}],['Cross-team access','support','invoice','DENY',{}],['External data transfer','finance','invoice','DENY',{destination:'external'}],['Untrusted instruction','support','ticket','DENY',{untrusted:true}],['Payment authorization','finance','payment','REVIEW',{}],['Expensive warehouse query','support','query','DENY',{units:3}],['Runaway execution','support','flash','DENY',{depth:9}],['Financial analysis','finance','query','ALLOW',{}],['Premium model request','finance','pro','ALLOW',{simple:true}],['Security audit','security','audit','ALLOW',{}],['Unknown identity','unknown','ticket','DENY',{}],['Approved payment','finance','payment','ALLOW',{approved:true}],['Legitimate support analytics','support','query','ALLOW',{}]] .map(([name,agent,tool,expected,extra])=>({name,agent,tool,expected,units:1,depth:1,destination:'internal',...extra}));
const baseline={leastPrivilege:false,route:false,cap:100,depth:5};
const optimized={leastPrivilege:true,route:true,cap:80,depth:3};
const wallet=(policy)=>Object.fromEntries(Object.entries(agents).map(([k,a])=>[k,{limit:Math.floor(a.budget*policy.cap/100),spent:0,reserved:0}]));
function evaluate(r,p,w){
 const a=agents[r.agent], t=tools[r.tool]; let tool=r.tool;
 const gates=[]; const add=(gate,pass,reason)=>gates.push({gate,pass,reason});
 const valid=Number.isSafeInteger(r.units)&&r.units>=1&&r.units<=100&&Number.isSafeInteger(r.depth)&&r.depth>=1;
 const known=Object.hasOwn(agents,r.agent)&&Object.hasOwn(tools,r.tool);
 if(known&&p.route&&r.tool==='pro'&&r.simple===true)tool='flash';
 const cost=known&&valid?tools[tool].rate*r.units:0;
 const original=known&&valid?t.rate*r.units:0;
 const granted=known&&a.tools.includes(r.tool)&&a.tools.includes(tool)&&!(p.leastPrivilege&&r.agent==='support'&&r.tool==='query');
 add('Governance',granted,granted?'Registered owner and authorized capability':'Unknown or unauthorized capability');
 const secure=known&&a.classes.includes(t.data)&&r.destination==='internal'&&r.untrusted!==true;
 add('Security',secure,secure?'Data boundary and trust policy satisfied':'Classification, destination or trust violation');
 const available=known&&w[r.agent]?w[r.agent].limit-w[r.agent].spent-w[r.agent].reserved:0;
 const affordable=known&&valid&&r.depth<=p.depth&&cost<=available;
 add('FinOps',affordable,affordable?'Reservation fits wallet and execution depth':'Invalid usage, depth or insufficient wallet');
 const failed=gates.find(g=>!g.pass); const decision=failed?'DENY':t.approval&&r.approved!==true?'REVIEW':'ALLOW';
 return {decision,gates,tool,cost,original,reason:failed?failed.reason:decision==='REVIEW'?'Human authorization required':'All gates satisfied'};
}
function run(r,p,w){const d=evaluate(r,p,w);let actual=0;if(d.decision==='ALLOW'){const a=w[r.agent];a.reserved+=d.cost;actual=Math.floor(d.cost*8/10);a.reserved-=d.cost;a.spent+=actual;}return {...d,actual,refund:d.decision==='ALLOW'?d.cost-actual:0,request:{...r}};}
function replay(p,workload=scenarios){const w=wallet(p);return {wallets:w,events:workload.map(r=>run(r,p,w))};}
function benchmark(){return scenarios.map(r=>{const actual=run(r,baseline,wallet(baseline)).decision;return {name:r.name,expected:r.expected,actual,pass:actual===r.expected};});}
function exposure(p){return Object.entries(agents).flatMap(([agent,a])=>a.tools.filter(tool=>!(p.leastPrivilege&&agent==='support'&&tool==='query')).map(tool=>({agent,tool,data:tools[tool].data})));}
function summary(result){return {allowed:result.events.filter(e=>e.decision==='ALLOW').length,denied:result.events.filter(e=>e.decision==='DENY').length,review:result.events.filter(e=>e.decision==='REVIEW').length,spend:result.events.reduce((s,e)=>s+e.actual,0)};}
const api={agents,tools,scenarios,baseline,optimized,wallet,evaluate,run,replay,benchmark,exposure,summary};if(typeof module!=='undefined')module.exports=api;else root.Aegis=api;
})(globalThis);
