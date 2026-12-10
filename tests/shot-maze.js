// usage: NODE_PATH=$(npm root -g) node tests/shot-maze.js [out dir, default docs/review]
// pictures of the Year 1 maze draft (docs/review/maze-y1.html): the whole map, what you see at the start, a 360 px phone, the candle walk (maze-y1-walk1 to 5), and the Tame draft (docs/review/tame.html, tame1 to 5).
// Local files are served to the page through a route, so no server is needed.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),out=process.argv[2]||path.join(ROOT,'docs/review');
const TYPES={'.html':'text/html','.png':'image/png','.woff2':'font/woff2','.js':'text/javascript'};
(async()=>{const b=await chromium.launch();const errs=[];
  const open=async(vp,dsf,page)=>{const p=await b.newPage({viewport:vp,deviceScaleFactor:dsf});p.on('pageerror',e=>errs.push(String(e)));
    await p.route('http://maze.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));
      if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:TYPES[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
    await p.goto('http://maze.local/docs/review/'+(page||'maze-y1.html'));await p.waitForTimeout(1800);return p};
  const b_open=(o,page)=>o({width:360,height:740},2,page);
  const p=await open({width:900,height:900},2);
  await (await p.$('#cv')).screenshot({path:out+'/maze-y1.png'});
  await p.click('#vStart');await p.waitForTimeout(400);await (await p.$('#cv')).screenshot({path:out+'/maze-y1-start.png'});
  const q=await open({width:360,height:740},2);await q.mouse.click(180,470);await q.waitForTimeout(300);await q.screenshot({path:out+'/maze-y1-phone.png'});
  // the candle walk on the phone: the start, a dark room with Light, half way, and the candle out
  await q.click('#vWalk');await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk1.png'});
  const G=async ids=>{for(const id of ids){await q.evaluate(i=>__maze.go(i),id);await q.waitForTimeout(60)}};
  await G(['hall','duel','spell','library']);await q.evaluate(()=>__maze.pick('nook'));await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk2.png'});
  await q.click('#ltBtn');await q.waitForTimeout(300);
  await G(['practice','yard','ecorr']);await q.evaluate(()=>__maze.pick('store'));await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk3.png'});
  await G(['store','deep','seal']);await q.evaluate(()=>__maze.pick('boss'));await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk4.png'});
  const r=await open({width:360,height:740},2);await r.click('#vWalk');await r.click('#vFit');await r.waitForTimeout(300);
  const H=async ids=>{for(const id of ids){await r.evaluate(i=>__maze.go(i),id);await r.waitForTimeout(40)}};
  await H(['hall','duel','dorm','duel','spell','trophy','spell','library','nook','library','practice','edge','thick2','thick1','bramble','clearing','bramble','thick1','thick2','drain','thick2','edge','practice','yard','green','yard','ecorr','stairs','wine','store','ecorr','yard','hall','gate','hall','yard']);
  await r.waitForTimeout(500);await r.screenshot({path:out+'/maze-y1-walk5.png'});
  console.log(JSON.stringify(await r.evaluate(()=>{const w=__maze.walk();return {at:w.at,candle:w.candle,over:w.over,seals:w.seals,fights:w.fights}})));
  // the Tame draft on the phone (second draft, wand away): the treat, creeping closer while it eats, caught moving, its greeting, tamed
  const t=await b_open(open,'tame.html');await t.evaluate(()=>{__tame.setRnd(()=>0);__tame.meet('rat')});await t.waitForTimeout(300);await t.screenshot({path:out+'/tame1.png'});
  await t.evaluate(()=>{__tame.treat('ironbark');__tame.S.close=.45;__tame.hold(true)});await t.waitForTimeout(500);await t.screenshot({path:out+'/tame2.png'});
  await t.waitForTimeout(2200);await t.screenshot({path:out+'/tame3.png'});
  await t.evaluate(()=>{const S=__tame.S;S.look='eat';S.lt=9;S.close=.99;__tame.hold(true)});await t.waitForTimeout(1500);await t.screenshot({path:out+'/tame4.png'});
  await t.evaluate(()=>{const S=__tame.S;for(let i=0;i<9&&S.ph==='greet';i++){__tame.tick(1);if(S.cue)__tame.swipe(S.cue.dir)}__tame.cast()});await t.waitForTimeout(700);await t.screenshot({path:out+'/tame5.png'});
  console.log(JSON.stringify(await t.evaluate(()=>({ph:__tame.S.ph,nerves:__tame.S.nerves}))));
  console.log(errs.join('\n')||'no errors');await b.close()})();
