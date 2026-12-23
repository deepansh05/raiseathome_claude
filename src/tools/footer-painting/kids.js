const SK={a:'#c98d62',b:'#a86f48',c:'#e3b188',d:'#8a5638'},INK='#3b2a26',HB='#2b2224',HN='#5a3726';
// head centred at x,y ; turn -1..1 looks left/right ; look 1 = eyes down
function head(x,y,r,o){const sk=SK[o.skin||'a'],h=o.hair||HB,t=(o.turn||0)*r*.28,d=(o.down||0)*r*.16,st=o.style,H2={bw:r*.13,light:o.hl||'#6d5650',jit:.3};at(x,y,1,()=>{
 const back=(k,b)=>blob([[-1.02*r,-.1*r],[-.75*r,-.85*r],[0,-1.14*r],[.75*r,-.85*r],[1.02*r,-.1*r],[1.0*r*k,b*r],[0,b*r*1.05],[-1.0*r*k,b*r]],h,H2);
 if(st=='bob')back(1.12,.72);if(st=='long')back(1.1,1.35);if(st=='bun'){ell(t*-.4,-1.22*r,.42*r,.38*r,h,H2);back(.9,.3)}if(st=='braid'||st=='pony')back(.9,.35);
 if(st=='pony')blob([[-.7*r,-.75*r],[-1.35*r,-.85*r],[-1.75*r,-.2*r],[-1.6*r,.55*r],[-1.3*r,.1*r],[-.95*r,-.2*r]],h,H2);
 if(st=='curly')for(let i=0;i<30;i++){const a=-Math.PI*(1.12-i/29*1.24);ell(Math.cos(a)*r*bt(.8,.98),Math.sin(a)*r*bt(.8,1.0)-.12*r,.27*r,.25*r,h,{bw:r*.1,light:o.hl||'#6d5650',jit:2})}
 ell(-.93*r-t*.3,.12*r,.17*r,.21*r,sk,{bw:3});ell(.93*r-t*.3,.12*r,.17*r,.21*r,sk,{bw:3});
 blob([[-.93*r,-.1*r],[-.6*r,-.75*r],[0,-.95*r],[.6*r,-.75*r],[.93*r,-.1*r],[.8*r,.5*r],[.38*r,.86*r],[0,.93*r],[-.38*r,.86*r],[-.8*r,.5*r]],sk,{bw:r*.16,jit:.5,sa:.35,light:o.glow});
 // cheeks
 for(const s of[-1,1]){const[X,Y]=tp([s*.56*r+t,.34*r+d]),k=sc()*r*.3,g=C.createRadialGradient(X,Y,0,X,Y,k);g.addColorStop(0,'rgba(226,96,84,.5)');g.addColorStop(1,'rgba(226,96,84,0)');C.fillStyle=g;C.beginPath();C.arc(X,Y,k,0,7);C.fill()}
 // eyes
 for(const s of[-1,1]){const ex=s*.38*r+t,ey=.1*r+d;if(o.eyes=='open'){dab(ex,ey,.17*r,.17*r,1.57,INK,1);}else if(o.eyes=='down')line([[ex-.15*r,ey],[ex,ey+.1*r],[ex+.15*r,ey]],.075*r,INK);else line([[ex-.15*r,ey+.06*r],[ex,ey-.06*r],[ex+.15*r,ey+.06*r]],.075*r,INK);
  line([[ex-.16*r,ey-.27*r],[ex,ey-.33*r],[ex+.16*r,ey-.28*r]],.05*r,h,.7)}
 line([[t*1.25-.05*r,.27*r+d],[t*1.25+.05*r,.3*r+d]],.06*r,'#7d4630',.7);
 if(o.mouth=='talk'){blob([[t-.2*r,.46*r+d],[t,.5*r+d],[t+.2*r,.46*r+d],[t+.1*r,.68*r+d],[t-.1*r,.68*r+d]],'#8e2f2d',{bw:3,rough:1});}else line([[t-.22*r,.5*r+d],[t,.62*r+d],[t+.22*r,.5*r+d]],.075*r,'#6f2f28');
 const u=t*.6;const cap=(p)=>blob(p.map(q=>[q[0]*r+(q[2]||0)*u,q[1]*r]),h,{...H2,dir:Math.PI/2});
 if(st=='short')cap([[-1.0,.02],[-1.03,-.45],[-.72,-.95],[-.1,-1.2],[.55,-1.08],[1.0,-.5],[1.0,.0],[.84,-.3],[.5,-.52,1],[.2,-.42,1],[-.1,-.6,1],[-.45,-.42,1],[-.82,-.28]]);
 if(st=='bob')cap([[-1.05,.35],[-1.08,-.4],[-.7,-.97],[0,-1.18],[.7,-.97],[1.08,-.4],[1.05,.35],[.88,0],[.78,-.32],[.3,-.36,1],[-.3,-.36,1],[-.78,-.32],[-.88,0]]);
 if(['bun','braid','pony','long'].includes(st))cap([[-1.0,.12],[-1.04,-.4],[-.7,-.95],[0,-1.14],[.7,-.95],[1.04,-.4],[1.0,.12],[.87,-.18],[.55,-.52],[.08,-.82,1],[-.05,-.82,1],[-.55,-.5],[-.87,-.18]]);
 if(st=='curly')for(let i=0;i<13;i++){const a=-Math.PI*(1-i/12);ell(Math.cos(a)*r*.72+u*.4,Math.sin(a)*r*.42-.48*r,.22*r,.19*r,h,{bw:r*.1,light:o.hl||'#6d5650',jit:2})}
 if(st=='braid')for(const s of[-1,1]){for(let i=0;i<5;i++)ell(s*(.98+i*.03)*r,(.3+i*.24)*r,(.2-i*.014)*r,.17*r,h,{bw:r*.09,dir:s*.7});ell(s*1.1*r,1.5*r,.15*r,.13*r,o.tie||'#ffc83d',{bw:3})}
 if(o.tie&&st=='bun')ell(t*-.4,-1.0*r,.33*r,.09*r,o.tie,{bw:3,dir:0});if(o.tie&&st=='pony')ell(-.86*r,-.76*r,.15*r,.2*r,o.tie,{bw:3});
 if(o.band)line([[-.98*r,-.42*r],[-.55*r,-.86*r],[0,-1.0*r],[.55*r,-.86*r],[.98*r,-.42*r]],.13*r,o.band,1);
 if(o.glasses)for(const s of[-1,1]){const p=[];for(let i=0;i<=14;i++){const a=i/14*6.3;p.push([s*.38*r+t+Math.cos(a)*.27*r,.1*r+d+Math.sin(a)*.25*r])}line(p,.055*r,'#54372c');if(s>0)line([[t-.11*r,.08*r+d],[t+.11*r,.08*r+d]],.05*r,'#54372c')}
},{rot:o.tilt||0})}
const hand=(x,y,r,s)=>ell(x,y,r,r*.95,SK[s],{bw:3.5});
function openBook(x,y,w,cover,o={}){at(x,y,w/100,()=>{ // front view, cover towards viewer
 poly([[-52,-26],[0,-16],[52,-26],[50,20],[0,32],[-50,20]],cover,{bw:6,dir:.15});line([[0,-16],[0,31]],2.4,'#2c4a3c',.5);line([[-51,-29],[-26,-28],[0,-19],[26,-28],[51,-29]],4,'#fff8e6',1);if(o.mark)flower(27,0,11,'#fff3d6');if(o.mark)line([[-38,-4],[-14,1]],3,'#fff3d6'),line([[-36,6],[-18,10]],3,'#fff3d6')},{rot:o.rot||0})}
function pages(x,y,w,o={}){at(x,y,w/100,()=>{blob([[-54,-4],[-28,-12],[0,-4],[28,-12],[54,-4],[56,18],[28,12],[0,20],[-28,12],[-56,18]],o.cover||'#0b7a53',{bw:5,dir:0});
 blob([[-50,-6],[-26,-14],[0,-5],[0,15],[-26,8],[-51,13]],'#fff9ea',{bw:5,dir:.1,shade:'#e0d2b4'});blob([[50,-6],[26,-14],[0,-5],[0,15],[26,8],[51,13]],'#fffaf0',{bw:5,dir:-.1,shade:'#e6d8ba'});
 for(let i=0;i<3;i++){line([[-43,-3+i*5],[-26,-7+i*5],[-8,-2+i*5]],1.3,'#8a9c90',.6);line([[43,-3+i*5],[26,-7+i*5],[8,-2+i*5]],1.3,'#8a9c90',.6)}},{rot:o.rot||0})}
function pencil(x,y,L,w,a,col){at(x,y,1,()=>{poly([[0,-w/2],[L*.8,-w/2],[L*.8,w/2],[0,w/2]],col,{bw:w*.3,dir:0,ly:.8});poly([[L*.8,-w/2],[L*.95,-w*.12],[L*.95,w*.12],[L*.8,w/2]],'#eccb98',{bw:2.5,dir:0});poly([[L*.94,-w*.14],[L,0],[L*.94,w*.14]],'#3a3a3a',{bw:2,dir:0});poly([[-w*.5,-w/2],[0,-w/2],[0,w/2],[-w*.5,w/2]],'#e98b84',{bw:3,dir:1.57})},{rot:a})}
function books(x,y,list){let yy=y;for(const[w,h,c,dx]of list){at(x+(dx||0),yy,1,()=>{poly([[-w/2,-h],[w/2,-h+1],[w/2+2,0],[-w/2,0]],c,{bw:5,dir:0});poly([[w/2-7,-h+3],[w/2+1,-h+4],[w/2+2,-3],[w/2-7,-3]],'#fff3d6',{bw:2,dir:0});line([[-w/2+12,-h+2],[-w/2+12,-2]],2.5,'#fff3d6',.8)});yy-=h}}
const GL={A:[[[0,1],[.5,0],[1,1]],[[.22,.62],[.78,.62]]],B:[[[.1,0],[.1,1]],[[.1,0],[.8,.1],[.75,.42],[.1,.48]],[[.1,.48],[.95,.58],[.85,.95],[.1,1]]],C:[[[.95,.2],[.55,0],[.08,.35],[.12,.75],[.55,1],[.95,.8]]],a:[[[.8,.35],[.4,.25],[.1,.6],[.4,1],[.8,.65]],[[.82,.3],[.82,1]]],R:[[[.1,1],[.1,0]],[[.1,0],[.85,.12],[.7,.48],[.1,.5]],[[.4,.5],[.95,1]]],H:[[[.1,0],[.1,1]],[[.9,0],[.9,1]],[[.1,.5],[.9,.5]]],'?':[[[.1,.25],[.5,0],[.9,.3],[.5,.55],[.5,.7]],[[.5,.95],[.52,.97]]],'2':[[[.1,.25],[.5,0],[.88,.3],[.1,1]],[[.1,1],[.95,1]]]};
function glyph(ch,x,y,s,w,col,rot=0){at(x,y,s,()=>{for(const g of GL[ch])for(let i=0;i<g.length-1;i++){if('AHR2'.includes(ch)&&g.length<4)line([[g[i][0]-.5,g[i][1]-.5],[g[i+1][0]-.5,g[i+1][1]-.5]],w/s,col,1);else{line(g.map(q=>[q[0]-.5,q[1]-.5]),w/s,col,1);break}}},{rot})}
function star(x,y,r,col,rot=0){const p=[];for(let i=0;i<10;i++){const a=rot-1.571+i*.6283,q=i%2?r*.48:r;p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}poly(p,col,{bw:Math.max(2.5,r*.2),jit:1,rough:1})}
function shoe(x,y,c,f=1){blob([[x-9*f,y-7],[x+4*f,y-9],[x+17*f,y-1],[x+18*f,y+5],[x-9*f,y+5]],c,{bw:4,dir:0})}
