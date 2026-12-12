// Smoke test: plays a run in headless Chromium. Run: node tests/smoke.js
const {chromium}=require('playwright');
const path=require('path');
const URL='file://'+path.join(__dirname,'..','index.html')+'?noload';   // ?noload: spells start a duel ready, as every older check expects; the first load has its own checks (search "first load")
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  const b=await chromium.launch({args:['--allow-file-access-from-files']});   // lets the map's ink reveal read its canvas over file://
  const errs=[],reqs=[];
  const watch=p=>{p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    p.on('request',r=>{const u=r.url();if(!u.startsWith('file:')&&!u.includes('fonts.g'))reqs.push(u)})};
  const ctx=await b.newContext({viewport:{width:412,height:800},reducedMotion:'reduce'});
  const p=await ctx.newPage();watch(p);await p.goto(URL);await p.evaluate(()=>{__qw.META.tutDone=1;__qw.META.kp=99;__qw.META.recipes=['sleep','fire','quick','bark'];__qw.META.studied=['sleep','fire','quick','bark'];__qw.setRoll(0.3)});   // fixed luck: a student drops its ingredient, nothing rare
  const E=(f,a)=>p.evaluate(f,a);
  const scr=name=>p.waitForFunction(n=>__qw.screen===n,name,{timeout:8000});
  async function stroke(pts,steps=3){await p.mouse.move(pts[0][0],pts[0][1]);await p.mouse.down();for(const q of pts.slice(1))await p.mouse.move(q[0],q[1],{steps});await p.mouse.up()}
  const shape=async(id,box={x:106,y:420,s:200},steps=3)=>{const pts=await p.evaluate(i=>__qw.shapePts(i),id);await stroke(pts.map(q=>[box.x+q[0]*box.s,box.y+q[1]*box.s]),steps)};
  const fight=()=>p.waitForFunction(()=>__qw.screen==='duel'&&__qw.S.phase==='fight',null,{timeout:16000});   // entrances add up to 4.5 s to the countdown
  // Spell class practice: a duel with the practice dummy; cast the spell 3 times, each takes 1 of its 3 health
  const practise=async(steps=3)=>{await fight();const id=await E(()=>__qw.S.practice.id),kind=await E(()=>__qw.S.practice.kind),hp=[];
    for(let i=0;i<3;i++){await E(()=>{for(const k in __qw.S.cds)__qw.S.cds[k]=0});
      if(kind==='block')await p.waitForFunction(()=>__qw.S.shots.some(q=>q.own==='foe'&&q.t/q.travel>0.15),null,{timeout:8000,polling:'raf'});
      if(kind==='undo')await p.waitForFunction(()=>__qw.S.p.burn>0,null,{timeout:8000,polling:'raf'});
      await shape(await E(i=>__qw.SPELLS[i].shape,id),undefined,steps);
      await p.waitForFunction(n=>!__qw.S.practice||__qw.S.practice.n>n||__qw.S.phase==='end',i,{timeout:5000,polling:'raf'}).catch(()=>{});hp.push(await E(()=>__qw.S.e.hp))}
    return {id,kind,hp:hp.join()}};
  // after a boss: what it drops (ingredients, no chest), then the end screen
  const bossEnd=async()=>{await scr('choice');const r={loot:await p.locator('#chCards [data-kind=loot]').count(),chest:await p.locator('#chCards [data-kind=boon], #chCards [data-kind=wand]').count(),skip:await p.textContent('#chSkip')};
    await skip();await scr('end');return r};
  // a boss is best of 3: win round 1, then round 2 (the dots show both)
  const winBoss=async()=>{await win();await p.waitForFunction(()=>__qw.S.rounds&&__qw.S.rounds.length===1&&__qw.S.phase==='fight',null,{timeout:12000,polling:'raf'});await win()};
  // Take all / Leave it, then past the reward pick that follows a won duel (it has its own checks: search "reward pick")
  const skip=async()=>{await p.click('#chSkip');if(await E(()=>__qw.screen==='choice'&&document.getElementById('chT').textContent==='Pick one'))await p.click('#chSkip')};
  const win=async()=>{await E(()=>{const S=__qw.S;S.e.def.par=0;S.e.def.dodge=0;S.e.hp=1;S.e.st='idle';S.e.t=9;S.shots=[];S.pend=[];for(const k in S.cds)S.cds[k]=0;S.p.sleep=0;S.p.riposte=0});
    const id=await E(()=>__qw.RUN.book.find(k=>__qw.SPELLS[k].dmg>0));await shape(await E(i=>__qw.SPELLS[i].shape,id))};

  ok(await p.isVisible('#title')&&!(await p.isVisible('#contBtn')),'title shows, with no Continue on a fresh start');
  ok(await p.locator('.yr').count()===7&&await p.locator('.yr:disabled').count()===6,'the title shows 7 years, and only Year 1 is open');
  await p.click('#newBtn');await scr('choice');
  const hl=await p.evaluate(()=>({n:document.querySelectorAll('#chCards [data-kind="hall"]').length,t:document.getElementById('chT').textContent,names:[...document.querySelectorAll('#chCards [data-kind="hall"] b')].map(b=>b.textContent).join(),crest:document.querySelectorAll('#chCards .crest').length}));
  ok(hl.n===3&&hl.t==='Pick your hall'&&hl.names==='Lantern Hall,Tide Hall,Thorn Hall'&&hl.crest===3,'a new student first picks a hall, each with its crest '+JSON.stringify(hl));
  await p.click('#chCards [data-kind="hall"]:last-child');await scr('msg');
  ok(await E(()=>__qw.META.hall==='thorn'),'the hall is kept');
  ok((await p.textContent('#msgT'))==='First year','starting a year shows its story');
  await p.click('#msgBtn');await scr('map');
  ok(await E(()=>__qw.RUN.book.join()==='spark,parry'&&__qw.RUN.slots===2),'a first-year starts with Spark and Parry in a spellbook of 2');
  ok((await p.textContent('#mapTitle'))==='Year 1','the map names the year');
  await E(()=>{__qw.RUN.slots=4;__qw.RUN.book=['spark','parry','frost','storm']}); // test only: a full spellbook
  ok(await p.locator('.node.open').count()===1&&await p.locator('.node').count()===12,'the map has 8 steps and one open node');
  // the paper plan, the boxes and the bag
  const pl0=await E(()=>Object.assign(__qw.plan(),{goCol:getComputedStyle(document.querySelector('#mapBox .fp.go i')).backgroundColor,frame:getComputedStyle(document.querySelector('.node.open')).borderTopColor,box:document.getElementById('mapBox').clientWidth}));
  ok(pl0.ready&&pl0.missing.length===0&&pl0.w>=300&&pl0.w<=pl0.box,'the map is a paper plan that fits the screen, with an ink figure for every rival and room '+JSON.stringify(pl0.missing));
  ok(pl0.go>0&&pl0.walked===0&&pl0.goCol==='rgb(23, 18, 13)'&&pl0.frame==='rgb(23, 18, 13)','at the start only the steps you can take show, in black, and the open room has a black frame');
  ok(await p.locator('#potList .bx').count()===3&&await p.locator('#potList .bx.none').count()===2&&await p.locator('#utilList .bx.none').count()===1,'under the map: room for three potions, and a locked box for map spells');
  await p.click('#bookList .bx');ok((await p.textContent('#boxInfo')).startsWith('Spark: 1 damage'),'tapping a box says what it is');
  await p.click('#bagBtn');
  ok(await p.isVisible('#bag')&&await p.locator('#matList .mat').count()===2&&await p.locator('#bagN').isHidden(),'tapping the bag opens it: the two starting ingredients, each in its own box');
  await p.click('#matList .mat[data-m=water]');ok((await p.textContent('#bagInfo'))==='Spring water: Goes into every potion. You have 3.','tapping an ingredient says what it is for');
  await p.click('#bagClose');ok(!(await p.isVisible('#bag')),'the bag closes');
  const amb=await E(()=>Object.keys(__qw.RUN.amb).length);
  ok(amb===1||amb===2,'1 or 2 steps of the run have an ambush');

  await p.click('.node.open');await scr('intro');
  ok((await p.textContent('#inName'))==='Pip Marlow'&&(await p.textContent('#inWand')).includes('hazel wand'),'the first duel is Pip, with his own wand');
  ok(await p.evaluate(()=>/Lantern Hall$/.test(document.getElementById('inRole').textContent)&&!!document.querySelector('#inRole .crest.lantern')),'a rival\'s intro shows their hall and crest');
  await p.click('#inGo');await fight();
  ok(await E(()=>Math.abs(__qw.perfect()-0.368)<0.001),'Thorn Hall: the perfect parry window is 15% longer');
  ok(await p.locator('#slots .slot').count()===4,'the duel shows the spells of the spellbook');
  await E(()=>{__qw.S.p.hp=__qw.S.p.max=999});
  const tell=await E(()=>{const S=__qw.S,keep=[S.e.st,S.e.spell,S.e.t,S.e.windMax];S.e.st='idle';S.e.spell=null;const rest=__qw.tip().y;
    S.e.st='wind';S.e.spell='fire';S.e.windMax=1;S.e.t=0.1;const up=__qw.tip().y;S.e.st='idle';S.e.spell=null;S.e.flick=0.22;const snap=__qw.tip().y;
    S.e.flick=0;[S.e.st,S.e.spell,S.e.t,S.e.windMax]=keep;return {rest,up,snap}});
  ok(tell.up<tell.rest-10&&tell.snap>tell.up+10&&tell.snap<tell.rest-10,'Pip raises his wand while charging and snaps it out toward you at the cast '+JSON.stringify(tell));
  // Pip is the one rival drawn by PixelLab (a test): his clip follows what he is doing
  const pose=await E(()=>{const S=__qw.S,e=S.e,keep=[e.st,e.spell,e.t,e.windMax,e.asleep,e.frozen,e.flash,e.flick,e.hp,S.phase],r={art:__qw.art()};S.salute=null;   // the held salute of the countdown
    e.st='idle';e.spell=null;e.flash=0;e.flick=0;e.anK='';r.idle=__qw.pose()[0];
    e.st='wind';e.spell='fire';e.windMax=1;e.t=1;r.wind=__qw.pose();e.anT-=0.5;r.held=__qw.pose();
    e.st='idle';e.spell=null;e.flick=0.22;r.out=__qw.pose();e.flick=0;e.anK='';
    e.flash=0.18;r.hurt=__qw.pose()[0];e.flash=0;e.anK='';
    e.st='frozen';e.asleep=true;r.sleep=__qw.pose()[0];e.asleep=false;r.ice=__qw.pose();e.st='idle';
    S.phase='end';e.hp=0;r.beaten=__qw.pose()[0];e.hp=5;const hp=S.p.hp;S.p.hp=0;r.cheer=__qw.pose()[0];S.p.hp=hp;
    [e.st,e.spell,e.t,e.windMax,e.asleep,e.frozen,e.flash,e.flick,e.hp,S.phase]=keep;e.anK='';return r});
  ok(pose.art&&pose.idle===0&&pose.wind.join()==='1,0'&&pose.held[0]===1&&pose.held[1]>=4&&pose.held[1]<=5&&pose.out.join()==='1,6'&&pose.hurt===2&&pose.sleep===3&&pose.ice.join()==='0,0'&&pose.beaten===4&&pose.cheer===5,
    'Pip is animated: waits, raises and holds the wand, snaps it out, flinches, sleeps, kneels when beaten, cheers when he wins '+JSON.stringify(pose));
  ok(await E(()=>__qw.arts().length===Object.keys(__qw.FOE_DEFS).length&&Object.keys(__qw.FOE_DEFS).length===23),'every rival has its PixelLab sheet loaded: '+await E(()=>__qw.arts().length));
  // the wolf has its own animation for each attack, and jumps at you for the lunge and the bite
  const wolf=await E(()=>{const S=__qw.S,keep=S.e,st=S.phase;S.e={def:__qw.FOE_DEFS.wolf,hp:9,st:'wind',spell:'lunge',t:1,windMax:1,flash:0,flick:0};const r={};
    for(const k of ['lunge','bite','howl']){S.e.st='wind';S.e.spell=k;S.e.anK='';r[k]=__qw.pose()[0];S.e.st='idle';S.e.spell=null;S.e.flick=0.22;r[k+'Out']=__qw.pose().join();S.e.flick=0;S.e.anK=''}
    S.e=keep;S.phase=st;return r});
  ok(wolf.lunge===6&&wolf.bite===7&&wolf.howl===8&&wolf.lungeOut==='6,6'&&wolf.biteOut==='7,6'&&wolf.howlOut==='8,6','the Moon Wolf winds up and strikes differently for Lunge, Bite and Howl '+JSON.stringify(wolf));
  // every picture that is not a rival: icons, attacks, spell strokes and backdrops, all drawn by PixelLab
  const px=await E(()=>Object.assign(__qw.pix(),{slots:document.querySelectorAll('#slots .slot').length,slotPx:document.querySelectorAll('#slots .slot .duo .px').length,slotSh:document.querySelectorAll('#slots .slot .duo .sh').length,potPx:document.querySelectorAll('#pots .pot .px').length,pots:document.querySelectorAll('#pots .pot').length,
    places:[__qw.place('pip'),__qw.place('troll'),__qw.place('raider',true),__qw.place('vellx',false,true),__qw.place('sorrel')].join()}));
  ok(px.ready&&px.names===71&&px.all.length===0,'the picture sheet is loaded and has every potion, ingredient, wand, treasure, map step and attack '+JSON.stringify(px.all)+' (every spell has its stroke)');
  ok(px.slots>0&&px.slotPx===0&&px.slotSh===px.slots&&px.potPx===px.pots,'each spell button shows its stroke (no spell picture, removed at his request), each potion its bottle');
  const fxs=await E(()=>__qw.fx());
  {const f=fxs,own=['blast','morph','disarm'].map(k=>f.fly[k]);ok(own.join()==='blast_fly,morph_fly,disarm_fly'&&!own.includes(f.fly.ember)&&!f.fly.hollow&&f.hit.disarm==='disarm_hit'&&f.hit.dread==='dread_hit'&&f.hit.hollow==='hollow_hit'&&f.hit.spark!=='block'&&f.stroke.dread==='dreadS'&&f.stroke.hollow==='hollowS',
    'his review of 2026-12-08: Blast, Morph and Disarm fly as their own effects (not Ember\'s fireball), the curses and Disarm hit with their own, Parry blocks with its own, Hollow flies as drawn lines, and the curses show a stroke nobody else can draw '+JSON.stringify({fly:own,hit:[f.hit.disarm,f.hit.dread,f.hit.hollow],st:[f.stroke.dread,f.stroke.hollow]}))}
  ok(fxs.ready&&fxs.names.length===61&&['blink','darktrail','darksmoke','dust','fangs','wrenbird_fly','owl_fly','claw_fly','wind_fly','tail_fly','stone_hit','howl_fly'].every(k=>fxs.names.includes(k))&&fxs.missing.length===0,'the animated effects are loaded: every flying attack and every hit has one '+JSON.stringify(fxs.missing));
  ok(px.bg==='class'&&px.arena.startsWith('class|')&&px.places==='class,cellar,cellar,cellar,class','students duel in the classroom; the troll, an ambush and the boss in the Year 1 cellar '+px.places);
  await p.waitForTimeout(100);const mw=await E(()=>__qw.myWand());
  ok(mw.hudTop>300&&mw.ty<mw.hudTop-60&&mw.tx>206&&mw.tx<412&&mw.by>mw.hudTop,'your own wand shows above the spell buttons, on the right');
  await shape('up');ok(await E(()=>__qw.S.cast>0),'your wand flicks when you cast');ok(await E(()=>__qw.fx().playing.includes('flash')),'a cast flash plays at the wand tip');await p.waitForFunction(()=>__qw.S.e.hp<__qw.S.e.def.hp,null,{timeout:3000});
  ok(await E(()=>__qw.S.parts.some(q=>q.star)&&!__qw.fx().playing.some(k=>/_hit|bolt|smash|slash/.test(k))),'a hit on the rival only twinkles a few sparkles, no big effect');
  ok(true,'flick up casts Spark and it hits');
  await shape('v');await p.waitForFunction(()=>__qw.S.e.st==='frozen',null,{timeout:3000});
  ok(true,'V casts Frost and freezes him');
  await shape('zig');ok(await E(()=>__qw.S.cds.storm>0),'zigzag casts Storm');
  await shape('spiral');ok(await E(()=>__qw.S.said.includes('Not in your spellbook')),'a shape that is not in the spellbook does nothing');
  let perfect=false,why=[];
  const ring=(await p.evaluate(()=>__qw.shapePts('circle'))).map(q=>[136+q[0]*140,450+q[1]*140]);
  for(let i=0;i<12&&!perfect;i++){
    await p.waitForFunction(()=>__qw.S.cds.parry===0&&!__qw.S.p.sleep,null,{timeout:25000,polling:'raf'});
    await p.mouse.move(ring[0][0],ring[0][1]);await p.mouse.down();for(const q of ring.slice(1))await p.mouse.move(q[0],q[1]);
    await p.waitForFunction(()=>__qw.S.shots.some(s=>s.own==='foe'&&s.k!=='curse'&&s.travel-s.t<0.22),null,{timeout:25000,polling:'raf'});
    await p.mouse.up();await p.waitForTimeout(700);
    perfect=await E(()=>__qw.RUN.stats.perfect>0);
    if(!perfect)why.push(await E(()=>__qw.S.said.join('|')));
  }
  if(!perfect)console.log('parry tries:',why.join(' / '));
  ok(perfect,'a late circle is a perfect parry');
  const th1=await E(()=>({n:__qw.S.p.thornN,t:__qw.RUN.stats.thorn||0}));
  await E(()=>{const S=__qw.S;S.p.thornN=2;S.shots=S.shots.filter(s=>s.own!=='foe');S.pend.length=0;S.e.st='idle';S.e.spell=null;S.e.t=1.5;S.fx.length=0;S.shots.push({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false});S.p.shieldAt=S.clock;S.rings=[];window.__rg=0;window.__pf=[];const tk=setInterval(()=>{if((S.rings||[]).length)window.__rg=1;for(const q of S.fx)if(!window.__pf.includes(q.k))window.__pf.push(q.k)},16);setTimeout(()=>clearInterval(tk),380)});await p.waitForTimeout(400);
  {const g=await E(()=>Object.assign(__qw.fx().dome,{rg:window.__rg,up:!!__qw.fx().names.includes('parry_up'),last:__qw.fx().ringLast,pf:window.__pf,looks:__qw.fx().ringLooks.join(),cols:__qw.fx().cols}));
   ok(g.last==='perfect'&&g.pf.includes('parry_perfect')&&!g.pf.includes('block')&&!g.pf.includes('parry_hit')&&g.looks==='parry,perfect,guard','a perfect parry has its own look: the gold circle and the gold starburst, not the plain block '+JSON.stringify({last:g.last,pf:g.pf}));
   ok(g.cols.storm==='#ffd23a'&&g.cols.foeStorm==='#ffd23a'&&g.cols.dread==='#5fd06a','Storm is yellow (the Dread Curse is the green one)');
   ok(g.rg===1&&!g.up&&g.me.y>g.H&&g.me.y-g.me.ry>g.imp.y&&g.me.y-g.me.ry<g.H-60&&g.foe.x-g.foe.rx<g.box.x&&g.foe.y-g.foe.ry<g.box.y&&g.foe.y+g.foe.ry>g.box.y+g.box.h,
     'Parry covers the caster in a circle, with no sprite: yours sits round you at the bottom of the screen (its top just under where spells land), the rival\'s goes round them, and a block makes it ring once '+JSON.stringify({rg:g.rg,me:g.me,imp:g.imp}))}
  const th2=await E(()=>({n:__qw.S.p.thornN,t:__qw.RUN.stats.thorn||0}));
  ok(th1.n===1&&th1.t===0&&th2.n===3&&th2.t===1,'Thorn Hall: every third perfect parry hits the rival back for 1 '+JSON.stringify([th1,th2]));
  // the finisher is put away for now (2026-12-08): no meters, rivals never use one, a star does nothing
  await E(()=>{const S=__qw.S;S.e.st='idle';S.e.t=99;S.shots=[];S.pend=[];S.p.fin=0;S.e.fin=0;S.p.sleep=0});await shape('star');
  ok(await E(()=>{__qw.sim.hud();return !__qw.S.fin&&!document.getElementById('pFin').parentElement.offsetParent&&!document.getElementById('eFinBox').offsetParent&&!__qw.S.e.fin}),'the finisher is off: no meters, and a star does nothing');
  // (turned back on for these checks) the finisher: Disarm, drawn as a star with a full meter; a clash when both meters are full
  await E(()=>__qw.setFin(true));
  await E(()=>{const S=__qw.S;S.e.st='idle';S.e.t=99;S.shots=[];S.pend=[];S.p.fin=50;S.e.fin=0;S.p.sleep=0;S.p.hp=S.p.max=60;S.e.hp=40});
  await E(()=>{__qw.S.p.fin=100});await shape('star');ok(await E(()=>!__qw.S.fin&&__qw.S.p.fin===100&&!document.getElementById('pFin').parentElement.offsetParent),'before Disarm is learned in class there is no finisher meter, and a star does nothing');
  await E(()=>{__qw.META.known.push('disarm');__qw.S.p.fin=50});
  await shape('star');ok(await E(()=>!__qw.S.fin),'the star does nothing while the finisher meter is not full');
  await E(()=>{__qw.S.p.fin=100});const fh=await E(()=>__qw.S.e.hp);await shape('star');
  ok(await E(()=>!!__qw.S.fin&&__qw.S.fin.by==='me'),'a full meter and a star start the finisher, and the duel stops');
  await p.waitForFunction(()=>!__qw.S.fin,null,{timeout:5000});
  const ld=await E(()=>({hp:__qw.S.e.hp,fin:__qw.S.p.fin,st:__qw.S.e.st,ph:__qw.S.phase}));ok(ld.hp===fh-6&&ld.fin===0&&ld.st==='stagger','it lands: 6 damage in Year 1 through anything, the rival is disarmed, the meter empties '+JSON.stringify(ld)+' from '+fh);
  await E(()=>{const S=__qw.S;S.e.st='idle';S.e.t=99;S.e.hp=Math.max(S.e.hp,15);S.p.fin=100;S.e.fin=100;window._r=Math.random;Math.random=()=>0.1});await shape('star');
  await p.waitForFunction(()=>__qw.S.fin&&__qw.S.fin.ph==='clash',null,{timeout:5000});await E(()=>{Math.random=window._r});
  for(let i=0;i<150;i++){if(!(await E(()=>!!__qw.S.fin&&__qw.S.fin.ph==='clash')))break;await p.mouse.click(206,300)}
  await p.waitForFunction(()=>!__qw.S.fin,null,{timeout:5000});
  const cl=await E(()=>({st:__qw.RUN.stats,p:__qw.S.p.fin,e:__qw.S.e.fin}));
  ok(cl.st.clash===1&&cl.st.finHit===2&&cl.p===0&&cl.e===0,'both meters full: the rival answers, the beams clash, fast tapping wins and both meters empty '+JSON.stringify(cl));
  await E(()=>{const S=__qw.S;S.e.st='idle';S.e.t=0;S.p.fin=0;S.e.fin=100});await p.waitForFunction(()=>__qw.S.fin&&__qw.S.fin.by==='foe',null,{timeout:8000});
  const ph0=await E(()=>__qw.S.p.hp);await p.waitForFunction(()=>!__qw.S.fin,null,{timeout:5000});
  ok(await E(h=>__qw.S.p.hp===h-6&&__qw.S.p.zz==='Disarmed',ph0),'a rival with a full meter uses its finisher; with yours empty you can not answer and are disarmed');
  await E(()=>{__qw.S.p.sleep=0;__qw.META.known=__qw.META.known.filter(k=>k!=='disarm');__qw.setFin(false)});
  await E(()=>{__qw.S.p.hp=20;__qw.S.p.max=24});
  await win();await scr('choice');
  ok(await E(()=>__qw.META.kp===101&&__qw.S.kpGot===2)&&(await p.textContent('#chKp'))==='You have101','a win earns knowledge: 1 for a student, +1 for the clash won '+await E(()=>__qw.META.kp));
  ok((await p.textContent('#chT'))==='You pick up'&&await p.locator('#chCards [data-kind=loot]').count()===3&&await p.locator('#chCards [data-kind=spell]').count()===0&&await p.locator('#chCards [data-kind=heart]').count()===0,'a beaten student leaves spring water, knowledge and by luck its ingredient: no spell and no boost to pick');
  ok(await E(()=>__qw.RUN.hp===20&&__qw.RUN.maxHp===24),'no health back after a win: the dorm and potions heal (his rule, 2026-12-09)');
  ok((await p.locator('#chCards [data-kind=loot] b').allTextContents()).join(', ')==='1 spring water, 1 moth wing, 2 knowledge'&&await E(()=>__qw.META.mats.moth===1&&__qw.META.mats.water===4),'Pip drops a moth wing and spring water');
  await skip();await scr('map');
  ok(await E(()=>document.querySelector('#matList [data-m=moth]').getAttribute('aria-label')==='1 moth wing'),'the bag holds your ingredients');
  ok(await E(()=>document.querySelectorAll('#bookList .bk .duo').length===__qw.RUN.book.length&&document.querySelectorAll('#matList .px').length>0),'the spellbook boxes and the ingredients show their pictures');
  const pl1=await E(()=>Object.assign(__qw.plan(),{col:getComputedStyle(document.querySelector('#mapBox .fp:not(.go) i')).backgroundColor,subs:[...document.querySelectorAll('#mapBox .sub')].map(e=>e.textContent)}));
  ok(pl1.walked>0&&pl1.go>0&&pl1.col==='rgb(125, 122, 116)'&&pl1.subs[0]==='Pip, beaten','after a duel the steps you took are grey, and the room says who was beaten '+JSON.stringify(pl1.subs.slice(0,2)));
  const tg=await E(()=>{const box=document.querySelector('#mapBox .mapin'),t=[...box.querySelectorAll('.ntag')].map(e=>({n:e.dataset.name,amb:!!e.dataset.amb,mid:e.classList.contains('mid'),x:e.offsetLeft,y:e.offsetTop,w:e.width,h:e.height})),
    nodes=[...box.querySelectorAll('.node')].map(n=>({x:n.offsetLeft,y:n.offsetTop,w:n.offsetWidth,h:n.offsetHeight})),rows=__qw.RUN.rows,row=__qw.RUN.row,
    nm=k=>__qw.FOE_DEFS[k].short||__qw.FOE_DEFS[k].name.split(' ')[0],
    want=rows.slice(row).flat().filter(n=>n.foe).map(n=>nm(n.foe)).concat(Object.keys(__qw.RUN.amb).filter(r=>!__qw.RUN.ambDone[r]&&+r>=row).map(r=>nm(__qw.RUN.amb[r])));
    const inside=t.every(a=>a.amb||nodes.some(r=>a.x>=r.x&&a.x+a.w<=r.x+r.w&&a.y>=r.y&&a.y+a.h<=r.y+r.h)),apart=t.every((a,i)=>t.every((q,j)=>i>=j||!(a.x<q.x+q.w&&q.x<a.x+a.w&&a.y<q.y+q.h&&q.y<a.y+a.h)));
    return {names:t.map(a=>a.n).sort().join(','),want:want.sort().join(','),inside,apart,troll:t.filter(a=>a.n==='Troll').every(a=>a.mid),amb:t.filter(a=>a.amb).length,subs:[...box.querySelectorAll('.sub')].map(e=>e.textContent)}});
  ok(tg.names===tg.want&&tg.inside&&tg.apart&&tg.troll&&!tg.subs.some(x=>tg.want.split(',').includes(x)),'every rival still to come, ambushers too, has a curved name banner (the troll across its middle), inside its room, none touching '+tg.names+' · '+tg.amb+' in the passage');
  ok(await E(()=>__qw.RUN.rows.flat().filter(n=>n.chest||n.t==='chest').length===0),'Year 1 has no chests, and rivals never drop one');
  ok(await E(()=>__qw.RUN.maxHp===24&&__qw.RUN.hp===20&&__qw.RUN.row===1),'max health is unchanged (no heart reward any more) and the map moves on');

  // going to class is a scene like the welcome: the room, the teacher, what they say (his note, 2026-12-09)
  ok(await E(()=>![...document.querySelectorAll('#mapBox .ntag')].some(t=>/Quill|Sorrel/.test(t.dataset.name))),'the map shows the class rooms with their icons, no teacher figures');
  await E(()=>{__qw.scenes=true});await p.click('.node.open[data-t=spell]');await p.waitForFunction(()=>document.getElementById('boot').classList.contains('talk'),null,{timeout:8000});
  const cs=await E(()=>({who:document.querySelector('#isay .who').textContent,bg:/class\.png$/.test(__qw.bootBg()),scr:__qw.screen}));
  for(let i=0;i<2;i++){await p.click('#isay');await p.click('#isayGo')}
  await scr('choice');ok(cs.who==='Prof. Quill'&&cs.bg&&await E(()=>document.getElementById('boot').hidden&&document.querySelector('#isay .who').textContent==='Headmistress Wren'),'Spell class opens in the classroom with Prof. Quill talking, then the class '+JSON.stringify(cs));
  await E(()=>{__qw.scenes=false});
  ok(await p.locator('#chCards [data-kind=spell]').count()===3&&await p.locator('#chCards [data-kind=fin]').count()===0,'spell class offers the 3 spells of Year 1, Disarm a duel spell now');
  await E(()=>{__qw.META.kp=0;__qw.spellClass()});await scr('choice');
  const sc=await E(()=>[...document.querySelectorAll('#chCards .opt')].map(b=>({k:b.dataset.kind,off:b.disabled,icons:b.querySelectorAll('.kpcost .px').length,cost:(b.querySelector('.kpcost u')||{}).textContent,n:b.querySelector('i').textContent})));
  ok(sc.length===3&&sc.map(c=>c.icons).join()==='1,1,1'&&sc.map(c=>c.cost).join()==='1,1,3'&&sc.every(c=>c.off&&!/knowledge/.test(c.n))&&(await p.textContent('#chKp'))==='You have0'&&!(await p.textContent('#chK')).includes('knowledge')&&await p.locator('#chTop .prof').count()===0,'each new spell shows its price as one knowledge icon and a number; you see how much you have; what you can not pay for is greyed '+JSON.stringify(sc));
  ok(sc.every(c=>/Load time \d+ s$/.test(c.n)&&!/wait|Flick|shape/.test(c.n)),'spell cards give the load time, no stroke words: '+sc.map(c=>c.n).join(' | '));
  await E(()=>{__qw.META.kp=1;__qw.spellClass()});await scr('choice');
  await p.click('#chCards .opt');ok(await E(()=>__qw.META.kp===0),'learning a spell spends its knowledge');await scr('duel');
  const pd=await E(()=>({foe:__qw.S.foe,bg:__qw.S.bg,hp:__qw.S.e.hp,slots:[...document.querySelectorAll('#slots .slot')].map(b=>b.dataset.k).join(),pots:document.querySelectorAll('#pots .pot').length}));
  const pr=await practise(),learn=pr.id;
  ok(pd.foe==='dummy'&&pd.bg==='class'&&pd.hp===3&&pd.slots===learn&&pd.pots===0&&pr.hp===(pr.kind==='hit'?'2,1,0':'3,3,3')&&await E(()=>__qw.S.e.def.art==='dummy'&&!!__qw.arts().includes('dummy')),'Spell class practice is a duel with the practice dummy in the classroom: only the new spell, no potions, an attack takes 1 of its 3 health a cast, other spells leave it whole '+JSON.stringify([pd,pr]));
  await scr('choice');
  ok((await p.textContent('#chT')).includes('Swap one for'),'hitting the dummy 3 times learns it; a full spellbook asks which to swap');
  await p.locator('#chCards .opt').nth(3).click();await scr('map');
  ok(await E(l=>__qw.RUN.book[3]===l&&__qw.RUN.row===2,learn),'the new spell replaces the chosen one');
  ok(await E(l=>__qw.META.known.join()==='spark,parry,'+l,learn),'and it is known for good');

  await E(()=>{__qw.META.recipes=[];__qw.META.kp=0;__qw.open('potion')});await scr('choice');
  ok((await p.locator('#chCards .opt i').nth(1).textContent()).startsWith('Recipe not found yet')&&await p.locator('#chCards .opt').nth(1).isDisabled()&&!(await p.locator('#chCards .opt i').nth(0).textContent()).includes('knowledge'),'healing is known from the start; other recipes must be found first');
  await E(()=>{__qw.META.recipes=['sleep','fire','quick','bark'];__qw.META.studied=[];__qw.META.kp=0;__qw.potionClass(2)});await scr('choice');
  ok((await p.locator('#chCards .opt i').nth(1).textContent()).startsWith('New recipe: study it once (1 knowledge)')&&await p.locator('#chCards .opt').nth(1).isDisabled(),'a found recipe is studied once with knowledge: greyed while you have none');
  await E(()=>{__qw.META.kp=1;__qw.open('potion')});await scr('choice');
  ok(await p.locator('#chCards .opt').count()===5&&await p.locator('#chCards .opt:disabled').count()===3,'potions class lists 5 potions; 3 are missing an ingredient');
  ok((await p.locator('#chCards .opt i').nth(1).textContent()).includes('moth wing + spring water')&&(await p.locator('#chCards .opt i').nth(2).textContent())==='Taught in Year 2','each potion names its ingredients, and later potions wait for their year');
  // the cauldron (his request, 2026-12-09): tap or drag ingredients in; a pair that is a recipe shows Brew
  const cz=()=>E(()=>({pot:__qw.CAU.pot.slice(),brew:!document.getElementById('cauBrew').hidden&&document.getElementById('cauBrew').textContent,say:document.querySelector('#chTop .prof p').textContent}));
  await p.click('#shelf .ing[data-m=sunleaf]');await p.click('#shelf .ing[data-m=moth]');const z0=await cz();
  await p.click('#chTop .pslot[data-s="1"]');
  const ingB=await p.locator('#shelf .ing[data-m=water]').boundingBox(),cauB=await p.locator('#cauCv').boundingBox();
  await p.mouse.move(ingB.x+ingB.width/2,ingB.y+ingB.height/2);await p.mouse.down();await p.mouse.move(ingB.x+40,ingB.y-20,{steps:4});await p.mouse.move(cauB.x+cauB.width/2,cauB.y+cauB.height/2,{steps:6});await p.mouse.up();
  const z1=await cz();
  ok(z0.pot.join()==='sunleaf,moth'&&!z0.brew&&/not a recipe/.test(z0.say)&&z1.pot.join()==='sunleaf,water'&&z1.brew==='Brew: healing potion'&&/healing potion/.test(z1.say),'the cauldron: two that are not a recipe do nothing; take one out, drag spring water in, and a Brew button appears '+JSON.stringify([z0,z1]));
  await p.click('#cauBrew');await scr('lab');ok(await E(()=>__qw.LAB.mode==='stir'&&__qw.META.mats.sunleaf===2),'Brew starts stirring the healing potion; nothing is used up yet');
  const mb=await p.locator('#mini').boundingBox();
  const c={x:mb.x+mb.width/2,y:mb.y+mb.height/2};let ang=0;
  await p.mouse.move(c.x+80,c.y);await p.mouse.down();
  for(let i=0;i<2000&&await E(()=>__qw.screen==='lab');i++){ang+=(await E(()=>__qw.LAB?__qw.LAB.dir:1))*0.5;await p.mouse.move(c.x+Math.cos(ang)*80,c.y+Math.sin(ang)*80)}
  await p.mouse.up();await scr('msg');
  ok(await E(()=>__qw.RUN.potions.length===2&&__qw.META.mats.sunleaf===1&&__qw.META.mats.water===3),'stirring brews a healing potion and uses sunleaf and water: '+(await p.textContent('#msgT')));
  await p.click('#msgBtn');await scr('choice');
  // pour: hold, let go on the line, 3 times
  await E(()=>{__qw.RUN.potions=[]});await p.locator('#chCards .opt').nth(1).click();await scr('lab');
  ok(await E(()=>__qw.LAB.mode==='pour'),'a sleep draught is poured, not stirred');
  for(let i=0;i<3;i++){await p.waitForFunction(i=>__qw.LAB&&__qw.LAB.n===i&&__qw.LAB.wait<=0,i,{polling:'raf'});await p.mouse.move(c.x,c.y);await p.mouse.down();
    await p.waitForFunction(()=>__qw.LAB.level>=__qw.LAB.target-0.03,null,{polling:'raf'});await p.mouse.up()}
  await scr('msg');
  ok(await E(()=>__qw.META.kp===0&&__qw.META.studied.join()==='sleep'),'brewing a new recipe the first time studies it: 1 knowledge');
  await E(()=>{__qw.META.kp=99;__qw.META.studied=['sleep','fire','quick','bark']});
  ok(await E(()=>__qw.RUN.potions.length===1&&__qw.RUN.potions[0].k==='sleep'&&__qw.RUN.potions[0].q>=1&&!__qw.META.mats.moth),'pouring to the line 3 times makes a good sleep draught and uses the moth wing: '+(await p.textContent('#msgT')));
  await p.click('#msgBtn');await scr('map');
  // heat: hold below the band, let go above it
  await E(()=>{__qw.META.mats={water:5,cinder:1,sparkroot:1,ironbark:1};__qw.RUN.potions=[];__qw.RUN.year=4;__qw.open('potion')});await scr('choice');
  await p.locator('#chCards .opt').nth(2).click();await scr('lab');ok(await E(()=>__qw.LAB.mode==='heat'),'a fire flask is heated');
  // hold while the needle is under the band: decided in the page each frame (round trips from here were too slow on a busy machine)
  await p.mouse.move(c.x,c.y);await p.mouse.down();await E(()=>{const f=()=>{if(__qw.screen!=='lab'||!__qw.LAB)return;__qw.LAB.down=__qw.LAB.heat<__qw.LAB.zone;requestAnimationFrame(f)};f()});
  await scr('msg');await p.mouse.up();
  ok(await E(()=>__qw.RUN.potions[0].k==='fire'&&__qw.RUN.potions[0].q>=1),'keeping the needle in the band makes a good fire flask: '+(await p.textContent('#msgT')));
  await p.click('#msgBtn');await scr('choice');
  // shake: swipe left and right
  await p.locator('#chCards .opt').nth(3).click();await scr('lab');ok(await E(()=>__qw.LAB.mode==='shake'),'a quick tonic is shaken');
  await p.mouse.move(c.x,c.y);await p.mouse.down();
  for(let i=0;i<4000&&await E(()=>__qw.screen==='lab');i++)await p.mouse.move(c.x+(i%2?-70:70),c.y);
  await p.mouse.up();await scr('msg');
  ok(await E(()=>__qw.RUN.potions[1].k==='quick'&&__qw.RUN.potions[1].q===2),'fast swipes make a perfect quick tonic: '+(await p.textContent('#msgT')));
  await p.click('#msgBtn');await scr('map');
  // crush: tap when the pestle is over the mark
  await E(()=>__qw.open('potion'));await scr('choice');
  ok(await p.locator('#chCards .opt:disabled').count()===4,'used ingredients are gone: only the ironbark tonic can still be made');
  await p.locator('#chCards .opt').nth(4).click();await scr('lab');ok(await E(()=>__qw.LAB.mode==='crush'),'an ironbark tonic is crushed');await p.mouse.move(c.x,c.y);
  for(let i=0;i<5;i++){await p.waitForFunction(i=>__qw.LAB&&__qw.LAB.n===i&&__qw.LAB.wait<=0&&Math.abs(0.5-0.5*Math.cos(__qw.LAB.ph)-__qw.LAB.mark)<0.04,i,{polling:'raf'});await p.mouse.down();await p.mouse.up()}
  await scr('msg');
  ok(await E(()=>__qw.RUN.potions[2].k==='bark'&&__qw.RUN.potions[2].q>=1),'tapping on the mark makes a good ironbark tonic: '+(await p.textContent('#msgT')));
  await p.click('#msgBtn');await scr('choice');
  ok((await p.textContent('#chT'))==='Nothing to brew with'&&await p.locator('#chCards .opt:disabled').count()===5,'with no ingredients left there is nothing to brew');
  await skip();await scr('map');
  await E(()=>{__qw.RUN.year=1;__qw.RUN.potions=[{k:'heal',q:1},{k:'heal',q:1}]});

  await E(()=>__qw.ambush('imp'));
  ok((await p.textContent('.amb'))==='Ambush: Cinder Imp blocks the way','an ambush shows on the map');
  await p.click('.node.open',{position:{x:14,y:14}});await scr('intro');
  ok((await p.textContent('#inName'))==='Cinder Imp'&&(await p.textContent('#inGo'))==='Fight','tapping a node starts the ambush first');
  await p.click('#inGo');await fight();await win();await scr('choice');
  const al=await E(()=>({k:document.getElementById('chK').textContent,t:document.getElementById('chT').textContent,c:[...document.querySelectorAll('#chCards [data-kind=loot] b')].map(b=>b.textContent).join(', ')}));
  ok(al.k==='Ambush beaten · Cinder Imp'&&al.t==='You pick up'&&al.c.includes('2 cinder salt')&&await E(()=>__qw.META.mats.cinder===2),'beating an ambush shows the same loot cards as a rival: 2 of its ingredient '+JSON.stringify(al));
  await skip();await p.waitForFunction(()=>!['You pick up','Pick one'].includes(document.getElementById('chT').textContent)||__qw.screen!=='choice');
  ok(await E(()=>!!__qw.RUN.ambDone[__qw.RUN.row]&&__qw.screen!=='map'),'then the run carries on to the node that was picked');
  // tapping the one in the way fights it first, then you pick a room (his note, 2026-12-09: tapping the raider did nothing)
  await E(()=>{__qw.showMap();__qw.ambush('raider')});await scr('map');await p.click('.ambhit');await scr('intro');
  ok((await p.textContent('#inName'))==='Masked Raider','tapping the raider on the map starts the ambush');
  await p.click('#inGo');await fight();await win();await scr('choice');await skip();await scr('map');
  ok(await E(()=>!!__qw.RUN.ambDone[__qw.RUN.row]&&!document.querySelector('.ambhit')&&document.querySelectorAll('.node.open').length>0),'after the raider you are back on the map to pick a room');

  await E(()=>{__qw.RUN.book=['gust','mirror','ember','hex'];__qw.open('duel','vell')});await scr('intro');await p.click('#inGo');await fight();
  await E(()=>{const S=__qw.S;S.p.hp=S.p.max=999;S.e.st='idle';S.e.t=30;S.e.def.par=0}); // he waits while the spells are tried
  await shape('caret');await p.waitForFunction(()=>__qw.S.e.burn>0,null,{timeout:3000});ok(true,'a peak casts Ember and sets him on fire');
  await shape('spiral',{x:106,y:420,s:200},1);await p.waitForFunction(()=>__qw.S.e.slow>0,null,{timeout:3000});ok(true,'a spiral casts Hex and slows him');
  await shape('tri');ok(await E(()=>__qw.S.p.wardUntil>__qw.S.clock),'a triangle raises the Mirror');
  await E(()=>{__qw.S.e.t=0});
  await p.waitForFunction(()=>__qw.S.cds.gust===0&&__qw.S.shots.some(s=>s.own==='foe')&&__qw.S.clock>__qw.S.p.wardUntil,null,{timeout:30000,polling:'raf'});
  await shape('side',{x:106,y:420,s:200},1);
  ok(await E(()=>__qw.S.cds.gust>0&&!__qw.S.shots.some(s=>s.own==='foe'&&s.t>0.3)),'a sideways swipe casts Gust and blows the spell away');

  await E(()=>{__qw.S.p.max=28;__qw.S.p.hp=10;__qw.S.shots=[];__qw.S.e.st='idle';__qw.S.e.t=9});
  await p.keyboard.press('1');ok(await p.isVisible('#drink'),'key 1 picks the first potion');
  await p.keyboard.down(' ');await p.waitForTimeout(950);await p.keyboard.up(' ');
  ok(await E(()=>__qw.RUN.potions.length===1),'holding Space uses it');
  const use=async()=>{await p.keyboard.press('1');await p.keyboard.down(' ');await p.waitForTimeout(950);await p.keyboard.up(' ')};
  await E(()=>{const S=__qw.S;__qw.RUN.potions=[{k:'fire',q:1},{k:'quick',q:1},{k:'bark',q:1}];S.e.st='idle';S.e.t=30;S.e.hp=S.e.def.hp});
  await use();ok(await E(()=>__qw.S.e.hp===__qw.S.e.def.hp-6),'a fire flask does 6 damage');
  await use();ok(await E(()=>__qw.S.p.quick>5&&__qw.RUN.potions.length===1),'a quick tonic speeds up your spells');
  await E(()=>{__qw.S.cds.gust=4});await p.waitForTimeout(600);ok(await E(()=>__qw.S.cds.gust<3.1),'cooldowns run twice as fast with it');
  await use();await E(()=>{const S=__qw.S;S.p.hp=20;S.shots.push({own:'foe',k:'fire',t:0,travel:0.05,dmg:6,col:'#ff8a3d',core:'#fff',dx:0,big:1,curse:0,heavy:false})});
  await p.waitForFunction(()=>__qw.S.p.hp<20,null,{timeout:3000});ok(await E(()=>__qw.S.p.bark>0&&__qw.S.p.hp===17),'an ironbark tonic halves a hit');
  // Spark stops a spell once; the next one is braced
  await E(()=>{const S=__qw.S;__qw.RUN.book=['spark','parry'];S.cds.spark=0;S.e.st='wind';S.e.spell='fire';S.e.windMax=S.e.t=20;S.shots=[]});
  await shape('up');await p.waitForFunction(()=>__qw.S.e.st==='stagger'&&__qw.S.e.brace,null,{timeout:3000});ok(true,'Spark stops a spell being charged, and the rival braces');
  await E(()=>{const S=__qw.S;S.cds.spark=0;S.e.st='wind';S.e.spell='fire';S.e.windMax=S.e.t=20});
  await shape('up');await p.waitForFunction(()=>__qw.S.said.includes('Braced!'),null,{timeout:3000});
  ok(await E(()=>__qw.S.e.st==='wind'),'a second Spark in a row does not stop the next spell');
  await E(()=>{const S=__qw.S;S.e.t=0.01;S.p.bark=0});await p.waitForFunction(()=>__qw.S.e.st!=='wind',null,{timeout:3000});ok(await E(()=>!__qw.S.e.brace),'once that spell is cast the brace is gone');
  await E(()=>{const S=__qw.S;S.shots=[];S.pend=[];S.e.st='idle';S.e.t=9});
  await p.keyboard.press('Escape');ok(await E(()=>__qw.screen==='pause'&&__qw.S.paused),'Escape pauses');
  await p.click('#resumeBtn');ok(await E(()=>__qw.screen==='duel'&&!__qw.S.paused),'Resume goes back to the duel');

  await E(()=>{__qw.S.p.hp=1;__qw.S.e.t=0});await scr('end').catch(()=>{});
  await p.waitForFunction(()=>__qw.screen==='end',null,{timeout:40000});
  ok((await p.textContent('#endT'))==='You failed this year'&&await p.isVisible('#endK')&&(await p.textContent('#endP')).includes('must repeat it'),'losing a duel is a game over: you failed this year');
  ok((await p.textContent('#againBtn'))==='Repeat the year','the button repeats the year');

  ok((await p.textContent('#endP')).includes('go back to how they were'),'and losing takes back what the year gave');
  await p.click('#againBtn');await scr('msg');
  ok(await E(()=>__qw.META.known.join()==='spark,parry'&&__qw.META.kp===99),'the spell learned this year and the knowledge won are gone: back to how Year 1 began '+await E(()=>__qw.META.known.join()+' '+__qw.META.kp));
  await p.click('#msgBtn');await scr('map');
  ok(await E(()=>__qw.RUN.book.length===2&&__qw.RUN.year===1),'the year starts again with 2 spells');
  await p.reload();
  ok(await p.isVisible('#contBtn'),'a run in progress offers Continue after a reload');
  await p.click('#contBtn');await scr('map');ok(await E(()=>__qw.RUN.row===0),'Continue opens the saved map');
  await p.screenshot({path:path.join(__dirname,'shot-phone-map.png')});

  // weaknesses
  // (in Year 2, where a creature has room for its dodge: 3 moves)
  const yi0=await E(()=>__qw.RUN.year);await E(()=>{__qw.RUN.year=2;__qw.RUN.book=['ember','frost','spark','storm'];__qw.open('duel','imp')});await scr('intro');
  const ty=await E(()=>({t:document.getElementById('inTypes').textContent,weak:!!document.querySelector('#inTypes .tyk + .ty.ice'),res:!!document.querySelector('#inTypes .ty.fire'),icons:document.querySelectorAll('#inMoves li .px, #inMoves li .pxi').length,moves:document.querySelectorAll('#inMoves li').length}));
  ok(ty.t.startsWith('Weak')&&ty.weak&&ty.res,'a creature shows its weakness and resistance as type badges before the fight '+JSON.stringify(ty));
  ok(ty.moves>=2&&ty.icons===ty.moves,'every attack is listed with its picture');
  await p.screenshot({path:path.join(__dirname,'shot-phone-weak.png')});
  await p.click('#inGo');await fight();
  ok(await E(()=>!!document.querySelector('#eSp .eslot[data-k=dodge]')&&!document.querySelector('#eSp .eslot[data-k=parry]')),'a creature shows a dodge icon under its health, not a parry');
  await E(y=>{__qw.RUN.year=y},yi0);
  await E(()=>{const S=__qw.S;S.p.hp=S.p.max=999;S.e.st='idle';S.e.t=30;S.e.def.dodge=0});
  await shape('caret');await p.waitForFunction(()=>__qw.S.said.includes('Not effective ×½'),null,{timeout:3000});
  ok(await E(()=>__qw.S.e.burn===0&&__qw.S.e.hp===12),'fire hardly works on the Cinder Imp: no burn, no damage');
  await shape('v');await p.waitForFunction(()=>__qw.S.e.st==='frozen',null,{timeout:3000});
  ok(await E(()=>__qw.S.e.hp===10&&__qw.S.e.frozen>3&&__qw.S.said.includes('Effective! ×2')),'ice is its weakness: "Effective! ×2", double damage and a longer freeze');
  await E(()=>{const S=__qw.S;S.e.st='idle';S.e.frozen=0;S.e.t=30;S.e.def.dodge=1;S.e.dgNext=0;S.cds.spark=0});const ih=await E(()=>__qw.S.e.hp);
  await shape('up');await p.waitForFunction(()=>__qw.S.said.includes('Dodged!')&&__qw.S.e.dodged===1,null,{timeout:3000});
  ok(await E(h=>__qw.S.e.hp===h&&__qw.S.e.dodged===1,ih),'a creature can dodge a Spark: no damage, "Dodged"');
  await E(()=>{__qw.S.e.def.dodge=0.3});
  ok(await E(()=>!!document.querySelector('#eName .ty.ice')&&!!document.querySelector('#eName .ty.fire')&&!document.querySelector('#eFx .ty')),'the type badges stay on screen during the fight, beside the rival\'s name');
  await p.screenshot({path:path.join(__dirname,'shot-phone-weak2.png')});
  await E(()=>__qw.open('duel','pip'));await scr('intro');
  ok(!(await p.isVisible('#inTypes'))&&await p.locator('#inMoves li .sh, #inMoves li .pxi').count()>=2,'students and teachers have no weakness, and their spells show ink pictures');
  ok(await E(()=>!document.querySelector('#inMoves li [data-k]')&&![...document.querySelectorAll('#inMoves button')].some(b=>b.getAttribute('aria-label')==='Parry')&&!__qw.FOE_DEFS.pip.par&&!__qw.FOE_DEFS.troll.par),'Pip and the creatures never parry');
  ok(await E(()=>[...document.querySelectorAll('#inMoves button')].map(b=>b.getAttribute('aria-label')).join())==='Spark,Mend','Pip, a first-year, knows Spark and his own Mend (each rival has a signature spell)');
  await p.click('#inMoves button[data-i="1"]');ok(/^Mend: your own spell\. Heals them 2\.$/.test(await p.textContent('#inTip'))&&await E(()=>document.querySelector('#inMoves button[data-i="1"]').classList.contains('on')),'the rival\'s spells are one row of icons; tapping one shows what it does');
  ok(await E(()=>!/health/.test(document.getElementById('inRole').textContent)),'the intro names the hall only, no health number');
  await p.click('#inGo');await fight();await E(()=>{__qw.S.p.hp=__qw.S.p.max=999});
  await p.waitForFunction(()=>__qw.S.shots.some(s=>s.own==='foe'),null,{timeout:8000});
  ok(await E(()=>{const s=__qw.S.shots.find(s=>s.own==='foe');return s.k==='spark'&&s.dmg===1&&Math.abs(s.travel-__qw.SPELLS.spark.travel/0.75)<0.01}),'Pip\'s Spark is like yours, 1 damage, but slower in Year 1 (the first-year pace)');
  ok(await E(()=>[...document.querySelectorAll('#eSp .eslot')].map(i=>i.dataset.k).join()==='spark,mend'&&!!document.querySelector('#eSp .eslot .sh')),'his spells show under his health as boxes like yours: Spark with its stroke, and his Mend');
  ok(await E(()=>__qw.S.e.cds.spark>0),'and his Spark recharges after he casts it, like yours');
  // stronger rivals parry: a circle with the wand; it only blocks, never sends the spell back
  // a rival never has more moves than your spellbook holds: Year 1 Odile only attacks; from Year 2 she keeps her Parry
  await E(()=>{__qw.RUN.book=['spark','parry','storm'];__qw.open('duel','odile')});await scr('intro');
  ok(await E(()=>[...document.querySelectorAll('#inMoves button')].map(b=>b.getAttribute('aria-label')).filter(t=>!/potion/i.test(t)).join()==='Spark ×2,Disarm'),'Year 1: Odile has 2 moves, like your 2 spell places (no Parry, no Shield): Spark ×2 and her own Disarm');
  const yr0=await E(()=>__qw.RUN.year);await E(()=>{__qw.RUN.year=2;__qw.open('duel','odile')});await scr('intro');
  ok(await E(()=>{const t=[...document.querySelectorAll('#inMoves button')].map(b=>b.getAttribute('aria-label')).filter(t=>!/potion/i.test(t));return t.length===3&&t.includes('Parry')}),'Year 2: Odile has 3 moves, Parry among them');
  await E(y=>{__qw.RUN.year=y},yr0);
  await p.click('#inGo');await fight();
  await E(()=>{const e=__qw.S.e;e.def.par=1;e.st='idle';e.t=99;e.parNext=0;__qw.S.shots=[];__qw.S.pend=[]});
  await shape('up');await p.waitForFunction(()=>__qw.S.e.st==='parry',null,{timeout:3000});
  await E(()=>{__qw.S.e.parPerf=false;__qw.S.e.parT=0});const php0=await E(()=>__qw.S.e.hp);
  await p.waitForFunction(()=>__qw.S.e.st!=='parry',null,{timeout:3000});
  ok(await E(h=>__qw.S.e.hp===h&&__qw.S.said.includes('Parried'),php0),'Odile parries a Spark: a circle with her wand, no damage');
  ok(await E(()=>__qw.S.e.parDraw>0.3),'a student draws her parry circle slower than a teacher ('+await E(()=>__qw.S.e.parDraw)+' s)');
  await E(()=>{const e=__qw.S.e;e.st='idle';e.t=99;e.parNext=0;__qw.S.cds.spark=0});
  await shape('up');await p.waitForFunction(()=>__qw.S.e.st==='parry',null,{timeout:3000});const ph1=await E(()=>{__qw.S.e.parT=-1;return __qw.S.e.hp});
  await p.waitForFunction(()=>__qw.S.e.st!=='parry',null,{timeout:3000});
  ok(await E(h=>__qw.S.e.hp<h&&__qw.S.said.includes('Too slow'),ph1),'a parry circle not finished in time does not block: "Too slow"');
  await E(()=>{const e=__qw.S.e;e.st='idle';e.t=99;e.parNext=0;__qw.S.cds.spark=0});
  await shape('up');await p.waitForFunction(()=>__qw.S.e.st==='parry',null,{timeout:3000});
  await E(()=>{__qw.S.e.parPerf=true});
  await p.waitForFunction(()=>__qw.S.e.st!=='parry',null,{timeout:3000});
  ok(await E(()=>!__qw.S.shots.some(s=>s.own==='foe'&&s.k==='back')),'a rival\'s perfect parry only blocks: nothing comes back');
  await E(()=>{const e=__qw.S.e;__qw.S.shots=[];e.st='idle';e.t=99;e.parNext=0;__qw.S.cds.storm=0});const php1=await E(()=>__qw.S.e.hp);
  await shape('zig');await p.waitForFunction(h=>__qw.S.e.hp<h,php1,{timeout:3000});
  ok(await E(()=>__qw.S.e.st!=='parry'),'Storm is too strong to parry');
  // combos: two spells one after the other
  await E(()=>{const S=__qw.S,e=S.e;e.def.par=0;__qw.RUN.book=['frost','storm','hex','parry'];S.shots=[];S.pend=[];for(const k in S.cds)S.cds[k]=0;e.hp=e.def.hp=200;e.st='idle';e.t=99;__qw.META.combos=[]});
  // a combo is a reward: without it the two spells do the plain thing and nothing is "found" by doing
  await shape('v');await p.waitForFunction(()=>__qw.S.e.st==='frozen',null,{timeout:3000});
  const lk0=await E(()=>__qw.S.e.hp);await shape('zig');await p.waitForFunction(h=>__qw.S.e.hp<h,lk0,{timeout:3000});
  const lk=await E(h=>({d:h-__qw.S.e.hp,st:__qw.S.e.st,c:__qw.META.combos.slice(),n:Object.keys(__qw.S.combos||{}).length}),lk0);
  ok(lk.d===6&&lk.st==='frozen'&&lk.c.length===0&&lk.n===0,'a locked combo does nothing: Frost, then Storm is plain Storm damage, the ice holds, and nothing is unlocked by doing it '+JSON.stringify(lk));
  await E(()=>{const S=__qw.S,e=S.e;for(const k in S.cds)S.cds[k]=0;e.st='idle';e.t=99;e.frozen=0;__qw.META.combos=['shatter','deep']});
  await shape('v');await p.waitForFunction(()=>__qw.S.e.st==='frozen',null,{timeout:3000});
  const sh0=await E(()=>__qw.S.e.hp);await shape('zig');await p.waitForFunction(h=>__qw.S.e.hp<h,sh0,{timeout:3000});
  const sh=await E(h=>({d:h-__qw.S.e.hp,st:__qw.S.e.st,c:__qw.S.combos}),sh0);
  ok(sh.d===12&&sh.st!=='frozen'&&sh.c.shatter===1,'Frost, then Storm with Shatter unlocked: double damage and the ice breaks '+JSON.stringify(sh));
  await E(()=>{const S=__qw.S,e=S.e;for(const k in S.cds)S.cds[k]=0;e.st='idle';e.t=99;e.frozen=0});
  await shape('spiral',{x:106,y:420,s:200},1);await p.waitForFunction(()=>__qw.S.e.slow>0,null,{timeout:3000});
  await E(()=>{__qw.S.cds.frost=0});await shape('v');await p.waitForFunction(()=>__qw.S.e.st==='frozen',null,{timeout:3000});
  ok(await E(()=>__qw.S.e.frozen>3.5&&__qw.S.combos.deep===1),'Hex, then Frost: Deep freeze lasts 2 seconds longer');

  // years
  await p.reload();await E(()=>__qw.setMeta({passed:1,known:['spark','parry','mend','gust'],book:['spark','parry']}));
  ok(await p.locator('.yr.on').getAttribute('data-y')==='2'&&await p.locator('.yr:disabled').count()===5&&(await p.textContent('#newBtn'))==='Start Year 2','passing Year 1 opens Year 2');
  await p.click('#newBtn');await scr('choice');
  ok((await p.textContent('#chT'))==='Pick 3 spells to bring','Year 2 has a spellbook of 3');
  await skip();await scr('msg');await p.click('#msgBtn');await scr('map');
  ok(await E(()=>__qw.RUN.year===2&&__qw.RUN.book.length===3&&__qw.RUN.rows[0][0].foe==='bram'&&__qw.RUN.rows[7][0].foe==='serpent'),'Year 2 runs from Bram to the Well Serpent');
  await E(()=>__qw.open('spell'));await scr('choice');
  const y2=await p.locator('#chCards b').allTextContents();
  ok(y2.includes('Frost')&&y2.includes('Ember')&&!y2.includes('Storm')&&!y2.includes('Hex'),'Year 2 spell class teaches Frost and Ember, nothing later: '+y2.join(', '));
  await skip();await scr('map');
  ok(await E(()=>__qw.RUN.rows.flat().filter(n=>n.t==='chest').length===2&&[2,4].every(r=>__qw.RUN.rows[r].some(n=>n.t==='chest'))),'Year 2 has two chests on the map, one in each choice row');
  await E(()=>__qw.open('chest'));await scr('msg');
  ok((await p.textContent('#msgT'))==='You cannot open it','without Unlock the chest stays shut');
  await p.click('#msgBtn');await scr('map');
  // Unlock is a map spell: learned in class, it needs a place in the spellbook (his note, 2026-12-08)
  await E(()=>{__qw.RUN.picks=[];__qw.RUN.row=0;__qw.open('spell')});await scr('choice');
  await p.locator('#chCards .opt',{hasText:'Unlock'}).click();await scr('lab');
  const ub=await p.locator('#mini').boundingBox(),ubox={x:ub.x+ub.width*0.16,y:ub.y+ub.width*0.16,s:ub.width*0.68};
  for(let i=0;i<3;i++){await shape('phi',ubox);await p.waitForTimeout(150)}
  await scr('choice');
  ok((await p.textContent('#chT'))==='Swap one for Unlock?'&&await E(()=>__qw.META.known.includes('unlock')&&!__qw.RUN.book.includes('unlock')),'Unlock is learned for good and, with a full spellbook, asks for a place like any spell');
  await skip();await scr('map');
  ok(await p.locator('#utilList .bx.off .duo').count()===1&&await p.locator('#utilList .bx.none').count()===0,'kept out, it shows greyed in the map spells box');
  await E(()=>__qw.open('chest'));await scr('msg');
  ok((await p.textContent('#msgT'))==='Unlock is not in your spellbook','a chest stays shut when Unlock is known but not in the spellbook');
  await p.click('#msgBtn');await scr('map');
  await E(()=>{__qw.RUN.book[2]='unlock';__qw.showMap()});await scr('map');
  ok(await p.locator('#utilList .bx.off').count()===0&&await p.locator('#bookList .bx[aria-label=Unlock]').count()===1,'in the spellbook it takes a place, and its map box is no longer greyed');
  await p.click('#utilList .bx');ok((await p.textContent('#boxInfo')).startsWith('Unlock, a map spell'),'its box says it is a map spell');
  await E(()=>{__qw.setRoll(0.3);__qw.RUN.slots=5;__qw.RUN.book=['spark','parry','frost','mend','unlock'];__qw.open('chest')}); // test only: 4 duel spells and Unlock
  await scr('lab');
  await p.screenshot({path:path.join(__dirname,'shot-phone-chest.png')});
  const cb=await p.locator('#mini').boundingBox();
  await shape('phi',{x:cb.x+cb.width*0.16,y:cb.y+cb.width*0.16,s:cb.width*0.68});await scr('choice');
  const nb=await p.locator('#chCards [data-kind=boon]').count(),nw=await p.locator('#chCards [data-kind=wand]').count(),nm=await p.locator('#chCards [data-kind=mats]').count();
  ok((await p.textContent('#chT'))==='Pick a treasure'&&nb+nw+nm===3&&nw<=1&&nm===1&&nb>=1,'drawing Unlock opens the chest: a treasure, a pouch of ingredients, and a wand or a second treasure');
  await p.screenshot({path:path.join(__dirname,'shot-phone-loot.png')});
  await p.click('#chCards [data-kind=boon]');await scr('map');
  await p.click('#bagBtn');
  ok(await E(()=>__qw.RUN.boons.length===1)&&await p.isVisible('#boonList'),'the treasure is kept for the year and is in the bag');
  await p.keyboard.press('Escape');ok(!(await p.isVisible('#bag')),'Escape closes the bag');
  ok((await p.textContent('#wandList')).startsWith('Ash wand'),'the bag holds your wand: the ash wand at first');
  await E(()=>__qw.findWand('willow'));await scr('choice');
  ok((await p.textContent('#chT'))==='Willow wand'&&await p.locator('#chCards .opt').count()===2,'a found wand asks: take it or keep yours');
  await p.screenshot({path:path.join(__dirname,'shot-phone-wand.png')});
  await p.click('#chCards [data-kind=wand]');await scr('map');
  ok(await E(()=>__qw.META.wand==='willow'&&JSON.parse(localStorage.getItem('quickwand.meta')).wand==='willow')&&(await p.textContent('#wandList')).startsWith('Willow wand'),'taking it replaces your wand, for good');
  // a beaten rival leaves ingredients only: no chest (chests stand on the map)
  await E(()=>{__qw.META.known.push('unlock');__qw.open('duel','bram',true)});await scr('intro');await p.click('#inGo');await fight();await win();await scr('choice');
  ok(!(await p.textContent('#chP')).includes('chest')&&(await p.textContent('#chSkip'))==='Take all','a beaten rival drops no chest: the reward says Take all');
  // the reward pick (2026-12-08; mixed 2026-12-12, his note: "decrease boosts... more materials, ingredients... recipes, combos, potions rarely, candle, spell super rare"):
  // after the loot, three cards, take one, free; at most 2 ingredient cards and one of every other kind; a combo is kept for good
  const keysNow=()=>E(()=>[...document.querySelectorAll('#chCards .opt')].map(b=>b.dataset.key));
  const capsOk=ks=>{const c={};ks.forEach(k=>{const t=k.split(':')[0];c[t]=(c[t]||0)+1});return Object.keys(c).every(t=>c[t]<=(t==='m'?2:1))};
  await E(()=>{window._bk=__qw.RUN.book.slice();window._mh=[__qw.RUN.maxHp,__qw.RUN.hp];__qw.RUN.book=['spark','parry','frost','storm'];__qw.RUN.boons=[];__qw.META.combos=[];
    window._pw=Object.assign({},__qw.PICK_W);Object.assign(__qw.PICK_W,{mat:0,boon:0,candle:0,potion:0,recipe:0,spell:0,combo:1})});const kp0=await E(()=>__qw.META.kp);
  await p.click('#chSkip');
  const pk=await E(()=>({t:document.getElementById('chT').textContent,n:document.querySelectorAll('#chCards .opt').length,keys:[...document.querySelectorAll('#chCards .opt')].map(b=>b.dataset.key),cost:document.querySelectorAll('#chCards .kpcost').length,skip:document.getElementById('chSkip').textContent,dis:document.getElementById('chSkip').disabled}));
  ok(pk.t==='Pick one'&&pk.n===3&&pk.keys[0]&&pk.keys[0].startsWith('c:')&&pk.keys.filter(k=>k.startsWith('c:')).length===1&&capsOk(pk.keys)&&pk.cost===0&&pk.skip==='Skip'&&pk.dis,'reward pick: after the loot, three cards, one of a kind (two for ingredients), no price; Skip waits a moment so a second tap cannot hit it '+JSON.stringify(pk));
  await p.screenshot({path:path.join(__dirname,'shot-phone-pick.png')});
  await p.click('#chCards [data-key^="c:"]');await scr('map');
  const pk2=await E(()=>({c:__qw.META.combos.slice(),saved:JSON.parse(localStorage.getItem('quickwand.meta')).combos,kp:__qw.META.kp}));
  ok(pk2.c.length===1&&pk.keys[0]==='c:'+pk2.c[0]&&pk2.saved.join()===pk2.c.join()&&pk2.kp===kp0,'reward pick: the combo taken is unlocked for good, and it costs no knowledge '+JSON.stringify(pk2));
  await E(()=>{Object.assign(__qw.PICK_W,window._pw);__qw.RUN.row=1;__qw.open('duel','bram',true)});await scr('intro');await p.click('#inGo');await fight();await win();await scr('choice');await E(()=>{window._kp=__qw.META.kp;__qw.META.kp=3});await p.click('#chSkip');
  await p.waitForFunction(()=>document.getElementById('chT').textContent==='Pick one');
  // reroll (2026-12-08): new cards for knowledge, 1 then 2 then 3 on the same pick
  const names=keysNow,alt=()=>E(()=>{const a=document.getElementById('chAlt');return {hid:a.hidden,dis:a.disabled,t:a.firstChild.textContent,n:+(a.querySelector('.kpcost u')||{}).textContent,kp:__qw.META.kp,k:document.getElementById('chKp').textContent}});
  const rA=await names(),a0=await alt();await p.click('#chAlt');const rB=await names(),a1=await alt();await p.click('#chAlt');await p.waitForTimeout(600);const rC=await names(),a2=await alt();
  ok(!a0.hid&&a0.t==='Reroll'&&a0.n===1&&a0.k==='You have3'&&a1.kp===2&&a1.n===2&&a1.k==='You have2'&&rB.length===3&&!rB.some(x=>rA.includes(x))&&capsOk(rA)&&capsOk(rB),'reroll: 1 knowledge gives three other cards, and the next one costs 2 '+JSON.stringify([rA,rB,a0,a1]));
  ok(a2.kp===0&&a2.n===3&&a2.dis&&!rC.some(x=>rA.includes(x)||rB.includes(x))&&capsOk(rC),'reroll: the third costs 3, and without the knowledge the button is off '+JSON.stringify([rC,a2]));
  await p.screenshot({path:path.join(__dirname,'shot-phone-reroll.png')});
  await E(()=>{__qw.META.kp=window._kp});await p.click('#chSkip');await scr('map');
  // a boost card goes to this year's boosts; an ingredient card can be tapped and gives 2
  await E(()=>{__qw.RUN.boons=[];Object.assign(__qw.PICK_W,{mat:0,boon:1,candle:0,potion:0,recipe:0,spell:0,combo:0});__qw.winPick(()=>__qw.showMap())});await scr('choice');
  await p.click('#chCards [data-key^="b:"]');await scr('map');
  ok(await E(()=>__qw.RUN.boons.length===1&&__qw.META.combos.length===1),'reward pick: a boost goes to this year\'s boosts');
  await E(()=>{Object.assign(__qw.PICK_W,{mat:1,boon:0});__qw.winPick(()=>__qw.showMap())});await scr('choice');
  const mk=(await keysNow()).find(k=>k.startsWith('m:')).slice(2),m0=await E(m=>(__qw.META.mats||{})[m]||0,mk);
  await p.click('#chCards [data-key="m:'+mk+'"]');await scr('map');const m1=await E(m=>(__qw.META.mats||{})[m]||0,mk);
  ok(m1===m0+2,'reward pick: an ingredient card can be tapped and gives 2 of it '+JSON.stringify([mk,m0,m1]));
  // after a boss (the year is over) only things kept for good: no boosts, candles or potions
  await E(()=>{Object.assign(__qw.PICK_W,window._pw);__qw.winPick(()=>__qw.showMap(),true)});await scr('choice');const pm=await keysNow();
  ok(pm.length===3&&!pm.some(k=>/^[bkp]:/.test(k))&&capsOk(pm),'reward pick after a boss: only ingredients, recipes, combos or a spell '+JSON.stringify(pm));
  await p.click('#chSkip');await scr('map');
  // little charms (2026-12-12): Four-leaf charm +1 knowledge a won duel; the candle and lamp charms only in the maze
  const ch=await E(()=>{const q=__qw,b=q.RUN.boons;q.RUN.boons=[];const a=q.rollLoot('pip').kp;q.RUN.boons=['clover'];const c=q.rollLoot('pip').kp;q.RUN.boons=[];
    const keys=q.pickPool().map(e=>e.key);q.RUN.boons=b;return {a,c,wick:keys.includes('b:wick'),oil:keys.includes('b:oil'),stone:keys.includes('b:stone'),n:Object.keys(q.BOONS).length}});
  ok(ch.c===ch.a+1&&!ch.wick&&!ch.oil&&ch.stone&&ch.n===20,'little charms: the Four-leaf charm gives 1 more knowledge, the maze charms stay out of the old map '+JSON.stringify(ch));
  // at most 3 charms (2026-12-12): a 4th asks which one to drop; dropping the Iron button takes its 3 health back; Keep my 3 loses the new one
  await E(()=>{const q=__qw;q.RUN.boons=['clover','herbs','button'];q.RUN.maxHp+=3;window._cm=q.RUN.maxHp;Object.assign(q.PICK_W,{mat:0,boon:1,candle:0,potion:0,recipe:0,spell:0,combo:0});q.winPick(()=>q.showMap())});await scr('choice');
  await p.click('#chCards [data-key^="b:"]');await p.waitForFunction(()=>document.getElementById('chT').textContent==='Drop one?');
  const cm1=await E(()=>[...document.querySelectorAll('#chCards .opt')].map(b=>b.dataset.key));
  await p.click('#chCards [data-key="drop:button"]');await scr('map');
  const cm2=await E(()=>({b:__qw.RUN.boons.slice(),hp:__qw.RUN.maxHp,want:window._cm-3}));
  await E(()=>__qw.winPick(()=>__qw.showMap()));await scr('choice');await p.click('#chCards [data-key^="b:"]');await p.waitForFunction(()=>document.getElementById('chT').textContent==='Drop one?');
  await p.click('#chSkip');await scr('map');const cm3=await E(()=>__qw.RUN.boons.slice());
  ok(cm1.join()==='drop:clover,drop:herbs,drop:button'&&cm2.b.length===3&&!cm2.b.includes('button')&&cm2.hp===cm2.want&&cm3.join()===cm2.b.join(),'charms: 3 at most, a 4th asks which to drop '+JSON.stringify([cm1,cm2,cm3]));
  await E(()=>Object.assign(__qw.PICK_W,window._pw));
  await E(()=>{__qw.META.combos=['shatter'];__qw.RUN.boons=[];__qw.RUN.book=window._bk;__qw.RUN.maxHp=window._mh[0];__qw.RUN.hp=Math.min(__qw.RUN.hp,window._mh[0])});
  await E(()=>{__qw.RUN.boons=['spark','brew'];__qw.RUN.row=7;__qw.open('boss','serpent')});await scr('intro');
  ok((await p.textContent('#inName'))==='The Well Serpent','the Year 2 boss is the Well Serpent');
  await p.screenshot({path:path.join(__dirname,'shot-phone-serpent.png')});
  await p.click('#inGo');await fight();
  await E(()=>{const S=__qw.S;S.p.hp=S.p.max=999;S.e.st='guard';S.e.guard=6;S.e.ward=false});
  await shape('phi');ok(await E(()=>__qw.S.e.st==='guard'&&!__qw.S.cds.unlock)&&await p.locator('#slots .slot[data-k=unlock]').count()===0&&await p.locator('#slots .slot').count()===4&&await p.locator('#pots .pot0').count()+await p.locator('#pots .pot').count()===3,'map spells are not in the duel: Unlock in the spellbook gets no box there, drawing its Φ does nothing, and there are three potion boxes');
  await E(()=>{__qw.S.e.st='idle';__qw.S.e.t=30;__qw.S.cds.spark=0;__qw.S.e.def.dodge=0});const eh=await E(()=>__qw.S.e.hp);
  await shape('up');await p.waitForFunction(h=>__qw.S.e.hp<h,eh,{timeout:3000});
  ok(await E(h=>__qw.S.e.hp===h-2,eh),'the Charged wand treasure adds 1 damage to Spark');
  await E(()=>{__qw.META.wand='oak';__qw.S.cds.spark=0});
  await shape('up');await p.waitForFunction(h=>__qw.S.e.hp<h-3,eh,{timeout:3000});
  ok(await E(h=>__qw.S.e.hp===h-5,eh),'an oak wand adds 1 more');
  await E(()=>{__qw.META.wand='willow';__qw.S.cds.mend=0;__qw.S.p.hp=990});await shape('down');
  ok(await E(()=>__qw.S.cds.mend>8.9&&__qw.S.cds.mend<=9),'a willow wand makes spells ready 10% sooner');
  await E(()=>{__qw.META.wand='ash';__qw.S.p.hp=999});
  await E(()=>{const S=__qw.S;S.p.hp=S.p.max=999;S.e.st='wind';S.e.spell='gaze';S.e.windMax=1;S.e.t=0.05});
  await p.waitForFunction(()=>__qw.S.shots.some(s=>s.k==='gaze'&&s.travel-s.t<0.4),null,{timeout:8000,polling:'raf'});
  await shape('circle',{x:136,y:450,s:140},1);
  await p.waitForFunction(()=>__qw.S.p.sleep>0&&__qw.S.p.zz==='Stone',null,{timeout:5000});
  ok(true,'the stone gaze goes through Parry and turns you to stone');
  await p.waitForFunction(()=>__qw.S.p.sleep===0,null,{timeout:8000});
  await E(()=>{const S=__qw.S;S.shots=[];S.pend=[];S.e.st='wind';S.e.spell='venom';S.e.windMax=1;S.e.t=0.05});
  await p.waitForFunction(()=>__qw.S.p.poison>0,null,{timeout:8000});
  await p.screenshot({path:path.join(__dirname,'shot-phone-venom.png')});
  const hp0=await E(()=>__qw.S.p.hp);await p.waitForFunction(h=>__qw.S.p.hp<h,hp0,{timeout:4000});
  ok(await E(()=>!!document.querySelector('#pSt .stc[data-s="poison"]')&&document.getElementById('pName').textContent==='You'),'venom poisons: health keeps dropping after the hit, and a poison icon shows by your life bar');
  await E(()=>{const S=__qw.S;S.shots=[];S.pend=[];S.e.st='idle';S.e.t=9;S.p.poison=3;S.cds.mend=0});
  await shape('down');ok(await E(()=>__qw.S.p.poison===0&&__qw.S.cds.mend>0),'Mend cures the poison');
  await winBoss();const be=await bossEnd();
  ok(be.loot>=1&&be.chest===0&&be.skip==='Take all','the boss drops ingredients and no chest');
  ok((await p.textContent('#endT'))==='Year 2 passed'&&await E(()=>__qw.META.passed===2)&&(await p.textContent('#againBtn'))==='Start Year 3','beating the boss passes the year and opens Year 3');
  await p.click('#againBtn');await p.waitForFunction(()=>__qw.screen==='choice'||__qw.screen==='msg');
  if(await E(()=>__qw.screen==='choice'))await skip();
  await scr('msg');await p.click('#msgBtn');await scr('map');
  ok(await E(()=>__qw.RUN.year===3&&__qw.RUN.slots===4&&__qw.RUN.rows[7][0].foe==='wolf'),'Year 3 has a spellbook of 4 and ends with the Moon Wolf');
  await E(()=>__qw.open('duel','troll'));await scr('intro');await p.click('#inGo');await fight();
  await p.waitForFunction(()=>__qw.S.shots.some(s=>s.own==='foe'&&s.t>0.5),null,{timeout:20000});
  await p.screenshot({path:path.join(__dirname,'shot-phone-troll.png')});
  await E(()=>{__qw.S.p.hp=__qw.S.p.max=999});await win();await scr('choice');
  await E(()=>{__qw.RUN.row=7;__qw.open('boss','wolf')});await scr('intro');await p.click('#inGo');await fight();
  ok(await E(()=>__qw.pix().bg==='forest'),'the Moon Wolf is fought in the forest');
  await E(()=>{__qw.S.p.hp=__qw.S.p.max=999});
  await p.waitForFunction(()=>__qw.S.shots.some(s=>s.own==='foe'&&s.t>0.4),null,{timeout:20000});
  await p.screenshot({path:path.join(__dirname,'shot-phone-wolf.png')});
  await winBoss();await bossEnd();
  ok((await p.textContent('#endT'))==='Year 3 passed'&&(await p.textContent('#againBtn'))==='Start Year 4','passing Year 3 opens Year 4');

  // years 4 to 7
  await p.reload();await E(()=>__qw.setMeta({passed:3,known:['spark','parry','mend','gust','frost','ember','storm','unlock'],book:['spark','parry','frost','storm']}));
  await p.click('#newBtn');await scr('choice');await skip();await scr('msg');
  ok((await p.textContent('#msgT')).includes('Ember Cup'),'Year 4 is the Ember Cup');
  await p.click('#msgBtn');await scr('map');
  ok(await E(()=>__qw.RUN.rows[0][0].foe==='kaja'&&__qw.RUN.rows[7][0].foe==='odilex'),'Year 4 runs from Kaja to Odile in the final');
  await E(()=>__qw.open('spell'));await scr('choice');
  const y4=await p.locator('#chCards b').allTextContents();
  ok(y4.includes('Hex')&&!y4.includes('Mirror'),'Year 4 spell class teaches Hex: '+y4.join(', '));
  await skip();await scr('map');

  await E(()=>__qw.setMeta({passed:4,known:['spark','parry','mend','gust','frost','ember','storm','hex','unlock'],book:['spark','parry','frost','storm']}));
  await p.click('#newBtn');await scr('choice');await skip();await scr('msg');await p.click('#msgBtn');await scr('map');
  await E(()=>__qw.open('spell'));await scr('choice');
  ok((await p.locator('#chCards b').allTextContents()).includes('Mirror'),'Year 5 spell class teaches Mirror');
  await skip();await scr('map');
  await E(()=>{__qw.RUN.row=7;__qw.open('boss','ghost')});await scr('intro');
  ok((await p.textContent('#inName'))==='The Grey Duelist','the Year 5 boss is the Grey Duelist');
  await p.click('#inGo');await fight();
  await E(()=>{const S=__qw.S;S.p.hp=S.p.max=999;S.shots=[];S.pend=[];S.e.st='guard';S.e.guard=6;S.e.ward=true});
  await p.waitForTimeout(250);await p.screenshot({path:path.join(__dirname,'shot-phone-ghost.png')});
  await shape('up');await p.waitForFunction(()=>__qw.S.shots.some(s=>s.own==='foe'&&s.k==='back'),null,{timeout:3000});
  ok(await E(()=>__qw.S.e.hp===__qw.S.e.def.hp),'his Mirror sends your spell back at you');
  await E(()=>{const S=__qw.S;S.shots=[];S.pend=[];S.e.st='guard';S.e.guard=6;S.e.ward=true;S.cds.storm=0});
  await shape('zig');await p.waitForFunction(()=>__qw.S.e.hp<__qw.S.e.def.hp&&__qw.S.e.st!=='guard',null,{timeout:3000});
  ok(true,'Storm breaks the Mirror');
  await winBoss();await bossEnd();
  ok((await p.textContent('#againBtn'))==='Start Year 6','passing Year 5 opens Year 6');

  await p.click('#againBtn');await scr('choice');await skip();await scr('msg');await p.click('#msgBtn');await scr('map');
  ok(await E(()=>__qw.RUN.year===6&&__qw.RUN.rows[7][0].foe==='drake'),'Year 6 ends with the Cinder Drake');
  await E(()=>__qw.open('spell'));await scr('choice');
  {const t=await p.locator('#chCards b').allTextContents();ok(t.includes('Muddle')&&t.includes('Guardian'),'Year 6 spell class teaches Muddle and Guardian: '+t.join(', '))}
  // the rest of this test is about mastery: with the new spells of Years 3 to 6 known, Mirror is the only new one left
  await E(()=>{__qw.META.known.push('lift','undo','smoke','muddle','guardian','bind','reveal','disarm','blast','morph','viper','soak');__qw.open('spell')});await scr('choice');
  ok((await p.locator('#chCards b').allTextContents()).includes('Mirror')&&await p.locator('#chCards [data-kind=master]').count()===2,'Year 6 spell class offers the spell skipped in Year 5, and 2 spells to master');
  await p.click('#chCards [data-kind=master]');await scr('duel');
  const ms=await E(()=>__qw.S.practice.id),noGuide=await E(()=>__qw.S.practice.master);await practise(ms==='parry'?1:3);
  await scr('msg');ok(noGuide,'mastering is practised on the dummy from memory');
  ok(await E(m=>__qw.META.master.join()===m,ms)&&(await p.textContent('#msgT')).includes('mastered'),'hitting the dummy 3 times from memory masters it for good');
  await p.click('#msgBtn');await scr('map');
  await E(()=>{__qw.RUN.row=7;__qw.open('boss','drake')});await scr('intro');
  ok(await E(()=>!!document.querySelector('#inMoves button[aria-label="Block"]')&&!document.querySelector('#inMoves button[aria-label="Dodge"]')&&!document.querySelector('#inMoves button[aria-label="Parry"]')),'the drake\'s card lists Block, not Dodge or Parry');
  await p.click('#inGo');await fight();
  ok(await p.locator('#slots .slot',{hasText:'+'}).count()===1,'a mastered spell shows a + in the duel');
  await E(()=>{const S=__qw.S;S.p.hp=S.p.max=999;S.e.st='wind';S.e.spell='breath';S.e.windMax=1;S.e.t=0.05});
  await p.waitForFunction(()=>__qw.S.shots.filter(s=>s.own==='foe').length>=3,null,{timeout:8000,polling:'raf'});
  await p.screenshot({path:path.join(__dirname,'shot-phone-drake.png')});
  ok(true,'fire breath is a stream of shots');
  await E(()=>{__qw.S.shots=[];__qw.S.pend=[]});await winBoss();await bossEnd();

  await p.click('#againBtn');await scr('choice');await skip();await scr('msg');
  ok((await p.textContent('#msgT'))==='Seventh year','Year 7 opens after the drake');
  await p.click('#msgBtn');await scr('map');
  await p.screenshot({path:path.join(__dirname,'shot-phone-map7.png')});
  await E(()=>{__qw.RUN.row=7;__qw.open('boss','vellk')});await scr('intro');
  await p.screenshot({path:path.join(__dirname,'shot-phone-vell.png')});
  await p.click('#inGo');await fight();await E(()=>{__qw.S.p.hp=__qw.S.p.max=999});await winBoss();await bossEnd();
  ok((await p.textContent('#endT'))==='Year 7 passed'&&(await p.textContent('#againBtn'))==='Back to the title'&&(await p.textContent('#endP')).includes('graduate'),'beating Vell in Year 7 ends the game: you graduate');
  await p.click('#againBtn');await scr('title');
  ok(await p.locator('.yr:disabled').count()===0,'all 7 years stay open on the title');
  await p.screenshot({path:path.join(__dirname,'shot-phone-title.png')});

  // desktop
  const d=await (await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'})).newPage();watch(d);await d.goto(URL);await d.evaluate(()=>{__qw.META.tutDone=1});
  await d.click('#newBtn');await d.click('#chCards [data-kind="hall"]:last-child');await d.click('#msgBtn');
  const mapR=await d.locator('#mapBox').boundingBox(),side=await d.locator('.side').boundingBox();
  ok(side.x>=mapR.x+mapR.width&&!await d.isVisible('#bookMore')&&await d.locator('.side .bx').count()===7,'desktop: the boxes (with the finisher box) and the spellbook sit beside the map, without the spell texts (tap a box to read one)');
  await d.screenshot({path:path.join(__dirname,'shot-desktop-map.png')});
  // desktop review (2026-12-07): the map grows, a room under the mouse is described, keys open the bag, book and menu
  ok(await d.evaluate(()=>(document.getElementById('mapBox')._s||1)>1.05&&/scale/.test(document.querySelector('#mapBox .mapin').style.transform)),'desktop: the map grows to fill the height');
  {const nb=await d.locator('#mapBox .node[data-r="2"]').first().boundingBox();await d.mouse.move(nb.x+nb.width/2,nb.y+nb.height/2);
   ok(await d.evaluate(()=>/steps? ahead/.test(document.getElementById('boxInfo').textContent)&&document.querySelectorAll('.node.hov').length===1),'desktop: pointing at a room outlines it and says what is in it');}
  await d.keyboard.press('b');await d.waitForTimeout(300);const kb=await d.evaluate(()=>!document.getElementById('bag').hidden);await d.keyboard.press('Escape');await d.waitForTimeout(700);
  await d.keyboard.press('s');await d.waitForTimeout(300);const ks=await d.evaluate(()=>!document.getElementById('book').hidden);await d.keyboard.press('Escape');await d.waitForTimeout(700);
  await d.keyboard.press('Escape');await d.waitForTimeout(300);const km=await d.evaluate(()=>__qw.screen==='pause');await d.keyboard.press('Escape');await d.waitForTimeout(300);
  ok(kb&&ks&&km&&await d.evaluate(()=>__qw.screen==='map'),'desktop: B opens the bag, S the spellbook, Esc the menu and back');
  ok(await d.isVisible('#mapKeys'),'desktop: the map lists its keys');
  ok(await d.evaluate(()=>/^url\(/.test(document.getElementById('map').style.backgroundImage)&&!document.getElementById('roomInfo')),'desktop: the run\'s page is paper, and room notes sit in the side panel\'s line, not a box');
  await d.click('.node.open');await d.click('#inGo');
  await d.waitForFunction(()=>__qw.S.phase==='fight',null,{timeout:8000});
  const hudW=(await d.locator('.bot .in').boundingBox()).width;
  ok(hudW<=1080&&hudW>720,'desktop: the duel bars are wider, at most 1080 px ('+hudW+')');
  ok(await d.isVisible('#keyHint'),'desktop: the duel shows its keys under the bars');
  {const sb=await d.locator('.slot[data-k="parry"]').boundingBox();await d.mouse.move(sb.x+10,sb.y+10);ok(await d.evaluate(()=>__qw.S.ghost&&__qw.S.ghost.k==='parry'),'desktop: pointing at a spell button shows its shape');}
  await d.mouse.move(720,620);await d.mouse.down();await d.mouse.move(720,420,{steps:5});await d.mouse.up();
  ok(await d.evaluate(()=>__qw.S.cds.spark>0),'desktop: the mouse draws spells');
  await d.waitForFunction(()=>__qw.S.shots.some(s=>s.own==='foe'&&s.t>s.travel*0.6),null,{timeout:20000});
  await d.screenshot({path:path.join(__dirname,'shot-desktop-duel.png')});

  // the home plan with rivals in their rooms, and the letter that opens and folds between menus (motion on)
  const m=await (await b.newContext({viewport:{width:412,height:800}})).newPage();watch(m);await m.goto(URL);await m.evaluate(()=>{__qw.META.tutDone=1});
  await m.waitForTimeout(1500);
  const home=await m.evaluate(()=>({w:document.getElementById('homeCv').width,tags:[...document.querySelectorAll('#homeWalk canvas.tag')].map(t=>t.dataset.name),figs:document.querySelectorAll('#homeWalk .inkf').length,fp:document.querySelectorAll('#homeWalk .fp').length}));
  ok(home.w>=400,'home: the school plan is drawn behind the title ('+home.w+' px)');
  ok(home.tags.length===7&&home.tags.includes('Pip')&&home.figs===0,'home: no figures, only name banners walk the plan '+JSON.stringify(home.tags));
  ok(home.tags.filter(t=>t==='You').length===1,'home: one walker, You, under its own banner');
  const icons=await m.evaluate(()=>__qw.homeIcons().join());
  ok(['n_spell','n_potion','crest:lantern','crest:tide','crest:thorn'].every(k=>icons.includes(k)),'home: classroom and cauldron icons and the three dorm crests on a phone '+icons);
  { const dp=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();watch(dp);await dp.goto(URL);await dp.waitForTimeout(1500);
    const dh=await dp.evaluate(()=>({hall:__qw.homeHall(),icons:__qw.homeIcons().length,figs:document.querySelectorAll('#homeWalk .inkf').length}));
    ok(dh.hall&&dh.hall.L&&dh.hall.R&&dh.hall.spots>=8&&dh.icons===12&&dh.figs===0,'home on a desktop: the Great Hall has doors and spots on both sides of the card, twelve room icons, no figures '+JSON.stringify(dh));
    const pk=await dp.evaluate(()=>({pip:__qw.foeDef('pip').hp-__qw.FOE_DEFS.pip.hp,odile:__qw.foeDef('odile').cdx,bram:__qw.foeDef('bram').par,voss:__qw.foeDef('voss').par/__qw.FOE_DEFS.voss.par,l5:__qw.lanternHp(5)}));
    ok(pk.pip===5&&pk.odile===0.88&&Math.abs(pk.bram-0.195)<1e-9&&Math.abs(pk.voss-1.3)<1e-9&&pk.l5===7,'rivals get their hall\'s gift: Lantern +5 health (+7 from Year 5), Tide recharge x0.88, Thorn parries 30% more '+JSON.stringify(pk));
    await dp.close() }
  await m.waitForFunction(()=>document.querySelectorAll('#homeWalk .fp').length>=3,null,{timeout:20000}).catch(()=>{});
  ok(await m.evaluate(()=>document.querySelectorAll('#homeWalk .fp').length>=3),'home: You walk the plan and leave footprints');
  await m.click('#helpBtn');
  ok(await m.evaluate(()=>document.querySelector('#help .card').classList.contains('unfold')&&!!document.querySelector('#letter .env.open')),'letter: a menu comes out of the envelope and unfolds');
  await m.waitForTimeout(1200);
  ok(await m.evaluate(()=>!document.querySelector('#help .card.unfold')&&!document.querySelector('#letter .env')),'letter: the envelope is gone once the card is open');
  await m.evaluate(()=>{__qw.setMeta({passed:0});});await m.waitForTimeout(900);
  await m.click('#newBtn');await m.waitForTimeout(900);
  if(await m.evaluate(()=>__qw.screen)==='choice'){await m.evaluate(()=>document.querySelector('#choice button.big').click());await m.waitForTimeout(900)}
  await m.click('#msgBtn');
  const fold=await m.evaluate(()=>({scr:__qw.screen,card:!!document.querySelector('#letter .card.fold'),ids:document.querySelectorAll('#letter [id]').length,env:!!document.querySelector('#letter .env.close')}));
  ok(fold.scr==='map'&&fold.card&&fold.env&&fold.ids===0,'letter: going to the map folds the card back into the envelope '+JSON.stringify(fold));
  await m.waitForTimeout(1000);
  const uf=await m.evaluate(()=>({leaves:document.querySelectorAll('#mapBox .fold3 .lf').length,blank:!!document.querySelector('#mapBox .planblank'),mode:(document.querySelector('#mapBox .planblank')||{dataset:{}}).dataset.mode,inking:document.querySelector('#mapBox .mapin').classList.contains('inking'),flag:__qw.RUN.unfolded}));
  ok(uf.leaves===2&&uf.blank&&uf.mode==='lines'&&uf.inking&&uf.flag===1,'map: the first map of a year unfolds in three over blank paper '+JSON.stringify(uf));
  await m.waitForTimeout(7600);
  const uf2=await m.evaluate(()=>{const mi=document.querySelector('#mapBox .mapin');return {fold:!!mi.querySelector('.fold3'),blank:!!mi.querySelector('.planblank'),cls:mi.className,hidden:[...mi.children].filter(e=>getComputedStyle(e).visibility==='hidden'||e.matches('.node')&&getComputedStyle(e).opacity==='0').length,tags:mi.querySelectorAll('.ntag').length}});
  ok(!uf2.fold&&!uf2.blank&&uf2.cls==='mapin'&&uf2.hidden===0&&uf2.tags>=3,'map: then the ink has drawn the rooms, names and steps '+JSON.stringify(uf2));
  await m.waitForTimeout(1000);
  const idl=await m.evaluate(()=>{const f=[...document.querySelectorAll('#mapBox .inkf')];return {n:f.length,anim:f[0]&&getComputedStyle(f[0]).animationName}});
  ok(idl.n>=3&&idl.anim==='inkidle','map: the rivals still to come breathe in ink '+JSON.stringify(idl));
  await m.click('#bagBtn');await m.waitForTimeout(1900);
  const bgl=await m.evaluate(()=>({pots:document.querySelectorAll('#bagPots .mat').length,full:document.querySelectorAll('#bagPots .mat:not(.none)').length,rcp:document.querySelectorAll('#bagRcps .rcp').length}));
  ok(bgl.pots===3&&bgl.full>=1&&bgl.rcp===5,'bag: the potions you carry (3 places) and the 5 recipes are in the bag '+JSON.stringify(bgl));
  await m.click('#bagRcps .rcp');ok((await m.textContent('#bagInfo')).startsWith('Healing potion'),'bag: tapping a recipe says what it needs');
  await m.click('#bagPots .mat');ok((await m.textContent('#bagInfo')).includes('healing potion')||(await m.textContent('#bagInfo')).includes('Healing'),'bag: tapping a potion says what it does');
  await m.click('#bagClose');
  ok(await m.evaluate(()=>document.getElementById('bag').classList.contains('shut')&&document.getElementById('bagPic').classList.contains('close')),'bag: closing plays the flap shutting');
  await m.waitForTimeout(1000);ok(!(await m.isVisible('#bag')),'bag: then the sheet is gone');
  await m.click('#bookBtn');ok(await m.evaluate(()=>document.getElementById('tome').classList.contains('open')),'book: the cover swings open');
  await m.waitForTimeout(1300);
  const bk=await m.evaluate(()=>({book:document.querySelectorAll('#bookBody .matgrid')[0].querySelectorAll('.mat').length,known:document.querySelectorAll('#bookBody .mat[data-k^="s:"]').length,locked:document.querySelectorAll('#bookBody .mat[data-k^="x:"]').length,rcp:document.querySelectorAll('#bookBody .rcp:not([data-k^="c:"])').length,combos:document.querySelectorAll('#bookBody .rcp[data-k^="c:"]').length,other:document.querySelectorAll('#bookBody .mat[data-k^="m:"],#bookBody .mat[data-k^="p:"]').length}));
  ok(bk.book>=2&&bk.rcp===0&&bk.combos===15&&bk.other===0&&bk.locked>0,'book: only spells: your spellbook in little boxes, every spell (unknown ones locked); no potions, recipes or ingredients '+JSON.stringify(bk));
  await m.waitForTimeout(1500);
  ok(await m.evaluate(()=>{const d=document.getElementById('tomeInk').getContext('2d').getImageData(0,0,192,192).data,L=[0,0];for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(d[(y*192+x)*4+3])L[x<104?0:1]++;return L[0]>5&&L[1]>5}),'book: the spells of your spellbook are written on both pages');
  await m.click('#bookClose');ok(await m.evaluate(()=>document.getElementById('tome').classList.contains('close')),'book: closing swings the cover shut');
  await m.waitForTimeout(1000);ok(!(await m.isVisible('#book')),'book: then it is gone');
  const n0=await m.evaluate(()=>document.querySelectorAll('#homeWalk .fp').length);await m.waitForTimeout(700);
  ok(await m.evaluate(n=>document.querySelectorAll('#homeWalk .fp').length<=n,n0),'home: nobody walks while the title is closed');
  // the map's menu: resume, restart the year (two taps), title
  const r0=await m.evaluate(()=>({y:__qw.RUN.year,row:__qw.RUN.row,known:__qw.META.known.length}));
  await m.click('#mapMenuBtn');await m.waitForTimeout(900);
  ok(await m.evaluate(()=>__qw.screen==='pause'&&document.getElementById('pauseT').textContent==='Menu'&&document.getElementById('restartBtn').textContent==='Restart Year '+__qw.RUN.year),'menu: the map has a menu with Restart this year');
  await m.click('#resumeBtn');await m.waitForTimeout(900);ok(await m.evaluate(()=>__qw.screen==='map'),'menu: Resume goes back to the map');
  const st0=await m.evaluate(()=>JSON.stringify(__qw.RUN.start));
  await m.evaluate(()=>{__qw.META.mats={water:9,sunleaf:3};__qw.META.known.push('frost');__qw.META.combos=['shatter']});
  await m.click('#mapMenuBtn');await m.waitForTimeout(900);await m.click('#restartBtn');
  ok(await m.evaluate(()=>__qw.screen==='pause'&&/Tap again/.test(document.getElementById('restartBtn').textContent)),'menu: the first tap on Restart only asks again');
  await m.click('#restartBtn');await m.waitForTimeout(900);
  const r1=await m.evaluate(()=>({s:__qw.screen,y:__qw.RUN&&__qw.RUN.year,row:__qw.RUN&&__qw.RUN.row,known:__qw.META.known.length}));
  ok(r1.s!=='pause'&&r1.y===r0.y&&r1.row===0&&r1.known===r0.known,'menu: the second tap starts the year again from step 1 and keeps the spells '+JSON.stringify([r0,r1]));
  ok(await m.evaluate(s0=>{const st=JSON.parse(s0),M=__qw.META;return !!st&&JSON.stringify(M.mats)===JSON.stringify(st.mats)&&JSON.stringify(M.known)===JSON.stringify(st.known)&&!(M.combos||[]).includes('shatter')&&!/"water":9/.test(localStorage.getItem('quickwand.meta'))},st0),'menu: restarting puts spells, spellbook, ingredients and combos back to how the year began');
  for(let k=0;k<5&&await m.evaluate(()=>__qw.screen!=='map');k++){const sc=await m.evaluate(()=>__qw.screen);await m.click(sc==='choice'?'#chSkip':'#msgBtn').catch(()=>{});await m.waitForTimeout(900)}
  if(await m.evaluate(()=>__qw.screen==='map')){await m.click('#mapMenuBtn');await m.waitForTimeout(900);await m.click('#quitBtn');await m.waitForTimeout(900);
    ok(await m.evaluate(()=>__qw.screen==='title'&&!document.getElementById('contBtn').hidden),'menu: Title goes to the title and the run can be continued')}
  // on the map, You walk to the room you pick before going in
  await m.click('#contBtn');await m.waitForTimeout(1500);
  if(await m.evaluate(()=>__qw.screen==='map')){await m.evaluate(()=>{const mi=document.querySelector('#mapBox .mapin');if(mi)mi.click()});await m.waitForTimeout(300);
    const y0=await m.evaluate(()=>document.querySelector('#mapBox .you').offsetTop);
    await m.evaluate(()=>document.querySelector('#mapBox .node.open').click());await m.waitForTimeout(150);
    const w1=await m.evaluate(()=>({s:__qw.screen,walking:document.querySelector('#mapBox .mapin').classList.contains('walking'),now:document.querySelectorAll('#mapBox .fp.now').length,y:document.querySelector('#mapBox .you').offsetTop}));
    await m.waitForFunction(()=>__qw.screen!=='map',null,{timeout:5000}).catch(()=>{});
    ok(w1.s==='map'&&w1.walking&&w1.now>=1&&w1.y<y0&&await m.evaluate(()=>__qw.screen==='intro'),'map: You walk up to the room step by step, then go in '+JSON.stringify([y0,w1]))}

  // the test lab: any rival, spells, potions and wand, with nothing saved
  const L=await (await b.newContext({viewport:{width:412,height:800},reducedMotion:'reduce'})).newPage();watch(L);await L.goto(URL);await L.waitForTimeout(600);
  const before=await L.evaluate(()=>JSON.stringify([__qw.META.mats,__qw.META.wand,__qw.META.known,localStorage.getItem('quickwand.run')]));
  await L.click('#labBtn');await L.waitForTimeout(300);
  ok(await L.evaluate(()=>__qw.screen==='practice'&&document.querySelectorAll('#prFoes .mat').length===21&&document.querySelectorAll('#prSpells .mat').length===23),'lab: the test lab lists 21 rivals (the rat too) and all 23 duel spells');
  await L.click('#prFoes [data-f="imp"]');await L.click('#prSpells [data-s="storm"]');await L.click('#prSpells [data-s="ember"]');
  await L.click('#prSlots [data-i="2"]');await L.click('#prPots [data-p="quick"]');await L.click('#prPots [data-p="bark"]');await L.click('#prWands [data-w="yew"]');await L.click('#prRules [data-r="endless"]');
  ok((await L.textContent('#prGo'))==='Duel Imp','lab: the button names the rival');
  await L.click('#prGo');await L.waitForFunction(()=>__qw.S.phase==='fight',null,{timeout:8000});
  const lr=await L.evaluate(()=>({foe:__qw.S.foe,lab:__qw.RUN.lab,book:__qw.RUN.book,pots:__qw.RUN.potions.map(q=>q.k),wand:__qw.myWand().k||null,yew:__qw.RUN.wand,bg:__qw.S.bg}));
  ok(lr.foe==='imp'&&lr.lab===1&&lr.book.join()==='spark,parry,frost,ember'&&lr.pots.join()==='sleep,quick,bark'&&lr.yew==='yew','lab: the duel uses the picks '+JSON.stringify(lr));
  await L.evaluate(()=>{__qw.S.p.hp=1});
  await L.waitForFunction(()=>__qw.S.p.hp===__qw.S.p.max,null,{timeout:20000}).catch(()=>{});
  ok(await L.evaluate(()=>__qw.screen==='duel'&&__qw.S.phase==='fight'&&__qw.S.p.hp===__qw.S.p.max),'lab: with endless health a hit at 1 health fills it up again');
  await L.evaluate(()=>{__qw.RUN.still=true;__qw.S.e.st='idle';__qw.S.e.spell=null;__qw.S.shots.length=0});await L.waitForTimeout(2500);
  ok(await L.evaluate(()=>__qw.S.e.st==='idle'&&!__qw.S.shots.some(s=>s.own==='foe')),'lab: a rival that stands still casts nothing');
  await L.evaluate(()=>{__qw.S.e.hp=1});
  const sp=await L.evaluate(()=>__qw.shapePts('up'));await L.mouse.move(106+sp[0][0]*200,420+sp[0][1]*200);await L.mouse.down();for(const q of sp.slice(1))await L.mouse.move(106+q[0]*200,420+q[1]*200,{steps:3});await L.mouse.up();
  await L.waitForFunction(()=>__qw.screen==='practice',null,{timeout:8000}).catch(()=>{});
  ok(await L.evaluate(()=>__qw.screen==='practice'&&/You beat/.test(document.getElementById('prInfo').textContent)),'lab: winning goes back to the lab');
  ok(before===await L.evaluate(()=>JSON.stringify([__qw.META.mats,__qw.META.wand,__qw.META.known,localStorage.getItem('quickwand.run')])),'lab: ingredients, wand, spells and the saved run are untouched');

  // the six spells added 2026-12-08 are in the lab, their strokes cast them, and each does what it says
    ok(await L.evaluate(()=>['lift','undo','smoke','guardian','muddle','bulwark'].every(k=>document.querySelector('#prSpells [data-s="'+k+'"]'))),'lab: the six new spells can be picked');
  const cast6={};
  for(const book of [['lift','undo','smoke','guardian'],['muddle','bulwark']]){
    await L.evaluate(bk=>{const o=__qw.sim.load();o.foe='odile';o.book=bk;o.endless=true;o.still=true;__qw.sim.set(o);__qw.sim.duel()},book);
    await L.waitForFunction(()=>__qw.S.phase==='fight',null,{timeout:8000});
    for(const id of book){const pts=await L.evaluate(i=>__qw.shapePts(__qw.SPELLS[i].shape),id);await L.mouse.move(106+pts[0][0]*200,420+pts[0][1]*200);await L.mouse.down();for(const q of pts.slice(1))await L.mouse.move(106+q[0]*200,420+q[1]*200,{steps:2});await L.mouse.up();
      await L.waitForTimeout(150);cast6[id]=await L.evaluate(i=>__qw.S.cds[i]>0,id)}
    await L.evaluate(()=>{__qw.endDuel(true)});await L.waitForFunction(()=>__qw.screen==='practice',null,{timeout:8000})}
  ok(Object.values(cast6).every(Boolean),'new spells: drawing each stroke casts it '+JSON.stringify(cast6));
  const ef=await L.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='odile';o.book=['lift','undo','smoke','guardian'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,r={};S.phase='fight';
    const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    const shot=x=>S.shots.push(Object.assign({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false},x||{}));
    // Lift: a shield drops, no parry while lifted
    e.st='guard';e.guard=9;S.cds.lift=0;Q.cast('lift');r.lift=e.st==='idle'&&e.lift>0;e.def.par=1;e.t=9;S.shots.length=0;S.shots.push({own:'me',k:'spark',t:0.2,travel:0.42,dmg:1,col:'#fff',core:'#fff'});const h0=e.hp;run(40);r.liftNoParry=e.hp===h0-1;
    // Undo: burning, poison, hex gone; for 3 s nothing sticks
    e.st='frozen';e.frozen=99;S.p.burn=3;S.p.poison=3;S.p.hex=4;S.cds.undo=0;Q.cast('undo');r.undo=!S.p.burn&&!S.p.poison&&!S.p.hex;shot({freeze:2,burn:3});run(10);r.undoSafe=!(S.p.sleep>0)&&!(S.p.burn>0);
    // Smoke: the next attack misses
    S.p.hp=S.p.max;S.cds.smoke=0;Q.cast('smoke');r.smoke=e.smoke>0;e.st='idle';e.frozen=0;e.t=0;run(400,()=>S.shots.some(s=>s.own==='foe'));const w=S.shots.find(s=>s.own==='foe');r.smokeWide=!!w&&w.wide&&!(e.smoke>0);
    S.p.shieldAt=-9;const hp1=S.p.hp;run(200,()=>!S.shots.some(s=>s.own==='foe')&&!S.pend.length);r.smokeMiss=S.p.hp===hp1&&S.said.some(t=>/smoke/.test(t));
    // Guardian: blocks the next spell, even a curse, then is gone
    e.st='frozen';e.frozen=99;S.shots.length=0;S.pend.length=0;S.cds.guardian=0;Q.cast('guardian');const hp2=S.p.hp;S.fx.length=0;S.ringLast=null;shot({curse:3});run(10);r.guard=S.p.hp===hp2&&!(S.p.sleep>0);r.guardRing=S.ringLast==='guard'&&!S.fx.some(q=>q.k==='block'||q.k==='guardian');shot();run(10);r.guardOnce=S.p.hp<hp2;
    // a plain (late) parry block: the pale circle and its own effect
    S.fx.length=0;S.ringLast=null;S.p.guardUntil=-9;S.p.shieldAt=S.clock-0.5;shot({t:0.99});run(4);r.plainBlock=S.ringLast==='parry'&&S.fx.some(q=>q.k==='parry_hit')&&!S.fx.some(q=>q.k==='parry_perfect');S.shots.length=0;S.p.shieldAt=-9;
    // Muddle: the next attack hits the rival
    S.p.hp=S.p.max;e.muddle=6;e.st='idle';e.frozen=0;e.t=0;const eh=e.hp;run(400,()=>e.hp<eh||S.shots.some(s=>s.own==='foe'));r.muddle=e.hp<eh&&!S.shots.some(s=>s.own==='foe')&&!(e.muddle>0);
    // Bulwark: every spell blocked for 2 s
    e.st='frozen';e.frozen=99;S.shots.length=0;S.pend.length=0;S.p.wallUntil=S.clock+2;S.p.wallHp=99;const hp3=S.p.hp;shot();shot({heavy:true,dmg:8});S.fx.length=0;shot({curse:2});run(10);r.wall=S.p.hp===hp3&&!(S.p.sleep>0);r.wallNoDome=!S.fx.some(q=>q.k==='block')&&S.p.wallHit>0;run(130);shot();run(10);r.wallEnds=S.p.hp<hp3;
    return r});
  ok(Object.values(ef).every(Boolean),'new spells: Lift, Undo, Smoke, Guardian, Muddle and Bulwark work '+JSON.stringify(ef));
  // Lift by hand (2026-12-12): grab the lifted rival, drag to the top, let go: 4 damage; let go low: none; the line follows; the top strip fades
  await L.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='odile';o.book=['lift','spark','parry','storm'];o.endless=true;o.still=true;Q.set(o);Q.duel()});
  await L.waitForFunction(()=>__qw.S.phase==='fight'&&!__qw.S.entry,null,{timeout:20000});
  const lfAt=()=>L.evaluate(()=>{__qw.S.cds.lift=0;__qw.sim.cast('lift');const f=__qw.liftH.pos(),b=__qw.liftH.base();return {x:f.x+f.w/2,y:f.y+f.h*0.5-b,max:__qw.liftH.max(),hp:__qw.S.e.hp}});
  await L.waitForTimeout(450);let P=await lfAt();await L.waitForTimeout(450);P=await lfAt();
  await L.mouse.move(P.x,P.y);await L.mouse.down();for(let i=1;i<=8;i++){await L.mouse.move(P.x,P.y-i*P.max/8*1.2);await L.waitForTimeout(25)}
  const lh=await L.evaluate(()=>({g:!!__qw.S.grab,top:__qw.S.e.lup>=__qw.liftH.max()-1,fade:document.getElementById('hud').classList.contains('lifting')}));
  await L.mouse.up();await L.waitForTimeout(700);const l1=await L.evaluate(()=>({hp:__qw.S.e.hp,lift:__qw.S.e.lift,fade:document.getElementById('hud').classList.contains('lifting')}));
  await L.waitForTimeout(300);const Q2=await lfAt();await L.waitForTimeout(450);await L.mouse.move(Q2.x,Q2.y);await L.mouse.down();await L.mouse.up();await L.waitForTimeout(700);const l2=await L.evaluate(()=>__qw.S.e.hp);
  ok(lh.g&&lh.top&&lh.fade&&l1.hp===P.hp-4&&l1.lift===0&&!l1.fade&&l2===l1.hp,'Lift by hand: drag to the top and let go for 4, a low drop does nothing '+JSON.stringify([lh,l1,l2,P.hp]));
  // a rival's Lift on you (2026-12-12): they hold you up, then drop you for damage by height; hitting them breaks you free
  const hd=await L.evaluate(async()=>{const S=__qw.S,w=ms=>new Promise(r=>setTimeout(r,ms));S.p.hp=S.p.max;const h0=S.p.hp;__qw.foeAct('lift');S.held.at=2;await w(1200);const up=!!S.held&&S.held.h>0.5;
    await w(1600);const a=h0-S.p.hp;__qw.foeAct('lift');S.held.at=2.4;S.cds.spark=0;__qw.sim.cast('spark');await w(2000);return {up,a,free:S.said.includes('You broke free!'),gone:!S.held}});
  ok(hd.up&&hd.a===4&&hd.free&&hd.gone,'a rival\'s Lift: held up, dropped for 4; a hit breaks you free '+JSON.stringify(hd));
  // Viper (2026-12-08, his ask): a snake walks slowly to the rival, bites for 1 and poisons for 3; rivals cast it too; a Spark kills a snake on the way
  const vp=await L.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='odile';o.book=['viper','gust','bulwark','glow'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,d=e.def,r={};S.phase='fight';d.par=0;d.dodge=0;
    const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    const shot=x=>S.shots.push(Object.assign({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false},x||{}));
    const still=()=>{e.st='frozen';e.frozen=99;S.shots.length=0;S.pend.length=0};
    r.spell=__qw.SPELLS.viper.shape==='ess'&&__qw.SPELLS.smoke.shape==='dub'&&__qw.SPELLS.glow.shape==='star'&&__qw.SPELLS.glow.name==='Boost'&&__qw.YEARS[2].pool.includes('viper');
    still();S.cds.viper=0;const h0=e.hp;Q.cast('viper');r.out=S.pets.length===1&&S.pets[0].own==='me'&&!S.shots.length;
    S.cds.viper=0;Q.cast('viper');r.one=S.pets.length===1;
    run(60);r.slow=e.hp===h0&&S.pets.length===1;run(170);r.bite=e.hp===h0-1&&e.poison>0&&!S.pets.length;run(240);r.poison=e.hp===h0-4&&!(e.poison>0);
    // theirs: it walks at you, your Spark goes at it and kills it
    still();__qw.foeAct('viper');r.foe=S.pets.length===1&&S.pets[0].own==='foe'&&!__qw.foeMay('viper');const p0=S.p.hp,e0=e.hp;S.cds.spark=0;Q.cast('spark');r.aim=!!S.shots[0].petT;run(90,()=>!S.shots.length);r.kill=!S.pets.length&&e.hp===e0&&S.p.hp===p0&&S.petKills>=1&&__qw.foeMay('viper');
    // theirs again: Gust blows it away; left alone it bites: 1 damage and poison
    still();__qw.foeAct('viper');S.cds.gust=0;Q.cast('gust');run(2);r.gust=!S.pets.length;
    still();S.p.poison=0;__qw.foeAct('viper');const p1=S.p.hp;run(400,()=>!S.pets.length);r.bitten=S.p.hp===p1-1&&S.p.poison>0;S.p.poison=0;
    // a rival's Spark can go at your snake (chance; forced here)
    still();S.cds.viper=0;Q.cast('viper');const R=Math.random,p3=S.p.hp;Math.random=()=>0;__qw.launchFoe('spark');Math.random=R;r.swat=!!S.shots[S.shots.length-1].petT;run(200,()=>!S.shots.length);r.swatKill=!S.pets.length&&S.p.hp===p3;S.pets.length=0;
    // Bulwark has health: 10 points or 6 seconds; a curse counts as 3
    still();S.cds.bulwark=0;Q.cast('bulwark');r.wallHp=S.p.wallHp===10&&S.p.wallUntil>S.clock+5&&__qw.SPELLS.bulwark.cd===20;const p2=S.p.hp;shot();run(10);shot({curse:2,dmg:1});run(10);r.holds=S.p.hp===p2&&S.p.wallHp===3&&S.p.wallUntil>S.clock;
    shot();run(10);r.falls=S.p.hp===p2&&!(S.p.wallUntil>S.clock);shot();run(10);r.open=S.p.hp<p2;
    // the wall stands until its health is gone, and its recharge waits for the fall
    still();S.p.wallUntil=-9;S.cds.bulwark=0;Q.cast('bulwark');const c0=S.cds.bulwark;run(600);r.stays=S.p.wallUntil>S.clock&&S.cds.bulwark===c0;S.p.wallUntil=-9;run(60);r.recharge=S.cds.bulwark<c0;
    // a snake that meets a wall gnaws it down, then bites
    still();S.pets.length=0;e.poison=0;e.wallUntil=S.clock+1e6;e.wallHp=3;const e4=e.hp;S.cds.viper=0;Q.cast('viper');run(200);r.atWall=S.pets.length===1&&S.pets[0].atWall===1&&e.hp===e4;run(80);r.gnaw=e.wallHp<3&&e.wallHp>0&&e.hp===e4;run(600,()=>!S.pets.length);r.through=!(e.wallUntil>S.clock)&&e.hp===e4-1;
    still();e.poison=0;S.p.wallUntil=S.clock+1e6;S.p.wallHp=10;__qw.foeAct('viper');const p4=S.p.hp;run(200);r.myWall=S.pets.length===1&&S.pets[0].atWall===1&&S.p.wallHp<10&&S.p.hp===p4;S.pets.length=0;S.p.wallUntil=-9;
    // status icons by the life bars; a toad shows only its nibble
    S.p.poison=3;S.p.burn=2;S.p.sleep=2;S.p.zz='Frozen';e.poison=3;e.st='frozen';e.frozen=2;e.asleep=false;Q.hud();const has=(q,k)=>!!document.querySelector(q+' .stc[data-s="'+k+'"]');
    r.chips=has('#pSt','poison')&&has('#pSt','burn')&&has('#pSt','frozen')&&has('#eSt','poison')&&has('#eSt','frozen')&&!has('#pSt','sleep');const cr=[...document.querySelectorAll('#eSt .stc')].pop().getBoundingClientRect(),nr=document.getElementById('eName').getBoundingClientRect(),br=document.getElementById('eHp').parentElement.getBoundingClientRect(),tx=document.getElementById('eTxt').getBoundingClientRect();r.right=cr.right>br.right-110&&cr.right<=tx.left&&cr.top<nr.bottom&&cr.bottom>nr.top&&cr.bottom<=br.top;S.p.poison=S.p.burn=S.p.sleep=0;e.poison=0;
    e.st='idle';e.frozen=0;e.morph=2;Q.hud();r.toad=[...document.querySelectorAll('#eSp .eslot')].map(x=>x.dataset.k).join()==='nibble';e.morph=0;Q.hud();r.back=document.querySelectorAll('#eSp .eslot').length>1;
    const F=__qw.fx().fly;r.lines=!F.dread&&F.nibble==='fangs'&&F.bite==='fangs'&&!F.hollow;
    return r});
  ok(vp.spell&&vp.out&&vp.one&&vp.slow&&vp.bite&&vp.poison,'Viper: S casts a snake that walks slowly to the rival, bites for 1 and poisons for 3 more; only one at a time '+JSON.stringify(vp));
  ok(vp.foe&&vp.aim&&vp.kill&&vp.gust&&vp.bitten&&vp.swat&&vp.swatKill,'Viper: a rival sends one too; your Spark goes at it and kills it, Gust blows it away, left alone it bites and poisons you, and a rival\'s Spark can kill yours '+JSON.stringify(vp));
  ok(vp.wallHp&&vp.holds&&vp.falls&&vp.open&&vp.stays&&vp.recharge,'Bulwark has health: it stands until 10 damage is done (a curse counts as 3), the spell that breaks it is still stopped, and it recharges only once it has fallen '+JSON.stringify(vp));
  ok(vp.atWall&&vp.gnaw&&vp.through&&vp.myWall,'Viper: a snake that meets a wall stays and gnaws it down, then bites; a rival\'s snake does the same to yours '+JSON.stringify(vp));
  // rival Morph (his request, 2026-12-09: "rivals can use the same spells I have, like make me a toad"): from Year 6 a hit makes you a toad for 2 s
  const tm=await L.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='voss';o.book=['spark','parry','mend','frost'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,r={};S.phase='fight';e.def.par=0;e.def.dodge=0;
    const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};e.st='frozen';e.frozen=99;S.shots.length=0;S.pend.length=0;S.p.undoUntil=-9;S.p.shieldAt=-9;
    const h0=S.p.hp;__qw.launchFoe('morph',0);const s=S.shots[S.shots.length-1];r.shot=s.morph===2&&s.dmg===0;s.t=s.travel*0.97;run(10);
    r.toad=S.p.toad>S.clock+1.5&&S.p.hp===h0&&!__qw.foeMay('morph');S.cds.spark=0;r.noCast=Q.cast('spark')===false&&!S.shots.some(q=>q.own==='me');
    const eh=e.hp;__qw.meNibble({x:200,y:400});__qw.meNibble({x:200,y:400});r.one=S.shots.filter(q=>q.own==='me'&&q.k==='nibble').length===1;run(60);r.nibble=e.hp===eh-1;
    run(120);S.cds.spark=0;r.back=!(S.clock<S.p.toad)&&Q.cast('spark')!==false;return r});
  const yr=await L.evaluate(()=>{__qw.setMeta({passed:6,known:['spark','parry'],book:['spark','parry'],tutDone:1,kp:9});__qw.startYear(5);const a=__qw.foeMoves('voss');__qw.startYear(6);const b=__qw.foeMoves('voss');return {y5:a.includes('morph'),y6:b.includes('morph')}});
  ok(Object.values(tm).every(Boolean)&&!yr.y5&&yr.y6,'rival Morph: from Year 6 a hit turns you into a toad for 2 s; you can only nibble for 1 (one per 0.6 s), no spells; then you are back '+JSON.stringify([tm,yr]));
  ok(vp.chips&&vp.right&&vp.toad&&vp.back&&vp.lines,'status icons show by both names, the rival\'s on its name row before the health number, above its bar (variant A, 2026-12-09); a toad shows only Nibble; the Dread Curse flies as its own drawing and the nibble as pixel jaws (2026-12-09) '+JSON.stringify(vp));
  // entrances (his request, 2026-12-09): each rival arrives its own way during the countdown, only in the first round; dodges and breath
  const en=await E(()=>{const Q=__qw.sim,r={};const go=(foe,y)=>{const o=Q.load();o.foe=foe;o.year=y||3;o.book=['spark','parry','frost','ember'];o.endless=true;o.still=false;Q.set(o);Q.duel();return __qw.S};
    for(const [f,y] of [['bram',3],['bram',5],['troll'],['wolf'],['drake'],['vellk'],['wren'],['quill'],['ghost'],['wisp'],['serpent'],['imp'],['sorrel']]){const S=go(f,y);r[f+(y||'')]=S.entry&&S.entry.k}
    let S=go('troll');let shook=0,hidden=0;for(let i=0;i<600&&S.phase==='count';i++){Q.update(0.02);if(S.shake>0.05&&S.entry)shook=1}r.trollShakes=shook;r.done=S.phase==='fight'&&!S.entry;
    S=go('drake');r.over=S.entry.d+0.8<S.count;
    S=go('bram');let sal=0,held=0;for(let i=0;i<600&&S.phase==='count';i++){Q.update(0.02);const p=__qw.pose();if(S.salute&&!S.entry&&p[0]===6)sal=1;if(sal&&S.count<0.3&&p[0]===6&&p[1]===3)held=1}r.salute=sal&&held&&S.phase==='fight';for(let i=0;i<40;i++)Q.update(0.02);r.salute=r.salute&&!S.salute;
    S=go('troll');sal=0;for(let i=0;i<600&&S.phase==='count';i++){Q.update(0.02);if(S.salute)sal=1}r.noSaluteTroll=!sal;
    S=go('wolf');S.entry=null;S.phase='fight';const e=S.e;e.dg=0.55;e.dgDir=1;r.dodgeRow=__qw.pose()[0];
    S=go('drake');S.entry=null;const f=__qw.fx().dome.box;r.mouth=__qw.tip().y<f.y+f.h*0.62&&__qw.tip().y>f.y+f.h*0.3;   /* the Pip-look drake crouches: its mouth is a little below the middle of its box (was 0.45 for the tall old one) */
    return r});
  ok(en.bram3==='walk'&&en.bram5==='blink'&&en.troll==='stomp'&&en.wolf==='run'&&en.drake==='fly'&&en.vellk==='smoke'&&en.wren==='animal'&&en.quill==='animal'&&en.ghost==='ghost'&&en.wisp==='ghost'&&en.serpent==='slither'&&en.imp==='pop'&&en.sorrel==='blink'
    &&en.trollShakes&&en.done&&en.over&&en.dodgeRow===9&&en.mouth&&en.salute&&en.noSaluteTroll,'entrances: students walk in (Years 1-4) or blink in (5+), the troll stomps and shakes the floor, the wolf runs, the drake flies in, villains come as smoke, Wren and Quill as birds; the wolf dodges with its own clip and the drake\'s fire leaves its mouth; walkers come in seen from the side; wand and staff users salute and hold the wand in front of the face until the fight starts, beasts do not '+JSON.stringify(en));
  ok(await L.evaluate(()=>{const Y=__qw.YEARS;return Y[2].pool.includes('lift')&&Y[3].pool.includes('undo')&&Y[3].pool.includes('blast')&&Y[4].pool.includes('smoke')&&Y[5].pool.join()==='muddle,guardian,morph'&&Y[6].pool.join()==='bulwark,glow'&&Y[1].pool.includes('bind')&&Y[4].pool.includes('reveal')}),'new spells: each year from 3 to 7 teaches its new ones');
  // His three notes, 2026-12-08: every spell and attack starts a duel unloaded (the first load); Storm paralyses; a spell stops in mid-air only when boosted
  const fl=await L.evaluate(()=>{const Q=__qw.sim,r={},run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    const start=(foe,book,y)=>{const o=Q.load();o.foe=foe;if(y)o.year=y;o.book=book;o.endless=true;o.still=false;Q.set(o);Q.duel();return __qw.S};
    __qw.setLoad(true);let S=start('odile',['spark','parry','storm','frost'],6),e=S.e,d=e.def,mv=[...new Set([...Object.keys(d.p1),...Object.keys(d.p2)])];
    r.count=S.phase==='count';r.mine=['spark','parry','storm','frost'].every(k=>S.cds[k]>0)&&S.cds.spark<S.cds.storm;r.foe=mv.length>1&&mv.every(k=>e.cds[k]>0)&&e.parNext>0&&e.dgNext>0;
    const c0=S.cds.storm,f0=e.cds[mv[0]];run(60);r.held=S.phase==='count'&&S.cds.storm===c0&&e.cds[mv[0]]===f0;   // nothing loads during the countdown
    r.notReady=Q.cast('spark')===false;S.phase='fight';e.st='frozen';e.frozen=99;run(Math.ceil(S.cds.spark*60)+2);r.sparkFirst=S.cds.spark===0&&S.cds.storm>0&&Q.cast('spark')===true;
    S=start('imp',['spark','parry']);e=S.e;r.creature=Object.keys(Object.assign({},e.def.p1,e.def.p2)).every(k=>e.cds[k]>0);
    // a rival does not attack before its first attack has loaded
    S=start('pip',['spark','parry']);e=S.e;e.def.par=0;const w=Math.min(...Object.keys(e.def.p1).map(k=>e.cds[k]));S.phase='fight';e.st='idle';e.t=0;let t0=-1;run(600,()=>{if(S.shots.some(s=>s.own==='foe'))t0=S.clock;return t0>=0});r.wait=t0>=w-0.05;r.w=+w.toFixed(2);r.t0=+t0.toFixed(2);
    __qw.setLoad(false);S=start('odile',['spark','parry','storm','frost'],6);e=S.e;d=e.def;r.off=S.cds.storm===0&&!Object.keys(e.cds).length;
    // Storm paralyses the rival: it loses the spell it was charging and stands still for 1 second
    S.phase='fight';d.par=0;d.dodge=0;e.hp=30;e.st='charge';e.spell='spark';e.t=5;Q.cast('storm');run(120,()=>e.st==='stagger');r.para=e.st==='stagger'&&!e.spell&&e.t>0.8&&e.t<=1&&e.para===1&&e.shock===1;__qw.sim.hud();r.chipE=!!document.querySelector('#eSt [data-s=para]');
    run(70);r.paraEnds=e.st!=='stagger'&&!e.shock;
    // Storm on you: paralysed for 1 second (no drawing), a parry stops that
    const shot=x=>S.shots.push(Object.assign({own:'foe',k:'storm',t:0.95,travel:1,dmg:6,col:'#ffd23a',core:'#fff',dx:0,big:1,curse:0,heavy:true},x||{}));
    e.st='frozen';e.frozen=99;S.shots.length=0;S.pend.length=0;S.p.hp=30;S.p.sleep=0;S.p.shieldAt=-9;shot();run(8);r.me=S.p.sleep>0.8&&S.p.zz==='Paralysed'&&S.p.hp===24;__qw.sim.hud();r.chipP=!!document.querySelector('#pSt [data-s=para]');S.cds.spark=0;
    run(70);r.meEnds=S.p.sleep===0;S.shots.length=0;S.p.hp=30;S.cds.parry=0;shot({t:0.6});Q.cast('parry');run(40);r.parried=S.p.sleep===0&&S.p.hp<30;
    // only a boosted attack stops in mid-air
    S.shots.length=0;e.st='idle';e.glow=0;e.glowUntil=0;const R=Math.random;Math.random=()=>0;let plain=0;for(let i=0;i<8;i++){__qw.launchFoe('spark',0);plain+=S.shots[S.shots.length-1].hang?1:0}
    e.glow=3;e.glowUntil=S.clock+10;S.shots.length=0;const hs=[];for(let i=0;i<4;i++){__qw.launchFoe('spark',0);const s=S.shots[S.shots.length-1];hs.push(s.hang>0?1:0)}Math.random=R;r.plain=plain===0;r.boosted=hs.join('')==='1110';S.shots.length=0;
    return r});
  ok(fl.count&&fl.mine&&fl.foe&&fl.held&&fl.notReady&&fl.sparkFirst&&fl.creature&&fl.wait&&fl.off,'first load: every spell and attack starts a duel unloaded (yours, the rival\'s, a creature\'s), nothing loads in the countdown, Spark is ready first '+JSON.stringify(fl));
  ok(fl.para&&fl.chipE&&fl.paraEnds&&fl.me&&fl.chipP&&fl.meEnds&&fl.parried,'Storm paralyses for 1 second: the rival loses its spell, you cannot draw; a parry stops it; both show the icon '+JSON.stringify(fl));
  ok(fl.plain&&fl.boosted,'a spell stops in mid-air only when boosted (the random stop is gone) '+JSON.stringify(fl));
  // Soak, the water spell (2026-12-08, his request): a drop; 2 damage and the rival's spells load at half speed for 8 s; theirs does it to you for 6 s; Undo clears it
  const sk=await L.evaluate(()=>{const Q=__qw.sim,r={},run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};const o=Q.load();o.foe='odile';o.year=6;o.book=['ember','parry','soak','undo'];o.endless=true;o.still=false;Q.set(o);Q.duel();
    const S=__qw.S,e=S.e,d=e.def;S.phase='fight';d.par=0;d.dodge=0;e.hp=30;e.st='frozen';e.frozen=99;
    r.shape=__qw.SPELLS.soak.shape==='drop'&&__qw.recognize(__qw.shapePts('drop').map(q=>({x:100+q[0]*200,y:300+q[1]*200}))).k==='drop'&&__qw.YEARS[2].pool.includes('soak');
    r.art=['soak_fly','soak_hit'].every(k=>__qw.fx().names.includes(k))&&!__qw.fx().missing.length;
    e.cds.spark=4;e.cds.ember=4;e.cds.breath=4;e.cds.blast=4;Q.cast('soak');run(60,()=>e.soak>0);r.hit=e.soak>7.5&&e.hp===28;const c0=e.cds.ember,k0=e.cds.spark,b0=e.cds.breath+e.cds.blast;run(60);r.half=Math.abs((c0-e.cds.ember)-0.5)<0.05&&Math.abs((k0-e.cds.spark)-1)<0.05&&Math.abs(b0-e.cds.breath-e.cds.blast-1)<0.05;delete e.cds.breath;delete e.cds.blast;__qw.sim.hud();r.chip=!!document.querySelector('#eSt [data-s=soak]');
    e.soak=0;const c1=e.cds.ember;run(60);r.full=Math.abs((c1-e.cds.ember)-1)<0.05;
    S.shots.length=0;S.pend.length=0;S.p.hp=30;S.p.shieldAt=-9;S.cds.ember=4;S.cds.parry=4;S.shots.push({own:'foe',k:'soak',t:0.95,travel:1,dmg:2,soak:6,col:'#4aa8ff',core:'#fff',dx:0,big:1,curse:0,heavy:false});run(8);
    r.me=S.p.soak>5&&S.p.hp===28;const m0=S.cds.ember,q0=S.cds.parry;run(60);r.meHalf=Math.abs((m0-S.cds.ember)-0.5)<0.05&&Math.abs((q0-S.cds.parry)-1)<0.05;S.p.burn=2;r.noSoak=__qw.foeMay('soak')===false;S.p.burn=0;__qw.sim.hud();r.chipP=!!document.querySelector('#pSt [data-s=soak]');S.cds.undo=0;Q.cast('undo');r.undo=S.p.soak===0;
    const mv=(foe,y)=>{const o=Q.load();o.foe=foe;o.year=y;o.book=['spark','parry'];o.endless=true;o.still=false;Q.set(o);Q.duel();const d=__qw.S.e.def;return Object.keys(Object.assign({},d.p1,d.p2))};
    r.rival=!mv('sorrel',2).includes('soak')&&mv('sorrel',3).includes('soak');return r});
  ok(sk.shape&&sk.art&&sk.hit&&sk.half&&sk.chip&&sk.full,'Soak: a water drop from Year 3; 2 damage and the rival\'s fire spells and fire attacks (Ember, Fire breath, Blast; not Spark) load at half speed for 8 seconds '+JSON.stringify(sk));
  ok(sk.me&&sk.meHalf&&sk.noSoak&&sk.chipP&&sk.undo&&sk.rival,'Soak on you: 2 damage and your fire spells load at half speed for 6 seconds, Undo clears it; Prof. Sorrel casts it in Year 3, but not while you burn '+JSON.stringify(sk));
  // Status combos with water (2026-12-08, his "Yesss combo status"): Conduct, Steam, Ice block; the same rules on you; fire creatures are weak to water
  const wc=await L.evaluate(()=>{const Q=__qw.sim,r={},run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    const start=foe=>{const o=Q.load();o.foe=foe;o.year=6;o.book=['soak','storm','ember','frost'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S;S.phase='fight';S.e.def.par=0;S.e.def.dodge=0;S.e.hp=S.e.def.hp=200;S.e.st='idle';S.e.t=99;return S};
    let S=start('odile'),e=S.e;const said=()=>S.floats.map(f=>f.txt||f.text||f.s||'').join('|');
    e.soak=8;Q.cast('storm');run(120,()=>e.st==='stagger');r.conduct=e.st==='stagger'&&e.t>2.3&&e.t<=2.5;
    S=start('odile');e=S.e;e.burn=2;e.burnT=9;Q.cast('soak');run(120,()=>e.soak>0);r.steam=e.burn===0&&e.hp===198&&e.soak>7;__qw.sim.hud();r.crest=!!document.querySelector('#eName .crest.tide');
    S=start('odile');e=S.e;Q.cast('soak');run(120,()=>e.soak>0);r.noSteam=e.hp===198;S.cds.frost=0;Q.cast('frost');run(120,()=>e.st==='frozen');r.ice=e.st==='frozen'&&e.frozen>3.5&&e.frozen<=3.7;
    S=start('imp');e=S.e;Q.cast('soak');run(120,()=>e.soak>0);r.weak=e.hp===196&&!!document.querySelector('#eName .ety .ty.water')&&!document.querySelector('#eName .crest')&&__qw.FOE_DEFS.imp.weak2==='water'&&__qw.FOE_DEFS.drake.weak2==='water';
    // on you
    S=start('odile');e=S.e;e.st='frozen';e.frozen=99;const shot=x=>S.shots.push(Object.assign({own:'foe',t:0.95,travel:1,col:'#fff',core:'#fff',dx:0,big:1,curse:0,heavy:false},x));
    S.p.hp=30;S.p.shieldAt=-9;S.p.soak=5;shot({k:'storm',dmg:6,heavy:true});run(8);r.meConduct=S.p.sleep>2.3&&S.p.sleep<=2.5;
    S.p.sleep=0;S.p.burn=2;S.p.burnT=9;shot({k:'soak',dmg:2,soak:6});run(8);r.meOut=S.p.burn===0&&S.p.soak>5;return r});
  ok(wc.conduct&&wc.steam&&wc.noSteam&&wc.ice&&wc.crest,'status combos: Storm on a soaked rival paralyses 1.5 s longer, Frost freezes it 1.5 s longer; Soak on a burning rival only puts the fire out (no extra damage); a rival\'s hall emblem is by its name '+JSON.stringify(wc));
  ok(wc.weak&&wc.meConduct&&wc.meOut,'water: fire creatures take double from Soak; soaked, you are paralysed longer by Storm, and a rival\'s Soak puts out your fire');
  // The nine combos of 2026-12-08 ("can we add all combos"), in the test lab, which has every combo; then the same spells with nothing unlocked
  const nc=await L.evaluate(()=>{const Q=__qw.sim,r={},run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    const start=book=>{const o=Q.load();o.foe='odile';o.year=6;o.book=book;o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S;S.phase='fight';S.e.def.par=0;S.e.def.dodge=0;S.e.hp=S.e.def.hp=200;S.e.st='idle';S.e.t=99;S.combos={};return S};
    const B=['frost','ember','storm','blast','smoke','lift','gust','viper','bind','morph','parry'];let S,e;
    const hit=(id,pre)=>{S=start(B);e=S.e;if(pre)pre();Q.cast(id);run(200,()=>e.hp<200);return 200-e.hp};
    // Melt: fire on a frozen rival; then Storm conducts (the three-spell chain)
    hit('ember',()=>{e.st='frozen';e.frozen=5});r.melt=e.st!=='frozen'&&e.soak>7&&!(e.burn>0)&&S.combos.melt===1;
    S.cds.storm=0;Q.cast('storm');run(200,()=>e.st==='stagger');r.chain=e.st==='stagger'&&e.t>2.3&&S.combos.conduct===1;
    hit('blast',()=>{e.st='frozen';e.frozen=5});r.meltB=e.st!=='frozen'&&e.soak>7&&S.combos.melt===1;
    // the rule: Ember will not catch on a soaked rival, it dries them
    hit('ember',()=>{e.soak=8});r.dry=e.soak===0&&!(e.burn>0)&&!S.combos.melt;
    const em=hit('ember');r.burns=e.burn>0;
    r.flash=hit('ember',()=>{e.smoke=6})===em+3&&e.smoke===0&&S.combos.flash===1;
    hit('ember',()=>{e.poison=2;e.poisonT=9});r.fumes=e.poison===5&&e.burn>0&&S.combos.fumes===1;
    const bl=hit('blast');r.slam=hit('blast',()=>{e.lift=2.5})===bl+3&&e.lift===0&&S.combos.slam===1;
    S=start(B);e=S.e;e.lift=2.5;const sp=Object.keys(e.def.p1).find(k=>__qw.FOES&&__qw.FOES[k])||null;e.st='wind';e.spell=sp;e.t=2;e.windMax=2;Q.cast('gust');r.gale=e.st==='stagger'&&e.t===1&&e.lift===0&&e.spell===null&&S.combos.gale===1;
    // Snake pit: a bound rival's Spark never goes for the snake
    const swats=bound=>{S=start(B);e=S.e;Q.cast('viper');if(bound)Q.cast('bind');let n=0;for(let i=0;i<40;i++){S.shots=S.shots.filter(x=>x.own!=='foe');__qw.launchFoe('spark');if(S.shots.some(x=>x.own==='foe'&&x.petT))n++}return n};
    r.swat0=swats(0);r.swat1=swats(1);r.pit=S.combos.snakepit===1;
    // Swallow: the bite on a toad
    const bite=toad=>{S=start(B);e=S.e;Q.cast('viper');const q=S.pets[0];q.t=q.travel-0.02;if(toad)e.morph=2;run(6,()=>e.hp<200);return 200-e.hp};
    r.bite=bite(0);r.swallow=bite(1)===r.bite+3&&S.combos.swallow===1;
    // Overload: the finisher on a paralysed rival
    const fin=para=>{S=start(B);e=S.e;if(para){e.st='stagger';e.shock=1;e.t=1}__qw.startFin('me');run(200,()=>!S.fin);return e.t};
    r.fin0=fin(0);r.fin1=fin(1);r.over=r.fin1-r.fin0>1.9&&r.fin1-r.fin0<2.1&&S.combos.overload===1;
    // Recharge: a perfect parry gives 1.5 s back to every loading spell
    const pp=()=>{S.shots.push({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false});S.p.shieldAt=S.clock;S.cds.frost=5;S.cds.ember=1;run(10)};
    S=start(B);e=S.e;e.st='frozen';e.frozen=9;pp();r.reload=S.cds.frost>3.2&&S.cds.frost<3.5&&S.cds.ember===0&&S.combos.reload===1&&S.clock<S.p.riposte;
    // nothing unlocked (a real run, not the lab): the plain thing
    const lab=__qw.RUN.lab,mc=__qw.META.combos;S=start(B);e=S.e;__qw.RUN.lab=null;__qw.META.combos=[];
    e.st='frozen';e.frozen=5;Q.cast('ember');run(200,()=>e.hp<200);r.noMelt=e.st==='frozen'&&e.burn>0&&!(e.soak>0);
    e.frozen=9;pp();r.noReload=S.cds.frost>4.7&&!(S.p.riposte>S.clock)&&!Object.keys(S.combos).length;S.cds.spark=0;
    __qw.META.combos=['riposte'];pp();r.counter=S.clock<S.p.riposte&&S.cds.frost>4.7;
    __qw.RUN.lab=lab;__qw.META.combos=mc;return r});
  ok(nc.melt&&nc.chain&&nc.meltB,'Melt: Ember or Blast on a frozen rival ends the freeze and soaks them with no burn, and Storm then conducts '+JSON.stringify(nc));
  ok(nc.dry&&nc.burns,'the rule: Ember will not catch on a soaked rival, it dries them');
  ok(nc.flash&&nc.fumes&&nc.slam&&nc.gale,'Flash fire (+3 in smoke, smoke used up), Fumes (+3 poison), Slam (+3 on a lifted rival, Lift ends), Gale (stunned 1 s, charged spell lost)');
  ok(nc.swat0>5&&nc.swat1===0&&nc.pit&&nc.swallow&&nc.bite>0,'Snake pit: a bound rival never strikes the viper down; Swallow: the bite on a toad does 3 more');
  ok(nc.over&&nc.reload,'Overload: the finisher on a paralysed rival disarms 2 s longer; Recharge: a perfect parry gives 1.5 s back to loading spells');
  ok(nc.noMelt&&nc.noReload&&nc.counter,'in a run nothing works until it is unlocked: Ember on ice just burns, a perfect parry opens no Counter and gives nothing back; with Counter unlocked it opens');
  // rivals cast the new spells too (2026-12-08): only from the year that teaches them, and each does what it says to you
  const rv=await L.evaluate(()=>{const Q=__qw.sim,r={},moves=(foe,y)=>{const o=Q.load();o.foe=foe;o.year=y;o.book=['spark','parry','undo','frost'];o.endless=true;o.still=false;Q.set(o);Q.duel();const d=__qw.S.e.def;return [...new Set([...Object.keys(d.p1),...Object.keys(d.p2)])]};
    r.odile3=moves('odile',3);r.odile6=moves('odile',6);r.wren7=moves('wren',7);r.sorrel2=moves('sorrel',2);r.pip1=moves('pip',1);
    r.gate=r.odile3.includes('lift')&&!r.odile3.includes('guardian')&&r.odile6.includes('guardian')&&!r.sorrel2.includes('undo')&&!r.sorrel2.includes('lift')&&!r.pip1.some(k=>__qw.FOES[k].act)&&r.wren7.includes('bulwark');
    const S=__qw.S,e=S.e,run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};S.phase='fight';
    // a rival really casts one: only Lift in its table
    e.def.p1={lift:1};e.def.p2={lift:1};e.def.par=0;e.st='idle';e.t=0;run(240,()=>S.clock<(S.p.lifted||0));r.cast=S.clock<(S.p.lifted||0);
    S.cds.parry=0;r.noParry=Q.cast('parry')===false;S.cds.undo=0;Q.cast('undo');r.undoDown=!(S.clock<(S.p.lifted||0));S.cds.parry=0;r.parryBack=Q.cast('parry')===true;
    e.def.p1={spark:1};e.def.p2={spark:1};e.st='frozen';e.frozen=99;S.shots.length=0;S.pend.length=0;
    // Smoke on you: your next attack misses
    S.p.smoked=S.clock+6;const h0=e.hp;S.cds.spark=0;Q.cast('spark');run(60);r.smoke=e.hp===h0&&!(S.clock<S.p.smoked);S.cds.spark=0;Q.cast('spark');run(60);r.smokeOnce=e.hp<h0;
    // Muddle on you: your next attack hits you
    S.p.hp=S.p.max;S.p.muddled=S.clock+6;S.cds.spark=0;const e1=e.hp;Q.cast('spark');r.muddle=S.p.hp<S.p.max&&e.hp===e1&&!S.shots.some(s=>s.own==='me');
    // their Guardian blocks one, their Bulwark everything for 2 s
    e.guardUntil=S.clock+8;const e2=e.hp;S.cds.spark=0;Q.cast('spark');run(60);r.guard=e.hp===e2&&!(e.guardUntil>S.clock);S.cds.spark=0;Q.cast('spark');run(60);r.guardOnce=e.hp<e2;
    e.wallUntil=S.clock+2;const e3=e.hp;S.cds.spark=0;Q.cast('spark');run(40);r.wall=e.hp===e3;
    // their Undo: Frost does not freeze; and it is cast only with something to undo
    e.wallUntil=0;e.st='idle';e.t=9;e.undoUntil=S.clock+3;S.cds.frost=0;Q.cast('frost');run(60);r.undo=e.st!=='frozen';
    e.burn=0;e.slow=0;S.foe;r.noUndo=!__qw.foeMay('undo');e.burn=2;r.undoWhen=__qw.foeMay('undo');
    return r});
  ok(rv.gate,'rivals: new spells only from the year that teaches them '+JSON.stringify([rv.odile3,rv.odile6,rv.wren7,rv.sorrel2]));
  ok(rv.cast&&rv.noParry&&rv.undoDown&&rv.parryBack,'rivals: Lift on you stops your Parry, your Undo puts you down '+JSON.stringify(rv));
  ok(rv.smoke&&rv.smokeOnce&&rv.muddle&&rv.guard&&rv.guardOnce&&rv.wall&&rv.undo&&rv.noUndo&&rv.undoWhen,'rivals: their Smoke, Muddle, Guardian, Bulwark and Undo work '+JSON.stringify(rv));
  // three more (2026-12-08, his "add all 3"): Bind (X in one line), Reveal (circle with a line through), Glow (four-leaf loop)
  const cast3={};
  await L.evaluate(()=>{const o=__qw.sim.load();o.foe='odile';o.book=['bind','reveal','glow'];o.endless=true;o.still=true;__qw.sim.set(o);__qw.sim.duel()});
  await L.waitForFunction(()=>__qw.S.phase==='fight',null,{timeout:8000});
  for(const id of ['bind','reveal','glow']){const pts=await L.evaluate(i=>__qw.shapePts(__qw.SPELLS[i].shape),id);await L.mouse.move(106+pts[0][0]*200,420+pts[0][1]*200);await L.mouse.down();for(const q of pts.slice(1))await L.mouse.move(106+q[0]*200,420+q[1]*200,{steps:2});await L.mouse.up();
    await L.waitForTimeout(150);cast3[id]=await L.evaluate(i=>__qw.S.cds[i]>0,id)}
  await L.evaluate(()=>{__qw.endDuel(true)});await L.waitForFunction(()=>__qw.screen==='practice',null,{timeout:8000});
  ok(Object.values(cast3).every(Boolean),'three more spells: drawing X, the L and the four-leaf loop casts Bind, Reveal and Glow '+JSON.stringify(cast3));
  const b3=await L.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='odile';o.book=['bind','reveal','glow','mend'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,d=e.def,r={};S.phase='fight';
    const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    // Bind: a rival drinking spills it; then no Mend and no potions for 6 s
    e.pots=['heal','heal'];e.st='drink';e.drinkK='heal';e.t=e.drinkMax=1.3;S.cds.bind=0;Q.cast('bind');r.spill=e.st==='idle'&&e.pots.length===1&&S.clock<e.bound;
    e.hp=Math.round(d.hp*0.2);d.p1={mend:1};d.p2={mend:1};e.t=0;const hb=e.hp;run(200);r.noHeal=e.hp===hb&&e.pots.length===1;
    // Reveal: Shield, Guardian, Bulwark and Undo all come down
    e.st='guard';e.guard=9;e.ward=true;e.guardUntil=e.wallUntil=e.undoUntil=S.clock+9;S.cds.reveal=0;Q.cast('reveal');r.reveal=e.st==='idle'&&!e.ward&&!(S.clock<e.guardUntil)&&!(S.clock<e.wallUntil)&&!(S.clock<e.undoUntil);
    // Glow: the next 3 attacks do 1 more, then back to normal
    e.st='frozen';e.frozen=99;S.shots.length=0;S.cds.glow=0;Q.cast('glow');const dm=[];for(let i=0;i<4;i++){S.cds.spark=0;Q.cast('spark');dm.push(S.shots[S.shots.length-1].dmg)}r.glow=dm.join()===[2,2,2,1].map((x,i)=>x+(dm[3]-1)).join();r.dm=dm;
    // their versions on you
    S.shots.length=0;S.pend.length=0;d.p1={bind:1};d.p2={bind:1};d.par=0;e.pots=[];e.hp=d.hp;e.st='idle';e.frozen=0;e.t=0;S.p.bound=0;run(300,()=>S.clock<(S.p.bound||0));r.foeBind=S.clock<(S.p.bound||0);
    S.p.hp=5;S.cds.mend=0;r.noMend=Q.cast('mend')===false&&S.p.hp===5;S.cds.undo=0;__qw.RUN.book=['spark','parry','undo','mend'];Q.cast('undo');r.untie=!(S.clock<(S.p.bound||0));
    S.p.guardUntil=S.p.wallUntil=S.p.wardUntil=S.clock+9;r.mayReveal=__qw.foeMay('reveal');__qw.foeAct('reveal');r.foeReveal=!(S.clock<S.p.guardUntil)&&!(S.clock<S.p.wallUntil)&&!(S.clock<S.p.wardUntil)&&!__qw.foeMay('reveal');
    __qw.foeAct('glow');e.st='idle';e.t=9;S.shots.length=0;r.mayGlow=!__qw.foeMay('glow');
    return r});
  ok(b3.spill&&b3.noHeal&&b3.reveal&&b3.glow,'three more spells: Bind spills a potion and stops healing, Reveal tears down every guard, Glow adds 1 to the next 3 '+JSON.stringify(b3));
  ok(b3.foeBind&&b3.noMend&&b3.untie&&b3.mayReveal&&b3.foeReveal&&b3.mayGlow,'three more spells: rivals cast them at you too, and your Undo unties you '+JSON.stringify(b3));
  // Disarm, a duel spell (2026-12-08): a spell being charged is lost and recharges in full; their Disarm sends your last spell back to a full wait
  const dz=await L.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='odile';o.book=['disarm','mend','spark','storm'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,d=e.def,r={};S.phase='fight';d.par=0;d.dodge=0;
    const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    e.st='wind';e.spell='storm';e.t=e.windMax=9;e.cds.storm=0;S.cds.disarm=0;r.cast=Q.cast('disarm');run(120,()=>!S.shots.length);
    r.lost=e.st==='stagger'&&!e.spell&&e.cds.storm>4&&S.said.includes('Disarmed! Storm lost');
    e.st='idle';e.t=0.01;S.shots.length=0;d.p1={disarm:1};d.p2={disarm:1};e.cds={};S.p.sleep=0;S.cds.mend=0;S.p.hp=S.p.max-5;Q.cast('mend');S.cds.mend=0;r.last=S.p.last;
    run(400,()=>S.p.zz==='Disarmed');r.foe=S.p.zz==='Disarmed'&&S.cds.mend>5&&S.p.sleep>0;
    S.cds.storm=0;Q.cast('storm');return r});   // the bolt is drawn on the next frames (any error fails the page check)
  ok(dz.cast&&dz.lost,'Disarm is a duel spell: it knocks out the spell being charged, which must recharge in full '+JSON.stringify(dz));
  ok(dz.last==='mend'&&dz.foe,'a rival\'s Disarm sends your last spell (Mend) back to a full wait and drops your wand for a moment '+JSON.stringify(dz));
  // Blast, Morph and the forbidden curses (2026-12-08)
  const bm=await L.evaluate(()=>{const Q=__qw.sim,o=Q.load(),out={};o.foe='odile';o.book=['blast','morph','spark','parry'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,d=e.def;S.phase='fight';d.par=0;d.dodge=0;
    const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    e.st='guard';e.guard=9;e.t=9;let h=e.hp;S.cds.blast=0;Q.cast('blast');run(120,()=>!S.shots.length);out.shield=h-e.hp===4&&e.st==='idle';
    e.st='idle';e.t=9;e.wallUntil=S.clock+9;h=e.hp;S.cds.blast=0;Q.cast('blast');run(120,()=>!S.shots.length);out.wall=h-e.hp===4&&!(e.wallUntil>S.clock);
    e.st='idle';e.t=9;h=e.hp;S.cds.blast=0;Q.cast('blast');run(120,()=>!S.shots.length);out.plain=h-e.hp===8;
    e.hp=d.hp;e.st='wind';e.spell='spark';e.t=e.windMax=5;S.cds.morph=0;Q.cast('morph');run(120,()=>e.morph>0);out.morph=e.morph>0&&e.st==='idle'&&!e.spell;
    const ph=S.p.hp;let nib=0,other=0;for(let i=0;i<130;i++){Q.update(1/60);if(S.shots.some(s=>s.own==='foe'&&s.k==='nibble'))nib=1;if(S.shots.some(s=>s.own==='foe'&&s.k!=='nibble')||e.st!=='idle')other=1}run(80);out.toad=!!nib&&!other&&ph-S.p.hp<=3&&ph>S.p.hp&&!(e.morph>0);
    const o2=Q.load();o2.foe='vellk';o2.book=['spark','parry','guardian','mend'];o2.endless=true;o2.still=false;Q.set(o2);Q.duel();const T=__qw.S,f=T.e;T.phase='fight';
    f.def.p1={dread:1};f.def.p2={dread:1};T.p.hp=T.p.max=40;f.st='idle';f.t=0;f.cds={};f.pots=[];run(400,()=>T.shots.some(s=>s.k==='dread'));
    run(200,()=>!T.shots.some(s=>s.k==='dread'&&s.t<s.travel*0.97));T.p.shieldAt=T.clock;run(60,()=>!T.shots.length);out.dread=T.p.hp===20;
    const o3=Q.load();o3.foe='raider';o3.book=['spark','parry','guardian','mend'];o3.endless=true;o3.still=false;Q.set(o3);Q.duel();const U=__qw.S,g=U.e;U.phase='fight';
    g.def.p1={hollow:1};g.def.p2={hollow:1};U.p.hp=U.p.max=40;g.hp=g.def.hp-3;g.st='idle';g.t=0;g.cds={};g.pots=[];run(400,()=>U.shots.some(s=>s.k==='hollow'));out.hollowWind=g.st!=='wind'||!!g.spell;
    run(300,()=>!U.shots.length);out.sap=!!U.sap&&U.p.hp===38&&g.hp===g.def.hp-1;
    const D=__qw.FOE_DEFS,has=(k,m)=>!!(D[k].p1[m]||D[k].p2[m]);out.who=has('vellk','dread')&&has('vellx','dread')&&!D.vellx.p1.dread&&has('raider','hollow')&&['pip','bram','odile','sorrel','quill','ghost','wren','kaja'].every(k=>!has(k,'dread')&&!has(k,'hollow'));
    return out});
  ok(bm.shield&&bm.wall&&bm.plain,'Blast: 8 damage; it breaks a Shield or a Bulwark and then does half '+JSON.stringify(bm));
  ok(bm.morph&&bm.toad,'Morph: the rival is a toad for 2 s, its charge is lost, and it only nibbles for 1 '+JSON.stringify(bm));
  ok(bm.sap,'the Hollow Curse drags your life force to the rival: 2 health from you, 2 to them, and the red drops start '+JSON.stringify(bm));
  ok(await E(()=>{const F=__qw.fx().foot;return !!F&&F.length===8&&Math.max(...F)>=57}),'the toad stands on the floor: each frame knows the row under its feet');
  ok(bm.dread&&bm.who,'the Dread Curse goes through a parry and takes half your health; only Vell casts it, and his raiders the Hollow Curse '+JSON.stringify(bm));
  // Reset school: two taps, then a new student in Year 1 (Spark and Parry, the first ingredients, nothing passed)
  {const R=await (await b.newContext({viewport:{width:412,height:800}})).newPage();watch(R);await R.goto(URL);
   await R.evaluate(()=>__qw.setMeta({passed:3,known:['spark','parry','mend','gust','frost','ember'],book:['spark','parry','frost'],mats:{water:20},combos:['shatter'],wand:'oak',tutDone:1}));await R.waitForTimeout(300);
   await R.click('#setBtn');await R.waitForTimeout(500);await R.click('#schoolBtn');const asked=await R.evaluate(()=>/Tap again/.test(document.getElementById('schoolBtn').textContent)&&__qw.META.passed===3);
   await R.click('#schoolBtn');await R.waitForTimeout(200);
   const M=await R.evaluate(()=>({M:__qw.META,yr:document.querySelector('#yearRow .yr.on').dataset.y,locked:document.querySelectorAll('#yearRow .yr[disabled]').length,btn:document.getElementById('newBtn').textContent}));
   ok(asked&&M.M.passed===0&&M.M.known.join()==='spark,parry'&&M.M.mats.water===3&&!M.M.combos&&!M.M.wand&&!M.M.tutDone&&M.yr==='1'&&M.btn==='Start Year 1'&&M.locked>=1,'settings: Reset everything asks once, then goes back to a new Year 1 student '+JSON.stringify(M));
   await R.close()}
  // battle rules against a parry-only player (his note, 2026-12-06: "if I use only parry I can win easily"; "rivals can use potions")
  const br=await L.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='odile';o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,r={};S.phase='fight';
    const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    // block, then counter: a perfect parry blocks and sends nothing back, and Spark right after stuns the rival
    S.shots.push({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false});S.p.shieldAt=S.clock;e.st='frozen';e.frozen=9;const hpb=S.p.hp;
    run(10);r.block=S.p.hp===hpb&&!S.shots.some(s=>s.own==='me')&&S.clock<S.p.riposte;Q.hud();r.glow=document.querySelector('.slot[data-k="spark"]').classList.contains('ctr');
    S.p.meter=80;e.st='idle';e.frozen=0;e.t=9;e.hp=30;S.cds.spark=0;Q.cast('spark');r.mcounter=S.p.meter===40;run(60,()=>e.st==='stagger');r.stun=e.st==='stagger'&&e.hp===30&&e.t>1.3&&S.said.includes('Stunned');
    // a plain block also opens the counter, for a shorter time; after it closes Spark is a plain Spark
    S.shots.length=0;e.st='frozen';e.frozen=9;S.p.riposte=0;S.shots.push({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false});S.p.shieldAt=S.clock-0.5;
    run(10);r.plain=S.clock>=(S.p.riposte||0)&&S.said.includes('Blocked');run(90);S.cds.spark=0;e.st='idle';e.frozen=0;e.t=9;const n0=S.said.length;Q.cast('spark');r.late=!S.shots.some(s=>s.riposte)&&!S.pend.some(s=>s.riposte);run(30);r.late=r.late&&!S.said.slice(n0).includes('Counter!');S.shots.length=0;S.pend.length=0;
    // the parry meter: a perfect parry fills 40 and readies Parry; full, the next perfect one bounces the spell (no stun)
    const fb=(late)=>{S.shots.push({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false});S.p.shieldAt=S.clock-(late||0);run(10)};
    S.p.meter=0;e.st='frozen';e.frozen=9;S.cds.parry=1;fb();r.ready=S.cds.parry===0&&S.p.meter===40;fb();fb();r.full=S.p.meter===100&&!S.shots.some(s=>s.bounce);
    Q.hud();r.mbar=document.getElementById('pMeter').style.width==='100%'&&document.querySelector('.pmeter').classList.contains('full');
    fb();const bs=S.shots.find(s=>s.bounce);r.bounce=!!bs&&S.p.meter===0&&S.said.includes('Bounce!');
    e.st='idle';e.frozen=0;e.t=9;e.hp=30;run(40,()=>e.hp<30);r.nostun=e.hp===26&&e.st!=='stagger';S.shots.length=0;
    // a plain block takes 15 off, a hit 30, and it drains by itself 2 s after the last perfect parry
    S.p.meter=80;e.st='frozen';e.frozen=9;fb(0.5);r.mblock=S.p.meter===65;fb(9);r.mhit=S.p.meter===35;S.p.meterAt=S.clock;run(60);const m1=S.p.meter;run(120);r.drain=m1===35&&S.p.meter<35&&S.p.meter>20;
    S.p.meter=0;S.p.hp=S.p.max;
    // a feint stops in mid-air for half a second
    S.shots.length=0;S.shots.push({own:'foe',k:'fire',t:0.5,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false,hang:0.5});run(9);const fs=S.shots[0];r.feint=!!fs&&fs.hold>0&&fs.t<0.6;run(30);r.feint=r.feint&&fs.hold<=0&&fs.t>0.56;S.shots.length=0;e.st='idle';e.t=0;
    // a heavy blow parried perfectly is stopped, not sent back
    S.shots.length=0;S.shots.push({own:'foe',k:'meteor',t:0.95,travel:1,dmg:8,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:true});S.p.shieldAt=S.clock;const hp0=S.p.hp;
    run(10);r.heavy=!S.shots.some(s=>s.own==='me'&&s.k==='reflect')&&S.p.hp===hp0;
    // a spell sent back by a parry is blocked by the rival's Shield and never breaks it (his rule, 2026-12-07)
    S.shots.length=0;e.st='guard';e.guard=9;e.ward=false;const eh=e.hp;S.shots.push({own:'me',k:'reflect',t:0.38,travel:0.4,dmg:6,col:'#f80',core:'#fff',rally:0});run(6);r.shield=e.st==='guard'&&e.hp===eh&&!S.shots.length;
    // three parries in a row: the next attack is spread too wide for one parry
    S.shots.length=0;e.st='idle';e.frozen=0;e.t=0;e.read=3;run(2);r.read=!e.wide&&!S.said.includes('Reads your parry');
    // badly hurt, the rival drinks a healing potion
    e.st='idle';e.spell=null;e.wide=false;e.t=0;e.hp=4;e.pots=['heal'];run(600,()=>e.st==='drink');r.drinks=e.st==='drink';S.shots.length=0;S.pend.length=0;run(120,()=>e.st!=='drink');r.healed=e.hp>4&&e.pots.length===0;
    // a hit while drinking spills it
    e.st='drink';e.drinkK='heal';e.t=e.drinkMax=1.3;e.pots=['heal'];S.cds.spark=0;Q.cast('spark');run(120,()=>e.st!=='drink');r.spilt=e.spilt===1&&e.pots.length===0;
    // Ironbark tonic: your hits do half
    e.st='drink';e.drinkK='bark';e.t=0;e.pots=['bark'];e.hp=20;run(2);const h1=e.hp;S.shots.length=0;S.pend.length=0;S.cds.storm=0;__qw.RUN.still=true;e.st='idle';Q.cast('storm');run(120,()=>e.hp<h1);r.bark=e.bark>0&&h1-e.hp===3;
    // Quick tonic: faster spells
    __qw.RUN.still=false;e.st='drink';e.drinkK='quick';e.t=0;e.pots=['quick'];e.frozen=0;run(2);r.quick=e.quick>0&&S.said.includes('Quick tonic: faster spells');
    // words go to one lane under the rival, at most two lines; numbers still float
    r.lane=S.lane.length>0&&S.lane.length<=2&&!S.floats.some(f=>/^[A-Z]/.test(f.text)&&f.text!=='You win!'&&f.text!=='Defeated');
    // your health bar flashes and shows what you lost
    S.shots.length=0;S.pend.length=0;e.st='frozen';e.frozen=9;S.p.shieldAt=-9;S.shots.push({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false});run(10);
    r.bar=document.querySelector('.me .bar').classList.contains('hurt')&&parseFloat(document.getElementById('pLoss').style.width)>0;
    // burn and poison ticks drain the bar in the status colour and shake it, yours and the rival's (his request, 2026-12-09)
    S.p.hp=20;S.p.poison=1;S.p.poisonT=0.01;run(3);const pb=document.querySelector('.me .bar');r.dotMe=pb.classList.contains('dot')&&pb.style.getPropertyValue('--lc')==='#8fe07a'&&parseFloat(document.getElementById('pLoss').style.width)>0;
    e.st='idle';e.frozen=0;e.t=99;e.hp=20;e.burn=1;e.burnT=0.01;run(3);const eb=document.querySelector('#hud .top .bar');r.dotFoe=e.hp===19&&eb.classList.contains('dot')&&eb.style.getPropertyValue('--lc')==='#ff8a3d'&&parseFloat(document.getElementById('eLoss').style.width)>0;
    return r});
  ok(br.block&&br.glow,'battle: a perfect parry blocks, sends nothing back, and Spark glows for the counter '+JSON.stringify(br));
  ok(br.stun&&br.mcounter,'battle: Spark right after a perfect parry is a Counter: no damage, a 1.5 s stun, and it costs 40 of the parry meter');
  ok(br.ready&&br.full&&br.mbar,'battle: a perfect parry readies Parry and fills the meter 40 at a time; the bar shows it full');
  // the hall ladder (2026-12-08): each hall's boost grows a level a year up to Year 3, and rivals of a hall get the same level
  const lad=await L.evaluate(()=>{const Q=__qw.sim,r={},hall0=__qw.META.hall;
    const go=(hall,foe,year)=>{Q.meta('hall',hall);const o=Q.load();Object.assign(o,{foe,year,up:1,book:['spark','parry'],pots:['heal','heal'],endless:false,still:true,wand:'ash'});Q.set(o);Q.duel();const S=__qw.S;S.phase='fight';S.e.st='frozen';S.e.frozen=99;return S};
    const run=(S,n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)};
    const perfect=S=>{S.shots.push({own:'foe',k:'fire',t:0.95,travel:1,dmg:4,col:'#f80',core:'#fff',dx:0,big:1,curse:0,heavy:false});S.p.shieldAt=S.clock;run(S,10)};
    // Lantern: Year 2 healing potions heal 2 more; Year 3 second wind once
    let S=go('lantern','pip',2);S.p.hp=5;Q.drink(0);Q.hold(true);run(S,120,()=>!S.drink);Q.hold(false);r.heal2=S.p.hp===5+6+2;
    S.p.hp=3;run(S,2);r.noWind2=S.p.hp===3;
    S=go('lantern','pip',3);r.lhp=S.p.max===28+6;S.p.hp=7;run(S,2);r.wind=S.p.hp===11&&S.p.wind===1;S.p.hp=5;run(S,2);r.windOnce=S.p.hp===5;
    // Tide: Year 2 potions drunk 30% faster (0.525 s), Year 3 spells fly 15% faster
    S=go('tide','pip',2);S.p.hp=5;Q.drink(0);Q.hold(true);let f=0;run(S,120,()=>{f++;return !S.drink});Q.hold(false);r.drink=f>=30&&f<=34;
    S=go('tide','pip',3);S.cds.spark=0;Q.cast('spark');const sh=S.shots.find(x=>x.own==='me');r.fly=!!sh&&Math.abs(sh.travel-0.42*0.85)<1e-9;
    // Thorn: Year 2 a perfect parry fills 50; Year 3 the Counter stuns 2 s and costs 40
    S=go('thorn','pip',2);S.p.meter=0;perfect(S);r.m50=S.p.meter===50;
    S=go('thorn','pip',3);S.p.meter=50;perfect(S);S.cds.spark=0;Q.cast('spark');const c=S.shots.find(x=>x.riposte);r.stun2=!!c&&c.stun===2&&S.p.meter===60;
    // rivals: Odile (Tide) in Year 2 drinks faster; Bram (Thorn) hits back 1 when he parries; Pip (Lantern) in Year 3 has a second wind
    S=go('none','odile',2);__qw.RUN.still=false;S.e.st='idle';S.e.frozen=0;S.e.t=0;S.e.hp=4;S.e.pots=['heal'];run(S,600,()=>S.e.st==='drink');r.fdrink=Math.abs(S.e.drinkMax-0.91)<1e-9;
    S=go('none','bram',1);S.e.st='parry';S.e.parT=9;S.e.parDraw=0;S.e.par=S.e.parMax=9;S.e.thornN=2;const ph=S.p.hp;S.shots.push({own:'me',k:'spark',t:0.41,travel:0.42,dmg:1,col:'#fff',core:'#fff'});run(S,3);r.fthorn=S.p.hp===ph-1&&S.said.includes('Parried');
    S=go('none','pip',3);const ehp=S.e.def.hp;S.e.hp=Math.floor(ehp*0.2);run(S,2);r.fwind=S.e.hp===Math.floor(ehp*0.2)+4;
    Q.meta('hall',hall0);return r});
  ok(lad.heal2&&lad.noWind2&&lad.lhp&&lad.wind&&lad.windOnce,'Lantern ladder: Year 2 potions heal 2 more, Year 3 a second wind of 4 once a duel '+JSON.stringify(lad));
  ok(lad.drink&&lad.fly,'Tide ladder: Year 2 potions drunk 30% faster, Year 3 spells fly 15% faster');
  ok(lad.m50&&lad.stun2,'Thorn ladder: Year 2 a perfect parry fills 50, Year 3 the Counter stuns 2 s; it costs 40 meter');
  ok(lad.fdrink&&lad.fthorn&&lad.fwind,'rivals climb the same ladder: Tide drinks faster, Thorn hits back on every third parry, Lantern second wind in Year 3');
  ok(br.bounce&&br.nostun,'battle: with the meter full the next perfect parry bounces the spell back, with no stun');
  ok(br.mblock&&br.mhit&&br.drain,'battle: a plain block takes 15 off, a hit 30, and it drains slowly after 2 s');
  ok(br.feint,'battle: a feint stops in mid-air for half a second, then comes on');
  ok(br.plain&&br.late,'battle: a plain block opens no counter; after the window Spark is plain');
  ok(br.heavy,'battle: a heavy blow parried perfectly is stopped, not sent back');
  ok(br.shield,'battle: a parried spell is blocked by the rival\'s Shield and does not break it');
  ok(br.read,'battle: rivals no longer "read your parry" (removed): three parries in a row change nothing');
  ok(br.drinks&&br.healed,'battle: a badly hurt rival drinks a healing potion and gets health back');
  ok(br.spilt,'battle: a hit while the rival drinks spills the potion');
  ok(br.bark,'battle: after an Ironbark tonic your Storm does half');
  ok(br.quick,'battle: a Quick tonic makes the rival faster');
  ok(br.lane,'battle: words go to one lane under the rival; only numbers float');
  ok(br.bar,'battle: your health bar flashes and shows the part you lost');
  ok(br.dotMe&&br.dotFoe,'battle: a poison or burn tick drains your bar and the rival\'s in the status colour, with a shake '+JSON.stringify({me:br.dotMe,foe:br.dotFoe}));
  // wizards use your spell list, and its effects hit you too (his rule, 2026-12-07)
  const sp3=await L.evaluate(()=>{const Q=__qw.sim,D=__qw.FOE_DEFS,OK=['spark','spark2','ember','frost','hex','storm','mend','guard','ward','lift','undo','smoke','muddle','guardian','bulwark','bind','reveal','glow','disarm','blast','viper','soak','morph','dread','hollow'],r={};
    r.lists=['pip','bram','odile','vell','vellx','sorrel','voss','kaja','idris','odilex','quill','ghost','wren','raider','vellk'].every(k=>Object.keys(D[k].p1).concat(Object.keys(D[k].p2)).every(x=>OK.includes(x)));
    r.teach=['vell','vellx','sorrel','wren','quill','vellk'].every(k=>D[k].p2.mend);r.beast=D.troll.p1.rock&&D.wolf.p1.lunge&&!D.troll.p1.ember;
    const o=Q.load();o.foe='sorrel';o.endless=true;o.still=true;Q.set(o);Q.duel();const S=__qw.S,e=S.e;S.phase='fight';const run=(n)=>{for(let i=0;i<n;i++)Q.update(1/60)};
    const shot=(k,x)=>Object.assign({own:'foe',k,t:0.95,travel:1,dmg:1,col:'#fff',core:'#fff',dx:0,big:1,curse:0,heavy:false},x);
    S.p.hp=20;S.shots.push(shot('frost',{freeze:1}));run(10);r.frozen=S.p.sleep>0.8&&S.p.zz==='Frozen';run(70);r.thaw=S.p.sleep<=0;
    S.p.hp=20;S.shots.push(shot('ember',{burn:2}));run(10);const hb=S.p.hp;run(100);r.burn=hb===19&&S.p.hp===17&&S.p.burn===0;
    S.shots.push(shot('ember',{burn:2}));run(10);S.cds.mend=0;__qw.RUN.book=['spark','parry','mend','ember'];Q.cast('mend');r.out=S.p.burn===0;
    S.cds.spark=1;S.p.shieldAt=S.clock;S.shots.push(shot('hex',{dmg:0,hex:5}));run(10);r.hex=S.p.hex>4&&S.said.includes('Hexed: your spells recharge slowly');const c0=S.cds.spark;run(30);r.slow=Math.abs((c0-S.cds.spark)-0.25)<0.03;
    __qw.RUN.still=false;e.hp=10;e.st='wind';e.spell='mend';e.windMax=1;e.t=0.01;run(2);r.mend=e.hp===12;
    return r});
  ok(sp3.lists&&sp3.teach&&sp3.beast,'rivals: students and teachers cast only your spells (Spark, Ember, Frost, Hex, Storm, Mend, Mirror, Disarm, Blast, Soak, Morph and the 9 new ones, and only villains the forbidden curses) plus their Shield; teachers can Mend; creatures keep their own '+JSON.stringify(sp3));
  ok(sp3.frozen&&sp3.thaw,'rivals: their Frost freezes your wand for a second: no drawing');
  ok(sp3.burn&&sp3.out,'rivals: their Ember burns you for 2 more, and Mend puts the fire out');
  ok(sp3.hex&&sp3.slow,'rivals: their Hex goes through Parry and your spells recharge at half speed');
  ok(sp3.mend,'rivals: a teacher heals with Mend');
  // the guided first duel: Pip in Year 1, only the first time
  const G=await (await b.newContext({viewport:{width:412,height:800},reducedMotion:'reduce'})).newPage();watch(G);await G.goto(URL);await G.waitForTimeout(500);
  await G.click('#newBtn');await G.click('#chCards [data-kind="hall"]:last-child');await G.waitForFunction(()=>__qw.screen==='msg');await G.click('#msgBtn');await G.waitForFunction(()=>__qw.screen==='map');
  await G.click('.node.open');await G.click('#inGo');await G.waitForFunction(()=>__qw.S.phase==='fight',null,{timeout:8000});
  ok(await G.evaluate(()=>!document.getElementById('coach').hidden&&/glows/.test(document.getElementById('coach').textContent)),'tutorial: the first duel shows a note on what to do');
  await G.waitForFunction(()=>/circle now/.test(document.getElementById('coach').textContent)&&__qw.S.tut.slow>0,null,{timeout:8000});
  const gs=await G.evaluate(()=>({slow:__qw.S.tut&&__qw.S.tut.slow,ghost:__qw.S.ghost&&__qw.S.ghost.k,shots:__qw.S.shots.length}));
  ok(gs.slow===0.25&&gs.ghost==='parry','tutorial: time slows and the Parry shape shows as the fireball lands '+JSON.stringify(gs));
  const gp=await G.evaluate(()=>__qw.shapePts('circle'));await G.mouse.move(106+gp[0][0]*200,420+gp[0][1]*200);await G.mouse.down();for(const q of gp.slice(1))await G.mouse.move(106+q[0]*200,420+q[1]*200,{steps:2});await G.mouse.up();
  await G.waitForFunction(()=>/Spark/.test(document.getElementById('coach').textContent),null,{timeout:8000}).catch(()=>{});
  ok(await G.evaluate(()=>/line up|Too late/.test(document.getElementById('coach').textContent)),'tutorial: after the parry it moves on (or says it was late) '+await G.evaluate(()=>document.getElementById('coach').textContent));
  await G.evaluate(()=>{__qw.S.tut.k='stop';__qw.S.tut.tries=1;__qw.S.tut.wound=1;__qw.S.e.st='idle';__qw.S.e.t=5});await G.waitForTimeout(300);
  ok(await G.evaluate(()=>__qw.META.tutDone===1&&/Mix Spark and Parry/.test(document.getElementById('coach').textContent)),'tutorial: it ends with you on your own, and is not shown again');

  // the launch (#intro forces it under webdriver): loading with the logo, Wren's welcome, the hall, signing the spellbook, the map
  {const I=await (await b.newContext({viewport:{width:412,height:800}})).newPage();watch(I);await I.goto(URL);
  ok(await I.evaluate(()=>document.getElementById('boot').hidden),'launch: skipped under webdriver without #intro');
  await I.goto(URL+'#intro');await I.reload();await I.waitForTimeout(400);
  ok(await I.evaluate(()=>document.getElementById('boot').classList.contains('load')&&document.querySelector('#iload img').complete),'launch: the logo and the loading bar show');
  // walk the welcome: Next when it shows, the tide hall, a name, then draw Spark and Parry for real
  const seen={halls:0,sign:0,spark:0,parry:0,bag:0,map:0};
  for(let n=0;n<400;n++){
    const st=await I.evaluate(()=>{const b=document.getElementById('boot');return {talk:b.classList.contains('talk')&&!b.classList.contains('learn'),gone:b.hidden,ask:b.classList.contains('ask'),learn:b.classList.contains('learn')&&document.getElementById('ipad').dataset.spell,
      halls:!document.getElementById('ihalls').hidden&&!!document.querySelector('#ihalls .opt'),go:!document.getElementById('isayGo').hidden&&b.classList.contains('talk'),t:document.getElementById('isayT').textContent,
      bag:!!document.querySelector('#igift .bagpic'),map:document.getElementById('imap').classList.contains('on'),badge:!document.getElementById('isayPic').hidden&&!document.querySelector('#igift .gbadge')&&document.getElementById('isayPic').getBoundingClientRect().top>=document.getElementById('isay').getBoundingClientRect().top}});
    if(st.gone)break;
    if(st.bag)seen.bag=1;if(st.badge)seen.badge=1;if(st.map)seen.map=1;
    if(st.halls){seen.halls=await I.evaluate(()=>document.querySelectorAll('#ihalls .opt .crest').length);await I.click('#ihalls .opt[data-hall="tide"]')}
    else if(st.ask){seen.sign=await I.evaluate(()=>document.getElementById('iOk').disabled?1:0);
      await I.mouse.move(120,450);await I.mouse.down();for(let i=0;i<30;i++)await I.mouse.move(120+i*5,450+Math.sin(i/2)*15);await I.mouse.up();await I.click('#iOk')}
    else if(st.learn==='spark'){await I.mouse.move(206,520);await I.mouse.down();for(let i=1;i<=12;i++)await I.mouse.move(206,520-i*16);await I.mouse.up();seen.spark=1}
    else if(st.learn==='parry'){await I.mouse.move(276,420);await I.mouse.down();for(let i=1;i<=36;i++){const a=i/36*Math.PI*2.1;await I.mouse.move(206+70*Math.cos(a),420+70*Math.sin(a))}await I.mouse.up();seen.parry=1}
    else if(st.go)await I.click('#isayGo',{timeout:3000}).catch(()=>{});   // it can hide again between the look and the click
    else if(st.talk)await I.click('#isayT').catch(()=>{});
    await I.waitForTimeout(150)}
  ok(seen.halls===3&&seen.sign===1,'welcome: three halls with their emblems, and OK waits for a name '+JSON.stringify(seen));
  ok(seen.badge===1,'welcome: the school badge shows inside the message box, not over Wren');
  ok(seen.spark&&seen.parry&&seen.bag&&seen.map,'welcome: you draw Spark and Parry, then get the bag and the map '+JSON.stringify(seen));
  const sig=await I.evaluate(()=>({s:(localStorage.getItem('quickwand.sig')||'').slice(0,22),p:!!JSON.parse(localStorage.getItem('quickwand.sigpts')||'{}').s,d:localStorage.getItem('quickwand.intro'),hall:__qw.META.hall,scr:__qw.screen,gone:document.getElementById('boot').hidden}));
  ok(sig.s==='data:image/png;base64,'&&sig.p&&sig.d==='1'&&sig.hall==='tide'&&sig.scr==='title'&&sig.gone,'welcome: the hall and the name are kept and the title follows '+JSON.stringify(sig));
  await I.close()}

  // drops by kind and luck, duplicates, rarity in chests, and a lost year takes them back (2026-12-08)
  {const D=await (await b.newContext({viewport:{width:412,height:800},reducedMotion:'reduce'})).newPage();watch(D);await D.goto(URL);
   const dr=await D.evaluate(()=>{__qw.setMeta({passed:2,kp:0,recipes:[],studied:[],mats:{},tutDone:1});__qw.startYear(3);const q=__qw,o={};
     q.setRoll(0.99);o.troll=q.rollLoot('troll');o.pip=q.rollLoot('pip');o.vell=q.rollLoot('vell');
     q.setRoll(0.1);o.vell2=q.rollLoot('vell');o.vell3=q.rollLoot('vell');o.boss=q.rollLoot('wolf',true);o.kp=q.META.kp;o.rec=q.META.recipes.slice();q.setRoll(null);return o});
   ok(dr.troll.got.ironbark===2&&dr.troll.got.water===1&&dr.troll.kp===0&&dr.pip.kp===1&&!dr.pip.got.moth&&dr.vell.kp===2&&!dr.vell.extra.length,'drops: a creature leaves 2 of its ingredient, a student 1 knowledge, a teacher 2 '+JSON.stringify([dr.troll,dr.pip,dr.vell]));
   ok(dr.vell2.extra[0].t==='recipe'&&!dr.vell2.extra[0].dup&&dr.vell3.extra[0].dup&&dr.vell3.kp===2&&dr.boss.kp===3&&dr.boss.extra.some(x=>x.t==='recipe')&&dr.boss.got.ironbark===3,'with luck a teacher leaves a recipe; the same one again is a spare page (+1 knowledge); a boss always leaves a recipe '+JSON.stringify([dr.vell2,dr.vell3,dr.boss,dr.kp]));
   await D.evaluate(()=>{__qw.setRoll(0.1);__qw.chestLoot(()=>{})});await D.waitForFunction(()=>__qw.screen==='choice');
   const ch=await D.evaluate(()=>[...document.querySelectorAll('#chCards .opt')].map(b=>b.dataset.kind+':'+b.dataset.rar));
   ok(ch.length===3&&ch[0]==='mats:0'&&ch[1].endsWith(':1')&&ch[2]==='wand:2','a chest shows its rarity: a Common pouch, a Rare find and, with luck, an Epic wand '+ch);
   await D.screenshot({path:path.join(__dirname,'shot-phone-epic.png')});
   const dm=await D.evaluate(()=>{const q=__qw,a=q.META.mats.sunleaf||0,w=q.META.mats.water||0;q.open('dorm');return {s:(q.META.mats.sunleaf||0)-a,w:(q.META.mats.water||0)-w,t:document.getElementById('msgP').textContent}});
   ok(dm.s===1&&dm.w===1&&dm.t.includes('1 sunleaf and 1 spring water'),'the dorm also gives 1 sunleaf and 1 spring water '+JSON.stringify(dm));
   await D.evaluate(()=>{__qw.setRoll(0.3);__qw.open('boss','wolf')});await D.waitForFunction(()=>__qw.screen==='intro');await D.click('#inGo');
   const dfight=()=>D.waitForFunction(()=>__qw.screen==='duel'&&__qw.S.phase==='fight',null,{timeout:12000,polling:'raf'});
   await dfight();ok(await D.evaluate(()=>__qw.S.bo3&&!document.getElementById('rounds').hidden&&document.querySelectorAll('#rounds i').length===3),'a boss is best of 3, with three dots under its name');
   await D.evaluate(()=>{__qw.S.p.hp=0});await D.waitForFunction(()=>__qw.S.rounds.length===1&&__qw.S.phase==='fight',null,{timeout:12000,polling:'raf'});
   const r2=await D.evaluate(()=>({l:document.querySelectorAll('#rounds i.l').length,hp:__qw.S.p.hp,run:__qw.RUN.hp,scr:__qw.screen}));
   ok(r2.l===1&&r2.hp===r2.run&&r2.scr==='duel','losing round 1 is not the end: a red dot, and round 2 starts with your health back '+JSON.stringify(r2));
   await D.evaluate(()=>{__qw.S.e.hp=0;__qw.endDuel(true)});await D.waitForFunction(()=>__qw.S.rounds.length===2&&__qw.S.phase==='fight',null,{timeout:12000,polling:'raf'});
   ok(await D.evaluate(()=>document.querySelectorAll('#rounds i.w').length===1&&document.querySelectorAll('#rounds i.l').length===1),'winning round 2 lights a gold dot: one each, round 3 decides');
   await D.screenshot({path:path.join(__dirname,'shot-phone-rounds.png')});
   await D.evaluate(()=>{__qw.S.e.hp=0;__qw.endDuel(true)});await D.waitForFunction(()=>__qw.screen==='choice',null,{timeout:12000});
   ok(await D.evaluate(()=>document.getElementById('chT').textContent==='You pick up'&&__qw.S.rounds.join()==='0,1,1'),'winning 2 of 3 beats the boss');
   const lost=await D.evaluate(()=>{const q=__qw;q.setRoll(null);q.RUN.start={known:['spark','parry'],book:['spark','parry'],mats:{water:2},kp:4,recipes:[],studied:[]};q.META.kp=50;q.META.recipes=['fire'];q.META.known.push('frost');q.endRun(false);
     return {kp:q.META.kp,rec:q.META.recipes.join(),known:q.META.known.join(),w:q.META.mats.water,t:document.getElementById('endP').textContent}});
   ok(lost.kp===4&&lost.rec===''&&lost.known==='spark,parry'&&lost.w===2&&lost.t.includes('go back'),'losing a year takes back its knowledge, recipes, spells and ingredients '+JSON.stringify(lost));
   await D.close()}
  ok(errs.length===0,'no page errors '+JSON.stringify(errs));
  ok(reqs.length===0,'no outside requests except fonts '+JSON.stringify(reqs));
  // reward motion (2026-12-08, "a transition for drop and for pick one, rolling like other roguelike games"): motion on, phone height 735
  {const W=await (await b.newContext({viewport:{width:412,height:735}})).newPage();watch(W);await W.goto(URL);await W.waitForTimeout(600);
   await W.evaluate(()=>{__qw.setMeta({passed:0,known:['spark','parry'],book:['spark','parry'],combos:[],tutDone:1,kp:1});__qw.startYear(1);Object.assign(__qw.PICK_W,{mat:0,boon:1e-6,candle:0,potion:0,recipe:0,spell:0,combo:1})});
   for(let i=0;i<6&&await W.evaluate(()=>__qw.screen!=='map');i++){const sc=await W.evaluate(()=>__qw.screen);await W.click(sc==='choice'?'#chSkip':'#msgBtn').catch(()=>{});await W.waitForTimeout(1200)}
   await W.evaluate(()=>__qw.open('duel','pip'));await W.waitForFunction(()=>__qw.screen==='intro');await W.click('#inGo');await W.waitForFunction(()=>__qw.S&&__qw.S.phase==='fight',null,{timeout:15000});
   await W.evaluate(()=>__qw.endDuel(true));await W.waitForFunction(()=>__qw.screen==='choice',null,{timeout:8000});
   const dr=await W.evaluate(()=>({n:document.querySelectorAll('#chCards .opt.drop').length,all:document.querySelectorAll('#chCards .opt').length,d:[...document.querySelectorAll('#chCards .opt')].map(x=>parseInt(x.style.getPropertyValue('--d')))}));
   ok(dr.n===dr.all&&dr.n>=2&&dr.d.every((x,i)=>!i||x>dr.d[i-1]),'reward motion: the loot cards drop in one after another '+JSON.stringify(dr));
   await W.waitForTimeout(1800);await W.click('#chSkip');
   const tk=await W.evaluate(()=>({take:document.querySelectorAll('#chCards .opt.take').length,t:document.getElementById('chT').textContent}));
   await W.waitForFunction(()=>document.getElementById('chT').textContent==='Pick one',null,{timeout:3000});
   const r0=await W.evaluate(()=>({roll:document.querySelectorAll('#chCards .opt.inkwait').length,cv:document.querySelectorAll('#chCards .opt>canvas.inkc').length,skip:document.getElementById('chSkip').disabled,h:Math.round(document.querySelector('#choice .card').getBoundingClientRect().height),p:document.getElementById('chP').hidden}));
   await W.waitForFunction(()=>!document.querySelector('#chCards .opt.inkwait')&&!document.querySelector('#chCards.inking')&&!document.getElementById('chSkip').disabled,null,{timeout:6000});
   const r1=await W.evaluate(()=>({land:document.querySelectorAll('#chCards .opt.inked').length,note:document.querySelector('#chCards [data-kind=combo] i').textContent,ink:[...document.querySelectorAll('#chCards canvas.inkc')].map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;return n>60}).join(),names:[...document.querySelectorAll('#chCards .opt b')].map(x=>x.textContent),kinds:[...document.querySelectorAll('#chCards .opt')].map(x=>x.dataset.kind).join(),h:Math.round(document.querySelector('#choice .card').getBoundingClientRect().height)}));
   ok(tk.take>=2&&tk.t==='You pick up','reward motion: Take all sweeps the cards up before the pick shows '+JSON.stringify(tk));
   ok(r0.roll===3&&r0.cv===3&&r0.skip&&r0.p&&r1.land===3&&r1.ink==='true,true,true'&&r1.note==='Learn this combo'&&r1.kinds.split(',')[0]==='combo'&&r1.kinds.split(',')[1]==='boon'&&(r1.names.includes('Counter')||r1.names.includes('Recharge'))&&r1.h<=735,'reward motion: the pick is written in ink card by card (strokes drawn, the boost soaks in; Skip waits), a combo card says Learn this combo, and the whole pick fits a phone screen '+JSON.stringify([r0,r1]));
   await W.click('#chCards .opt');const g=await W.evaluate(()=>({got:document.querySelectorAll('#chCards .opt.got').length,gone:document.querySelectorAll('#chCards .opt.gone').length,s:__qw.screen,c:__qw.META.combos.length}));
   await W.waitForFunction(()=>__qw.screen==='map',null,{timeout:4000});
   ok(g.got===1&&g.gone===2&&g.s==='choice'&&g.c===0&&await W.evaluate(()=>__qw.META.combos.length===1),'reward motion: the card you take pops, the others fade, then it is yours '+JSON.stringify(g));
   await W.close()}
  // practice fits the spell (his note, 2026-12-09: "Mend is not an attack spell"): Mend heals you, a block spell blocks the dummy's Sparks
  {const P=await (await b.newContext({viewport:{width:412,height:800},reducedMotion:'reduce'})).newPage();watch(P);await P.goto(URL);await P.waitForTimeout(500);
   const E2=f=>P.evaluate(f),drawP=async(id,steps=3)=>{const pts=await P.evaluate(i=>__qw.shapePts(__qw.SPELLS[i].shape),id);const bx={x:106,y:420,s:200};
     await P.mouse.move(bx.x+pts[0][0]*bx.s,bx.y+pts[0][1]*bx.s);await P.mouse.down();for(const q of pts.slice(1))await P.mouse.move(bx.x+q[0]*bx.s,bx.y+q[1]*bx.s,{steps});await P.mouse.up()};
   const go=async id=>{await E2(()=>{__qw.setMeta({passed:0,known:['spark','parry'],book:['spark','parry'],tutDone:1,kp:9});__qw.startYear(1)});await P.waitForTimeout(300);
     await P.evaluate(i=>__qw.pracStart(i),id);await P.waitForFunction(()=>__qw.screen==='duel'&&__qw.S.phase==='fight',null,{timeout:8000})};
   await go('mend');const m0=await E2(()=>({hp:__qw.S.p.hp,max:__qw.S.p.max,kind:__qw.S.practice.kind}));
   for(let i=0;i<3;i++){await E2(()=>{__qw.S.cds.mend=0});await drawP('mend');await P.waitForTimeout(250)}
   const m1=await E2(()=>({hp:__qw.S.p.hp,dummy:__qw.S.e.hp,phase:__qw.S.phase}));
   ok(m0.kind==='self'&&m0.hp===m0.max-12&&m1.hp===m0.hp+6&&m1.dummy===3&&m1.phase==='end','Mend practice: you start hurt and heal yourself 3 times; the dummy is not touched '+JSON.stringify([m0,m1]));
   await P.waitForFunction(()=>__qw.screen==='choice',null,{timeout:8000});
   await go('parry');const k=await E2(()=>__qw.S.practice.kind);
   for(let i=0;i<3;i++){await P.waitForFunction(()=>__qw.S.shots.some(q=>q.own==='foe'&&q.t/q.travel>0.15),null,{timeout:8000,polling:'raf'});await drawP('parry',1);
     await P.waitForFunction(n=>!__qw.S.practice||__qw.S.practice.n>n||!__qw.S.shots.some(q=>q.own==='foe'),i,{timeout:5000,polling:'raf'});await P.waitForTimeout(100)}
   const p1=await E2(()=>({n:__qw.S.practice&&__qw.S.practice.n,phase:__qw.S.phase,hp:__qw.S.p.hp,max:__qw.S.p.max,dummy:__qw.S.e.hp}));
   ok(k==='block'&&p1.phase==='end'&&p1.hp===p1.max&&p1.dummy===3,'Parry practice: the dummy throws slow Sparks and 3 blocks learn it '+JSON.stringify([k,p1]))}
  // 2026-12-10: a 360 px phone, Lift against flyers, a healing potion drunk on the map, the double wing beat
  {const N=await (await b.newContext({viewport:{width:360,height:740},reducedMotion:'reduce'})).newPage();watch(N);await N.goto(URL);await N.waitForTimeout(600);
   const lab=(foe,book)=>N.evaluate(([foe,book])=>{const Q=__qw.sim,o=Q.load();o.foe=foe;o.year=7;o.book=book;o.pots=['heal','quick','bark'];o.endless=true;o.still=true;Q.set(o);Q.duel();const S=__qw.S;S.count=0;S.entry=null;S.phase='fight';Q.hud()},[foe,book]);
   await lab('troll',['spark','parry','storm','glow']);await N.waitForTimeout(300);
   const bx=await N.evaluate(()=>[...document.querySelectorAll('.mine .slot,.mine .pot,.mine .pot0')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right)]}));
   ok(bx.length===7&&bx.every((q,i)=>q[1]<=360&&q[0]>=0&&(!i||q[0]>=bx[i-1][1])),'360 px phone: 4 spell boxes and 3 potion boxes fit side by side '+JSON.stringify(bx));
   const lf={};for(const foe of ['drake','wisp','ghost','troll'])lf[foe]=await N.evaluate(foe=>{const Q=__qw.sim,o=Q.load();o.foe=foe;o.year=7;o.book=['spark','parry','lift','glow'];o.endless=true;o.still=true;Q.set(o);Q.duel();const S=__qw.S;S.count=0;S.entry=null;S.phase='fight';S.cds.lift=0;Q.cast('lift');for(let i=0;i<30;i++)Q.update(1/60);return [S.e.lift>0,S.said.slice(-1)[0]]},foe);
   ok(!lf.drake[0]&&!lf.wisp[0]&&!lf.ghost[0]&&lf.drake[1]==='No effect: it flies'&&lf.troll[0],'Lift does nothing to a rival that flies (drake, wisp, ghost) and still lifts the troll '+JSON.stringify(lf));
   const wg=await N.evaluate(()=>{const Q=__qw.sim,o=Q.load();o.foe='drake';Q.set(o);Q.duel();const S=__qw.S,e=S.e;S.count=0;S.entry=null;S.phase='fight';e.anK='out';e.anMove='wing';e.anT=performance.now()/1000;const a=__qw.pose();return a});
   ok(Array.isArray(wg)&&wg[1]>=6,'drake: the wing beat plays its own strike frames '+JSON.stringify(wg));
   // the drake blocks with its wings instead of dodging: like a rival's parry, with its own box and wait (his choice, 2026-12-10)
   const bl=await N.evaluate(()=>{const Q=__qw.sim,o=Q.load(),r={};o.foe='drake';o.year=7;o.book=['spark','parry','storm','glow'];o.endless=true;o.still=false;Q.set(o);Q.duel();const S=__qw.S,e=S.e,d=e.def;S.count=0;S.entry=null;S.phase='fight';
     const run=(n,f)=>{for(let i=0;i<n&&!(f&&f());i++)Q.update(1/60)},idle=()=>{e.st='idle';e.t=30;e.flash=0;e.anK='';S.shots.length=0;S.cds.spark=0};
     r.def=[d.par,d.block,d.dodge||0,__qw.FOE_DEFS.drake.dodge||0];d.par=0;Q.hud();d.par=0.3;Q.hud();r.box=!!document.querySelector('#eSp .eslot[data-k=block]')&&!document.querySelector('#eSp .eslot[data-k=dodge]')&&!document.querySelector('#eSp .eslot[data-k=parry]');
     idle();const h=e.hp;e.st='parry';e.parDraw=0.3;e.parT=-0.05;e.par=e.parMax=3;r.open=__qw.pose();e.parT=0.31;r.shut=__qw.pose();Q.cast('spark');run(200,()=>e.st!=='parry');r.blocked=e.hp===h&&S.said.includes('Blocked')&&e.blocked===1;
     idle();e.st='parry';e.parDraw=0.3;e.parT=-5;e.par=e.parMax=9;Q.cast('spark');run(200,()=>e.st!=='parry');r.slow=e.hp<h&&S.said.includes('Too slow');
     idle();d.par=1;e.parNext=0;Q.cast('spark');run(4);r.auto=e.st==='parry'&&e.parDraw===0.3;r.wait=Math.round((e.parNext-S.clock)*10)/10;d.par=0.3;return r});
   ok(bl.def[0]===0.3&&bl.def[1]===1&&!bl.def[2]&&!bl.def[3]&&bl.box&&bl.open[1]===0&&bl.shut[1]===3&&bl.open[0]===bl.shut[0]&&bl.blocked&&bl.slow&&bl.auto&&bl.wait>2&&bl.wait<=2.4,'drake: it blocks with its wings instead of dodging: a Block box, wings shut in time stop a Spark ("Blocked"), wings not shut yet do not ("Too slow"), and a 2.4 s wait '+JSON.stringify(bl));
   // the imp's Twin sparks leave one from each hand; its Fireball and Twin sparks have their own rows (his pick of the drafts, 2026-12-10)
   await lab('imp',['spark','parry','storm','glow']);await N.waitForTimeout(300);
   const tw=await N.evaluate(()=>{const S=__qw.S,e=S.e;S.shots.length=0;__qw.launchFoe('twin',-0.14,0);__qw.launchFoe('twin',0.14,1);__qw.launchFoe('fire',0,0);const o=S.shots.map(q=>Math.round(q.ox));
     e.anK='out';e.anMove='twin';e.anT=performance.now()/1000;const a=__qw.pose();e.anMove='fire';const f=__qw.pose();S.shots.length=0;return {o,a,f}});
   ok(tw.o.length===3&&tw.o[1]-tw.o[0]>30&&tw.o[2]>tw.o[0]&&tw.o[2]<tw.o[1]&&tw.a[0]!==tw.f[0]&&tw.a[0]>5&&tw.f[0]>5,'imp: Twin sparks leave from the left hand, then the right; Fireball and Twin sparks have their own rows '+JSON.stringify(tw));
   await N.evaluate(()=>{__qw.setMeta({passed:2,known:['spark','parry','frost','ember'],book:['spark','parry','frost'],tutDone:1});__qw.startYear(3);const R=__qw.RUN;R.potions=[{k:'heal',q:1},{k:'quick',q:1}];R.hp=10;R.unfolded=1;__qw.showMap()});await N.waitForTimeout(500);
   await N.click('#potList .bx[data-k="p:0"]');const d0=await N.evaluate(()=>{const b=document.querySelector('#boxInfo .drinkb');return b&&b.textContent});
   await N.click('#boxInfo .drinkb');const d1=await N.evaluate(()=>({hp:__qw.RUN.hp,pots:__qw.RUN.potions.map(p=>p.k).join(),txt:document.getElementById('mapHp').textContent}));
   await N.click('#potList .bx[data-k="p:0"]');const d2=await N.evaluate(()=>({btn:!!document.querySelector('#boxInfo .drinkb'),txt:document.getElementById('boxInfo').textContent}));
   ok(/Drink now · \+6 health/.test(d0)&&d1.hp===16&&d1.pots==='quick'&&/16/.test(d1.txt)&&!d2.btn&&/Only works in a duel/.test(d2.txt),'map: a healing potion can be drunk from its box; a tonic only works in a duel '+JSON.stringify([d0,d1,d2]))}
  // ---------- the Year 1 maze map behind its test switch (2026-12-11) ----------
  {const Z=await (await b.newContext({viewport:{width:360,height:740},reducedMotion:'reduce'})).newPage();watch(Z);await Z.goto(URL);
   const zs=n=>Z.waitForFunction(k=>__qw.screen===k,n,{timeout:9000}),ZE=(f,a)=>Z.evaluate(f,a),st=()=>ZE(()=>JSON.parse(JSON.stringify(__qw.maze.state())));
   const go=async id=>{await ZE(i=>{__qw.maze.tap(i);const w=document.getElementById('mzWalk');if(w)w.click()},id);await Z.waitForFunction(()=>!__qw.maze.busy())};
   const take=async()=>{await zs('choice');const n=await ZE(()=>[...document.querySelectorAll('#chCards .opt')].map(o=>(o.querySelector('.px,.cndp,.sh')?'pic ':'')+o.querySelector('b').textContent).join(' | '));await Z.click('#chSkip');await zs('map');return n};
   const beat=async()=>{await zs('intro');await Z.click('#inGo');await Z.waitForFunction(()=>__qw.screen==='duel'&&__qw.S.phase==='fight',null,{timeout:16000});await ZE(()=>__qw.endDuel(true));await zs('choice');await Z.click('#chSkip');
     await Z.waitForTimeout(900);if(await ZE(()=>__qw.screen==='choice'))await Z.click('#chSkip')};
   const lamp=async()=>{await zs('lab');await Z.waitForTimeout(150);const bx=await (await Z.$('#mini')).boundingBox(),m=bx.width*0.16,sz=bx.width-2*m,L=await ZE(()=>__qw.shapePts('lamp'));
     await Z.mouse.move(bx.x+m+L[0][0]*sz,bx.y+m+L[0][1]*sz);await Z.mouse.down();for(const q of L.slice(1))await Z.mouse.move(bx.x+m+q[0]*sz,bx.y+m+q[1]*sz,{steps:2});await Z.mouse.up();await Z.waitForTimeout(120)};
   await ZE(()=>{__qw.setMeta({hall:'tide',kp:5,tutDone:1,known:['spark','parry'],book:['spark','parry']});__qw.setRoll(0.6)});
   ok(await ZE(()=>!__qw.maze.on),'maze: the switch is off by default');
   await Z.click('#setBtn');const l0=await Z.textContent('#mazeBtn');await Z.click('#mazeBtn');const l1=await Z.textContent('#mazeBtn');await Z.click('#setBack');
   ok(/Off$/.test(l0)&&/On$/.test(l1)&&await ZE(()=>__qw.maze.on),'maze: Settings turns the test on '+l1);
   await Z.click('#newBtn');await zs('msg');await Z.click('#msgBtn');await Z.waitForTimeout(200);const card=await Z.textContent('#msgP');await Z.click('#msgBtn');await zs('map');
   const a0=await ZE(()=>({m:__qw.maze.state(),seen:Object.keys(__qw.maze.seen()).sort().join(),cv:!!document.getElementById('mzCv'),old:!!document.getElementById('planCv'),hits:document.querySelectorAll('.mzhit').length,
     boxes:document.querySelectorAll('#bookList .bx').length+document.querySelectorAll('#potList .bx').length,info:!document.getElementById('mzInfo').hidden,wide:document.documentElement.scrollWidth>innerWidth,dorms:__qw.maze.ROOMS.filter(r=>r.dorm).length,rooms:__qw.maze.ROOMS.length}));
   ok(/3 seals/.test(card)&&/36 candles/.test(card)&&/Fire doors/.test(card)&&/Tide Hall/.test(card),'maze: a card opens the year (seals, candle, hearths, your dormitory)');
   ok(a0.m.at==='gate'&&a0.m.candle===36&&a0.seen==='gate,hall'&&a0.cv&&!a0.old&&a0.hits===2&&a0.boxes===5&&a0.info&&!a0.wide&&a0.dorms===1&&a0.rooms===29,'maze: the year starts at the gate with 36 candles, one dormitory, and the spell and potion boxes under the sheet '+JSON.stringify({seen:a0.seen,hits:a0.hits,boxes:a0.boxes,rooms:a0.rooms}));
   await go('hall');await zs('msg');await Z.click('#msgBtn');await zs('map');
   await go('duel');await beat();await zs('map');const a1=await st();
   ok(a1.seals===1&&a1.done.duel&&a1.candle===34&&a1.at==='duel','maze: a room costs a candle, and beating Pip in the Duelling Hall wins a seal '+JSON.stringify({seals:a1.seals,candle:a1.candle}));
   // his review, 2026-12-11 (night): one tap walks next door, a room farther away asks on the sheet, the seals are in the top bar, the report card is in the bag, the key explains the pictures
   const t0=await st();await ZE(()=>__qw.maze.tap('hall'));const t0b=await ZE(()=>({at:__qw.maze.state().at,ask:(document.querySelector('.mzask')||{}).textContent}));
   await ZE(()=>__qw.maze.tap('hall'));await Z.waitForFunction(()=>!__qw.maze.busy());const t1=await ZE(()=>({m:__qw.maze.state(),ask:!!document.querySelector('.mzask'),walkBtn:!!document.querySelector('#mzRoom #mzWalk')}));
   ok(t0b.at==='duel'&&/Burn 1 candle\?/.test(t0b.ask)&&t1.m.at==='hall'&&t1.m.candle===t0.candle-1&&!t1.walkBtn,'maze: the room next door asks "Burn 1 candle?" too, and a second tap walks, with no Walk button '+JSON.stringify({ask:t0b.ask,at:t1.m.at,candle:t1.m.candle}));
   await ZE(()=>__qw.maze.tap('dorm'));const t2=await ZE(()=>({at:__qw.maze.state().at,ask:(document.querySelector('.mzask')||{}).textContent,note:document.querySelector('#mzRoom').textContent}));
   await ZE(()=>__qw.maze.tap('dorm'));await Z.waitForFunction(()=>!__qw.maze.busy());const t3=await st();
   ok(t2.at==='hall'&&/Burn 2 candles\?/.test(t2.ask)&&/Tap the room again/.test(t2.note)&&t3.at==='dorm'&&t3.candle===t1.m.candle-2,'maze: a room farther away asks "Burn 2 candles?" on the sheet, and a second tap walks '+JSON.stringify({ask:t2.ask,at:t3.at,candle:t3.candle}));
   const u0=await ZE(()=>({seal:document.getElementById('mapSeal').textContent,won:document.querySelectorAll('#mapSeal i.won').length,hid:document.getElementById('mapSeal').hidden,you:!!document.querySelector('.mzin .you'),lab:!!document.querySelector('.mzin .youl canvas')?'You':'',
     go:document.querySelectorAll('.mzin .fp.go').length,been:document.querySelectorAll('.mzin .fp:not(.go)').length,walk:Object.keys(__qw.maze.state().walk).length}));
   ok(u0.seal==='1 / 3'&&u0.won===1&&!u0.hid,'maze: the top bar shows the seals '+JSON.stringify(u0.seal));
   ok(u0.you&&u0.lab==='You'&&u0.go===2&&u0.been>=4&&u0.walk===3,'maze: "You" keeps its label, black steps show the doorway you can take and grey ones the doorways you have walked '+JSON.stringify(u0));
   await Z.click('#bagBtn');const rc=await ZE(()=>({hid:document.getElementById('repBox').hidden,n:document.querySelectorAll('#repList .rep').length,won:[...document.querySelectorAll('#repList .rep.won')].map(e=>e.dataset.id).join(),pics:document.querySelectorAll('#repList .inks').length}));
   await Z.click('#repList .rep:nth-child(2)');const rt=await Z.textContent('#bagInfo');await Z.click('#bagClose');
   ok(!rc.hid&&rc.n===3&&rc.won==='duel'&&rc.pics===3&&/Seal to win: beat Odile/.test(rt),'maze: the bag holds the report card with the three seals '+JSON.stringify(rc)+' '+rt);
   await Z.click('#mzKeyBtn');const k0=await ZE(()=>document.querySelectorAll('.mzkey button').length);await Z.click('.mzkey button:nth-child(6)');const k1=await Z.textContent('#mzKeyT');await Z.click('#mzKeyX');const k2=await Z.textContent('#mzRoom h3');
   ok(k0===17&&/^A fire door\./.test(k1)&&k2==='Tide Dormitory','maze: the map key lists every picture and says what the tapped one means '+k0+' '+k1);
   // tapping a known room with a fire door while you stand at one offers the fire door in the bubble, for 1 knowledge (2026-12-12)
   const fk=await ZE(()=>{const k=__qw.META.kp;__qw.META.kp=0;__qw.maze.tap('hall');const b0=document.getElementById('mzFireGo'),o={t0:b0&&b0.textContent,off:b0&&b0.disabled};__qw.META.kp=2;__qw.maze.state().sel=null;__qw.showMap();__qw.maze.tap('hall');const b1=document.getElementById('mzFireGo');o.on=b1&&!b1.disabled;o.at=__qw.maze.state().at;__qw.META.kp=k;__qw.maze.state().sel=null;__qw.showMap();return o});
   ok(/Fire door/.test(fk.t0||'')&&fk.off&&fk.on&&fk.at==='dorm','maze: the bubble of a known room offers the fire door for 1 knowledge, off without it '+JSON.stringify(fk));
   // faces you have not met are only their shape and "?" (his idea, 2026-12-11, "like pokemons")
   const sil=await ZE(()=>{const q=__qw;q.META.met=['wren','pip'];q.maze.card(q.showMap);const t=[...document.querySelectorAll('#msgP .ycs:first-child .yci u')].map(u=>u.textContent),n=document.querySelectorAll('#msgP .inks.sil').length;return {t,n}});
   await Z.click('#msgBtn');await zs('map');const sil2=await ZE(()=>{const t=[...document.querySelectorAll('#mapBox .ntag')].map(e=>e.dataset.name),f=document.querySelectorAll('#mapBox .inkf.sil').length;delete __qw.META.met;__qw.showMap();return {t,f}});
   ok(sil.t.slice(0,3).join()==='Pip,?,?'&&sil.n===2,'maze: a face you have not met shows only its shape and "?" on the year card and the map; met ones show as usual '+JSON.stringify([sil,sil2]));
   await ZE(()=>__qw.maze.tap('duel'));await Z.waitForFunction(()=>!__qw.maze.busy());
   // the dormitory: rest once
   await go('dorm');await ZE(()=>{__qw.RUN.hp=10});await Z.click('#mzRest');const rest=await take();
   const a2=await ZE(()=>({hp:__qw.RUN.hp,done:__qw.maze.state().done.dorm,btn:!!document.getElementById('mzRest'),name:document.querySelector('#mzRoom h3').textContent}));
   ok(a2.hp===22&&a2.done&&!a2.btn&&a2.name==='Tide Dormitory'&&rest==='pic +12 health | pic 1 sunleaf | pic 1 spring water','maze: your own hall\'s dormitory rests you once, and what it gives is shown as picture cards '+JSON.stringify(a2)+' '+rest);
   // Spell class sells Light, a map spell that takes no spellbook place; it is drawn like a lamp post
   await go('spell');await Z.click('#mzClass');await zs('choice');const c0=await ZE(()=>[...document.querySelectorAll('#chCards .opt b')].map(b=>b.textContent).join());
   await Z.click('#chCards .opt:first-child');for(let i=0;i<3;i++)await lamp();await zs('msg');const lt=await Z.textContent('#msgT');await Z.click('#msgBtn');await zs('map');
   const a3=await ZE(()=>({known:__qw.META.known.includes('light'),book:__qw.RUN.book.join(),kp:__qw.META.kp,util:document.querySelectorAll('#utilList .bx:not(.off):not(.none)').length,at:__qw.maze.state().at}));
   ok(/^Light/.test(c0)&&/You learned a map spell: Light!/.test(lt)&&a3.known&&a3.book==='spark,parry'&&a3.kp===5&&a3.util===1&&a3.at==='spell','maze: Light is bought in Spell class for 1 knowledge, drawn 3 times, and needs no spellbook place '+JSON.stringify({c0,a3}));
   // a dark room: Light from its doorway shows it; Back leaves the cast unspent
   await go('library');await beat();await zs('map');await ZE(()=>__qw.maze.pick('nook'));
   const d0=await ZE(()=>({t:document.querySelector('#mzRoom h3').textContent,l:!!document.getElementById('mzLight')&&!document.getElementById('mzLight').disabled}));
   await Z.click('#mzLight');await zs('lab');await Z.click('#labX');await zs('map');const d1=await st();
   await ZE(()=>__qw.maze.pick('nook'));await Z.click('#mzLight');await lamp();await zs('map');const d2=await ZE(()=>({m:__qw.maze.state(),t:document.querySelector('#mzRoom h3').textContent}));
   ok(d0.t==='A dark room'&&d0.l&&d1.light===3&&!d1.lit.nook&&d2.m.lit.nook===1&&d2.m.light===2&&d2.t==='Reading Room'&&d2.m.seals===2,'maze: a dark room is unknown until Light is drawn at its door; Back spends nothing '+JSON.stringify({d0,light:d2.m.light}));
   const cee=await ZE(()=>{const up=[];for(let i=0;i<=20;i++)up.push({x:200,y:400-i*12});return {line:__qw.maze.recMap(up).k,duel:__qw.recognize(__qw.shapePts('lamp').map(q=>({x:q[0]*240,y:q[1]*240}))).k||'none',map:__qw.maze.recMap(__qw.shapePts('lamp').map(q=>({x:q[0]*240,y:q[1]*240}))).k}});
   ok(cee.line==='up'&&cee.map==='lamp'&&cee.duel!=='lamp','maze: the lamp post is read only on the map\'s slate; a duel never reads it '+JSON.stringify(cee));
   // a hearth: fire to a hearth you have stood at, for knowledge and no candle
   const h0=await st(),hk=await ZE(()=>__qw.META.kp);await ZE(()=>__qw.maze.pick('library'));const hb=await ZE(()=>[...document.querySelectorAll('#mzRoom .mzb')].map(b=>b.id).join());
   await Z.click('#mzFire_hall');await Z.waitForFunction(()=>__qw.maze.state().at==='hall');const h1=await ZE(()=>({m:__qw.maze.state(),kp:__qw.META.kp}));
   ok(/mzFire_hall/.test(hb)&&/mzFire_dorm/.test(hb)&&!/mzFire_stairs/.test(hb)&&h1.m.candle===h0.candle&&h1.kp===hk-1,'maze: a fire door takes you to another you have stood at for 1 knowledge and no candle '+hb);
   // shut doors, and the route through rooms you know
   const r0=await ZE(()=>({vault:__qw.maze.route('vault'),trophy:__qw.maze.route('trophy'),boss:__qw.maze.route('boss'),yard:__qw.maze.route('yard')}));
   await ZE(()=>__qw.maze.pick('trophy'));const shut=await Z.textContent('#mzRoom p');
   ok(r0.vault===null&&r0.trophy===null&&r0.boss===null&&r0.yard.join()==='yard'&&/Lift, a Year 3 spell/.test(shut),'maze: the Vault, the Trophy Room and the Sealed Door stay shut in Year 1 '+shut);
   // walking in blind: the one in the dark strikes first
   await ZE(()=>{const M=__qw.maze.state();M.at='stairs';M.vis.stairs=1;__qw.RUN.hp=20;__qw.showMap()});await go('wine');await zs('msg');const bl=await Z.textContent('#msgP');const hp1=await ZE(()=>__qw.RUN.hp);await Z.click('#msgBtn');await beat();await zs('map');
   ok(/strikes first: -2 health/.test(bl)&&hp1===18&&await ZE(()=>!!__qw.maze.state().done.wine),'maze: walking into a dark room blind costs 2 health before the fight');
   // saved and continued
   await Z.reload();await Z.waitForTimeout(500);await ZE(()=>__qw.setRoll(0.6));const ct=await Z.textContent('#contBtn');await Z.click('#contBtn');await zs('map');const s1=await st();
   ok(/the maze/.test(ct)&&s1.at==='wine'&&s1.seals===2&&s1.lit.nook===1&&await ZE(()=>!!document.getElementById('mzCv')),'maze: the year is saved and continued where you stood '+ct);
   // a lit room: its creature can be left (Back to the map) and faced later from the room card, and it starts blinded by your Light (2026-12-12)
   await ZE(()=>{const M=__qw.maze.state();M.at='store';M.vis.store=1;M.vis.deep=1;M.lit.deep=1;delete M.done.deep;__qw.showMap()});await go('deep');await zs('intro');
   const lb0=await ZE(()=>({back:!document.getElementById('inBack').hidden,lit:__qw.RUN.rows[0][0].lit}));await Z.click('#inBack');await zs('map');
   const lb1=await ZE(()=>({at:__qw.maze.state().at,face:!!document.getElementById('mzFace'),done:!!__qw.maze.state().done.deep}));await Z.click('#mzFace');await zs('intro');await Z.click('#inGo');
   await Z.waitForFunction(()=>__qw.screen==='duel'&&__qw.S.phase==='fight',null,{timeout:16000});const lb2=await ZE(()=>({st:__qw.S.e.st,t:__qw.S.e.t,said:__qw.S.said.some(x=>/Blinded by your Light/.test(x.t||x))}));
   await ZE(()=>__qw.endDuel(true));await zs('choice');await Z.click('#chSkip');await Z.waitForTimeout(900);if(await ZE(()=>__qw.screen==='choice'))await Z.click('#chSkip');await zs('map');
   ok(lb0.back&&lb0.lit===1&&lb1.at==='deep'&&lb1.face&&!lb1.done&&lb2.st==='stagger'&&lb2.t>1.5&&lb2.said,'maze: in a room you lit, Back leaves the fight for later, Face starts it, and the rival is blinded at the start '+JSON.stringify({lb0,lb1,lb2}));
   // the third seal opens the Sealed Door; the boss is best of 3 and ends the year
   await ZE(()=>{const M=__qw.maze.state();M.done.deep=1;M.seals=3;for(const id of ['store','deep','seal'])M.vis[id]=1;M.at='seal';__qw.showMap()});
   ok((await ZE(()=>__qw.maze.route('boss'))||[]).join()==='boss','maze: three seals open the Sealed Door');
   await go('boss');await zs('intro');const bs=await ZE(()=>({t:__qw.RUN.rows[0][0].t,foe:__qw.RUN.rows[0][0].foe}));
   ok(bs.t==='boss'&&bs.foe==='vellx','maze: the Lower Cellars hold the year\'s boss '+JSON.stringify(bs));
   // the candle out: the boss comes to you, stronger for each seal you lack
   await ZE(()=>{__qw.setMeta({hall:'thorn',kp:0,tutDone:1});__qw.startYear(1)});await zs('msg');await Z.click('#msgBtn');await Z.waitForTimeout(150);await Z.click('#msgBtn');await zs('map');
   await ZE(()=>{__qw.maze.state().candle=1;__qw.maze.state().done.hall=1});await go('hall');await zs('msg');const ot=await Z.textContent('#msgT');await Z.click('#msgBtn');await zs('intro');
   const o1=await ZE(()=>({n:__qw.RUN.rows[0][0],out:__qw.maze.state().out,name:document.querySelector('#mzRoom')?1:0}));
   ok(ot==='The school goes dark'&&o1.n.t==='boss'&&o1.n.foe==='vellx'&&Math.abs(o1.n.up-1.45)<1e-6&&o1.out===1,'maze: when the candle is out the boss comes to you, stronger for each missing seal '+JSON.stringify(o1.n));
   // tall grass: a wild imp or rat jumps out (2026-12-11)
   await ZE(()=>{__qw.setMeta({hall:'thorn',kp:0,tutDone:1});__qw.startYear(1)});await zs('msg');await Z.click('#msgBtn');await Z.waitForTimeout(150);await Z.click('#msgBtn');await zs('map');
   await ZE(()=>{const M=__qw.maze.state();M.at='practice';M.vis.practice=1;M.vis.edge=1;delete M.done.edge;__qw.showMap();const q=[0.1,0.9];__qw.setRoll(()=>q.length?q.shift():0.6)});
   await go('edge');await zs('duel');await ZE(()=>__qw.setRoll(0.6));
   const wd=await ZE(()=>({foe:__qw.S.foe,bg:__qw.S.bg,enc:!!document.getElementById('enc'),pend:__qw.maze.state().pend,both:(()=>{__qw.setRoll(null);const g={};for(let i=0;i<200;i++)g[__qw.maze.wild()]=1;__qw.setRoll(0.6);return Object.keys(g).sort().join()})()}));
   // and they wander into a room whose own thing is over, mostly rats in the cellars, and fight you there (2026-12-12)
   await ZE(()=>{__qw.setMeta({hall:'thorn',kp:0,tutDone:1});__qw.startYear(1)});await zs('msg');await Z.click('#msgBtn');await Z.waitForTimeout(150);await Z.click('#msgBtn');await zs('map');
   await ZE(()=>{const M=__qw.maze.state();M.at='stairs';M.vis.stairs=1;M.vis.wine=1;M.lit.wine=1;M.done.wine=1;__qw.showMap();const q=[0.1,0.1];__qw.setRoll(()=>q.length?q.shift():0.6)});
   await go('wine');await zs('duel');await ZE(()=>__qw.setRoll(0.6));
   const rw=await ZE(()=>({foe:__qw.S.foe,bg:__qw.S.bg,pend:__qw.maze.state().pend,hall:!!__qw.maze.ROAM.hall,spell:!!__qw.maze.ROAM.spell}));
   ok(rw.foe==='rat'&&rw.bg==='cellar'&&rw.pend&&rw.pend.k==='roam'&&!rw.hall&&!rw.spell,'maze: a rat wanders into the Wine Cellar after its duel and you fight it in the cellar '+JSON.stringify(rw));
   ok(wd.foe==='rat'&&wd.bg==='forest'&&wd.pend&&wd.pend.foe==='rat'&&wd.both==='imp,rat','maze: tall grass sends a wild imp or rat straight into a duel in the forest, no message or card '+JSON.stringify(wd));
   // switched off again: Year 1 is the old map of eight steps
   await ZE(()=>{__qw.maze.set(false);__qw.setMeta({hall:'tide',tutDone:1});__qw.startYear(1)});await zs('msg');await Z.click('#msgBtn');await zs('map');
   const off=await ZE(()=>({old:!!document.getElementById('planCv'),mz:!!document.getElementById('mzCv'),rows:__qw.RUN.rows.length,info:document.getElementById('mzInfo').hidden,cls:document.getElementById('map').classList.contains('mz'),maze:!!__qw.RUN.maze}));
   ok(off.old&&!off.mz&&off.rows===8&&off.info&&!off.cls&&!off.maze,'maze: with the switch off Year 1 is the map of eight steps '+JSON.stringify(off));
   ok(errs.length===0,'maze: no page errors '+JSON.stringify(errs));await Z.close()}
  await b.close();
  console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
