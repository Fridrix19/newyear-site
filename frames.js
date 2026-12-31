/* Garland frames painted over the edges of the video.
   Scene is 820 x 1380 units, the video sits at 50,50 and is 720 x 1280. */
(function(){
const W=820,H=1380,L=50,T=50,R=770,B=1330,TAU=Math.PI*2;
let c,rnd;
const seed=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[rnd()*a.length|0];
const PER=2*(R-L)+2*(B-T);
/* point on the edge of the video, clockwise from the top left corner */
function edge(s){
  s=(s%PER+PER)%PER; const w=R-L,h=B-T;
  if(s<w)return[L+s,T,-Math.PI/2]; s-=w;
  if(s<h)return[R,T+s,0]; s-=h;
  if(s<w)return[R-s,B,Math.PI/2]; s-=w;
  return[L,B-s,Math.PI];
}
const wob=s=>Math.sin(s/61)*7+Math.sin(s/23+1)*3;
function at(s,off=0){const[x,y,n]=edge(s),d=off+wob(s);return[x+Math.cos(n)*d,y+Math.sin(n)*d,n]}
function shadow(b=9,y=5,a=.5){c.shadowColor=`rgba(0,0,0,${a})`;c.shadowBlur=b*1.5;c.shadowOffsetY=y*1.5}
const noShadow=()=>{c.shadowColor="transparent";c.shadowBlur=0;c.shadowOffsetY=0};
function rad(x,y,r,stops,ox=-.35,oy=-.4){const g=c.createRadialGradient(x+r*ox,y+r*oy,r*.05,x,y,r*1.05);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function lin(x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
const GOLD=["#fff3c4","#e8bb55","#a8701d","#5f3a0c"];
function at2(x,y,rot,k,f){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);f();c.restore()}

/* ---------- greenery ---------- */
function twig(x,y,a,len,cols,o){
  const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len;
  c.strokeStyle=o.wood;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();
  const n=Math.round(len/o.gap);
  for(let i=0;i<=n;i++){
    const t=i/n,px=x+(ex-x)*t,py=y+(ey-y)*t,nl=o.nl*(1-.45*t)*rr(.8,1.15);
    for(const side of[-1,1]){
      const na=a+side*(o.spread-.35*t+rr(-.12,.12));
      c.strokeStyle=pick(cols);c.lineWidth=o.lw;c.beginPath();c.moveTo(px,py);
      c.quadraticCurveTo(px+Math.cos(na)*nl*.6,py+Math.sin(na)*nl*.6,px+Math.cos(na-side*.18)*nl,py+Math.sin(na-side*.18)*nl);c.stroke();
    }
  }
}
function greenery(o){
  c.lineCap="round";
  o.layers.forEach((cols,k)=>{
    if(!k)shadow(10,5,.55);else noShadow();
    for(let s=0;s<PER;s+=o.step){
      const[x,y,n]=at(s+rr(-6,6),rr(-7,7)); const along=n+Math.PI/2;
      const a=along+pick([-1,1])*rr(.25,1.15)*(1-.12*k);
      twig(x,y,a,rr(o.len[0],o.len[1])*(1-.12*k),cols,o);
    }
  });
  noShadow();
}
const FIR={wood:"#3b2a1a",gap:3.6,nl:15,spread:.85,lw:1.7,step:17,len:[34,58]};

/* ---------- shared ornaments ---------- */
function hook(x,y,r){c.fillStyle=lin(x-6,0,x+6,0,["#8a6420","#f5dd92","#8a6420"]);c.fillRect(x-r*.2,y-r*1.16,r*.4,r*.24)}
function ball(x,y,r,cols){
  shadow();hook(x,y,r);c.fillStyle=rad(x,y,r,cols);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();noShadow();
  c.fillStyle="rgba(255,255,255,.75)";c.beginPath();c.ellipse(x-r*.38,y-r*.46,r*.2,r*.11,-.7,0,TAU);c.fill();
  c.strokeStyle="rgba(255,255,255,.18)";c.lineWidth=r*.07;c.beginPath();c.arc(x,y,r*.84,.35,1.5);c.stroke();
}
function star(x,y,r,rot=0){
  at2(x,y,rot,r,()=>{
    shadow(8,4);const p=i=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?.42:1;return[Math.cos(a)*q,Math.sin(a)*q]};
    c.fillStyle="#d9a53f";c.beginPath();for(let i=0;i<10;i++)c.lineTo(...p(i));c.fill();noShadow();
    for(let i=0;i<10;i++){c.fillStyle=i%2?"#8d5b16":["#fff0b5","#f3cf75","#e2b04c","#d79f3a","#f0c766"][i>>1];c.beginPath();c.moveTo(0,0);c.lineTo(...p(i));c.lineTo(...p(i+1));c.fill()}
  });
}

/* ---------- football ---------- */
const ICO=(()=>{const f=(1+5**.5)/2,v=[];for(const a of[-1,1])for(const b of[-f,f]){v.push([0,a,b],[a,b,0],[b,0,a])}const l=Math.hypot(1,f);return v.map(p=>p.map(q=>q/l))})();
function football(x,y,r,rx,ry){
  const rot=([a,b,d])=>{let X=a*Math.cos(ry)+d*Math.sin(ry),Z=-a*Math.sin(ry)+d*Math.cos(ry);return[X,b*Math.cos(rx)-Z*Math.sin(rx),b*Math.sin(rx)+Z*Math.cos(rx)]};
  const V=ICO.map(rot),mix=(a,b,t)=>{const p=a.map((q,i)=>q*(1-t)+b[i]*t),l=Math.hypot(...p);return p.map(q=>q/l)};
  shadow(11,6,.6);c.fillStyle="#f4f3ee";c.beginPath();c.arc(x,y,r,0,TAU);c.fill();noShadow();
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.lineJoin="round";
  V.forEach((a,i)=>{
    const nb=V.filter((b,j)=>j!==i&&Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1.2);
    nb.forEach(b=>{const p=mix(a,b,.35),q=mix(a,b,.65);if(p[2]+q[2]>-.1){c.strokeStyle="#6d6f74";c.lineWidth=r*.045;c.beginPath();c.moveTo(x+p[0]*r,y+p[1]*r);c.lineTo(x+q[0]*r,y+q[1]*r);c.stroke()}});
    if(a[2]<-.25)return;
    const u=Math.abs(a[2])<.9?[a[1],-a[0],0]:[0,a[2],-a[1]],w=[a[1]*u[2]-a[2]*u[1],a[2]*u[0]-a[0]*u[2],a[0]*u[1]-a[1]*u[0]],dot=(m,n)=>m[0]*n[0]+m[1]*n[1]+m[2]*n[2],lu=Math.hypot(...u),lw=Math.hypot(...w);
    const P=nb.map(b=>mix(a,b,.35)).sort((m,n)=>Math.atan2(dot(m,w)/lw,dot(m,u)/lu)-Math.atan2(dot(n,w)/lw,dot(n,u)/lu));
    c.fillStyle="#1b1d22";c.beginPath();P.forEach(p=>c.lineTo(x+p[0]*r,y+p[1]*r));c.closePath();c.fill();
  });
  c.fillStyle=rad(x,y,r,["rgba(255,255,255,.35)","rgba(255,255,255,0)","rgba(20,24,40,.2)","rgba(10,12,25,.72)"]);c.fillRect(x-r,y-r,2*r,2*r);c.restore();
}
function cup(x,y,k,rot=0){
  at2(x,y,rot,k,()=>{
    shadow(9,5);const g=lin(-26,0,26,0,["#7c5012","#f0c860","#fff4c9","#d9a03a","#6a420d"]);
    c.strokeStyle=g;c.lineWidth=5;c.beginPath();c.ellipse(-24,-18,13,14,0,1.2,4.9);c.stroke();c.beginPath();c.ellipse(24,-18,13,14,0,-1.75,1.95);c.stroke();
    c.fillStyle=g;c.beginPath();c.moveTo(-26,-38);c.bezierCurveTo(-25,-4,-12,6,-5,10);c.lineTo(-5,22);c.lineTo(-17,30);c.lineTo(17,30);c.lineTo(5,22);c.lineTo(5,10);c.bezierCurveTo(12,6,25,-4,26,-38);c.closePath();c.fill();noShadow();
    c.fillStyle="#1c2340";c.fillRect(-19,30,38,10);c.fillStyle="#fbe8ad";c.beginPath();c.ellipse(0,-38,26,5,0,0,TAU);c.fill();c.fillStyle="#8a5a17";c.beginPath();c.ellipse(0,-37.5,22,3.4,0,0,TAU);c.fill();
    c.fillStyle="#7a4d10";c.font="700 25px 'PT Sans',sans-serif";c.textAlign="center";c.fillText("7",0,-11);
  });
}
function pennants(){
  const x0=L+92,x1=R-92,sag=64,P=t=>[x0+(x1-x0)*t,T+4+4*sag*t*(1-t)];
  shadow(5,3,.45);c.strokeStyle="#e9d9ae";c.lineWidth=3;c.beginPath();for(let t=0;t<=1.001;t+=.04)c.lineTo(...P(t));c.stroke();
  const n=9;for(let i=0;i<n;i++){const t=(i+.5)/n,[x,y]=P(t),a=Math.atan((1-2*t)*4*sag/(x1-x0));
    at2(x,y,a,1,()=>{shadow(6,4,.45);const navy=i%2===0;c.fillStyle=navy?lin(-22,0,22,0,["#182a5c","#2a4590","#172756"]):lin(-22,0,22,0,["#c8902f","#f3cc6d","#c08626"]);c.beginPath();c.moveTo(-23,0);c.lineTo(23,0);c.lineTo(0,52);c.closePath();c.fill();noShadow();
      if(i===4){c.fillStyle="#f3cc6d";c.font="700 25px 'PT Sans',sans-serif";c.textAlign="center";c.fillText("7",0,26)}});}
}

/* ---------- racing ---------- */
function wheel(x,y,r,rot){
  shadow(12,6,.65);c.fillStyle=rad(x,y,r,["#4a4b4f","#242528","#111214","#050506"]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();noShadow();
  at2(x,y,rot,r,()=>{
    c.strokeStyle="#0a0a0b";c.lineWidth=.035;for(let i=0;i<44;i++){const a=i/44*TAU;c.beginPath();c.moveTo(Math.cos(a)*.9,Math.sin(a)*.9);c.lineTo(Math.cos(a+.05),Math.sin(a+.05));c.stroke()}
    c.strokeStyle="#c9362c";c.lineWidth=.035;c.beginPath();c.arc(0,0,.8,.2,2.2);c.stroke();c.beginPath();c.arc(0,0,.8,.2+Math.PI,2.2+Math.PI);c.stroke();
    c.fillStyle="#17181a";c.beginPath();c.arc(0,0,.68,0,TAU);c.fill();c.fillStyle="#4c4e53";c.beginPath();c.arc(0,0,.46,0,TAU);c.fill();
    for(let i=0;i<10;i++){c.save();c.rotate(i/10*TAU);c.fillStyle=lin(-.08,0,.08,0,["#8d9197","#f7f8f9","#7a7e85"]);c.beginPath();c.moveTo(-.055,-.1);c.lineTo(-.095,-.68);c.lineTo(.095,-.68);c.lineTo(.055,-.1);c.fill();c.restore()}
    c.strokeStyle="#dfe2e6";c.lineWidth=.06;c.beginPath();c.arc(0,0,.68,0,TAU);c.stroke();c.fillStyle=rad(0,0,.17,["#fff","#9ca0a7","#4c4f55"]);c.beginPath();c.arc(0,0,.17,0,TAU);c.fill();
  });
}
function flag(x,y,k,dir){
  at2(x,y,dir*.5,k,()=>{c.scale(dir,1);shadow(9,5,.55);
    c.strokeStyle=lin(-4,0,4,0,["#8b8e94","#fff","#74777d"]);c.lineWidth=6;c.lineCap="round";c.beginPath();c.moveTo(0,92);c.lineTo(0,-92);c.stroke();
    const n=7,m=5,wv=(u,v)=>[2+u*124,-88+v*78+Math.sin(u*5.2+.4)*9*u**.5];
    c.fillStyle="#f6f4ee";c.beginPath();for(let i=0;i<=20;i++)c.lineTo(...wv(i/20,0));for(let i=20;i>=0;i--)c.lineTo(...wv(i/20,1));c.fill();noShadow();
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){if((i+j)%2)continue;c.fillStyle="#131417";c.beginPath();c.moveTo(...wv(i/n,j/m));c.lineTo(...wv((i+.5)/n,j/m));c.lineTo(...wv((i+1)/n,j/m));c.lineTo(...wv((i+1)/n,(j+1)/m));c.lineTo(...wv((i+.5)/n,(j+1)/m));c.lineTo(...wv(i/n,(j+1)/m));c.fill()}
    c.fillStyle=lin(0,0,126,0,["rgba(0,0,0,.3)","rgba(255,255,255,.12)","rgba(0,0,0,.28)","rgba(255,255,255,.1)","rgba(0,0,0,.22)"]);c.beginPath();for(let i=0;i<=20;i++)c.lineTo(...wv(i/20,0));for(let i=20;i>=0;i--)c.lineTo(...wv(i/20,1));c.fill();
  });
}
/* ribbon winding along the garland; paint(t) returns the colour of a small segment */
function ribbon(width,amp,wave,paint){
  const st=5;for(let s=0;s<PER;s+=st){
    const ph=s/PER*TAU*wave,front=Math.cos(ph)>-.12;if(!front)continue;
    const A=at(s,Math.sin(ph)*amp),q=(s+st+1)/PER*TAU*wave,D=at(s+st+1,Math.sin(q)*amp),a=Math.atan2(D[1]-A[1],D[0]-A[0])+Math.PI/2,w=width*(.55+.45*Math.max(0,Math.cos(ph)));
    paint(s,A,D,Math.cos(a)*w/2,Math.sin(a)*w/2,Math.cos(ph));
  }
}
const quad=(A,D,nx,ny,f0,f1)=>{c.beginPath();c.moveTo(A[0]+nx*f0,A[1]+ny*f0);c.lineTo(D[0]+nx*f0,D[1]+ny*f0);c.lineTo(D[0]+nx*f1,D[1]+ny*f1);c.lineTo(A[0]+nx*f1,A[1]+ny*f1);c.fill()};

/* ---------- samurai ---------- */
function tassel(x,y,k,rot=0){
  at2(x,y,rot,k,()=>{shadow(9,5,.6);
    c.strokeStyle="#c9281f";c.lineWidth=6;c.lineCap="round";c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(-34,-46,-34,2,0,-10);c.bezierCurveTo(34,2,34,-46,0,-14);c.stroke();
    c.fillStyle=lin(-11,0,11,0,GOLD.slice(0,3).reverse().concat(["#fff0b8","#a8701d"]));c.fillRect(-10,-14,20,15);
    c.fillStyle="#a81d16";c.beginPath();c.moveTo(-9,1);c.lineTo(9,1);c.lineTo(16,70);c.lineTo(-16,70);c.fill();noShadow();
    for(let i=0;i<26;i++){const u=i/25*2-1;c.strokeStyle=pick(["#7c100c","#c2261d","#e14a3b","#9c1812"]);c.lineWidth=1.6;c.beginPath();c.moveTo(u*8,1);c.quadraticCurveTo(u*12,34,u*16+rr(-1,1),70+rr(-3,4));c.stroke()}
    c.fillStyle="#e8bb55";c.fillRect(-10.5,8,21,4);
  });
}
function crest(x,y,r){
  shadow(9,5,.6);c.fillStyle=rad(x,y,r,["#5a5557","#1d1819","#0a0708"]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();noShadow();
  c.strokeStyle=lin(x-r,y-r,x+r,y+r,GOLD.slice(0,3));c.lineWidth=r*.1;c.beginPath();c.arc(x,y,r*.88,0,TAU);c.stroke();
  for(let i=0;i<6;i++)at2(x,y,i*TAU/6,r,()=>{c.fillStyle=lin(0,-.7,0,0,["#fbe3a0","#c78f33"]);c.beginPath();c.moveTo(0,-.12);c.bezierCurveTo(-.32,-.34,-.2,-.68,0,-.6);c.bezierCurveTo(.2,-.68,.32,-.34,0,-.12);c.fill()});
  c.fillStyle="#fbe3a0";c.beginPath();c.arc(x,y,r*.1,0,TAU);c.fill();
}
function kabuto(x,y,k){
  at2(x,y,0,k,()=>{
    const horn=d=>{c.save();c.scale(d,1);shadow(10,6,.6);c.fillStyle=lin(20,-150,120,-20,["#fff6d2","#edc262","#b5792233".slice(0,7),"#7a4b10"]);c.beginPath();c.moveTo(14,-20);c.bezierCurveTo(64,-26,112,-66,104,-152);c.bezierCurveTo(142,-86,122,-14,20,4);c.closePath();c.fill();noShadow();c.strokeStyle="rgba(255,248,214,.8)";c.lineWidth=2;c.beginPath();c.moveTo(20,-19);c.bezierCurveTo(68,-28,112,-70,105,-146);c.stroke();c.restore()};
    /* neck guard */
    shadow(12,7,.65);for(let i=3;i>=0;i--){c.fillStyle=lin(-110,0,110,0,["#140d0d","#3b2624","#5a3a35","#33201e","#120b0b"]);const w=74+i*15,t=8+i*15;c.beginPath();c.moveTo(-w,t);c.quadraticCurveTo(0,t-34,w,t);c.lineTo(w+9,t+18);c.quadraticCurveTo(0,t-14,-w-9,t+18);c.closePath();c.fill();noShadow();
      c.strokeStyle="#c9281f";c.lineWidth=3;for(let q=-w+8;q<w-4;q+=13){const yy=t-17+17*(q/w)**2;c.beginPath();c.moveTo(q,yy+5);c.lineTo(q*1.03,yy+13);c.stroke()}}
    /* bowl */
    shadow(8,4,.5);c.fillStyle=rad(0,-22,78,["#7b7274","#332b2d","#120d0f"]);c.beginPath();c.moveTo(-72,4);c.bezierCurveTo(-76,-86,76,-86,72,4);c.quadraticCurveTo(0,-28,-72,4);c.fill();noShadow();
    c.strokeStyle="rgba(232,187,85,.75)";c.lineWidth=1.8;for(const q of[-48,-29,-10,10,29,48]){c.beginPath();c.moveTo(q*.18,-63);c.quadraticCurveTo(q*1.05,-50,q*1.1,-10+Math.abs(q)*.2);c.stroke()}
    c.fillStyle="#e8bb55";c.beginPath();c.ellipse(0,-64,9,5,0,0,TAU);c.fill();
    horn(1);horn(-1);
    /* brow plate */
    c.fillStyle=lin(0,-22,0,16,["#fbe3a0","#c78f33","#7a4b10"]);c.beginPath();c.moveTo(-76,2);c.quadraticCurveTo(0,-32,76,2);c.lineTo(70,16);c.quadraticCurveTo(0,-14,-70,16);c.closePath();c.fill();
    crest(0,-24,21);
  });
}
function lampion(x,y,k){
  at2(x,y,0,k,()=>{shadow(9,5,.55);c.fillStyle="#120c0c";c.fillRect(-13,-39,26,8);c.fillRect(-13,31,26,8);
    c.fillStyle=rad(0,4,38,["#ffd9a0","#f0633f","#c3241a","#7d110d"],0,.1);c.beginPath();c.ellipse(0,0,29,33,0,0,TAU);c.fill();noShadow();
    c.strokeStyle="rgba(80,8,6,.5)";c.lineWidth=1.4;for(let q=-24;q<=24;q+=8){const w=29*Math.sqrt(1-(q/33)**2);c.beginPath();c.moveTo(-w,q);c.quadraticCurveTo(0,q+4,w,q);c.stroke()}});
}

/* ---------- blossoms ---------- */
function petal(a,r,w,cols){c.save();c.rotate(a);c.fillStyle=lin(0,0,0,-r,cols);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w*1.15,-r*.35,-w,-r*1.05,-w*.12,-r*.94);c.lineTo(0,-r*.87);c.lineTo(w*.12,-r*.94);c.bezierCurveTo(w,-r*1.05,w*1.15,-r*.35,0,0);c.fill();c.restore()}
function blossom(x,y,r,rot,cols=["#d9628a","#f7bccb","#fff1f2"]){
  at2(x,y,rot,1,()=>{shadow(5,3,.35);for(let i=0;i<5;i++)petal(i*TAU/5,r,r*.5,cols);noShadow();
    for(let i=0;i<11;i++){const a=i/11*TAU,q=r*rr(.26,.42);c.strokeStyle="#c04f74";c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*q,Math.sin(a)*q);c.stroke();c.fillStyle="#f2cf72";c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,1.7,0,TAU);c.fill()}});
}
function peony(x,y,r,rot,pal){
  at2(x,y,rot,1,()=>{
    [[9,1,.42],[8,.84,.38],[8,.68,.33],[7,.52,.28],[6,.36,.2],[5,.22,.13]].forEach(([n,k,w],q)=>{shadow(6,2,q?.22:.45);for(let i=0;i<n;i++)petal(i/n*TAU+q*.45+rr(-.08,.08),r*k*rr(.93,1.05),r*w,pal[Math.min(q,pal.length-1)])});noShadow();
  });
}
function leaf(x,y,a,l,cols){at2(x,y,a,1,()=>{c.fillStyle=lin(0,-l*.3,0,l*.3,cols);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.3,-l*.36,l*.8,-l*.24,l,0);c.bezierCurveTo(l*.8,l*.24,l*.3,l*.36,0,0);c.fill();c.strokeStyle="rgba(255,255,255,.28)";c.lineWidth=1;c.beginPath();c.moveTo(2,0);c.lineTo(l*.92,0);c.stroke()})}
function pearl(x,y,r){shadow(4,2,.4);c.fillStyle=rad(x,y,r,["#ffffff","#fbf1ea","#e0cbc3","#a88f8c"]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();noShadow()}
function pearls(p0,p1,sag,r){const n=Math.round((Math.hypot(p1[0]-p0[0],p1[1]-p0[1])+sag*1.2)/(r*2));for(let i=0;i<=n;i++){const t=i/n;pearl(p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t+4*sag*t*(1-t),r)}}
function bow(x,y,k){
  at2(x,y,0,k,()=>{
    const S=["#fff2ee","#eab4b4","#c77f86","#f6d3cf","#b56d77"];
    for(const d of[-1,1]){c.save();c.scale(d,1);shadow(10,6,.45);
      c.fillStyle=lin(0,0,70,120,S);c.beginPath();c.moveTo(4,4);c.bezierCurveTo(20,50,34,84,42,136);c.lineTo(62,116);c.lineTo(80,128);c.bezierCurveTo(66,76,40,32,14,0);c.fill();
      c.fillStyle=lin(10,-50,110,30,S);c.beginPath();c.moveTo(4,0);c.bezierCurveTo(38,-64,118,-72,122,-22);c.bezierCurveTo(124,30,44,36,4,8);c.fill();noShadow();
      c.fillStyle="rgba(130,60,72,.45)";c.beginPath();c.moveTo(12,2);c.bezierCurveTo(44,-34,98,-46,104,-20);c.bezierCurveTo(102,10,48,16,12,6);c.fill();
      c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=2;c.beginPath();c.moveTo(14,-14);c.bezierCurveTo(46,-54,108,-60,116,-24);c.stroke();c.restore()}
    shadow(6,3,.4);c.fillStyle=lin(-17,0,17,0,S);c.beginPath();c.roundRect(-17,-17,34,38,12);c.fill();noShadow();pearl(0,2,9);
  });
}

/* ---------- the four frames ---------- */
const S=f=>f*PER, w=R-L,h=B-T;
const side=(d,y)=>d<0?S(1)-(y-T):w+(y-T), bottom=x=>w+h+(R-x);
const FRAMES={
  makar(){
    greenery({...FIR,layers:[["#0d2c1b","#123a24"],["#1a5131","#216039"],["#2f7d49","#469a5c","#65b174"]]});
    pennants();
    for(const[d,y,r,a,b]of[[-1,300,33,.5,.3],[1,470,37,1.1,2],[-1,800,29,.2,1.4],[1,980,30,2.2,.8]]){const p=at(side(d,y));football(p[0],p[1],r,a,b)}
    const navy=["#8fa9ee","#2f4da3","#152560","#0a1235"],gold=["#fff6d0","#eec05c","#b77a24","#6d430f"];
    for(const[d,y,r,k]of[[1,250,23,gold],[-1,480,24,navy],[1,690,24,navy],[-1,620,20,gold],[1,820,20,gold],[-1,1010,24,gold],[1,1140,24,navy],[-1,1150,21,navy]]){const p=at(side(d,y));ball(p[0],p[1],r,k)}
    star(...at(side(-1,395)).slice(0,2),25,.2);star(...at(side(1,585)).slice(0,2),23,-.2);star(...at(side(-1,905)).slice(0,2),23,-.1);star(...at(side(1,1062)).slice(0,2),22,.25);
    football(L+34,T+36,58,.6,.4);football(R-34,T+36,58,1.3,2.1);
    football(L+30,B-34,54,2.1,1);football(R-30,B-34,54,.3,2.9);
    for(const x of[190,290,530,630])ball(x,B-4+wob(x)*.4,22,x<400?(x<250?gold:navy):(x<600?navy:gold));
    cup(410,B-22,1.25);star(345,B-2,21,.1);star(475,B-2,21,-.1);
  },
  platon(){
    greenery({...FIR,layers:[["#0c1f19","#10271f"],["#173a2c","#1d4736"],["#2c5f48","#3f7a5d"]]});
    shadow(5,3,.4);
    ribbon(27,15,15,(s,A,D,nx,ny,k)=>{const col=Math.floor(s/9);for(let j=0;j<3;j++){const f0=-1+j*2/3,l=.72+.28*Math.max(0,k);c.fillStyle=(col+j)%2?`rgb(${244*l|0},${242*l|0},${236*l|0})`:"#141518";quad(A,D,nx,ny,f0,f0+2/3+.02)}});
    noShadow();
    const red=["#ffb5a6","#d8352a","#8d1410","#450706"],sil=["#ffffff","#c3c8cf","#747a84","#33373e"];
    for(const[d,y,r,k]of[[1,330,24,red],[-1,440,23,sil],[1,560,21,sil],[-1,690,24,red],[1,860,24,red],[-1,900,21,sil],[1,1100,22,sil],[-1,1130,23,red]]){const p=at(side(d,y));ball(p[0],p[1],r,k)}
    for(const[d,y,r]of[[-1,310,37],[1,445,33],[-1,565,31],[1,710,38],[-1,800,35],[1,985,34],[-1,1015,33]]){const p=at(side(d,y));wheel(p[0],p[1],r,y)}
    for(const x of[185,275,545,635])ball(x,B-2,22,x%2?red:sil);
    wheel(L+32,B-34,62,.2);wheel(R-32,B-34,62,1.1);
    wheel(L+20,T+22,50,.7);wheel(R-20,T+22,50,.3);
    flag(410,T+34,1,1);flag(410,T+34,1,-1);
    ball(410,T+92,26,red);star(300,T+2,21,.2);star(520,T+2,21,-.2);
    star(410,B-8,42,0);star(343,B,22,.2);star(477,B,22,-.2);
  },
  artem(){
    greenery({wood:"#2b1c12",gap:4.6,nl:25,spread:.62,lw:1.5,step:19,len:[36,60],layers:[["#0a1c13","#0f2619"],["#16402a","#1c4b30"],["#2a6340","#417a4e"]]});
    shadow(5,3,.5);
    ribbon(13,17,17,(s,A,D,nx,ny,k)=>{const l=.6+.4*Math.max(0,k);c.fillStyle=`rgb(${206*l|0},${38*l|0},${28*l|0})`;quad(A,D,nx,ny,-1,1);c.fillStyle=Math.floor(s/5)%2?"rgba(255,170,140,.38)":"rgba(60,0,0,.35)";quad(A,D,nx,ny,-.6,.6)});
    noShadow();
    for(const[d,y,r]of[[1,330,31],[-1,430,29],[1,610,28],[-1,760,32],[1,900,31],[-1,1050,28]]){const p=at(side(d,y));crest(p[0],p[1],r)}
    const g=["#fff6d0","#e3b14e","#9b6219","#4e2e08"],k=["#ff9f8b","#b71f17","#650c08","#2a0403"];
    for(const[d,y,r,q]of[[-1,335,21,g],[1,430,22,k],[-1,540,22,k],[1,700,21,g],[-1,660,18,g],[1,810,22,k],[-1,860,22,k],[1,1000,20,g],[-1,960,18,g]]){const p=at(side(d,y));ball(p[0],p[1],r,q)}
    lampion(L+14,T+190,1.1);lampion(R-14,T+190,1.1);
    for(const[d,y]of[[1,520],[-1,615],[1,1060]]){const p=at(side(d,y));tassel(p[0],p[1],.8,-d*.06)}
    kabuto(410,T+50,.64);
    crest(L+22,T+24,44);crest(R-22,T+24,44);
    crest(L+26,B-28,50);crest(R-26,B-28,50);
    for(const x of[190,300,520,630])ball(x,B-2,21,x===190||x===630?k:g);
    tassel(245,B-48,.75);tassel(575,B-48,.75);
    crest(410,B-10,46);ball(350,B+4,18,k);ball(470,B+4,18,k);
  },
  "kristina-elena"(){
    c.lineCap="round";
    for(let q=0;q<3;q++){if(!q)shadow(8,4,.4);else noShadow();for(let s=0;s<PER;s+=15){const p=at(s+rr(-6,6),rr(-9,9)),a=p[2]+Math.PI/2+pick([-1,1])*rr(.3,1.35);leaf(p[0],p[1],a,rr(26,46)-q*4,pick([["#4c6a58","#2d463a"],["#6f8d78","#48655a"],["#9db39f","#6c887a"],["#d8b56a","#96702c"]].slice(q?1:0,q>1?4:3)))}}
    noShadow();
    const P1=[["#c65378","#e88ca4"],["#d9688a","#f2a7b9"],["#e88aa2","#f9c5cf"],["#f0a3b4","#fddbe0"],["#f4b4c0","#fff0f0"],["#e58c9f","#ffe3e4"]],
          P2=[["#e2b6ab","#fbe6dc"],["#e9c3b7","#fdeee6"],["#efcfc3","#fff5ef"],["#f3d6c9","#fffaf6"],["#f0c6b4","#fff3ea"],["#e6a893","#fde2d4"]],
          P3=[["#8f2f55","#c4587c"],["#a53b63","#d3708f"],["#b84a72","#e08ba4"],["#c65c81","#eba4b7"],["#d27592","#f4bccb"],["#a93e66","#e28fa9"]];
    pearls([L+70,T+6],[295,T+10],44,6.5);pearls([525,T+10],[R-70,T+6],44,6.5);
    for(let y=T+240,i=0;y<B-300;y+=170,i++)for(const d of[-1,1]){const a=at(side(d,y)),b=at(side(d,y+120));pearls([a[0]-d*12,a[1]],[b[0]-d*12,b[1]],0,4.6)}
    for(let s=20,i=0;s<PER;s+=62,i++){const p=at(s+rr(-12,12),rr(-14,12));blossom(p[0],p[1],rr(15,23),rr(0,6),i%3?undefined:["#e9a7a0","#fde0d6","#fffaf5"])}
    for(const[d,y,r,q]of[[1,300,34,P2],[-1,390,38,P1],[1,480,31,P3],[-1,560,28,P2],[1,660,38,P1],[-1,745,34,P3],[1,830,29,P2],[-1,920,38,P2],[1,1010,36,P3],[-1,1080,29,P1],[1,1120,28,P1]]){const p=at(side(d,y));peony(p[0],p[1],r,rr(0,6),q)}
    peony(L+104,T+8,38,1,P2);peony(R-104,T+8,38,2,P2);peony(L+4,T+112,38,.4,P3);peony(R-4,T+112,38,1.3,P3);
    peony(L+30,T+32,66,.3,P1);peony(R-30,T+32,66,1.1,P1);
    peony(L+110,B-4,42,.8,P3);peony(R-110,B-4,42,.1,P3);peony(L+4,B-110,40,.2,P1);peony(R-4,B-110,40,.9,P1);
    peony(L+32,B-34,68,2,P2);peony(R-32,B-34,68,.6,P2);
    peony(270,B+2,30,1,P1);peony(550,B+2,30,2,P1);peony(340,B-2,33,.5,P2);peony(480,B-2,33,1.4,P2);peony(410,B-10,48,.7,P1);
    bow(410,T+14,1.02);
  }
};
const LIGHT={makar:["#ffe2a6","#ffe2a6","#bcd2ff"],platon:["#fff1d6","#ff6a55","#fff1d6"],artem:["#ffb35c","#ffcf8a"],"kristina-elena":["#ffeccb","#ffd9d2"]};
const SEEDS={makar:7,platon:11,artem:23,"kristina-elena":5};

/* paints the still part once, returns the bulbs for the animated layer */
window.paintFrame=function(canvas,id){
  const k=1.5;canvas.width=W*k;canvas.height=H*k;c=canvas.getContext("2d");c.setTransform(k,0,0,k,0,0);rnd=seed(SEEDS[id]);
  FRAMES[id]();
  rnd=seed(99);const out=[],n=58;
  for(let i=0;i<n;i++){const p=at(i/n*PER+rr(-10,10),rr(-22,24));out.push({x:p[0],y:p[1],col:LIGHT[id][i%LIGHT[id].length],ph:rr(0,TAU),sp:rr(.7,1.5)})}
  return out;
};
const sprites={};
function sprite(col){
  if(sprites[col])return sprites[col];const s=document.createElement("canvas");s.width=s.height=96;const q=s.getContext("2d");
  let g=q.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,col);g.addColorStop(.16,col+"99");g.addColorStop(.45,col+"2b");g.addColorStop(1,col+"00");q.fillStyle=g;q.fillRect(0,0,96,96);
  q.fillStyle="#fffdf6";q.beginPath();q.arc(48,48,7,0,TAU);q.fill();return sprites[col]=s;
}
window.paintLights=function(canvas,bulbs,time){
  if(canvas.width!==W){canvas.width=W;canvas.height=H}
  const q=canvas.getContext("2d");q.clearRect(0,0,W,H);q.globalCompositeOperation="lighter";
  for(const b of bulbs){q.globalAlpha=.42+.5*(.5+.5*Math.sin(time*b.sp+b.ph));q.drawImage(sprite(b.col),b.x-27,b.y-27,54,54)}
  q.globalAlpha=1;
};
})();
