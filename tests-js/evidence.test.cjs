const test=require('node:test'),assert=require('node:assert/strict'),F=require('../docs/evidence.js'),E=require('../docs/engine.js');
test('published Carbon rate arithmetic',()=>assert.equal(F.cost('carbon',4000,1000),36000));
test('published Neon rate arithmetic',()=>assert.equal(F.cost('neon',4000,1000),27000));
test('published Hydrogen rate arithmetic',()=>assert.equal(F.cost('hydrogen',4000,1000),13500));
test('budget prevents overspend',()=>{const r=F.replay({});assert.equal(r.allowed,61);assert.equal(r.settled,4941000);assert.ok(r.settled<=r.budget);});
test('unbounded execution rejected',()=>assert.equal(F.replay({steps:9}).allowed,0));
test('routing and blocked demand separate',()=>{const r=F.replay({});assert.equal(r.baseline-r.settled,r.routingDifference+r.blockedDemand);});
test('reject unsupported inputs',()=>{assert.throws(()=>F.cost('carbon',200001,0));assert.throws(()=>F.replay({calls:-1}));});
test('public case abstractions evaluated',()=>{const r=F.caseReplay(E);assert.equal(r.length,5);assert.ok(r.every(x=>x.decision==='DENY'));});
test('zero cost workflow can execute',()=>assert.equal(F.replay({input:0,output:0,budgetCents:0}).allowed,1000));

test('published Argon rate arithmetic',()=>assert.equal(F.cost('argon',4000,1000),36000));
test('Argon routes to Neon',()=>assert.equal(F.replay({model:'argon'}).selected,'neon'));
test('Neon routes to Hydrogen',()=>assert.equal(F.replay({model:'neon'}).selected,'hydrogen'));
test('routing disabled retains selected model',()=>assert.equal(F.replay({model:'carbon',route:false}).selected,'carbon'));
