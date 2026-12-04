// Smoke test: plays the duel in headless Chromium. Run: node tests/smoke.js
const {chromium}=require('playwright');
const path=require('path');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:412,height:800}});
  const errs=[],reqs=[];
  p.on('pageerror',e=>errs.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  p.on('request',r=>{const u=r.url();if(!u.startsWith('file:')&&!u.includes('fonts.g'))reqs.push(u)});
  await p.goto('file://'+path.join(__dirname,'..','index.html'));
  const S=f=>p.evaluate(f);
  async function stroke(pts,steps=4){await p.mouse.move(pts[0][0],pts[0][1]);await p.mouse.down();for(const q of pts.slice(1))await p.mouse.move(q[0],q[1],{steps});await p.mouse.up()}
  const circle=()=>{const c=[];for(let i=0;i<=14;i++){const a=i/14*6.4;c.push([206+Math.cos(a)*70,520+Math.sin(a)*70])}return c};

  ok(await p.isVisible('#title'),'title shows first');
  await p.click('#startBtn');
  await p.waitForFunction(()=>__duel.S.phase==='fight',null,{timeout:6000});
  ok(true,'3-2-1 then the fight starts');
  await S(()=>{__duel.S.p.hp=999});

  await stroke([[206,560],[206,460],[206,360]]);
  ok(await S(()=>__duel.S.cds.spark>0),'flick up casts Spark and starts its cooldown');
  await p.waitForFunction(()=>__duel.S.e.hp<30,null,{timeout:3000});
  ok(true,'Spark hits Prof. Vell');

  await stroke([[120,420],[200,560],[280,420]]);
  await p.waitForFunction(()=>__duel.S.e.st==='frozen',null,{timeout:3000});
  ok(true,'V casts Frost and freezes him');

  await stroke([[80,420],[150,540],[220,420],[290,540]]);
  ok(await S(()=>__duel.S.cds.storm>0),'zigzag casts Storm');

  // perfect parry: wait for a fireball about to land, then circle
  let perfect=false;
  for(let tries=0;tries<12&&!perfect;tries++){
    await p.waitForFunction(()=>__duel.S.shots.some(s=>s.own==='foe'&&s.k!=='curse'&&s.travel-s.t<0.3)&&__duel.S.cds.parry===0,null,{timeout:20000,polling:'raf'});
    await stroke(circle(),1);
    await p.waitForTimeout(700);
    perfect=await S(()=>__duel.S.stats.perfect>0);
  }
  ok(perfect,'a late circle is a perfect parry that sends the spell back');

  await S(()=>{__duel.S.p.hp=10});
  await p.click('#potBtn');
  ok(await p.isVisible('#drink'),'potion opens the drink bar');
  const bx=await (await p.$('#holdBtn')).boundingBox();
  await p.mouse.move(bx.x+20,bx.y+20);await p.mouse.down();await p.waitForTimeout(950);await p.mouse.up();
  const d=await S(()=>({hp:__duel.S.p.hp,pots:__duel.S.pots}));
  ok(d.pots===1&&d.hp>10,'holding drinks one potion and heals');

  await S(()=>{__duel.S.e.hp=1;__duel.S.e.st='idle';__duel.S.e.t=5;__duel.S.cds.spark=0});
  await stroke([[206,560],[206,460],[206,360]]);
  await p.waitForFunction(()=>__duel.S.phase==='end',null,{timeout:3000});
  await p.waitForSelector('#end:not([hidden])',{timeout:3000});
  ok((await p.textContent('#endT'))==='You win','winning shows the end screen');

  ok(errs.length===0,'no page errors '+JSON.stringify(errs));
  ok(reqs.length===0,'no outside requests except fonts '+JSON.stringify(reqs));
  await b.close();
  console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);
})();
