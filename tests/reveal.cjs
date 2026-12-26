// Regression test for the broadcast overlay. Run with Playwright and Chromium.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:810}});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const file=path.resolve(process.argv[2]||'index.html');
  await p.route('https://local.test/**',route=>{
   const url=new URL(route.request().url());
   if(url.pathname==='/')return route.fulfill({path:file});
   if(/^\/assets\/[a-zA-Z0-9]+\.(woff|mp3|webp)$/.test(url.pathname))
    return route.fulfill({path:path.join(path.dirname(file),url.pathname)});
   return route.abort();
  });
  await p.goto('https://local.test/');
  await p.click('.enter');await p.click('.text');await p.click('#cont');
  await p.click('.game:nth-child(2)');await p.click('.modal .main');
  await p.evaluate(async()=>{
   update=()=>{};
   await Promise.all([document.fonts.ready,images.ridge.decode()]);
   window.texts=[];
   const paint=c.fillText.bind(c);
   c.fillText=(str,...args)=>{texts.push(String(str));paint(str,...args)};
  });
  const shapes=['페이드','드로우','스트레이트','슬라이스','훅','탑볼','뒷땅','IN','check'];
  for(const wanted of shapes){
   const stats=await p.evaluate(wanted=>{
    const fail=message=>{throw Error(wanted+' / '+message)};
    const g=G;
    let s;
    for(let i=0;i<100000;i++){
     const candidate=shot(golfer(g.current.id),0);
     if(wanted==='IN'?candidate.end==='IN':wanted==='check'?candidate.check>1.5:candidate.shape===wanted){s=candidate;break}
    }
    if(!s)fail('no sample');
    const opening=()=>{
     const bytes=c.getImageData(0,0,c.canvas.width,c.canvas.height).data;
     if(!window.tee)window.tee=bytes;
     if(!bytes.every((v,i)=>v===tee[i]))fail('opening frame depends on shot');
    };
    // Keep the same member and reuse a clean round for every fixture.
    g.records=[];g.phase='shot';g.current=s;g.hit=g.splashed=false;g.t=0;g.replaying=false;
    g.duration=s.check||s.dist<2?7.35:s.dist>24?4.05:5.7;
    nearBoard();controls();
    const hidden=()=>{
     if(g.phase!=='shot'||texts.some(t=>/스트레이트|페이드|드로우|슬라이스|훅|탑볼|뒷땅|홀인원|온 그린|미기록|그린 밖/.test(t)))fail('premature result '+texts.join('/'));
     if(document.querySelector('#ranks .active .record').textContent!=='—')fail('standing revealed');
    };
    function frames(){
     for(const t of [0,.48,.99,1.15,.99+.32*g.duration,.99+.61*g.duration,.99+.82*g.duration,.99+.99*g.duration,.99+g.duration,.99+g.duration+.12]){
      texts.length=0;frameNearest(t-g.t);hidden();
      if(t===.48)opening()
     }
     texts.length=0;frameNearest(.1);
     if(g.phase!=='wait'||texts.filter(t=>t===s.shape).length!==1||g.records.length!==1)fail('results panel');
    }
    frames();
    const snapshot=JSON.stringify([g.current,g.records,g.queue]);
    texts.length=0;replayShot();hidden();
    showRanks();if(dlg.querySelector('.rank'))fail('standings dialog');dlg.close();
    frames();
    if(snapshot!==JSON.stringify([g.current,g.records,g.queue]))fail('replay changed result');
    return s.end;
   },wanted);
   console.log(wanted,stats,'PASS')
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
