/* Fictional enterprise activity; all decisions and balances are computed. */
(function(root){'use strict';
const E=typeof module==='object'&&module.exports?require('./engine.js'):root.Aegis;
function seed(){const wallets=E.wallet(E.baseline),events=[];const base=Date.UTC(2026,11,14,15,0);const order=[0,0,9,1,7,0,8,3,9,2,0,6,0,9,0,1,0,0,9,4];
for(const [i,index] of order.entries()){const r={...E.scenarios[index],recordId:`MOCK-${48001+i}`,timestamp:new Date(base+i*90000).toISOString()};events.push(E.run(r,E.baseline,wallets));}
return {wallets,events,pending:{...events.at(-1).request}};}
const api={seed};if(typeof module==='object'&&module.exports)module.exports=api;else root.AegisDemo=api;
})(typeof globalThis!=='undefined'?globalThis:this);
