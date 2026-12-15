const {test}=require('node:test'),assert=require('node:assert/strict'),O=require('../docs/orchestrator.js');
test('normal report grounded in mock records',()=>{const r=O.run({budget:1000000});assert.equal(r.report.creditCents,160000);assert.equal(r.report.downtimeMinutes,129);assert.equal(r.trace.at(-1).decision,'REVIEW')});
test('approval allows release',()=>assert.equal(O.run({budget:1000000,approved:true}).report.externalRelease,true));
test('untrusted external request denied despite approval',()=>assert.equal(O.run({budget:1000000,approved:true,scenario:'injection'}).trace.at(-1).decision,'DENY'));
test('cross access denied and dependencies skip',()=>{const r=O.run({budget:1000000,scenario:'cross-access'});assert.equal(r.trace.find(t=>t.id==='tickets').decision,'DENY');assert.equal(r.report,null)});
test('loop guard',()=>assert.equal(O.run({budget:1000000,scenario:'loop'}).trace.find(t=>t.id==='security').decision,'DENY'));
test('shared budget invariant',()=>{for(let b=0;b<200000;b+=137){const r=O.run({budget:b,approved:true});assert.ok(r.spent<=b);assert.equal(r.reserved,0);assert.equal(r.remaining,b-r.spent)}});
test('settlement conserves reserved money',()=>{for(const t of O.run({budget:1000000,approved:true}).trace)assert.equal(t.reserved,t.settled+t.released)});
test('hybrid costs less for same completed tasks',()=>{const a=O.run({budget:1000000,approved:true}),b=O.run({budget:1000000,approved:true,strategy:'carbon'});assert.ok(a.spent<b.spent);assert.equal(a.trace.filter(t=>t.decision==='ALLOW').length,b.trace.filter(t=>t.decision==='ALLOW').length)});
