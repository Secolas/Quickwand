// usage: NODE_PATH=$(npm root -g) node tests/shot-game-maze.js <out dir>
// Pictures of the game's Year 1 maze map (the test switch, ?maze) at the four sizes every screen is checked at:
// the card that opens the year, the start, the school half walked, a dark room with Light drawn, a hearth,
// the question on the sheet, the map key, the report card in the bag, and a find shown as picture cards.
// Local files are served to the page through a route, so no server is needed.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),out=process.argv[2];if(!out){console.log('give an out dir');process.exit(1)}
fs.mkdirSync(out,{recursive:true});
const TYPES={'.html':'text/html','.png':'image/png','.woff2':'font/woff2','.js':'text/javascript','.json':'application/json'};
const SIZES=[['phone',360,740],['tablet',768,1024],['tabletwide',1024,768],['desktop',1440,900]];
(async()=>{const b=await chromium.launch(),errs=[];
  for(const [name,w,h] of SIZES){
    const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:name==='phone'?2:1,reducedMotion:'reduce'}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e));
    await p.route('http://maze.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));
      if(fs.existsSync(f)&&fs.statSync(f).isFile())r.fulfill({body:fs.readFileSync(f),contentType:TYPES[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
    await p.goto('http://maze.local/index.html?noload&maze');await p.waitForTimeout(900);
    await p.evaluate(()=>{__qw.setMeta({hall:'tide',kp:4,tutDone:1});__qw.setRoll(0.6)});
    const shot=async n=>{await p.waitForTimeout(350);await p.screenshot({path:path.join(out,name+'-'+n+'.png')})};
    const go=async id=>{await p.evaluate(i=>{__qw.maze.tap(i);const w=document.getElementById('mzWalk');if(w)w.click()},id);await p.waitForFunction(()=>!__qw.maze.busy());await p.waitForTimeout(80)};
    await p.click('#newBtn');await p.click('#msgBtn');await shot('1card');await p.click('#msgBtn');await shot('2start');
    await go('hall');await p.click('#msgBtn');
    // the fights are skipped here: the rooms are marked beaten, as the smoke test plays them for real
    await p.evaluate(()=>{const M=__qw.maze.state();for(const id of ['duel','library','ecorr'])M.done[id]=1;M.seals=2});
    for(const id of ['duel','dorm','duel','spell','library','practice','yard','ecorr','stairs'])await go(id);
    await p.evaluate(()=>__qw.maze.pick('wine'));await shot('3dark');
    if(await p.evaluate(()=>{__qw.META.known.push('light');__qw.maze.pick('wine');const b=document.getElementById('mzLight');if(b&&!b.disabled){b.click();return true}return false})){
      await p.waitForTimeout(300);const bx=await (await p.$('#mini')).boundingBox(),m=bx.width*0.16,s=bx.width-2*m,L=[];
      for(let i=0;i<=16;i++)L.push([0.4,1-0.8*i/16]);for(let i=1;i<=14;i++){const a=Math.PI+Math.PI*i/14;L.push([0.6+0.2*Math.cos(a),0.2+0.2*Math.sin(a)])}
      const X=q=>bx.x+m+q[0]*s,Y=q=>bx.y+m+q[1]*s;await p.mouse.move(X(L[0]),Y(L[0]));await p.mouse.down();for(let i=1;i<24;i++)await p.mouse.move(X(L[i]),Y(L[i]));await shot('4light');
      for(let i=24;i<L.length;i++)await p.mouse.move(X(L[i]),Y(L[i]));await p.mouse.up();await p.waitForFunction(()=>!__qw.maze.lab());await shot('5lit')}
    await p.evaluate(()=>__qw.maze.pick('stairs'));await shot('6hearth');
    await p.evaluate(()=>{__qw.maze.tap('yard');const q=document.querySelector('.mzask');if(q)q.scrollIntoView({block:'center',inline:'center'})});await shot('7ask');
    await p.click('#mzKeyBtn');await p.click('.mzkey button:nth-child(7)');await shot('8key');await p.click('#mzKeyX');
    await p.click('#bagBtn');await p.waitForTimeout(700);await shot('9bag');await p.click('#bagClose');
    await go('potion');await go('kitchen');await shot('10find');await p.click('#chSkip');
    console.log(name,JSON.stringify(await p.evaluate(()=>{const M=__qw.maze.state();return {at:M.at,candle:M.candle,lit:M.lit,light:M.light,wide:document.documentElement.scrollWidth>innerWidth}})));
    await ctx.close()}
  console.log(errs.length?errs.join('\n'):'no errors');await b.close()})();
