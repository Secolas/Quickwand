// usage: NODE_PATH=$(npm root -g) node tests/shot-maze.js [out dir, default docs/review]
// pictures of the Year 1 maze draft (docs/review/maze-y1.html): the whole map, what you see at the start, a 360 px phone, the candle walk (maze-y1-walk1 to 5, -class, -cast), the year cards (maze-years.png), and the Tame draft (docs/review/tame.html, tame1 to 7).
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
  // the Year 2 sheet: the whole map, and on a 360 px phone
  const p2=await open({width:1200,height:900},2,'maze-y1.html?y=2');await (await p2.$('#cv')).screenshot({path:out+'/maze-y2.png'});
  const q2=await open({width:360,height:740},2,'maze-y1.html?y=2');await q2.screenshot({path:out+'/maze-y2-phone.png'});
  const q=await open({width:360,height:740},2);await q.mouse.click(180,470);await q.waitForTimeout(300);await q.screenshot({path:out+'/maze-y1-phone.png'});
  // the candle walk on the phone: the card that opens the year, a dark room and Light drawn on it, half way, the Sealed Door, and the candle out
  await q.click('#vWalk');await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk1.png'});await q.click('#yrGo');await q.waitForTimeout(300);
  const G=async ids=>{for(const id of ids){await q.evaluate(i=>__maze.go(i),id);await q.waitForTimeout(60)}};
  await G(['hall','duel','spell']);await q.waitForTimeout(300);await q.screenshot({path:out+'/maze-y1-class.png'});await q.evaluate(()=>__maze.buy('light'));
  await G(['library']);await q.evaluate(()=>__maze.pick('nook'));await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk2.png'});
  // Light is drawn: the lamp post, with the mouse along the guide
  await q.click('#ltBtn');await q.waitForTimeout(300);const L=await q.evaluate(()=>__maze.guide('light'));
  await q.mouse.move(L[0].x,L[0].y);await q.mouse.down();for(let i=1;i<22;i++)await q.mouse.move(L[i].x,L[i].y);await q.waitForTimeout(100);await q.screenshot({path:out+'/maze-y1-cast.png'});
  for(let i=22;i<L.length;i++)await q.mouse.move(L[i].x,L[i].y);await q.mouse.up();await q.waitForTimeout(300);
  await G(['practice','yard','ecorr']);await q.evaluate(()=>__maze.pick('store'));await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk3.png'});
  await G(['store','deep','seal']);await q.evaluate(()=>__maze.pick('boss'));await q.waitForTimeout(500);await q.screenshot({path:out+'/maze-y1-walk4.png'});
  console.log(JSON.stringify(await q.evaluate(()=>{const w=__maze.walk();return {rec:__maze.rec(),lit:w.lit,light:w.light,kp:w.kp,seals:w.seals,candle:w.candle}})));
  // a long year in Tide Hall, fitted to the screen: every knowledge duel, Lift bought and drawn at the Trophy Room, the forest, until the candle is out
  const r=await open({width:360,height:740},2);await r.click('#vWalk');await r.evaluate(()=>{__maze.setHall('tide');__maze.begin()});await r.click('#vFit');await r.waitForTimeout(300);
  const H=async ids=>{for(const id of ids){await r.evaluate(i=>__maze.go(i),id);await r.waitForTimeout(40)}};
  await H(['hall','kitchen','dormT','kitchen','hall','duel','spell']);await r.evaluate(()=>__maze.buy('light'));await H(['library','nook','library','practice']);await r.evaluate(()=>__maze.spar());
  await H(['yard','ecorr','yard','spell']);await r.evaluate(()=>{__maze.buy('lift');__maze.cast('lift','trophy');__maze.stroke(__maze.guide('lift'))});
  await H(['trophy','spell','library','practice','edge','thick2','thick1','bramble','clearing','bramble','thick1','thick2','edge','practice','yard','green','yard','ecorr','stairs','wine','store','ecorr','yard','hall','gate','dormH','gate','hall','yard','hall','gate','hall']);
  await r.waitForTimeout(500);await r.screenshot({path:out+'/maze-y1-walk5.png'});
  console.log(JSON.stringify(await r.evaluate(()=>{const w=__maze.walk();return {at:w.at,candle:w.candle,over:w.over,seals:w.seals,fights:w.fights,kp:w.kp,lift:w.lift,open:w.open}})));
  // what is new each year: the seven cards
  const y=await open({width:460,height:900},2);await y.click('#vYears');await y.waitForTimeout(300);const yh=await y.evaluate(()=>{const e=document.getElementById('years');e.style.flex='none';e.style.overflow='visible';document.body.style.height='auto';return document.documentElement.scrollHeight});
  await y.setViewportSize({width:460,height:Math.min(yh,6000)});await y.waitForTimeout(200);await (await y.$('#years')).screenshot({path:out+'/maze-years.png'});
  // the Tame draft on the phone (draft 6): luck after the fight, food dragged to the floor, Lift while it sniffs, the lure round the
  // barrels into the trap circle, its greeting, the Tame stroke, the token wobbling, tamed
  const t=await b_open(open,'tame.html');await t.waitForFunction(()=>__tame.rec);await t.evaluate(()=>{__tame.setRnd(()=>0);__tame.meet('rat')});await t.waitForTimeout(300);await t.screenshot({path:out+'/tame1.png'});
  await t.click('#acts button');await t.waitForTimeout(200);const ib=await (await t.$('#slots button[data-m="ironbark"]')).boundingBox();
  await t.mouse.move(ib.x+ib.width/2,ib.y+20);await t.mouse.down();await t.mouse.move(200,330,{steps:6});await t.waitForTimeout(150);await t.screenshot({path:out+'/tame2.png'});await t.mouse.up();
  const sb=await (await t.$('#stage')).boundingBox(),LG=await t.evaluate(()=>({g:__tame.loopAt(),L:__tame.LOOP})),LP=i=>[sb.x+LG.g.x+LG.L[i][0]*LG.g.R,sb.y+LG.g.y+LG.L[i][1]*LG.g.R];
  await t.waitForFunction(()=>__tame.sniffing(),null,{timeout:8000});await t.waitForTimeout(400);await t.mouse.move(...LP(0));await t.mouse.down();for(let i=1;i<=48;i++)await t.mouse.move(...LP(i));await t.screenshot({path:out+'/tame3.png'});await t.mouse.up();
  // the lure, driven in the page: round the barrel on the right, slowly, freezing when it looks up
  {const p=t.evaluate(wp=>new Promise(res=>{const T=__tame,S=T.S,G=T.G;T.grab(true,100,100);let i=0,tx=S.fx,tz=S.fz;
    const iv=setInterval(()=>{if(S.ph!=='lure'){clearInterval(iv);res();return}const g=Math.hypot((S.fx-S.cx)*.6,S.fz-S.cz);if(S.look!=='calm'||g>.24)return;
      const w=wp[Math.min(i,wp.length-1)],dx=w[0]-tx,dz=w[1]-tz,d=Math.hypot(dx*.6,dz);if(d<.01){i++;return}tx+=dx/d*Math.min(d,.006);tz+=dz/d*Math.min(d,.006);
      const gb=S.grab;T.moveFood(gb.x+(tx-gb.fx)*G.W*.38*(.55+.45*tz),gb.y+(tz-gb.fz)*(G.bot-G.hz-30))},30)}),[[.45,.46],[.45,.78],[0,.97]]);
    await t.waitForTimeout(5000);await t.screenshot({path:out+'/tame4.png'});await p}
  await t.evaluate(()=>{const S=__tame.S;for(let i=0;i<60&&S.ph==='greet';i++){if(S.cue)__tame.swipe(S.cue.dir);else __tame.tick(.2)}});await t.waitForTimeout(300);
  const C=await t.evaluate(()=>__tame.CLOVER),CG=await t.evaluate(()=>__tame.cloverAt()),P=i=>[sb.x+CG.x+C[i][0]*CG.R,sb.y+CG.y+C[i][1]*CG.R];
  await t.mouse.move(...P(0));await t.mouse.down();for(let i=1;i<=60;i++)await t.mouse.move(...P(i));await t.screenshot({path:out+'/tame5.png'});for(let i=61;i<=96;i++)await t.mouse.move(...P(i));await t.mouse.up();
  await t.waitForTimeout(2200);await t.screenshot({path:out+'/tame6.png'});await t.waitForTimeout(3500);await t.screenshot({path:out+'/tame7.png'});
  console.log(JSON.stringify(await t.evaluate(()=>({ph:__tame.S.ph,read:__tame.S.read,rec:__tame.rec}))));
  console.log(errs.join('\n')||'no errors');await b.close()})();
