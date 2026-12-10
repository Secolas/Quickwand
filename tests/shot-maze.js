// usage: NODE_PATH=$(npm root -g) node tests/shot-maze.js [out dir, default docs/review]
// pictures of the Year 1 maze draft (docs/review/maze-y1.html): the whole map, what you see at the start, and a 360 px phone.
// Local files are served to the page through a route, so no server is needed.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),out=process.argv[2]||path.join(ROOT,'docs/review');
const TYPES={'.html':'text/html','.png':'image/png','.woff2':'font/woff2','.js':'text/javascript'};
(async()=>{const b=await chromium.launch();const errs=[];
  const open=async(vp,dsf)=>{const p=await b.newPage({viewport:vp,deviceScaleFactor:dsf});p.on('pageerror',e=>errs.push(String(e)));
    await p.route('http://maze.local/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));
      if(fs.existsSync(f))r.fulfill({body:fs.readFileSync(f),contentType:TYPES[path.extname(f)]||'application/octet-stream'});else r.fulfill({status:404,body:''})});
    await p.goto('http://maze.local/docs/review/maze-y1.html');await p.waitForTimeout(1800);return p};
  const p=await open({width:900,height:900},2);
  await (await p.$('#cv')).screenshot({path:out+'/maze-y1.png'});
  await p.click('#vStart');await p.waitForTimeout(400);await (await p.$('#cv')).screenshot({path:out+'/maze-y1-start.png'});
  const q=await open({width:360,height:740},2);await q.mouse.click(180,470);await q.waitForTimeout(300);await q.screenshot({path:out+'/maze-y1-phone.png'});
  console.log(errs.join('\n')||'no errors');await b.close()})();
