'use strict';

/* ====================== WORLD LAYOUT ====================== */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let RNG=mulberry(20261211);const rr=(a,b)=>a+RNG()*(b-a);
function hsh(x,z){const h=Math.sin(x*127.1+z*311.7)*43758.5453;return h-Math.floor(h);}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi;const u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);return lerp(lerp(hsh(xi,zi),hsh(xi+1,zi),u),lerp(hsh(xi,zi+1),hsh(xi+1,zi+1),u),v);}
function fbm(x,z){return vnoise(x,z)*.6+vnoise(x*2.1+3,z*2.1+7)*.3+vnoise(x*4.3+11,z*4.3+5)*.1;}
const WS=128,EDGE=104,LIMIT=98,CH=32;
const V0={id:'jaz',name:'ضيعة جزور',icon:'🏡',x:12,z:6,r:20,fence:18},V1={id:'mush',name:'ضيعة الفطر',icon:'🍄',x:-66,z:-48,r:19,fence:17},V2={id:'zuc',name:'ضيعة الكوسا',icon:'🥒',x:-58,z:54,r:19,fence:17};
const VIL=[V0,V1,V2];
const FOREST={x:64,z:-30,r:36};const QUARRY={x:-56,z:-77};const SEA={x:8,z:92};const ORCH={x0:33,x1:45,z0:-3,z1:9};const FIELD={x0:18,x1:28,z0:25,z1:35};
const PEN={x:-46,z:32,hx:5.5,hz:4};
const DEN={x:83,z:-47},ARENA={x:73,z:-38};
const BF={x:31,z:64},CAMP={x:33,z:79},TENT={x:12+Math.sin(3.3)*6.8,z:6+Math.cos(3.3)*6.8};
function riverX(z){return -30+9*Math.sin(z*.028+.6)+4*Math.sin(z*.071+1.3);}
const RIVW=4.3;
const ROADS=[
 [[12,6],[-8,2],[-30,-8],[-48,-30],[-66,-48]],
 [[12,6],[0,22],[-18,38],[-40,50],[-58,54]],
 [[12,6],[30,-6],[48,-20],[64,-30],[71,-36]],
 [[12,6],[14,30],[10,60],[8,90]],
 [[-66,-48],[-74,-20],[-72,10],[-66,36],[-58,54]],
 [[-66,-48],[-60,-64],[-56,-75]]];
const SEGS=[];for(const r of ROADS)for(let i=0;i<r.length-1;i++){const[a,b]=[r[i],r[i+1]];SEGS.push([a[0],a[1],b[0],b[1]]);}
function segDist(x,z,s){const dx=s[2]-s[0],dz=s[3]-s[1];const L2=dx*dx+dz*dz;let t=((x-s[0])*dx+(z-s[1])*dz)/L2;t=cl(t,0,1);const px=s[0]+dx*t,pz=s[1]+dz*t;return Math.hypot(x-px,z-pz);}
function roadDist(x,z){let m=1e9;for(const s of SEGS){const d=segDist(x,z,s);if(d<m)m=d;}return m;}
/* bridges: where roads cross the river */
const BRIDGES=[];
for(const s of SEGS){const f=t=>{const x=lerp(s[0],s[2],t),z=lerp(s[1],s[3],t);return x-riverX(z);};let a=0,b=1;if(Math.sign(f(a))===Math.sign(f(b)))continue;
 for(let k=0;k<40;k++){const m=(a+b)/2;if(Math.sign(f(m))===Math.sign(f(a)))a=m;else b=m;}
 const t=(a+b)/2,x=lerp(s[0],s[2],t),z=lerp(s[1],s[3],t);const L=Math.hypot(s[2]-s[0],s[3]-s[1]);BRIDGES.push({x,z,dx:(s[2]-s[0])/L,dz:(s[3]-s[1])/L,half:RIVW+4.2,y:0});}
function onBridge(x,z){for(const b of BRIDGES){const px=x-b.x,pz=z-b.z;const al=px*b.dx+pz*b.dz,sd=-px*b.dz+pz*b.dx;if(Math.abs(al)<b.half&&Math.abs(sd)<1.5)return b;}return null;}
const inWater=(x,z)=>Math.abs(x-riverX(z))<RIVW+.5;

/* ====================== HEIGHT ====================== */
const lowN=(x,z)=>(fbm(x*.018+50,z*.018+20)-.5)*3.4;
function baseN(x,z){return lowN(x,z)+(fbm(x*.055+9,z*.055+3)-.5)*1.2;}
for(const v of VIL)v.h0=lowN(v.x,v.z);
function computeH(x,z){
 let h=baseN(x,z);
 const dr=roadDist(x,z);if(dr<4.5)h=lerp(h,lowN(x,z),sstep(4.5,1.2,dr)*.7);
 h+=4.5*Math.exp(-((x+58)**2+(z+88)**2)/110)+4*Math.exp(-((x+88)**2+(z+66)**2)/260)+2.5*Math.exp(-((x-80)**2+(z+50)**2)/300);
 const r=Math.hypot(x,z);if(r>EDGE-8){const k=r-(EDGE-8);h+=k*k*.045+k*.3+(fbm(x*.06,z*.06)-.25)*k*.45;}
 for(const v of VIL){const d=Math.hypot(x-v.x,z-v.z);if(d<v.r+10)h=lerp(h,v.h0,sstep(v.r+10,v.r-1,d));}
 const dx=Math.abs(x-riverX(z));if(dx<10.5)h=lerp(h,-1.9,sstep(10.5,3.6,dx));
 return h;}
const HN=2*WS+1;const HM=new Float32Array(HN*HN);
for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HM[j*HN+i]=computeH(i-WS,j-WS);
function H(x,z){const fx=cl(x+WS,0,HN-1.001),fz=cl(z+WS,0,HN-1.001);const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j;
 const a=HM[j*HN+i],b=HM[j*HN+i+1],c=HM[(j+1)*HN+i],d=HM[(j+1)*HN+i+1];return lerp(lerp(a,b,u),lerp(c,d,u),v);}
for(const b of BRIDGES)b.y=Math.max(H(b.x+b.dx*b.half,b.z+b.dz*b.half),H(b.x-b.dx*b.half,b.z-b.dz*b.half),-.2)+.35;
function groundY(x,z){const b=onBridge(x,z);const h=H(x,z);return b?Math.max(h,b.y+.09):h;}

/* ====================== COLLIDERS ====================== */
const CG=new Map();const CGS=6;
function addCol(x,z,r){const c={x,z,r};const i0=Math.floor((x-r)/CGS),i1=Math.floor((x+r)/CGS),j0=Math.floor((z-r)/CGS),j1=Math.floor((z+r)/CGS);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;let a=CG.get(k);if(!a){a=[];CG.set(k,a);}a.push(c);}return c;}
function colsAt(x,z){return CG.get(Math.floor(x/CGS)+','+Math.floor(z/CGS))||[];}
function free(x,z,r){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=CG.get((Math.floor(x/CGS)+i)+','+(Math.floor(z/CGS)+j));if(a)for(const c of a)if(Math.hypot(x-c.x,z-c.z)<c.r+r)return false;}return true;}

/* ====================== STATIC BUILDER ====================== */
const G_S=geoSphere(9,6),G_T=geoSphere(5,3),G_C=geoFrustum(1,1,8),G_K=geoFrustum(1,0,8),G_B=geoBox(),G_CD=geoFrustum(.3,1,10);
const CHUNKS=new Map();
function chunkAt(x,z){const ci=cl(Math.floor((x+WS)/CH),0,7),cj=cl(Math.floor((z+WS)/CH),0,7);const k=ci*8+cj;let c=CHUNKS.get(k);
 if(!c){c={ci,cj,cx:-WS+ci*CH+CH/2,cz:-WS+cj*CH+CH/2,s:{p:[],n:[],c:[],ix:[]},g:{p:[],n:[],c:[],ix:[]}};CHUNKS.set(k,c);}return c;}
function put(g,m,col,glow){const ch=chunkAt(m[12],m[14]);const L=glow?ch.g:ch.s;const nm=nmat(m);const a0=nm[0],a1=nm[1],a2=nm[2],a3=nm[3],a4=nm[4],a5=nm[5],a6=nm[6],a7=nm[7],a8=nm[8];
 const base=L.p.length/3;const P=g.p,N=g.n;
 for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];
  L.p.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]);
  const nx=N[i],ny=N[i+1],nz=N[i+2];let ox=a0*nx+a3*ny+a6*nz,oy=a1*nx+a4*ny+a7*nz,oz=a2*nx+a5*ny+a8*nz;const l=Math.hypot(ox,oy,oz)||1;
  L.n.push(ox/l,oy/l,oz/l);L.c.push(col[0],col[1],col[2]);}
 for(const k of g.ix)L.ix.push(base+k);}
const vary=(c,k)=>{const f=1+(RNG()-.5)*(k||.12);return[c[0]*f,c[1]*f,c[2]*f];};
const Sb=(P,x,y,z,sx,sy,sz,col,glow)=>put(G_B,M(P,T(x,y,z),Sc(sx,sy,sz)),col,glow);
const Ss=(P,x,y,z,sx,sy,sz,col,glow)=>put(G_S,M(P,T(x,y,z),Sc(sx,sy,sz)),col,glow);
const St=(P,x,y,z,sx,sy,sz,col,glow)=>put(G_T,M(P,T(x,y,z),Sc(sx,sy,sz)),col,glow);
const Sc_=(P,x,y,z,r,h,col,glow)=>put(G_C,M(P,T(x,y,z),Sc(r,h,r)),col,glow);
const Sk=(P,x,y,z,r,h,col)=>put(G_K,M(P,T(x,y,z),Sc(r,h,r)),col);
function Sbar(P,a,b,r,col){const[R_,Ln]=alignY(a,b);put(G_C,M(P,R_,Sc(r,Ln,r)),col);}

/* ====================== TERRAIN COLOR ====================== */
function terrCol(x,z,h){
 const n=fbm(x*.06,z*.06),n2=vnoise(x*.25,z*.25);
 let c=mix3([.38,.62,.26],[.52,.72,.31],n);c=mix3(c,[.47,.66,.27],n2*.3);
 const df=Math.hypot(x-FOREST.x,z-FOREST.z);if(df<FOREST.r+6)c=mix3(c,[.27,.47,.22],sstep(FOREST.r+6,FOREST.r-8,df)*.85);
 const d2=Math.hypot(x-V2.x,z-V2.z);if(d2<45)c=mix3(c,[.56,.74,.33],sstep(45,20,d2)*.6);
 const d1=Math.hypot(x-V1.x,z-V1.z);if(d1<42)c=mix3(c,[.42,.52,.36],sstep(42,18,d1)*.6);
 for(const v of VIL){const d=Math.hypot(x-v.x,z-v.z);if(d<v.r+2){const k=sstep(v.r+2,v.r-6,d)*(.65+.35*n2);c=mix3(c,v===V1?[.58,.54,.5]:[.74,.62,.45],k);}}
 const dr=roadDist(x,z);if(dr<2.8)c=mix3(c,[.72,.58,.4],sstep(2.8,1.5,dr));
 const dx=Math.abs(x-riverX(z));if(dx<8.5)c=mix3(c,[.82,.75,.55],sstep(8.5,5.5,dx));if(dx<RIVW+.6)c=mix3(c,[.42,.44,.36],sstep(RIVW+.6,RIVW-1,dx));
 const dq=Math.hypot(x-QUARRY.x,z-QUARRY.z);if(dq<11)c=mix3(c,[.64,.62,.58],sstep(11,6,dq));
 if(x>FIELD.x0-1&&x<FIELD.x1+1&&z>FIELD.z0-1&&z<FIELD.z1+1)c=[.55,.4,.26];
 const r=Math.hypot(x,z);if(r>EDGE-6&&h>2.5){c=mix3(c,[.52,.5,.47],cl((h-2.5)/5,0,1));if(h>13)c=mix3(c,[.95,.97,1],cl((h-13)/3,0,1));}
 return c;}

/* ====================== BUILD TERRAIN + WATER ====================== */
function buildTerrain(){
 const step=2;
 for(let ci=0;ci<8;ci++)for(let cj=0;cj<8;cj++){const x0=-WS+ci*CH,z0=-WS+cj*CH;const ch=chunkAt(x0+1,z0+1);const L=ch.s;const base=L.p.length/3;const n=CH/step+1;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=x0+i*step,z=z0+j*step;const h=H(x,z);
   const nx=H(x-1,z)-H(x+1,z),nz=H(x,z-1)-H(x,z+1);const l=Math.hypot(nx,2,nz);L.p.push(x,h,z);L.n.push(nx/l,2/l,nz/l);const c=terrCol(x,z,h);L.c.push(c[0],c[1],c[2]);}
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=base+j*n+i,b=a+1,c=a+n,d=c+1;L.ix.push(a,c,b,b,c,d);}}
 // water strip
 const p=[],nn=[],cc=[],ix=[];let k=0;for(let z=-WS;z<=WS;z+=2){const x=riverX(z);for(const s of[-1,1]){p.push(x+s*(RIVW+1.3),-.55,z);nn.push(0,1,0);cc.push(.2,.46,.62);}
  if(z>-WS){const a=k-2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}k+=2;}
 WATER=mkVAO(p,nn,cc,ix);}
let WATER=null;

/* ====================== PROPS ====================== */
function pine(x,z,s,snowy){const y=H(x,z)-.15;const P=M(T(x,y,z),Ry(RNG()*6),Sc(s,s,s));const g=vary(RNG()<.5?[.18,.42,.33]:[.24,.5,.36],.15);
 Sc_(P,0,.45,0,.17,.9,C.wood2);Sk(P,0,1.25,0,.95,1.3,g);Sk(P,0,1.95,0,.74,1.15,mix3(g,[.3,.6,.42],.2));Sk(P,0,2.6,0,.5,.95,mix3(g,[.35,.65,.45],.3));
 if(snowy){Sk(P,0,2.75,0,.36,.6,C.snow);}addCol(x,z,.42*s);}
function oak(x,z,s,fruit){const y=H(x,z)-.1;const P=M(T(x,y,z),Ry(RNG()*6),Sc(s,s,s));const g=vary(fruit?[.3,.6,.25]:(RNG()<.5?[.33,.6,.24]:[.42,.66,.26]),.15);
 Sc_(P,0,.7,0,.18,1.4,C.wood);Ss(P,0,2.0,0,1.05,.9,1.05,g);Ss(P,.55,1.75,.3,.75,.65,.75,mix3(g,[.2,.45,.18],.3));Ss(P,-.5,1.85,-.25,.7,.62,.7,mix3(g,[.5,.72,.3],.25));
 if(fruit)for(let i=0;i<7;i++){const a=RNG()*6.28,e=RNG()*.9;St(P,Math.sin(a)*.95*Math.cos(e),2.0+Math.sin(e)*.75,Math.cos(a)*.95*Math.cos(e),.13,.13,.13,RNG()<.8?[.88,.12,.1]:[.95,.75,.15]);}
 addCol(x,z,.4*s);}
function rock(x,z,s,col){const y=H(x,z)-.2*s;const P=M(T(x,y,z),Ry(RNG()*6),Sc(s,s,s));const c=vary(col||C.stone,.15);Ss(P,0,.32,0,.75,.55,.65,c);Ss(P,.45,.22,.25,.45,.38,.4,mix3(c,C.stone2,.5));Ss(P,-.35,.2,-.2,.4,.33,.38,mix3(c,C.stone2,.3));addCol(x,z,.75*s);}
function bush(x,z,s){const y=H(x,z);const P=M(T(x,y,z),Sc(s,s,s));const g=vary([.28,.55,.22],.2);Ss(P,0,.35,0,.55,.45,.55,g);Ss(P,.4,.28,.1,.4,.35,.4,mix3(g,[.4,.66,.28],.4));Ss(P,-.3,.3,.2,.38,.32,.38,g);}
function flower(x,z,col){const y=H(x,z);const P=T(x,y,z);for(let i=0;i<3;i++){const a=i*2.1+RNG();St(P,Math.sin(a)*.22,.16,Math.cos(a)*.22,.1,.08,.1,col);}St(P,0,.05,0,.25,.06,.25,[.3,.56,.24]);}
/* houses — local +z faces the square */
function houseJaz(x,z,rot){const y=H(x,z);const P=M(T(x,y,z),Ry(rot));const wall=vary(C.cream,.06),roof=vary(C.roof,.12);
 Sb(P,0,.13,0,3.9,.26,3.3,C.stone2);Sb(P,0,1.25,0,3.6,2.2,3.0,wall);
 for(const sx of[-1,1])for(const sz of[-1,1])Sb(P,sx*1.78,1.25,sz*1.48,.16,2.2,.16,C.wood2);Sb(P,0,2.3,1.52,3.7,.14,.08,C.wood2);
 put(G_B,M(P,T(-.95,2.95,0),Rz(.62),Sc(2.45,.16,3.5)),roof);put(G_B,M(P,T(.95,2.95,0),Rz(-.62),Sc(2.45,.16,3.5)),roof);Sb(P,0,3.66,0,.2,.14,3.55,mix3(roof,[.3,.1,.05],.4));
 for(const sz of[-1,1])put(G_B,M(P,T(0,2.36,sz*1.46),Rz(Math.PI/4),Sc(1.72,1.72,.07)),wall);
 Sb(P,0,.9,1.53,.85,1.6,.08,C.wood2);St(P,.28,.9,1.6,.06,.06,.06,C.gold);
 for(const sx of[-1,1]){Sb(P,sx*1.05,1.45,1.53,.62,.62,.06,[1,.82,.45],true);Sb(P,sx*1.05,1.45,1.55,.72,.08,.04,C.wood2);Sb(P,sx*1.05,1.45,1.55,.08,.72,.04,C.wood2);Sb(P,sx*1.82,1.45,0,.06,.6,.6,[1,.82,.45],true);}
 Sb(P,.95,3.4,-.7,.4,1.0,.4,C.stone2);Sb(P,.95,3.92,-.7,.5,.1,.5,C.stone);
 Sb(P,-1.35,.45,1.95,.55,.5,.55,vary(C.wood,.1));St(P,-1.35,.82,1.95,.2,.2,.2,[.95,.5,.1]);
 addCol(x,z,2.35);}
function houseMush(x,z,rot,cap){const y=H(x,z);const P=M(T(x,y,z),Ry(rot));const st=vary(C.stem,.05);
 Sc_(P,0,1.3,0,1.45,2.6,st);Ss(P,0,.2,0,1.6,.35,1.6,mix3(st,[.6,.55,.45],.3));
 Ss(P,0,2.95,0,2.7,1.55,2.7,cap);Sc_(P,0,2.82,0,2.45,.12,[.86,.76,.6]);
 for(let i=0;i<7;i++){const a=i*.9+RNG(),e=.35+RNG()*.7;Ss(P,Math.sin(a)*Math.cos(e)*2.62,2.95+Math.sin(e)*1.48,Math.cos(a)*Math.cos(e)*2.62,.42,.2,.42,[.98,.96,.9]);}
 Sb(P,0,.85,1.42,.8,1.5,.14,C.wood2);Ss(P,0,1.6,1.42,.42,.25,.12,C.wood2);
 Ss(P,.85,1.85,1.2,.3,.3,.08,[.75,1,.6],true);Ss(P,-.85,1.85,1.2,.3,.3,.08,[.75,1,.6],true);
 addCol(x,z,1.7);}
function hutZuc(x,z,rot){const y=H(x,z);const P=M(T(x,y,z),Ry(rot));const st=vary([.72,.67,.58],.06);
 Sc_(P,0,.95,0,1.9,1.9,st);for(let i=0;i<10;i++){const a=i*.63;St(P,Math.sin(a)*1.92,.4+(i%3)*.5,Math.cos(a)*1.92,.32,.22,.32,mix3(st,C.stone2,.4));}
 Sk(P,0,2.75,0,2.7,2.1,vary(C.thatch,.08));Sc_(P,0,1.95,0,2.05,.22,mix3(C.thatch,[.5,.35,.15],.4));
 Sb(P,0,.8,1.82,.8,1.5,.2,C.wood2);Sb(P,1.05,1.3,1.62,.5,.45,.2,[1,.8,.4],true);Sb(P,-1.05,1.3,1.62,.5,.45,.2,[1,.8,.4],true);
 Sc_(P,0,3.95,0,.12,.5,C.wood2);
 addCol(x,z,2.0);}
function fenceRing(v,r,gaps,col){const n=Math.round(2*Math.PI*r/1.7);let prev=null;
 for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;const gap=gaps.some(g=>Math.abs(((a-g+Math.PI*3)%(Math.PI*2))-Math.PI)<.2);
  const x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a)*r;if(gap){prev=null;continue;}const y=H(x,z);
  const P=T(x,y,z);Sc_(P,0,.55,0,.09,1.1,col);Sk(P,0,1.17,0,.1,.16,col);addCol(x,z,.5);
  if(prev){Sbar(ID4,[prev[0],prev[1]+.75,prev[2]],[x,y+.75,z],.045,mix3(col,[.3,.2,.1],.2));Sbar(ID4,[prev[0],prev[1]+.38,prev[2]],[x,y+.38,z],.045,mix3(col,[.3,.2,.1],.2));}
  prev=[x,y,z];}}
function lantern(x,z,col){const y=H(x,z);const P=T(x,y,z);Sc_(P,0,1.1,0,.07,2.2,C.wood2);Sb(P,0,2.3,0,.32,.38,.32,col||[1,.8,.4],true);Sb(P,0,2.53,0,.4,.07,.4,C.wood2);}
function well(x,z){const y=H(x,z);const P=T(x,y,z);Sc_(P,0,.45,0,1.0,.9,C.stone);Sc_(P,0,.86,0,.8,.05,[.15,.3,.45]);for(const s of[-1,1])Sb(P,s*.85,1.3,0,.12,1.8,.12,C.wood2);
 put(G_B,M(P,T(-.4,2.35,0),Rz(.7),Sc(1.25,.1,1.4)),C.roof);put(G_B,M(P,T(.4,2.35,0),Rz(-.7),Sc(1.25,.1,1.4)),C.roof);Sbar(P,[-.85,1.7,0],[.85,1.7,0],.06,C.wood);addCol(x,z,1.15);}
function stall(x,z,rot,c1,c2){const y=H(x,z);const P=M(T(x,y,z),Ry(rot));for(const sx of[-1,1])for(const sz of[-1,1])Sb(P,sx*1.1,1.1,sz*.7,.1,2.2,.1,C.wood2);
 Sb(P,0,.9,.45,2.3,.12,.7,C.wood);Sb(P,0,.45,.45,2.2,.8,.6,C.wood2);for(let i=0;i<6;i++)put(G_B,M(P,T(-1.0+i*.4,2.3,0),Rx(-.25),Sc(.4,.06,1.8)),i%2?c1:c2);
 for(let i=0;i<5;i++)St(P,-.8+i*.4,1.08,.45,.17,.14,.17,[[.95,.3,.15],[.95,.75,.2],[.4,.7,.2],[.9,.5,.1],[.75,.2,.4]][i]);addCol(x,z,1.3);}
function campfireStatic(x,z){const y=H(x,z);const P=T(x,y,z);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;Ss(P,Math.sin(a)*.95,.12,Math.cos(a)*.95,.26,.18,.24,vary(C.stone,.15));}
 for(let i=0;i<5;i++)put(G_C,M(P,T(0,.25,0),Ry(i*1.25),Rz(Math.PI/2-.35),Sc(.09,1.0,.09)),C.log);
 for(let i=0;i<4;i++){const a=i*1.57+.4;Sb(M(P,Ry(a)),0,.25,2.6,1.6,.2,.4,C.wood);}addCol(x,z,1.0);}
function woodpile(x,z,rot){const y=H(x,z);const P=M(T(x,y,z),Ry(rot));for(let r_=0;r_<3;r_++)for(let i=0;i<5-r_;i++)put(G_C,M(P,T(-.8+i*.4+r_*.2,.2+r_*.34,0),Rx(Math.PI/2),Sc(.18,1.6,.18)),vary(C.log,.1));addCol(x,z,1.0);}
function stonePile(x,z,s){const y=H(x,z);const P=M(T(x,y,z),Sc(s,s,s));for(let i=0;i<9;i++){const a=RNG()*6.28,d=RNG()*.6;Ss(P,Math.sin(a)*d,.2+(i>5?.35:0),Math.cos(a)*d,.32,.25,.3,vary(C.stone,.2));}addCol(x,z,.9*s);}
function hay(x,z,rot){const y=H(x,z);put(G_C,M(T(x,y+.55,z),Ry(rot),Rz(Math.PI/2),Sc(.6,1.2,.6)),vary(C.straw,.08));addCol(x,z,.75);}
function sign(x,z,rot){const y=H(x,z);const P=M(T(x,y,z),Ry(rot));Sc_(P,0,1.0,0,.09,2.0,C.wood2);Sb(P,0,1.75,0,1.4,.55,.1,C.wood);Sb(P,0,1.75,.06,1.2,.4,.02,[.92,.82,.6]);}
function bridge(b){const ang=Math.atan2(b.dx,b.dz);const P=M(T(b.x,b.y,b.z),Ry(ang));
 for(let zz=-b.half;zz<=b.half;zz+=.5)Sb(P,0,0,zz,3.2,.16,.44,vary(C.wood,.1));
 for(const sx of[-1.55,1.55]){for(let zz=-b.half;zz<=b.half+.01;zz+=b.half/3)Sc_(P,sx,-.2,zz,.11,1.9,C.wood2);
  Sb(P,sx,.75,0,.1,.1,b.half*2,C.wood);Sb(P,sx,.4,0,.08,.08,b.half*2,C.wood);}
 for(let zz=-b.half*.5;zz<=b.half*.51;zz+=b.half*.5)for(const sx of[-1.2,1.2])Sc_(P,sx,-1.2,zz,.16,2.2,C.wood2);}

function tentS(x,z,rot,col,col2,big){const y=H(x,z);const P=M(T(x,y,z),Ry(rot));const s=big?1.4:1;
 put(G_B,M(P,T(-.75*s,1.05*s,0),Rz(.85),Sc(2.0*s,.08,2.6*s)),col);put(G_B,M(P,T(.75*s,1.05*s,0),Rz(-.85),Sc(2.0*s,.08,2.6*s)),col);
 for(const sz of[-1,1])put(G_B,M(P,T(0,.7*s,sz*1.28*s),Rz(Math.PI/4),Sc(1.45*s,1.45*s,.05)),col2);Sb(P,0,.7*s,1.31*s,.6*s,1.2*s,.04,[.12,.08,.08]);
 Sc_(P,0,1.2*s,1.4*s,.05,2.4*s,C.wood2);Sc_(P,0,1.2*s,-1.4*s,.05,2.4*s,C.wood2);addCol(x,z,1.6*s);}
function buildTent(){tentS(TENT.x,TENT.z,Math.atan2(V0.x-TENT.x,V0.z-TENT.z),[.95,.94,.9],[.9,.88,.82],false);const y=H(TENT.x,TENT.z);const P=M(T(TENT.x,y,TENT.z),Ry(Math.atan2(V0.x-TENT.x,V0.z-TENT.z)));
 Sb(P,0,2.0,1.33,.5,.14,.03,[.2,.7,.3]);Sb(P,0,2.0,1.33,.14,.5,.03,[.2,.7,.3]);SIGNS.push({x:TENT.x,z:TENT.z,y:y+3.1,txt:'⛺ خيمة الحكيم'});}
function buildCamp(){const pur=[.42,.18,.45],pur2=[.32,.12,.36];
 for(let i=0;i<5;i++){const a=-1.1+i*.55;tentS(CAMP.x+Math.sin(a)*7,CAMP.z+Math.cos(a)*4+3,a+Math.PI,pur,pur2,i===2);}
 for(let i=0;i<26;i++){const a=Math.PI*.5+i/25*Math.PI;const x=CAMP.x+Math.sin(a)*13,z=CAMP.z+2+Math.cos(a)*9;const y=H(x,z);put(G_K,M(T(x,y+.6,z),Rx(Math.cos(a)*.3),Rz(-Math.sin(a)*.3),Sc(.16,1.4,.16)),C.wood2);}
 for(const sx of[-6,6]){const x=CAMP.x+sx,z=CAMP.z-3.5,y=H(x,z);Sc_(T(x,y,z),0,2,0,.08,4,C.wood2);Sb(T(x,y,z),.55,3.5,0,1.1,.75,.05,pur);St(T(x,y,z),.55,3.5,.04,.2,.22,.04,[.9,.75,.95]);}
 campfireStatic(CAMP.x,CAMP.z-1);FIRES.push({x:CAMP.x,z:CAMP.z-1,v:null});
 {const x=16,z=63;sign(x,z,-1.2);SIGNS.push({x,z,y:H(x,z)+2.6,txt:'⚔️ مخيّم البصل'});}}
function buildDen(){const ang=Math.atan2(ARENA.x-DEN.x,ARENA.z-DEN.z);DEN.mouth={x:DEN.x+Math.sin(ang)*4.2,z:DEN.z+Math.cos(ang)*4.2};
 for(let i=0;i<11;i++){const a=ang+.75+i*(Math.PI*2-1.5)/10;const r_=rr(3.6,4.6);rock(DEN.x+Math.sin(a)*r_,DEN.z+Math.cos(a)*r_,rr(1.7,2.6),[.48,.44,.4]);}
 rock(DEN.x-Math.sin(ang)*2.2,DEN.z-Math.cos(ang)*2.2,2.7,[.44,.4,.37]);
 {const y=H(DEN.x,DEN.z);const P=M(T(DEN.x+Math.sin(ang)*1.2,y,DEN.z+Math.cos(ang)*1.2),Ry(ang));Ss(P,0,.9,.4,1.25,1.15,.55,[.05,.04,.04]);for(const sx of[-1.35,1.35])Ss(P,sx,1.0,.5,.55,1.3,.6,[.5,.46,.42]);Ss(P,0,2.0,.45,1.9,.6,.7,[.47,.43,.39]);}
 for(let i=0;i<9;i++){const a=rr(0,6.28),d=rr(1,7);const x=DEN.mouth.x+Math.sin(a)*d+Math.sin(ang)*3,z=DEN.mouth.z+Math.cos(a)*d+Math.cos(ang)*3;const yy=H(x,z);const b=rr(0,3);Sbar(ID4,[x,yy+.06,z],[x+Math.cos(b)*.45,yy+.06,z+Math.sin(b)*.45],.05,[.95,.93,.85]);St(T(x,yy+.06,z),0,0,0,.08,.08,.08,[.95,.93,.85]);}
 {const x=ARENA.x-9,z=ARENA.z+7;sign(x,z,ang+Math.PI);SIGNS.push({x,z,y:H(x,z)+2.6,txt:'🐺 وكر الضباع'});}}
/* ====================== BUILD WORLD ====================== */
const VNPC={jaz:[],mush:[],zuc:[]};const SIGNS=[];const FIRES=[];const GLOWLAMPS=[];
function roadAngles(v){const out=[];for(const r of ROADS){const a=r[0],b=r[r.length-1];if(a[0]===v.x&&a[1]===v.z)out.push(Math.atan2(r[1][0]-v.x,r[1][1]-v.z));if(b[0]===v.x&&b[1]===v.z){const p=r[r.length-2];out.push(Math.atan2(p[0]-v.x,p[1]-v.z));}}return out;}
function nearRoadAng(a,list,tol){return list.some(g=>Math.abs(((a-g+Math.PI*3)%(Math.PI*2))-Math.PI)<tol);}
function placeHouses(v,R_,n,start,maker){const ra=roadAngles(v);const out=[];let a=start;const step=Math.PI*2/n;
 for(let i=0;i<n;i++,a+=step){let aa=a;if(nearRoadAng(aa,ra,.38))continue;const x=v.x+Math.sin(aa)*R_,z=v.z+Math.cos(aa)*R_;maker(x,z,aa+Math.PI);
  out.push({x,z,a:aa,door:{x:v.x+Math.sin(aa)*(R_-3),z:v.z+Math.cos(aa)*(R_-3)}});}return out;}
function buildWorld(){
 RNG=mulberry(20261211);
 buildTerrain();
 // ---- Jazour village
 const hj=placeHouses(V0,12.5,12,.25,(x,z,r)=>addCol(x,z,2.35));V0.houses=hj;
 campfireStatic(V0.x,V0.z);FIRES.push({x:V0.x,z:V0.z,v:V0});
 well(V0.x+5.5,V0.z+3.5);stall(V0.x-5.5,V0.z+4.2,Math.PI*.8,[.9,.25,.2],[.98,.95,.9]);woodpile(V0.x+5.2,V0.z-5.2,.6);
 for(const[a,d]of[[.8,7.5],[2.4,7.5],[4.0,7.5],[5.5,7.5]])lantern(V0.x+Math.sin(a)*d,V0.z+Math.cos(a)*d);
 fenceRing(V0,V0.fence,roadAngles(V0),[.6,.42,.25]);
 for(let i=0;i<5;i++){const x=lerp(FIELD.x0,FIELD.x1,(i+.5)/5);const y=H(x,(FIELD.z0+FIELD.z1)/2);Sb(T(x,y,(FIELD.z0+FIELD.z1)/2),0,.1,0,1.1,.25,FIELD.z1-FIELD.z0,[.5,.33,.2]);
  for(let z=FIELD.z0+.6;z<FIELD.z1;z+=1.1)St(T(x,H(x,z),z),0,.45,0,.32,.35,.32,i%2?[.35,.62,.22]:[.45,.68,.25]);}
 for(let x=ORCH.x0;x<=ORCH.x1;x+=4)for(let z=ORCH.z0;z<=ORCH.z1;z+=4)oak(x+rr(-.5,.5),z+rr(-.5,.5),.85,true);
 // ---- Mushroom village
 const caps_=[[.82,.16,.12],[.55,.3,.18],[.55,.28,.62],[.85,.4,.12],[.75,.12,.2]];
 const hm=placeHouses(V1,11,8,.2,(x,z,r)=>houseMush(x,z,r,vary(caps_[Math.floor(RNG()*caps_.length)],.08)));V1.houses=hm;
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;const x=V1.x+Math.sin(a)*4.2,z=V1.z+Math.cos(a)*4.2;const y=H(x,z);const P=T(x,y,z);Sc_(P,0,.5,0,.12,1.0,C.stem);Ss(P,0,1.1,0,.55,.32,.55,[.45,.95,.75],true);GLOWLAMPS.push({x,z});}
 stonePile(V1.x+5.5,V1.z-6.5,1.3);stonePile(V1.x+7.5,V1.z-4,1);stonePile(V1.x-6.5,V1.z-6,1.1);
 for(let i=0;i<34;i++){const a=i/34*Math.PI*2;if(nearRoadAng(a,roadAngles(V1),.22))continue;const r_=V1.fence+rr(-.6,.6);rock(V1.x+Math.sin(a)*r_,V1.z+Math.cos(a)*r_,rr(.5,.85),[.58,.56,.6]);}
 // ---- Zucchini village
 const hz=placeHouses(V2,11,8,.5,(x,z,r)=>hutZuc(x,z,r));V2.houses=hz;
 campfireStatic(V2.x,V2.z);FIRES.push({x:V2.x,z:V2.z,v:V2});
 hay(V2.x+5,V2.z+5,.3);hay(V2.x+6.4,V2.z+4,1.2);hay(V2.x-5.5,V2.z+5.5,.9);
 for(const[a,d]of[[1,6.5],[3.3,6.5],[5.2,6.5]])lantern(V2.x+Math.sin(a)*d,V2.z+Math.cos(a)*d,[1,.75,.35]);
 fenceRing(V2,V2.fence,roadAngles(V2),[.7,.55,.3]);
 // goat pen
 {const c=[.62,.45,.26];const pts=[[-PEN.hx,-PEN.hz],[PEN.hx,-PEN.hz],[PEN.hx,PEN.hz],[-PEN.hx,PEN.hz],[-PEN.hx,-PEN.hz]];
  for(let k=0;k<4;k++){const[a,b]=[pts[k],pts[k+1]];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.ceil(L/1.6);let prev=null;
   for(let i=0;i<=n;i++){if(k===2&&i>=n/2-1&&i<=n/2)continue;const x=PEN.x+lerp(a[0],b[0],i/n),z=PEN.z+lerp(a[1],b[1],i/n),y=H(x,z);Sc_(T(x,y,z),0,.55,0,.09,1.1,c);addCol(x,z,.45);
    if(prev&&i>0){Sbar(ID4,[prev[0],prev[1]+.7,prev[2]],[x,y+.7,z],.045,c);Sbar(ID4,[prev[0],prev[1]+.35,prev[2]],[x,y+.35,z],.045,c);}prev=[x,y,z];}}
  hay(PEN.x-3,PEN.z-2,.2);const y=H(PEN.x+3,PEN.z-2);Sb(T(PEN.x+3,y,PEN.z-2),0,.3,0,1.6,.5,.6,C.wood2);}
 // ---- bridges, quarry, sea road, signs
 for(const b of BRIDGES)bridge(b);
 for(let i=0;i<14;i++){const a=-1.2+i/13*2.6+Math.PI;rock(QUARRY.x+Math.sin(a)*rr(7,9),QUARRY.z+Math.cos(a)*rr(7,9),rr(1.1,2),[.66,.64,.6]);}
 stonePile(QUARRY.x+2,QUARRY.z+1,1.2);stonePile(QUARRY.x-2.5,QUARRY.z+2.5,1);
 {const y=H(QUARRY.x+3.5,QUARRY.z+4);const P=M(T(QUARRY.x+3.5,y,QUARRY.z+4),Ry(.5));Sb(P,0,.6,0,1.2,.5,1.8,C.wood);for(const sx of[-1,1])for(const sz of[-1,1])put(G_C,M(P,T(sx*.65,.3,sz*.6),Rz(Math.PI/2),Sc(.3,.12,.3)),C.wood2);for(let i=0;i<4;i++)Ss(P,rr(-.3,.3),.95,rr(-.6,.6),.3,.22,.28,C.stone);}
 {const y=H(SEA.x,SEA.z);const P=M(T(SEA.x,y,SEA.z),Ry(.07));for(const sx of[-2.2,2.2])Sc_(P,sx,.7,0,.14,1.4,C.wood2);for(let i=0;i<6;i++)Sb(P,-1.9+i*.76,1.05,0,.76,.28,.12,i%2?[.95,.95,.95]:[.85,.15,.12]);addCol(SEA.x-2.2,SEA.z,.4);addCol(SEA.x+2.2,SEA.z,.4);addCol(SEA.x,SEA.z,.6);}
 for(const v of VIL){for(const a of roadAngles(v)){const d=v.r+2.5;const x=v.x+Math.sin(a+.12)*d,z=v.z+Math.cos(a+.12)*d;sign(x,z,a+Math.PI);SIGNS.push({x,z,y:H(x,z)+2.6,txt:v.icon+' '+v.name,id:v.id});}}
 {const x=QUARRY.x+5,z=QUARRY.z+8;sign(x,z,2.6);SIGNS.push({x,z,y:H(x,z)+2.6,txt:'⛏️ المقلع'});}
 {const x=SEA.x+3,z=SEA.z-3;sign(x,z,Math.PI);SIGNS.push({x,z,y:H(x,z)+2.6,txt:'🌊 طريق البحر — قريباً'});}
 buildDen();buildCamp();buildTent();
 {const x=FOREST.x-30,z=FOREST.z+16;sign(x,z,-.8);SIGNS.push({x,z,y:H(x,z)+2.6,txt:'🌲 غابة الصنوبر'});}
 // ---- trees & nature
 const tooClose=(x,z,pad)=>{if(roadDist(x,z)<3.6)return true;if(Math.abs(x-riverX(z))<7.5)return true;for(const v of VIL)if(Math.hypot(x-v.x,z-v.z)<v.r+(pad||3))return true;
  if(Math.hypot(x-QUARRY.x,z-QUARRY.z)<10)return true;if(Math.hypot(x-ARENA.x,z-ARENA.z)<14)return true;if(Math.hypot(x-BF.x,z-BF.z)<24)return true;if(Math.hypot(x-CAMP.x,z-CAMP.z)<12)return true;if(Math.hypot(x-DEN.x,z-DEN.z)<7)return true;if(Math.hypot(x-SEA.x,z-SEA.z)<6)return true;if(x>ORCH.x0-3&&x<ORCH.x1+3&&z>ORCH.z0-3&&z<ORCH.z1+3)return true;
  if(x>FIELD.x0-2&&x<FIELD.x1+2&&z>FIELD.z0-2&&z<FIELD.z1+2)return true;if(Math.abs(x-PEN.x)<PEN.hx+3&&Math.abs(z-PEN.z)<PEN.hz+3)return true;return false;};
 for(let i=0;i<9000;i++){const x=rr(-WS+4,WS-4),z=rr(-WS+4,WS-4);const r=Math.hypot(x,z);if(r>EDGE+22)continue;
  const df=Math.hypot(x-FOREST.x,z-FOREST.z);let p=.035;if(df<FOREST.r)p=.7;else if(df<FOREST.r+8)p=.25;if(r>EDGE-10)p=Math.max(p,.5);
  if(Math.hypot(x-V2.x,z-V2.z)<40)p*=.4;if(Math.hypot(x-V1.x,z-V1.z)<34)p=Math.max(p,.12);
  if(RNG()>p)continue;if(tooClose(x,z))continue;const h=H(x,z);if(h>15)continue;if(!free(x,z,1.1))continue;
  const s=rr(.8,1.35);if(df<FOREST.r+4||r>EDGE-10||RNG()<.3)pine(x,z,s*(r>EDGE?1.2:1),h>7);else oak(x,z,s*.9,false);}
 for(let i=0;i<260;i++){const x=rr(-WS,WS),z=rr(-WS,WS);if(Math.hypot(x,z)>EDGE+8||tooClose(x,z,1))continue;if(!free(x,z,1))continue;const nearM=Math.hypot(x-V1.x,z-V1.z)<45||Math.hypot(x-QUARRY.x,z-QUARRY.z)<25;
  if(!nearM&&RNG()<.45)continue;rock(x,z,rr(.5,1.4));}
 for(let i=0;i<380;i++){const x=rr(-EDGE,EDGE),z=rr(-EDGE,EDGE);if(Math.hypot(x,z)>EDGE-4||tooClose(x,z,0))continue;if(!free(x,z,.5))continue;bush(x,z,rr(.6,1.1));}
 const FC=[[.95,.85,.2],[.95,.4,.6],[.98,.98,.98],[.6,.45,.95],[1,.55,.2]];
 for(let i=0;i<900;i++){const x=rr(-EDGE,EDGE),z=rr(-EDGE,EDGE);if(Math.hypot(x,z)>EDGE-6)continue;const dz=Math.hypot(x-V2.x,z-V2.z);if(dz>48&&RNG()<.55)continue;if(Math.abs(x-riverX(z))<6||roadDist(x,z)<2.5)continue;
  let inV=false;for(const v of VIL)if(Math.hypot(x-v.x,z-v.z)<v.r-2)inV=true;if(inV||!free(x,z,.3))continue;flower(x,z,FC[Math.floor(RNG()*FC.length)]);}
 // ---- upload chunks
 for(const c of CHUNKS.values()){c.vs=mkVAO(c.s.p,c.s.n,c.s.c,c.s.ix);c.vg=c.g.ix.length?mkVAO(c.g.p,c.g.n,c.g.c,c.g.ix):null;c.s=null;c.g=null;}
 buildMapImage();}

/* ====================== MAP IMAGE ====================== */
let MAPIMG=null;
function buildMapImage(){const N=128;const c=document.createElement('canvas');c.width=c.height=N;const x2=c.getContext('2d');const im=x2.createImageData(N,N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-WS+(i+.5)*2,z=-WS+(j+.5)*2;const h=H(x,z);let col=terrCol(x,z,h);
  if(inWater(x,z))col=[.25,.55,.78];const df=Math.hypot(x-FOREST.x,z-FOREST.z);if(df<FOREST.r&&!inWater(x,z)&&roadDist(x,z)>2.5)col=mix3(col,[.15,.35,.17],.5);
  const sh=cl(1+(H(x-2,z-2)-h)*.12,.75,1.2);const k=(j*N+i)*4;im.data[k]=cl(col[0]*sh*255,0,255);im.data[k+1]=cl(col[1]*sh*255,0,255);im.data[k+2]=cl(col[2]*sh*255,0,255);im.data[k+3]=255;}
 x2.putImageData(im,0,0);MAPIMG=c;}
