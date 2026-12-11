// usage: node tests/sim-maze.js [all]
// The Year 1 maze draft (docs/review/maze-y1.html) played many ways, 2,000 years each, and counted: who graduates, who runs out of candle,
// how many rooms, duels and knowledge. Rooms and doors are read from the draft page; the rules are the draft's (Light 1 and Lift 5 knowledge in
// Spell class, a spell book or a Fire flask in a chest by luck, candle 30). Duels are counted, not fought. 'all' adds other candle sizes and
// a year where Lift is not sold. Results of 2026-12-11: docs/roadmap.md, section E, "Year 1, played many ways".
const fs=require('fs'),src=fs.readFileSync(__dirname+'/../docs/review/maze-y1.html','utf8');
const grab=n=>{const i=src.indexOf('const '+n+'=['),j=src.indexOf('];',i);return new Function('return '+src.slice(i+7+n.length,j+1))()};
const ROOMS=grab('ROOMS'),DOORS=grab('DOORS'),R=id=>ROOMS.find(r=>r.id===id);
const mul=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const RULES={candle:30,brush:.25,light:1,lift:5,kp:{duel:1,library:1,ecorr:1,practice:1,nook:2,stash:3},bookStore:.25,flaskStore:.35,bookClearing:.5};
function run(sc,seed,O){O=Object.assign({},RULES,O||{});const rn=mul(seed);
  const w={at:'gate',open:{},vis:{gate:1},candle:O.candle,max:O.candle,kp:0,earned:0,spent:0,light:0,knows:0,lift:0,flask:0,seals:0,steps:0,brush:0,opt:0,blind:0,casts:0,over:null,log:[],bought:[]};
  const pass=d=>!d[2]||w.open[d[0]+d[1]]||(d[2]==='lift'?w.lift:d[2]==='crack'?w.flask>0:d[2]==='seal'?w.seals>=3:0);
  const shop=()=>{if(!w.knows&&w.kp>=O.light&&sc.light!==false){w.kp-=O.light;w.spent+=O.light;w.knows=1;w.light=3;w.bought.push('Light')}
    if(sc.lift&&!w.lift&&O.lift<99&&w.kp>=O.lift){w.kp-=O.lift;w.spent+=O.lift;w.lift=1;w.bought.push('Lift')}
    if(sc.spells)for(const [n,c] of [['Mend',1],['Gust',1],['Disarm',3]])if(!w.bought.includes(n)&&w.kp>=c&&(!sc.lift||w.lift)){w.kp-=c;w.spent+=c;w.bought.push(n)}};
  const arrive=(q,prevId)=>{const id=q.id;
    if(q.seal)w.seals++;
    if(O.kp[id]&&!(id==='practice'&&!sc.spar)){w.kp+=O.kp[id];w.earned+=O.kp[id]}
    if(id==='ecorr'||id==='wine'||(id==='practice'&&sc.spar)||id==='clearing')w.opt++;
    if(id==='dorm'&&w.knows)w.light=3;
    if(q.stub){w.candle+=q.stub;w.max=Math.max(w.max,w.candle)}
    if(id==='store'){const r=rn();if(r<O.bookStore){if(!w.lift){w.lift=1;w.bought.push('Lift (spell book)')}else if(!w.knows){w.knows=1;w.light=3;w.bought.push('Light (spell book)')}}else if(r<O.bookStore+O.flaskStore){w.flask++;w.bought.push('Fire flask')}}
    if(id==='clearing'&&rn()<O.bookClearing&&!w.lift){w.lift=1;w.bought.push('Lift (spell book)')}
    if(id==='study'){w.flask--;w.open.librarystudy=1}if(id==='stash'){w.flask--;w.open.winestash=1}      // one flask, one wall; a broken wall stays open
    if(id==='spell')shop()};
  // any = walk through rooms not seen yet too (a plan that names far rooms); else only through rooms you have been in, as on the draft
  const route=(to,any)=>{const prev={[w.at]:0},Q=[w.at];while(Q.length){const a=Q.shift();if(a===to)break;if(!any&&a!==w.at&&!w.vis[a])continue;
      for(const d of DOORS){const b=d[0]===a?d[1]:d[1]===a?d[0]:null;if(!b||b in prev||!pass(d))continue;prev[b]=a;Q.push(b)}}
    if(!(to in prev))return null;const p=[];for(let x=to;x!==w.at;x=prev[x])p.unshift(x);return p};
  const go=(to,any)=>{if(w.over)return false;const p=route(to,any);if(!p)return false;
    for(const id of p){const q=R(id),first=!w.vis[id];
      if(first&&q.dark){if(w.light>0&&sc.useLight!==false){w.light--;w.casts++}else w.blind++}
      w.at=id;w.vis[id]=1;w.candle--;w.steps++;if(q.brush&&rn()<O.brush)w.brush++;
      if(first)arrive(q);else if(id==='spell')shop();
      if(id==='boss'){w.over='win';return true}if(w.candle<=0){w.over='out';return false}}
    return true};
  if(typeof sc.plan==='function')sc.plan(w,go,route,rn);else for(const t of sc.plan){if(w.over)break;if(!go(t,1))w.log.push(t)}
  w.rooms=Object.keys(w.vis).length;return w}
const all=ROOMS.map(r=>r.id).filter(i=>i!=='boss'&&i!=='seal');
// nearest room not seen yet that can be reached; with keep, turn for the seals and the boss while there is still candle for it
const dist=(a,b)=>{const prev={[a]:0},Q=[a];while(Q.length){const x=Q.shift();if(x===b)return prev[x];for(const d of DOORS){const y=d[0]===x?d[1]:d[1]===x?d[0]:null;if(!y||y in prev||(d[2]&&d[2]!=='seal'))continue;prev[y]=prev[x]+1;Q.push(y)}}return 99};
const home=(w,from)=>{let n=0,at=from;for(const t of ['duel','library','deep','boss']){if(t!=='boss'&&w.vis[t])continue;n+=dist(at,t);at=t}return n};
const finish=(w,go)=>{for(const s of ['duel','library','deep'])if(!w.vis[s])go(s,1);go('seal',1);go('boss',1)};
const greedy=(want,keep)=>(w,go,route,rn)=>{for(;;){if(w.over)return;let best=null;
    for(const id of want){if(w.vis[id])continue;const p=route(id,1);if(p&&(!best||p.length<best.length||(p.length===best.length&&rn()<.5)))best=p}
    if(!best)break;if(keep&&w.candle-best.length-home(w,best[best.length-1])<keep)break;
    go(best[best.length-1],1);if(w.kp>=RULES.lift&&!w.lift&&w.vis.spell)go('spell',1)}
  finish(w,go)};
const door=near=>(w,go,route,rn)=>{for(;;){if(w.over)return;if(w.seals>=3){finish(w,go);return}
    const fr=[];for(const d of DOORS)for(const [a,b] of [[d[0],d[1]],[d[1],d[0]]])if(w.vis[a]&&!w.vis[b]){const p=route(b);if(p)fr.push(p)}
    if(!fr.length)return;let pool=fr;if(near){const m=Math.min(...fr.map(p=>p.length));pool=fr.filter(p=>p.length===m)}const p=pool[Math.floor(rn()*pool.length)];go(p[p.length-1])}};
const SC=[
 ['1 Straight to graduation',{plan:['duel','spell','library','practice','yard','ecorr','store','deep','seal','boss']}],
 ['2 Round the raider (Kitchens)',{plan:['duel','spell','library','practice','yard','hall','kitchen','potion','stairs','wine','store','deep','seal','boss']}],
 ['3 Careful: classes, rest, Light everywhere',{spells:1,plan:['duel','spell','library','nook','spell','dorm','kitchen','potion','stairs','wine','store','deep','seal','boss']}],
 ['4 Never learns Light',{light:false,plan:['duel','library','practice','yard','ecorr','store','deep','seal','boss']}],
 ['5 Forest: the Clearing chest, then the school',{plan:['duel','spell','library','practice','edge','thick2','thick1','bramble','clearing','practice','yard','ecorr','store','deep','seal','boss']}],
 ['6 Saves for Lift: every knowledge duel, Trophy Room',{lift:1,spar:1,plan:['duel','spell','library','nook','practice','yard','ecorr','spell','trophy','yard','ecorr','store','deep','seal','boss']}],
 ['7 Lift, then the Old Drain shortcut',{lift:1,spar:1,plan:['duel','spell','library','nook','practice','yard','ecorr','store','deep','spell','trophy','practice','edge','thick2','drain','seal','boss']}],
 ['8 Sees everything (nearest room first, turns for the boss in time)',{lift:1,spar:1,plan:greedy(all,2)}],
 ['9 Sees everything, never looks at the candle',{lift:1,spar:1,plan:greedy(all)}],
 ['10 New player: always the nearest room not seen, boss once the 3 seals are won',{plan:door(1)}],
 ['10b No plan at all: any door seen, anywhere',{plan:door(0)}],
 ['12 Fights everyone on the way, buys duel spells',{spells:1,spar:1,plan:['duel','spell','library','nook','practice','yard','ecorr','store','wine','stairs','potion','kitchen','hall','duel','spell','yard','ecorr','store','deep','seal','boss']}],
 ['13 Both secret rooms (needs a Fire flask each)',{plan:['duel','spell','library','practice','yard','ecorr','store','wine','stash','store','deep','ecorr','yard','spell','library','study','practice','yard','ecorr','store','deep','seal','boss']}],
 ['11 Troll first, then Pip and Odile',{plan:['yard','ecorr','store','deep','ecorr','yard','spell','duel','spell','library','practice','yard','ecorr','store','deep','seal','boss']}],
];
function table(O,label){console.log('\n== '+label+' ==');
  for(const [name,sc] of SC){const N=2000,a={win:0,out:0,stop:0,burn:0,left:0,rooms:0,brush:0,opt:0,blind:0,casts:0,earned:0,spent:0,kp:0,lift:0,light:0,seals:0,nolight:0},stuck={};
    for(let i=0;i<N;i++){const w=run(sc,i*7+1,O);a[w.over==='win'?'win':w.over==='out'?'out':'stop']++;a.burn+=w.steps;a.left+=w.over==='win'?w.candle:0;a.rooms+=w.rooms;a.brush+=w.brush;a.opt+=w.opt;a.blind+=w.blind;a.casts+=w.casts;a.earned+=w.earned;a.spent+=w.spent;a.kp+=w.kp;a.lift+=w.lift?1:0;a.light+=w.knows?1:0;a.seals+=w.seals;for(const l of w.log)stuck[l]=(stuck[l]||0)+1}
    const f=(x,d)=>(x/N).toFixed(d==null?1:d);
    console.log(name+'\n   graduates '+Math.round(a.win/N*100)+'% · candle out '+Math.round(a.out/N*100)+'%'+(a.stop?' · stuck '+Math.round(a.stop/N*100)+'%':'')+' · walked '+f(a.burn)+' · left at the boss '+(a.win?(a.left/a.win).toFixed(1):'-')+' · rooms '+f(a.rooms)+' of '+ROOMS.length+
      '\n   duels: 4 needed'+(a.seals/N<3?' (seals '+f(a.seals)+')':'')+' + '+f(a.opt)+' by choice + '+f(a.brush)+' in brush · dark rooms: Light '+f(a.casts)+', blind '+f(a.blind)+
      '\n   knowledge: earned '+f(a.earned)+', spent '+f(a.spent)+', kept '+f(a.kp)+' · has Light '+Math.round(a.light/N*100)+'% · has Lift '+Math.round(a.lift/N*100)+'%'+(Object.keys(stuck).length?'\n   could not reach: '+Object.entries(stuck).map(([k,v])=>k+' '+Math.round(v/N*100)+'%').join(', '):''))}}
table({}, 'His rules: Light 1 and Lift 5 knowledge in Spell class; spell book or Fire flask in a chest by luck; candle 30');
if(process.argv[2]){table({lift:99,bookStore:.1,bookClearing:.25}, 'Lift not sold in Year 1: only a lucky spell book (10% Store Room, 25% Clearing)');table({candle:24}, 'candle 24');table({candle:20}, 'candle 20');table({candle:36}, 'candle 36')}
