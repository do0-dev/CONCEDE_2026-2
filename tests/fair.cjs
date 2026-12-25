const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8'),script=html.split('<script>').at(-1),src=script.slice(script.indexOf('// Fair random'),script.indexOf('let c,W=1200'));
assert(src.includes('function stepMarbles'));
const test=(game,runs)=>{
 const ids=seq(14,i=>i), start=ids.map(()=>ids.map(()=>0)), wins=[1,3,7,14].map(()=>ids.map(()=>0)), lane=ids.map(()=>0);
 let ties=0, bad=0,miss=0,shapes={},brakes=0,refs=0;
 for(let i=0;i<runs;i++){
 let a=game===0?marbles(ids):game===2?carts(ids):shuffle(ids).map(id=>({id})); const slots=a.map(o=>o.id);
 slots.forEach((id,s)=>start[id][s]++);
 if(game%2===0){
  let dt=game===0?1/60:.05;
  for(let t=dt;t<100&&!a.every(p=>p.finish);t+=dt){if(game===0)stepMarbles(a,t,dt);else for(const p of a)runCart(p,t,dt)}
  assert(a.every(p=>p.finish>0));a.sort((p,q)=>p.finish-q.finish); lane[slots.indexOf(a[0].id)]++;
 }else{
  function play(roster,round){
   const result=roster.map(({id})=>{
    let s,p=golfer(id);
    do{
     s=shot(p,game===1?0:round%2+1);p=s.next;
     if(game===1){shapes[s.shape]=(shapes[s.shape]||0)+1;if(!['GREEN','IN'].includes(s.end)){miss++;bad+=Number(Number.isFinite(s.score))}}
     if(s.check>0)brakes++;
    }while(game===3&&!p.done);
    return {id,score:s.score}
   });return result
  }
  a=play(a,0)
  for(let j=0;j<wins.length;j++){
   const k=[1,3,7,14][j]; let left=a,locked=[],round=0;
   while(true){
    let p=splitRank(left,k-locked.length);locked.push(...p.locked);
    if(!p.tie.length)break;
    if(++round>120)throw Error('playoff loop');
    ties++;left=play(shuffle(p.tie),round)
   }
   assert.equal(new Set(locked.map(o=>o.id)).size,k);
   locked.forEach(o=>wins[j][o.id]++)
  }
  continue;
 }
 for(let j=0;j<wins.length;j++)for(const p of a.slice(0,[1,3,7,14][j]))wins[j][p.id]++
 }
 const summary=wins.map((a,j)=>{const k=[1,3,7,14][j],p=k/14;assert.equal(a.reduce((x,y)=>x+y,0),k*runs);return {k,minPct:+(100*min(...a)/runs).toFixed(3),maxPct:+(100*max(...a)/runs).toFixed(3),maxZ:k===14?0:+(max(...a.map(x=>abs(x-runs*p)))/sqrt(runs*p*(1-p))).toFixed(3)}});
 console.log(JSON.stringify({game,runs,summary,ties,bad,miss,brakes,shapes,lane,first:wins[0],positions:start}))
};
new Function('assert','game','runs',src+';('+test.toString()+')(game,runs)')(assert,+process.argv[3],+process.argv[4]);
