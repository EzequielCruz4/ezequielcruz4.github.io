const assert=require('node:assert/strict');
const {cents,scenario,phaseAt}=require('./demo.js');
assert.equal(cents('0'),0);assert.equal(cents('10.01'),1001);assert.equal(cents('10,1'),1010);assert.equal(cents('100000'),10000000);
for(const input of ['','-1','1.234','100000.01','1e3','1.2.3','foo'])assert.equal(cents(input),null);
assert.deepEqual(scenario(100000,60000,10000,8000),{reserve:78000,cash:22000,available:22000,deficit:0,balances:[0,100000,40000,30000,22000]});
assert.equal(scenario(100000,60000,10000,0).available,30000);
assert.equal(scenario(100000,100000,0,0).available,0);
assert.deepEqual(scenario(100,200,30,5),{reserve:235,cash:-135,available:0,deficit:135,balances:[0,100,-100,-130,-135]});
assert.throws(()=>scenario(-1,0,0,0),RangeError);assert.throws(()=>scenario(1.5,0,0,0),RangeError);
for(const [time,skip,name,remaining] of [[0,false,'Inspirar',4],[3999,false,'Inspirar',1],[4000,false,'Pausa',2],[6000,false,'Expirar',6],[11999,false,'Expirar',1],[12000,false,'Inspirar',4],[4000,true,'Expirar',6],[10000,true,'Inspirar',4]]){
 const phase=phaseAt(time,skip);assert.equal(phase.name,name);assert.equal(phase.remaining,remaining);
}
console.log('PASS: valores em centavos, balanços, déficit e transições da respiração');
