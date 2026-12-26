// Run from the repository root with node tests/roster.cjs index.html
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const src=html.slice(html.indexOf('const exampleMembers='),html.indexOf('function toast('));
const open=new Function('localStorage','let names=[], logs=[];'+src+';return {names,logs,save}');
const fresh=open({getItem(){return null}}).names;
assert.equal(new Set(fresh).size,13);
assert.equal(fresh.length,13);
assert(!fresh.includes('박진형'));
assert.deepEqual(fresh,[...fresh].sort((a,b)=>a.localeCompare(b,'ko')));
const previous=[...fresh,'박진형'].reverse();
const db={getItem(k){return this[k]},concedeMembers:JSON.stringify(previous),concedeLogs:'[{"round":1}]'};
const migrated=open(db);
assert.deepEqual(migrated.names,fresh);
assert.deepEqual(migrated.logs,[{round:1}]);
migrated.save();
assert.deepEqual(open(db).names,fresh);
assert.deepEqual(JSON.parse(db.concedeLogs),[{round:1}]);
db.concedeMembers=JSON.stringify(previous);
assert.deepEqual(open(db).names,previous);
delete db.concedeRosterEdition;
for(const custom of [previous.slice(1),fresh.slice(0,12),[...previous.slice(0,-1),'대타']]){
 db.concedeMembers=JSON.stringify(custom);
 assert.deepEqual(open(db).names,custom);
}
db.concedeMembers='invalid';
assert.deepEqual(open(db).names,fresh);
assert.deepEqual(open(db).logs,[{round:1}]);
assert.deepEqual(open({getItem(){throw new Error('private mode')}}).names,fresh);
console.log('Default, migration, saved edits, manual re-add, history and storage fallback: PASS');
