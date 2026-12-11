// usage: NODE_PATH=$(npm root -g) node tests/shot-sizes.js <out dir>
// The maze draft at the four sizes every screen must work at (his rule, 2026-12-11: phone, tablet, desktop): 360 x 740, 768 x 1024, 1024 x 768, 1440 x 900.
// Writes <size>-all, -card, -class, -pad, -years and the Year 2 sheet's -y2, -y2-room, -y2-fit, -y2-start .png and prints the page and map boxes; a page wider than its window (sw > iw) is a fault.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),out=process.argv[2];if(!out){console.log('usage: node tests/shot-sizes.js <out dir>');process.exit(1)}fs.mkdirSync(out,{recursive:true});
const TYPES={'.html':'text/html','.png':'image/png','.woff2':'font/woff2','.js':'text/javascript'};
(async()=>{const b=await chromium.launch();const errs=[];
  for(const [n,w,h] of [['phone',360,740],['tablet',768,1024],['tabletL',1024,768],['desk',1440,900]]){
    const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});p.on('pageerror',e=>errs.push(String(e)));
    await p.route('http://maze.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));
      if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:TYPES[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
    await p.goto('http://maze.local/docs/review/maze-y1.html');await p.waitForTimeout(1500);
    await p.screenshot({path:out+'/'+n+'-all.png'});
    await p.click('#vWalk');await p.waitForTimeout(400);await p.screenshot({path:out+'/'+n+'-card.png'});
    await p.click('#yrGo');await p.waitForTimeout(300);
    for(const id of ['hall','duel','spell'])await p.evaluate(i=>__maze.go(i),id);await p.waitForTimeout(300);await p.screenshot({path:out+'/'+n+'-class.png'});
    await p.evaluate(()=>__maze.buy('light'));await p.evaluate(()=>__maze.go('library'));await p.evaluate(()=>__maze.pick('nook'));await p.waitForTimeout(300);
    await p.click('#ltBtn');await p.waitForTimeout(300);await p.screenshot({path:out+'/'+n+'-pad.png'});
    const m=await p.evaluate(()=>{const r=e=>{const q=document.querySelector(e);if(!q)return null;const b=q.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]};
      return {sw:document.documentElement.scrollWidth,iw:innerWidth,sh:document.documentElement.scrollHeight,ih:innerHeight,cv:r('#cv'),pad:r('#padCv'),head:r('header')||r('#top')}});
    await p.click('#padX');await p.click('#vYears');await p.waitForTimeout(300);await p.screenshot({path:out+'/'+n+'-years.png'});
    console.log(n,JSON.stringify(m));
    // the Year 2 sheet (?y=2): as it opens, a room tapped (the Courtyard's well), fitted to the window, and what you see at the start
    await p.goto('http://maze.local/docs/review/maze-y1.html?y=2');await p.waitForTimeout(1500);await p.screenshot({path:out+'/'+n+'-y2.png'});
    await p.evaluate(()=>{const h=[...document.querySelectorAll('.hit')].find(x=>x.getAttribute('aria-label')==='Courtyard');h.click()});await p.waitForTimeout(200);await p.screenshot({path:out+'/'+n+'-y2-room.png'});
    await p.click('#vFit');await p.waitForTimeout(300);await p.screenshot({path:out+'/'+n+'-y2-fit.png'});
    await p.click('#vStart');await p.waitForTimeout(300);await p.screenshot({path:out+'/'+n+'-y2-start.png'});
    console.log(n,'y2',JSON.stringify(await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,rooms:__maze.ROOMS.length,doors:__maze.DOORS.length,walk:document.getElementById('vWalk').hidden,hits:document.querySelectorAll('.hit').length}))));await p.close()}
  console.log(errs.length?errs.join('\n'):'no errors');await b.close()})();
