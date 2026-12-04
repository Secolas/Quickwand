const fs=require('fs');const src=fs.readFileSync(__dirname+'/../index.html','utf8');
const code=src.split('// REC-START')[1].split('// REC-END')[0];
const recognize=new Function(code+';return recognize;')();
let seed=7;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
function poly(pts,n=60,j=3){const out=[];for(let s=0;s<pts.length-1;s++){const[a,b]=[pts[s],pts[s+1]];for(let i=0;i<n;i++){const t=i/n;out.push({x:a[0]+(b[0]-a[0])*t+(rnd()-.5)*j,y:a[1]+(b[1]-a[1])*t+(rnd()-.5)*j})}}const l=pts[pts.length-1];out.push({x:l[0],y:l[1]});return out}
function circ(cx,cy,r,start,dir,sweep=6.4,ry=r){const o=[];for(let i=0;i<=80;i++){const a=start+dir*sweep*i/80;o.push({x:cx+Math.cos(a)*r+(rnd()-.5)*4,y:cy+Math.sin(a)*ry+(rnd()-.5)*4})}return o}
const cases={
 spark:[poly([[200,500],[205,300]]),poly([[200,500],[240,330]]),poly([[100,400],[110,330]],20,2)],
 parry:[circ(200,400,80,0,1),circ(200,400,80,2,-1),circ(200,400,60,-1.5,1,6.0),circ(200,400,90,1,1,6.3,60),circ(200,400,70,3,-1,5.8)],
 frost:[poly([[100,300],[180,450],[260,300]]),poly([[260,300],[180,460],[110,310]]),poly([[120,300],[170,420],[250,280]])],
 storm:[poly([[50,300],[110,420],[170,300],[230,420]]),poly([[50,300],[250,300],[50,420],[250,420]]),poly([[60,300],[120,400],[180,300],[240,400],[300,300]]),poly([[200,250],[150,350],[230,350],[180,450]])],
 none:[poly([[100,400],[300,410]]),poly([[200,300],[200,500]])]
};
let bad=0;for(const [want,list] of Object.entries(cases))list.forEach((p,i)=>{const r=recognize(p);const got=r.k||'none';if(got!==want){bad++;console.log('MISS',want,i,'->',got,r.why)}});
console.log(bad?bad+' misses':'all ok');
