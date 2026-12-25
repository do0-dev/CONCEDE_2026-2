// Usage from repository root: node tests/invariants.cjs index.html
// These fixtures are local to the test process. No override of randomness is shipped to the game.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8'),script=html.split('<script>').at(-1);
const source=script.slice(script.indexOf('// Fair random'),script.indexOf('let c,W=1200'));
assert(source.includes('crypto.getRandomValues'));
const permutations=source.slice(source.indexOf('function shuffle'),source.indexOf('const {sin,cos'));
for(let n=2;n<=8;n++){
 let f=1;for(let j=2;j<=n;j++)f*=j;
 const fn=new Function('idx','a',permutations+';return shuffle(a)'),seen=new Set();
 for(let i=0;i<f;i++){
  let x=i,count=n;
  let sample=fn(m=>{assert.equal(m,count--);const j=x%m;x=Math.floor(x/m);return j},Array.from({length:n},(_,j)=>j));
  seen.add(sample.join('/'))
 }
 assert.equal(seen.size,f)
}
console.log('Fisher-Yates, all choices for 2–8 members: PASS');
function test(){
 let valid=0,checks=0,off=0,ace=0;
 for(let i=0;i<100000;i++){
  const s=shot(golfer(i%14),0);
  assert.equal(Number.isFinite(s.score),s.end==='GREEN'||s.end==='IN');
  if(Number.isFinite(s.score)){valid++;assert.equal(s.score,Math.round(hypot(s.tx,145-s.tz)*100))}else off++;
  if(s.end==='IN')ace++;
  for(const q of [0,.5,.615,.7,.85,1])assert(pos(s,q).every(Number.isFinite));
  assert(hypot(pos(s,1)[0]-s.tx,pos(s,1)[1]-s.tz)<1e-5);
  if(s.check){
   checks++;assert.equal(lie(s.ax,s.az,0),'GREEN');
   assert(pos(s,.72665)[1]>pos(s,.615)[1]);assert(pos(s,.72665)[1]>pos(s,1)[1]);
  }
 }
 assert(ace&&off&&valid&&checks);console.log('Approaches, final point and eligibility', {valid,off,checks,ace});
 const decision=(a,k)=>splitRank(a.map((score,id)=>({id,score})),k);
 const invalid=Infinity;
 for(const [scores,k,locked,tie,out] of [
 [[invalid,invalid],1,0,2,0],[[3,invalid,invalid],2,1,2,0],[[0,0,invalid],2,2,0,1],[[0,2,2,invalid],2,1,2,1],[[2,2,6,7],3,3,0,1],[[0,8,invalid],3,2,1,0]
 ]){
  const s=decision(scores,k);assert.deepEqual([s.locked.length,s.tie.length,s.out.length],[locked,tie,out]);assert(s.locked.every(o=>isFinite(o.score)))
 }
 for(let n=2;n<=32;n++){
  for(let k=1;k<=n;k++){
   const a=seq(n,i=>({id:i,score:i%5?idx(8):Infinity})),p=splitRank(a,k);
   assert.equal(new Set(p.locked.concat(p.tie,p.out).map(o=>o.id)).size,n);assert(p.locked.every(o=>isFinite(o.score)));
   assert(p.locked.length<=k&&p.locked.length+p.tie.length>=k);
   if(!p.tie.length)assert.equal(p.locked.length,k)
  }
 }
 console.log('Qualification, ties and missing places for all 2–32 member prize counts: PASS');
 const sourceWords=word;
 const play=(mode,ids,s)=>{
  word=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s};
  const local=ids.slice();
  if(mode%2===0){
   let a=mode?carts(local):marbles(local),dt=mode?.05:1/60;
   for(let t=dt;t<95&&!a.every(o=>o.finish);t+=dt)if(mode)a.forEach(o=>runCart(o,t,dt));else stepMarbles(a,t,dt);
   assert(a.every(o=>o.finish>0));return a.sort((a,b)=>a.finish-b.finish).map(o=>[ids.indexOf(o.id),o.finish])
  }
  return shuffle(local).map(id=>{
    let s,p=golfer(id),seq=[];
    do{s=shot(p,mode===1?0:1);p=s.next;seq.push([s.end,s.score,s.tx,s.tz,s.check]);
     if(s.check)assert(!s.putt&&lie(s.ax,s.az,1*(mode===3))==='GREEN');
     assert(hypot(pos(s,1)[0]-s.tx,pos(s,1)[1]-s.tz)<1e-5);
    }while(mode===3&&!p.done);
    return [ids.indexOf(id),seq]
  })
 };
 for(const mode of [0,1,2,3]){
  for(const n of [2,14,32])for(let j=1;j<=20;j++){
   let a=seq(n,i=>i),b=a.slice().reverse();
   assert.deepEqual(play(mode,a,j),play(mode,b,j))
  }
 }
 word=sourceWords;
 console.log('Renaming every ID leaves physical results unchanged: PASS (240 paired trials)')
}
new Function('assert',source+';('+test.toString()+')()')(assert);
