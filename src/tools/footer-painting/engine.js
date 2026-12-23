// Gouache-style brush engine on canvas
let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, bt=(a,b)=>a+rnd()*(b-a), pick=a=>a[Math.floor(rnd()*a.length)], gs=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
const W=1920,H=900; let S=1,C,cv;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), css=(c,a=1)=>`rgba(${c.map(v=>Math.max(0,Math.min(255,v))|0)},${a})`;
const WHITE=[255,250,235],DARK=[24,44,48]; const lite=(c,t)=>mix(c,WHITE,t),dark=(c,t)=>mix(c,DARK,t);
let M=[1,0,0,1,0,0]; // a,b,c,d,e,f
const tp=([x,y,...r])=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5],...r], sc=()=>Math.hypot(M[0],M[1]);
const ta=a=>{const x=Math.cos(a),y=Math.sin(a);return Math.atan2(M[1]*x+M[3]*y,M[0]*x+M[2]*y)};
function at(x,y,s,fn,{flip=0,rot=0}={}){const o=M,c=Math.cos(rot)*s,n=Math.sin(rot)*s,f=flip?-1:1;const L=[c*f,n*f,-n,c,x,y];
 M=[o[0]*L[0]+o[2]*L[1],o[1]*L[0]+o[3]*L[1],o[0]*L[2]+o[2]*L[3],o[1]*L[2]+o[3]*L[3],o[0]*L[4]+o[2]*L[5]+o[4],o[1]*L[4]+o[3]*L[5]+o[5]];fn();M=o;}
function spline(p,closed=true,n=8){const o=[],N=p.length,g=i=>closed?p[(i+N)%N]:p[Math.max(0,Math.min(N-1,i))];
 for(let i=0;i<(closed?N:N-1);i++){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}
 if(!closed)o.push(p[N-1]);return o}
// one loaded-brush stroke in scene coordinates
function bristle(c,x,y,L,w,a,col,al=.6,curve=0){const n=Math.max(3,Math.round(w*.8)),dx=Math.cos(a),dy=Math.sin(a);c.lineCap='round';
 for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*w,s=-L/2+bt(-.12,.12)*L,e=L/2+bt(-.2,.12)*L,k=curve*L;const q=gs()*13;
  c.strokeStyle=css([col[0]+q,col[1]+q,col[2]+q],al*bt(.35,1));c.lineWidth=bt(.8,2)*(w/n);
  c.beginPath();c.moveTo(x+dx*s-dy*o,y+dy*s+dx*o);c.quadraticCurveTo(x-dy*(o+k),y+dx*(o+k),x+dx*e-dy*o,y+dy*e+dx*o);c.stroke()}}
let fid=0;
function layer(bb,draw,rough,al=1){const p=14,x=Math.max(-20,bb[0]-p),y=Math.max(-20,bb[1]-p),w=Math.min(W+20,bb[2]+p)-x,h=Math.min(H+20,bb[3]+p)-y;if(w<2||h<2)return;
 const k=document.createElement('canvas');k.width=Math.ceil(w*S);k.height=Math.ceil(h*S);const c=k.getContext('2d');c.setTransform(S,0,0,S,-x*S,-y*S);draw(c);
 C.save();C.setTransform(1,0,0,1,0,0);C.globalAlpha=al;if(rough)C.filter=`url(#r${rough}_${fid++%4})`;C.drawImage(k,Math.round(x*S),Math.round(y*S));C.restore()}
const bbox=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
const trace=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath()};
// painted shape: base colour, then directional strokes lit from upper left
function shape(P,col,o={}){const k=sc(),b=bbox(P),w=b[2]-b[0],h=b[3]-b[1],base=hex(col),lt=o.light?hex(o.light):lite(base,.28),sh=o.shade?hex(o.shade):dark(base,.24);
 const bw=(o.bw||9)*(o.abs?1:k),ln=(o.len||bw/(o.abs?1:k)*4)*(o.abs?1:k),dir=o.dir==null?Math.PI/2:o.dir,fa=typeof dir==='function';const D=fa?dir:()=>ta(dir);
 layer(b,c=>{trace(c,P);c.fillStyle=css(base);c.fill();c.globalCompositeOperation='source-atop';
  const n=Math.min(9000,Math.ceil(w*h/(bw*ln)*(o.dens||2.6)));
  for(let i=0;i<n;i++){const u=rnd(),v=rnd(),x=b[0]+u*w,y=b[1]+v*h;if(x<-40||x>W+40)continue;let t=(o.lx==null?.45:o.lx)*(1-u)+(o.ly==null?.55:o.ly)*(1-v)+gs()*.4;
   const cc=t>.5?mix(base,lt,Math.min(1,(t-.5)*1.7)):mix(base,sh,Math.min(1,(.5-t)*1.7));bristle(c,x,y,ln*bt(.6,1.3),bw*bt(.6,1.2),D(x,y)+gs()*(o.jit==null?.22:o.jit),cc,o.sa||.55,gs()*.08)}
  if(o.after)o.after(c)},o.rough==null?(k*Math.min(w,h)>60?2:1):o.rough,o.alpha||1)}
const blob=(p,col,o)=>shape(spline(p.map(tp)),col,o), poly=(p,col,o)=>shape(p.map(tp),col,o);
function ell(x,y,rx,ry,col,o={}){const p=[],N=rx>200?120:28;for(let i=0;i<N;i++){const a=i/N*6.283,j=1+gs()*(rx>200?.004:.018);p.push(tp([x+Math.cos(a)*rx*j,y+Math.sin(a)*ry*j]))}shape(p,col,o)}
function tube(p,k=1){const q=spline(p.map(tp),false,10),L=[],R=[];q.forEach((a,i)=>{const n=q[Math.min(i+1,q.length-1)],m=q[Math.max(i-1,0)];let dx=n[0]-m[0],dy=n[1]-m[1],l=Math.hypot(dx,dy)||1;const w=a[2]*k/2;L.push([a[0]-dy/l*w,a[1]+dx/l*w]);R.unshift([a[0]+dy/l*w,a[1]-dx/l*w])});
 const cap=(c,d,w)=>{const o=[],a=Math.atan2(d[1],d[0]);for(let i=1;i<6;i++){const t=a+Math.PI/2-i*Math.PI/6;o.push([c[0]+Math.cos(t)*w,c[1]+Math.sin(t)*w])}return o};const e=q.length-1;
 const c1=cap(q[e],[q[e][0]-q[e-1][0],q[e][1]-q[e-1][1]],q[e][2]*k/2),c0=cap(q[0],[q[0][0]-q[1][0],q[0][1]-q[1][1]],q[0][2]*k/2);return{P:[...L,...c1,...R,...c0],q}}
function limb(p,col,o={}){const{P,q}=tube(p,sc());shape(P,col,{bw:5,dir:(x,y)=>{let b=0,d=1e9;for(let i=0;i<q.length-1;i++){const e=(q[i][0]-x)**2+(q[i][1]-y)**2;if(e<d){d=e;b=i}}return Math.atan2(q[b+1][1]-q[b][1],q[b+1][0]-q[b][0])},...o})}
// thin drawn line, crayon-like
function line(p,w,col,al=.9){const q=spline(p.map(tp),false,8),k=sc()*w,c=hex(col);C.lineCap='round';C.lineJoin='round';for(let j=0;j<3;j++){C.strokeStyle=css(c,al*.55);C.lineWidth=k*bt(.6,1);C.beginPath();q.forEach((a,i)=>{const x=a[0]+gs()*k*.16,y=a[1]+gs()*k*.16;i?C.lineTo(x,y):C.moveTo(x,y)});C.stroke()}}
// single leaf/petal dab: fat teardrop with bristle marks
function dab(x,y,L,w,a,col,al=.95){const[X,Y]=tp([x,y]),k=sc();a=ta(a);L*=k;w*=k;const c=hex(col),j=gs()*14;C.save();C.translate(X,Y);C.rotate(a);C.fillStyle=css([c[0]+j,c[1]+j,c[2]+j],al);C.beginPath();C.moveTo(-L/2,gs()*w*.1);
 C.bezierCurveTo(-L*.2,-w*bt(.55,.8),L*.35,-w*bt(.55,.75),L/2,gs()*w*.25);C.bezierCurveTo(L*.3,w*bt(.55,.75),-L*.2,w*bt(.5,.75),-L/2,0);C.fill();
 for(let i=0;i<3;i++){const o=bt(-.3,.3)*w;C.strokeStyle=css(rnd()<.6?lite(c,.35):dark(c,.2),.4);C.lineWidth=w*.13;C.beginPath();C.moveTo(-L*.3,o*.6);C.lineTo(L*bt(.15,.42),o);C.stroke()}C.restore()}
function flower(x,y,r,col,mid='#f2b632'){const a0=rnd()*6,n=pick([5,5,6]);for(let i=0;i<n;i++){const a=a0+i/n*6.283+gs()*.15;dab(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.5,r*1.05,r*.62,a,col)}dab(x-r*.05,y,r*.5,r*.46,0,mid);}
function sprig(x,y,h,col,n=6,lean=0){line([[x,y],[x+lean*h*.4,y-h*.5],[x+lean*h,y-h]],h*.035+1,col,.8);for(let i=0;i<n;i++){const t=(i+1)/(n+.5),s=i%2?1:-1,l=h*.3*(1.15-t*.5);dab(x+lean*h*t+s*l*.4,y-h*t-l*.15,l,l*.42,s>0?-.6:Math.PI+.6,col)}}
function foliage(x,y,rx,ry,cols,n,L=22,o={}){for(let i=0;i<n;i++){const a=rnd()*6.283,q=Math.sqrt(rnd()),X=x+Math.cos(a)*rx*q,Y=y+Math.sin(a)*ry*q;const t=(Y-y)/ry*.5+.5+(X-x)/rx*.18+gs()*.35,ci=Math.max(0,Math.min(cols.length-1,Math.floor((1-i/n*.0-t)*cols.length*1.0)));dab(X,Y,L*bt(.6,1.25),L*bt(.32,.5),Math.atan2(Y-y,X-x)+gs()*1.1,cols[ci],bt(.7,.98))}}
function grass(x0,x1,yf,n,cols,h=16){for(let i=0;i<n;i++){const x=bt(x0,x1),y=yf(x)+bt(0,1)**1*(H-yf(x));const l=h*(.6+(y-yf(x))/200);dab(x,y,l*bt(.7,1.3),l*.2,-Math.PI/2+gs()*.55,pick(cols),bt(.45,.85))}}
// hills: soft strokes that follow the slope
function hill(yf,col,o={}){const P=[];for(let x=-30;x<=W+30;x+=10)P.push([x,yf(x)+gs()*1.2]);P.push([W+30,H+30],[-30,H+30]);shape(P,col,{abs:1,bw:16,len:95,dens:o.dens||3,dir:(x,y)=>Math.atan2(yf(x+8)-yf(x-8),16)*.9,jit:.13,lx:.1,ly:.9,rough:3,...o})}
const wave=(y,...ws)=>x=>ws.reduce((s,[a,l,p])=>s+a*Math.sin((x/l+p)*6.283),y);
function sky(col,strokes,al=.35,y0=0,y1=H){const b=hex(col);for(let i=0;i<strokes;i++){const y=bt(y0,y1);bristle(C,bt(0,W),y,bt(150,420),bt(16,36),gs()*.1,mix(b,rnd()<.5?WHITE:dark(b,.35),bt(.05,.3)),al*Math.min(1,(y-y0)/250),gs()*.05)}}
function cloud(x,y,s,col,al=.5){for(const[dx,dy,r]of[[-62,4,20],[-30,-10,30],[8,-20,36],[44,-6,28],[76,6,18],[0,8,30]])for(let i=0;i<9;i++)bristle(C,x+(dx+gs()*r*.5)*s,y+(dy+gs()*r*.4)*s,r*bt(1,1.7)*s,r*.6*s,gs()*.5,lite(hex(col),bt(0,.4)),al,-.12)}
function finish(fade){const g=document.createElement('canvas');g.width=g.height=256;const c=g.getContext('2d'),d=c.createImageData(256,256);for(let i=0;i<256*256;i++){const v=rnd()*255;d.data.set([v,v,v,255],i*4)}c.putImageData(d,0,0);
 C.save();C.setTransform(1,0,0,1,0,0);C.globalCompositeOperation='soft-light';C.globalAlpha=.1;C.fillStyle=C.createPattern(g,'repeat');C.fillRect(0,0,W*S,H*S);
 C.globalCompositeOperation='destination-in';C.globalAlpha=1;const q=C.createLinearGradient(0,0,0,fade*S);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'#000');C.fillStyle=q;C.fillRect(0,0,W*S,H*S);C.restore()}
function start(s,sd){S=s;seed=sd;document.body.innerHTML='';const ns='http://www.w3.org/2000/svg',v=document.createElementNS(ns,'svg');v.setAttribute('width',0);v.setAttribute('height',0);let f='';
 for(const[k,fr,d]of[[1,.09,2.6],[2,.06,5],[3,.035,11]])for(let i=0;i<4;i++)f+=`<filter id="r${k}_${i}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fr/S}" numOctaves="3" seed="${i*7+k}"/><feDisplacementMap in="SourceGraphic" scale="${d*S}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
 v.innerHTML=f;document.body.append(v);cv=document.createElement('canvas');cv.width=W*S;cv.height=H*S;document.body.append(cv);C=cv.getContext('2d');C.setTransform(S,0,0,S,0,0);M=[1,0,0,1,0,0]}
