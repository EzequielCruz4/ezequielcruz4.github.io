const assert = require('node:assert/strict');
const {normalizeEvents} = require('../assets/prisma-activity-v1.js');
const events = [
 {id:'a', public:true,type:'PushEvent',repo:{name:'EzequielCruz4/PokedexMAUI'},created_at:'2026-12-29T10:00:00Z'},
 {id:'b', public:false,type:'PushEvent',repo:{name:'EzequielCruz4/Cruix'},created_at:'2026-12-29T11:00:00Z'},
 {id:'c', public:true,type:'PushEvent',repo:{name:'x/<script>'},created_at:'2026-12-28T10:00:00Z'},
 {id:'d', public:true,type:'WatchEvent',repo:{name:'a/b'},created_at:'2026-12-28T10:00:00Z'},
 {id:'e', public:true,type:'PushEvent',repo:{name:'a/b'},created_at:'not a date'},
 {id:'f', public:true,type:'PullRequestEvent',repo:{name:'isacGhilardi/Social-Anxiety'},created_at:'2026-12-28T09:00:00Z',payload:{action:'opened'}}
];
const rows = normalizeEvents(events);
assert.deepEqual(rows.map(r=>r.repo),['EzequielCruz4/PokedexMAUI','isacGhilardi/Social-Anxiety']);
assert.equal(rows[0].url,'https://github.com/EzequielCruz4/PokedexMAUI');
assert.deepEqual(normalizeEvents(null),[]);
assert.equal(normalizeEvents(Array.from({length:20},(_,i)=>({...events[0],id:String(i)}))).length,6);
console.log('Passou: apenas eventos públicos, tipos conhecidos, URLs e datas válidas; limite de 6.');
