// Recognizer test: node tests/rec.js
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../index.html','utf8');
const code=src.split('// REC-START')[1].split('// REC-END')[0];
const recognize=new Function(code+';return recognize;')();
let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
function poly(pts,n=60,j=3){const out=[];for(let s=0;s<pts.length-1;s++){const[a,b]=[pts[s],pts[s+1]];for(let i=0;i<n;i++){const t=i/n;out.push({x:a[0]+(b[0]-a[0])*t+(rnd()-.5)*j,y:a[1]+(b[1]-a[1])*t+(rnd()-.5)*j})}}const l=pts[pts.length-1];out.push({x:l[0],y:l[1]});return out}
function circ(cx,cy,r,start,dir,sweep=6.4,ry=r){const o=[];for(let i=0;i<=80;i++){const a=start+dir*sweep*i/80;o.push({x:cx+Math.cos(a)*r+(rnd()-.5)*4,y:cy+Math.sin(a)*ry+(rnd()-.5)*4})}return o}
function spiral(cx,cy,r,turns,dir,inward){const o=[];for(let i=0;i<=120;i++){let t=i/120;const a=dir*t*turns*6.2832;if(inward)t=1-t;o.push({x:cx+Math.cos(a)*(8+t*r)+(rnd()-.5)*3,y:cy+Math.sin(a)*(8+t*r)+(rnd()-.5)*3})}return o}
const cases={
 up:[poly([[200,500],[205,300]]),poly([[200,500],[240,330]]),poly([[100,400],[110,330]],20,2)],
 down:[poly([[200,300],[200,500]]),poly([[200,300],[160,470]])],
 side:[poly([[100,400],[300,410]]),poly([[300,400],[90,380]]),poly([[100,400],[300,470]])],
 circle:[circ(200,400,80,0,1),circ(200,400,80,2,-1),circ(200,400,60,-1.5,1,6.0),circ(200,400,90,1,1,6.3,60),circ(200,400,70,3,-1,5.8),circ(200,400,70,0,1,7.4)],
 tri:[poly([[200,300],[280,440],[120,440],[200,300]]),poly([[200,300],[120,440],[280,440],[205,305]]),poly([[120,440],[200,300],[280,440],[125,445]]),poly([[200,290],[300,430],[110,450],[190,300]])],
 spiral:[spiral(200,400,80,2.25,1),spiral(200,400,80,2,-1),spiral(200,400,90,2.5,1,true),spiral(200,400,60,1.8,1)],
 v:[poly([[100,300],[180,450],[260,300]]),poly([[260,300],[180,460],[110,310]]),poly([[120,300],[170,420],[250,280]]),circ(200,300,80,Math.PI,-1,Math.PI)],
 caret:[poly([[100,450],[180,300],[260,450]]),poly([[260,440],[180,300],[110,450]]),circ(200,400,80,Math.PI,1,Math.PI)],
 zig:[poly([[50,300],[110,420],[170,300],[230,420]]),poly([[50,300],[250,300],[50,420],[250,420]]),poly([[60,300],[120,400],[180,300],[240,400],[300,300]]),poly([[200,250],[150,350],[230,350],[180,450]])],
 ell:[poly([[100,300],[100,450],[250,450]]),poly([[250,300],[250,450],[100,450]]),poly([[100,300],[260,300],[260,460]]),poly([[110,300],[95,440],[240,455]]),poly([[250,450],[100,450],[100,300]]),poly([[120,280],[125,470],[220,470]])],
 star:[poly([[160,480],[220,300],[280,480],[130,370],[310,370],[165,478]]),poly([[200,300],[260,480],[110,370],[290,370],[140,480],[198,305]]),poly([[150,470],[210,290],[270,470],[120,360],[300,365],[150,465]],60,5)],
 none:[poly([[100,400],[300,540]]),poly([[100,300],[180,380],[260,300]],60,2),circ(200,400,80,0,1,4.7),circ(200,400,80,2,-1,5.0),circ(200,400,70,-1.5,1,5.1)]
};
let bad=0,n=0;for(const [want,list] of Object.entries(cases))list.forEach((p,i)=>{n++;const r=recognize(p);const got=r.k||'none';if(got!==want){bad++;console.log('MISS',want,i,'->',got,r.why||'')}});
console.log(bad?bad+' misses of '+n:'all '+n+' ok');process.exit(bad?1:0);
