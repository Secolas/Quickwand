// usage: NODE_PATH=$(npm root -g) node tests/record-entrances.js bram,troll,drake <out dir>   (one folder of frames per rival, 12 a second)
// records each entrance from the real game: steps the game clock 1/12 s at a time and screenshots the stage
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:412,height:735}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve('index.html')+'?noload');await p.waitForTimeout(800);
await p.evaluate(()=>{__qw.META.tutDone=1;__qw.META.hall='lantern'});
const out=process.argv[3];const foes=process.argv[2].split(',');
for(const foe of foes){const dir=out+'/'+foe;fs.mkdirSync(dir,{recursive:true});
  await p.evaluate(foe=>{const Q=__qw.sim;const o=Q.load();o.foe=foe;o.year=3;o.book=['spark','parry','frost','ember'];o.endless=true;Q.set(o);Q.duel();__qw.S.paused=true},foe);
  let n=0,after=0;
  for(let i=0;i<150;i++){const ph=await p.evaluate(()=>{const S=__qw.S;S.paused=false;for(let i=0;i<5;i++)__qw.sim.update(1/60);S.paused=true;return S.phase});
    await p.waitForTimeout(40);await p.screenshot({path:`${dir}/${String(n++).padStart(3,'0')}.png`,clip:{x:0,y:62,width:412,height:400}});
    if(ph!=='count'&&++after>8)break}
  console.log(foe,n)}
await b.close()})();
