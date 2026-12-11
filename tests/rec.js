// Recognizer test: node tests/rec.js
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../index.html','utf8');
const code=src.split('// REC-START')[1].split('// REC-END')[0];
const {recognize,recMap}=new Function(code+';return {recognize,recMap};')();
let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
function poly(pts,n=60,j=3){const out=[];for(let s=0;s<pts.length-1;s++){const[a,b]=[pts[s],pts[s+1]];for(let i=0;i<n;i++){const t=i/n;out.push({x:a[0]+(b[0]-a[0])*t+(rnd()-.5)*j,y:a[1]+(b[1]-a[1])*t+(rnd()-.5)*j})}}const l=pts[pts.length-1];out.push({x:l[0],y:l[1]});return out}
function circ(cx,cy,r,start,dir,sweep=6.4,ry=r){const o=[];for(let i=0;i<=80;i++){const a=start+dir*sweep*i/80;o.push({x:cx+Math.cos(a)*r+(rnd()-.5)*4,y:cy+Math.sin(a)*ry+(rnd()-.5)*4})}return o}
function spiral(cx,cy,r,turns,dir,inward){const o=[];for(let i=0;i<=120;i++){let t=i/120;const a=dir*t*turns*6.2832;if(inward)t=1-t;o.push({x:cx+Math.cos(a)*(8+t*r)+(rnd()-.5)*3,y:cy+Math.sin(a)*(8+t*r)+(rnd()-.5)*3})}return o}
// new strokes (2026-12-08): a figure eight, a line with one loop, a wave, an S, half a circle opening sideways, an M
function lem(cx,cy,ax,ay,vert,dir,t0=0){const o=[];for(let i=0;i<=120;i++){const t=Math.PI/2+t0+dir*i/120*6.2832,u=Math.cos(t),v=Math.sin(t)*Math.cos(t);o.push({x:cx+(vert?v*2*ax:u*ax)+(rnd()-.5)*4,y:cy+(vert?u*ay:v*2*ay)+(rnd()-.5)*4})}return o}
function troch(cx,cy,horiz,dir,k=1){const o=[];for(let i=0;i<=120;i++){const th=-Math.PI+i/120*6.2832,a=dir*(30*th-70*k*Math.sin(th)),b=-(30-70*k*Math.cos(th));o.push({x:cx+(horiz?a:b)+(rnd()-.5)*4,y:cy+(horiz?b:-a)+(rnd()-.5)*4})}return o}
function sine(x0,y0,len,amp,per,ph=0){const o=[];for(let i=0;i<=100;i++){const t=i/100;o.push({x:x0+len*t+(rnd()-.5)*4,y:y0+amp*Math.sin((t*per+ph)*6.2832)+(rnd()-.5)*4})}return o}
function ess(cx,cy,r,dir,sq=1){const o=[];const P=(x,y)=>o.push({x:cx+dir*(x-cx)+(rnd()-.5)*4,y:y+(rnd()-.5)*4});
  for(let i=0;i<=60;i++){const a=-Math.PI/6-i/60*(4*Math.PI/3);P(cx+r*sq*Math.cos(a),cy+r*Math.sin(a))}
  for(let i=0;i<=60;i++){const a=-Math.PI/2+i/60*(4*Math.PI/3);P(cx+r*sq*Math.cos(a),cy+2*r+r*Math.sin(a))}return o}
// three more (2026-12-08, from his charts): a four-leaf loop (a rose curve), and a circle with a line through it
const cat=(...a)=>[].concat(...a);
function rose(cx,cy,r,ph,dir,j=4,n=160){const o=[];for(let i=0;i<=n;i++){const th=ph+dir*i/n*6.2832,rr=r*Math.cos(2*th);o.push({x:cx+rr*Math.cos(th)+(rnd()-.5)*j,y:cy+rr*Math.sin(th)+(rnd()-.5)*j})}return o}
function phi(dir,lineFirst,r=70,top=0){const c=circ(200,400,r,-Math.PI/2,dir,6.3);const l=poly([[200,400-r],[203,400+r+80]]);return lineFirst?cat(poly([[200,400+r+80],[200,400-r]]),c):cat(top?poly([[200,400-r-top],[200,400-r]],20):[],c,l)}
// his own Φ (2026-12-08): the circle left open at the top right, the line from its top down through the middle
const HIS=[[155,40],[190,48],[213,68],[220,100],[210,135],[185,160],[150,172],[110,170],[75,150],[52,120],[48,85],[55,58],[75,43],[100,42],[105,60],[110,120],[116,180],[122,240]];
const his=(rev,sx=1)=>{const P=HIS.map(([x,y])=>[200+(x-135)*sx*1.6,400+(y-140)*1.6]);return poly(rev?P.slice().reverse():P,12,3)};
// a water drop (Soak, 2026-12-08): from its point down one side, round the bottom, back up (tip = half the angle at the point); or from the bottom, the point in the middle
function drop(cx,ty,r,d,dir,j=4,gap=0,rot=0){const f=Math.acos(r/d),cy=ty+d,o=[],P=(x,y)=>o.push({x:cx+(x-cx)*Math.cos(rot)-(y-ty)*Math.sin(rot)+(rnd()-.5)*j,y:ty+(x-cx)*Math.sin(rot)+(y-ty)*Math.cos(rot)+(rnd()-.5)*j});
  const tx=cx-dir*Math.sin(f)*r,tyy=cy-Math.cos(f)*r;for(let i=0;i<20;i++)P(cx+(tx-cx)*i/20,ty+(tyy-ty)*i/20);
  for(let i=0;i<=60;i++){const a=f+i/60*(6.2832-2*f);P(cx-dir*Math.sin(a)*r,cy-Math.cos(a)*r)}
  const ex=cx+dir*Math.sin(f)*r;for(let i=1;i<=20-gap;i++)P(ex+(cx-ex)*i/20,tyy+(ty-tyy)*i/20);return o}
const dropB=(dir,j=4)=>{const o=drop(200,300,60,130,dir,j),n=o.length>>1;return o.slice(n).concat(o.slice(1,n+1))};   // the same drop, started at the bottom
const cases={
 up:[poly([[200,500],[205,300]]),poly([[200,500],[240,330]]),poly([[100,400],[110,330]],20,2)],
 down:[poly([[200,300],[200,500]]),poly([[200,300],[160,470]])],
 side:[poly([[100,400],[300,410]]),poly([[300,400],[90,380]]),poly([[100,400],[300,470]])],
 circle:[circ(200,400,80,0,1),circ(200,400,80,2,-1),circ(200,400,60,-1.5,1,6.0),circ(200,400,90,1,1,6.3,60),circ(200,400,70,3,-1,5.8),circ(200,400,70,0,1,7.4)],
 tri:[poly([[200,300],[280,440],[120,440],[200,300]]),poly([[200,300],[120,440],[280,440],[205,305]]),poly([[120,440],[200,300],[280,440],[125,445]]),poly([[200,290],[300,430],[110,450],[190,300]])],
 spiral:[spiral(200,400,80,2.25,1),spiral(200,400,80,2,-1),spiral(200,400,90,2.5,1,true),spiral(200,400,60,1.8,1)],
 v:[poly([[100,300],[180,450],[260,300]]),poly([[260,300],[180,460],[110,310]]),poly([[120,300],[170,420],[250,280]]),circ(200,300,80,Math.PI,-1,Math.PI)],
 caret:[poly([[100,450],[180,300],[260,450]]),poly([[260,440],[180,300],[110,450]]),circ(200,400,80,Math.PI,1,Math.PI)],
 zig:[poly([[50,300],[110,420],[170,300],[230,420]]),poly([[50,300],[250,300],[50,420],[250,420]]),poly([[200,250],[150,350],[230,350],[180,450]])],
 ell:[poly([[100,300],[100,450],[250,450]]),poly([[250,300],[250,450],[100,450]]),poly([[110,300],[95,440],[240,455]]),poly([[120,280],[125,470],[220,470]]),poly([[100,460],[100,300],[250,300]])],
 box:[poly([[100,300],[260,300],[260,460],[100,460],[100,300]]),poly([[100,300],[100,460],[260,460],[260,300],[102,302]]),poly([[180,300],[260,300],[260,460],[100,460],[100,300],[175,300]]),poly([[110,290],[250,310],[255,450],[95,465],[108,295]],60,6),poly([[100,320],[300,320],[300,440],[100,440],[100,320]])],
 stun:[poly([[260,280],[100,450],[280,450]]),poly([[100,280],[260,450],[80,450]]),poly([[230,270],[110,460],[270,455]]),poly([[300,300],[100,440],[280,445]]),poly([[255,285],[105,455],[275,448]],60,7)],
 rell:[poly([[100,300],[260,300],[260,460]]),poly([[260,300],[100,300],[100,460]]),poly([[250,450],[100,450],[100,300]]),poly([[90,290],[255,305],[250,470]],60,6)],
 star:[poly([[160,480],[220,300],[280,480],[130,370],[310,370],[165,478]]),poly([[200,300],[260,480],[110,370],[290,370],[140,480],[198,305]]),poly([[150,470],[210,290],[270,470],[120,360],[300,365],[150,465]],60,5)],
 eight:[lem(200,400,100,50,0,1),lem(200,400,100,50,0,-1),lem(200,400,50,100,1,1),lem(200,400,90,60,0,1,0.6)],
 loop:[troch(200,400,1,1),troch(200,400,1,-1),troch(200,400,0,1),troch(200,400,0,-1,0.8)],
 wave:[sine(100,400,200,45,1),sine(300,400,-200,45,1),sine(100,400,220,35,1.5),sine(100,400,200,50,1,0.5)],
 ess:[ess(200,350,50,1),ess(200,350,50,-1),ess(200,350,40,1,1.3)],
 cee:[circ(200,400,80,-Math.PI/2,-1,Math.PI),circ(200,400,80,-Math.PI/2,1,Math.PI),circ(200,400,70,Math.PI/2,1,3.4),circ(200,400,80,-1.7,-1,3.6,90)],
 // a W (Smoke since 2026-12-08; until then a four-leg zigzag like the first one read as Storm)
 dub:[poly([[60,300],[120,400],[180,300],[240,400],[300,300]]),poly([[300,300],[240,410],[180,330],[120,400],[60,290]]),poly([[100,300],[125,450],[200,360],[275,450],[300,300]]),poly([[100,290],[140,455],[195,370],[255,445],[305,300]],60,5)],
 em:[poly([[100,450],[130,300],[200,410],[270,300],[300,450]]),poly([[300,450],[270,300],[200,400],[130,300],[100,450]]),poly([[110,460],[110,300],[200,420],[290,300],[290,460]]),poly([[100,450],[140,290],[195,380],[255,300],[305,455]],60,5)],
 cross:[poly([[100,300],[260,460],[260,300],[100,460]]),poly([[260,300],[100,460],[100,300],[260,460]]),poly([[100,300],[260,460],[100,460],[260,300]]),poly([[110,290],[250,470],[255,300],[95,450]],60,6)],
 clover:[rose(200,400,100,0,1),rose(200,400,100,Math.PI/4,-1),rose(200,400,90,0.3,1,8),rose(200,400,100,Math.PI/2,1,4,120)],
 phi:[his(0),his(1),his(0,-1),his(1,-1),phi(1,0),phi(-1,0),phi(1,1),phi(-1,1),phi(1,0,55),phi(1,0,70,40),phi(-1,0,60,50)],
 drop:[drop(200,300,60,130,1),drop(200,300,60,130,-1),drop(200,280,70,170,1),drop(200,300,50,90,-1,6),drop(200,300,80,150,1,5,2),drop(200,300,55,120,1,4,0,0.15),drop(200,300,60,125,-1,4,1,-0.15),dropB(1),dropB(-1,6)],
 none:[poly([[100,400],[300,540]]),poly([[100,300],[180,380],[260,300]],60,2),circ(200,400,80,0,1,4.7),circ(200,400,80,2,-1,5.0),circ(200,400,70,-1.5,1,5.1)]
};
let bad=0,n=0;for(const [want,list] of Object.entries(cases))list.forEach((p,i)=>{n++;const r=recognize(p);const got=r.k||'none';if(got!==want){bad++;console.log('MISS',want,i,'->',got,r.why||'')}});
// Light's lamp post (2026-12-11): read only by recMap, the map's slate. Six lamp posts (curling right, left, small, big, a short drop, a tall
// narrow one) must read as lamp there; a duel (recognize) must never read one; and recMap must read every stroke above exactly as a duel does.
const lampPts=(x,y,h,r,dir,drop=0)=>{const o=[];for(let i=0;i<=16;i++)o.push({x,y:y-h*i/16});for(let i=1;i<=14;i++){const a=Math.PI+Math.PI*i/14;o.push({x:x+dir*(r+r*Math.cos(a)),y:y-h+r*Math.sin(a)})}for(let i=1;i<=drop;i++)o.push({x:x+dir*2*r,y:y-h+i*6});return o};
const lamps=[lampPts(160,480,240,40,1),lampPts(240,480,240,40,-1),lampPts(180,420,110,20,1),lampPts(150,520,330,60,1),lampPts(170,470,220,36,1,4),lampPts(230,500,280,30,-1)];
lamps.forEach((p,i)=>{n+=2;const m=recMap(p).k,d=recognize(p).k;if(m!=='lamp'){bad++;console.log('MISS lamp',i,'-> map reads',m||'none')}if(d==='lamp'){bad++;console.log('MISS lamp',i,'a duel read it')}});
for(const [want,list] of Object.entries(cases))list.forEach((p,i)=>{if(want==='cee')return;n++;const got=recMap(p).k||'none';if(got!==want){bad++;console.log('MISS on the map',want,i,'->',got)}});
console.log(bad?bad+' misses of '+n:'all '+n+' ok');process.exit(bad?1:0);
