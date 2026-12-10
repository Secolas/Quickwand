// usage: NODE_PATH=$(npm root -g) node tests/record-actions.js wolf:lunge,bite,howl,dodge,hurt drake:breath,wing,bite,block,hurt <out dir>
// records a creature's attacks (and its dodge) from the real game in the test lab: one folder of frames per action, about 12 a second.
// The game runs in real time here (the poses are timed by the real clock), so the frame times are written to times.json.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:412,height:735}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve('index.html')+'?noload');await p.waitForTimeout(800);
await p.evaluate(()=>{__qw.META.tutDone=1;__qw.META.hall='lantern'});
const args=process.argv.slice(2),out=args.pop();
for(const a of args){const [foe,list]=a.split(':');
  for(const act of list.split(',')){const dir=out+'/'+foe+'_'+act;fs.mkdirSync(dir,{recursive:true});
    await p.evaluate(foe=>{const Q=__qw.sim;const o=Q.load();o.foe=foe;o.year=3;o.book=['spark','parry','frost','ember'];o.endless=true;o.still=true;Q.set(o);Q.duel();const S=__qw.S;S.count=0.05;S.entry=null},foe);
    await p.waitForFunction(()=>__qw.S.phase==='fight',null,{timeout:15000});await p.waitForTimeout(500);
    const dur=await p.evaluate(act=>{const S=__qw.S,e=S.e,F=__qw.FOES[act];S.p.hp=S.p.max=99;
      if(act==='dodge'){e.st='idle';e.t=9;e.dg=0.55;e.dgDir=1;return 0.9}
      if(act==='block'){e.st='parry';e.parDraw=0.3;e.parT=-0.05;e.par=e.parMax=1.4;S.cds.spark=0;__qw.sim.cast('spark');return 2}   // the drake shuts its wings on a Spark
      if(act==='hurt'){e.st='idle';e.t=9;S.cds.spark=0;__qw.sim.cast('spark');return 1.8}
      e.st='wind';e.spell=act;e.windMax=e.t=F.wind/e.def.speed;return e.windMax+F.travel/e.def.speed+(F.volley.length-1)*(F.gap||0.2)+0.7},act);
    const t0=Date.now(),times=[];let n=0;
    while((Date.now()-t0)/1000<dur){times.push(Date.now()-t0);await p.screenshot({path:`${dir}/${String(n++).padStart(3,'0')}.png`,clip:{x:0,y:62,width:412,height:560}});
      await p.evaluate(()=>{const S=__qw.S;if(S.e.st==='idle')S.e.t=9;S.p.hp=99});   // only the one attack
      const w=times.length*83-(Date.now()-t0);if(w>0)await p.waitForTimeout(w)}
    fs.writeFileSync(dir+'/times.json',JSON.stringify(times));console.log(foe,act,n,'frames',dur.toFixed(2),'s')}}
await b.close()})();
