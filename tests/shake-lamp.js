// usage: node tests/shake-lamp.js
// Light's stroke in the maze draft, "the lamp post" (a line up that curls over at the top): its rule is read out of docs/review/maze-y1.html,
// the game's recognizer out of index.html, and both are shaken (tilt, size, squash, jitter, either direction). Then the 25 strokes the game
// uses are shaken the same way: none may come out as a lamp.
const fs=require('fs'),src=fs.readFileSync(__dirname+'/../index.html','utf8'),page=fs.readFileSync(__dirname+'/../docs/review/maze-y1.html','utf8');
const code=src.slice(src.indexOf('// REC-START'),src.indexOf('// REC-END'));
const G=new Function(code+';return {recognize,resample,pathLen,dist,angDiff};')();
const read=new Function('REC',page.slice(page.indexOf('function lampRule(raw){'),page.indexOf('// the guide drawings'))+';return pts=>readMap(pts)||"(nothing)";')(G);
const mul=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const seg=(a,b,n)=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);
const arc=(cx,cy,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]}),PI=Math.PI;
const cane=(r,side,sweep,drop)=>{const s=side,a=[...seg([0,1],[0,r],16),...arc(s*r,r,r,s>0?PI:0,s>0?PI+sweep:-sweep,14)];const e=a[a.length-1];return drop?[...a,...seg(e,[e[0],e[1]+drop],5).slice(1)]:a};
const T={
 'lamp post, curl right':cane(.2,1,PI,0),'lamp post, curl left':cane(.2,-1,PI,0),'small curl':cane(.13,1,PI,0),'big curl':cane(.3,1,PI,0),
 'curl and a short drop':cane(.2,1,PI,.15),'curl not finished (2/3)':cane(.22,1,PI*.67,0),'curl too far (1.2 half turns)':cane(.2,1,PI*1.2,0),
};
function shake(pts,rn,o){o=o||{};const a=(rn()-.5)*(o.tilt==null?.5:o.tilt),s=60+rn()*190,sq=.8+rn()*.4,j=s*(o.j||.02),rev=rn()<.5,ca=Math.cos(a),sa=Math.sin(a);
  let q=pts.map(([x,y])=>{x*=sq;return [200+(x*ca-y*sa)*s+(rn()-.5)*j,300+(x*sa+y*ca)*s+(rn()-.5)*j]});if(rev)q=q.reverse();return q.map(([x,y],i)=>({x,y,t:i*12}))}
const tally=(name,pts,o)=>{const n={},rn=mul(name.length*131+7),M=1000;for(let i=0;i<M;i++){const s=read(shake(pts,rn,o));n[s]=(n[s]||0)+1}
  console.log(name.padEnd(34),Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([s,v])=>s+' '+(v/M*100).toFixed(v<M/100?1:0)+'%').join(', '))};
console.log('-- the lamp post, drawn by a shaky hand (tilt up to 14 degrees, 60 to 250 px, squashed, jitter, either direction)');
for(const k in T)tally(k,T[k]);
console.log('-- very shaky (jitter x2), tilt up to 25 degrees');for(const k of ['lamp post, curl right','lamp post, curl left'])tally(k,T[k],{j:.04,tilt:.9});
// every stroke the game uses, shaken the same way: none may come out as a lamp
console.log('-- the 25 strokes in use (from the game\'s own shapePts), 400 shakes each: how many read as lamp');
const ids=src.match(/const SHAPE_IDS=\[([^\]]*)\]/)[1].replace(/'/g,'').split(',');
const SP=new Function('const TAU=Math.PI*2;'+src.slice(src.indexOf('function shapePts(id){'),src.indexOf('const DENSE={}'))+';return shapePts;')();
for(const [lab,o] of [['a steady hand',{tilt:.4}],['a very shaky hand (jitter x2.5, tilt to 25 degrees)',{tilt:.9,j:.05}]]){let bad=0,fail=0,line=[];for(const id of ids){let pts=SP(id);if(!pts||!pts.length)continue;pts=pts.map(q=>Array.isArray(q)?q:[q.x,q.y]);const rn=mul(id.length*17+5);let lamp=0,own=0;
  for(let i=0;i<400;i++){const r=read(shake(pts,rn,o));if(r==='lamp')lamp++;if(r===id)own++}bad+=lamp;fail+=400-own;line.push(id+' '+Math.round(own/4)+'%'+(lamp?' LAMP '+lamp:''))}
  console.log(lab+': '+line.join(', '));console.log('   read as lamp: '+bad+' of '+ids.length*400+' ('+fail+' did not read as themselves)')}
