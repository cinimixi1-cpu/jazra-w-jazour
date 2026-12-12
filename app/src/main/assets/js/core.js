
'use strict';
const $=id=>document.getElementById(id);
/* ====================== SETTINGS ====================== */
const SKEY='jj_valley_005';
let SET={sound:1,music:1,vib:1,hq:0,fps:0};
try{const s=JSON.parse(localStorage.getItem('jj_valley_set')||'null');if(s)SET=Object.assign(SET,s);}catch(e){}
function saveSet(){try{localStorage.setItem('jj_valley_set',JSON.stringify(SET));}catch(e){}}
const TOGTXT={hq:['عالية','عادية']};
function applySet(){document.querySelectorAll('[data-tog]').forEach(b=>{const k=b.dataset.tog,on=SET[k];const tx=TOGTXT[k];b.textContent=tx?(on?tx[0]:tx[1]):(on?'شغّال':'مطفي');b.className='btn small '+(tx?(on?'green':'blue'):(on?'green':'red'));});const f=document.getElementById('fps');if(f)f.style.display=SET.fps?'block':'none';}

/* ====================== AUDIO ====================== */
let AC=null,master=null,musicGain=null,noiseBuf=null;
function audioInit(){
 if(AC){if(AC.state==='suspended')AC.resume();return;}
 try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
 master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
 musicGain=AC.createGain();musicGain.gain.value=SET.music?.11:0;musicGain.connect(AC.destination);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 startMusic();
}
function tone(f,dur,type,vol,f2,delay){if(!AC||!SET.sound)return;const t=AC.currentTime+(delay||0);const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);}
function noise(dur,vol,freq,delay){if(!AC||!SET.sound)return;const t=AC.currentTime+(delay||0);const s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=freq||1200;const g=AC.createGain();g.gain.setValueAtTime(vol||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.02);}
const lastS={};function lim(k,ms){const n=performance.now();if(n-(lastS[k]||0)<ms)return false;lastS[k]=n;return true;}
const SFX={
 hoof(){noise(.05,.13,420);tone(110,.05,'sine',.07,70);},
 step(){noise(.04,.05,900);},
 click(){tone(900,.05,'square',.06);},
 talk(){if(lim('talk',300)){tone(520,.06,'triangle',.06,700);tone(660,.06,'triangle',.05,520,.07);}},
 whistle(){tone(1400,.18,'sine',.07,2100);tone(1700,.25,'sine',.07,1200,.2);},
 neigh(){tone(700,.15,'sawtooth',.04,1100);tone(1000,.35,'sawtooth',.035,500,.12);},
 found(){[784,988,1175,1568].forEach((f,i)=>tone(f,.15,'square',.07,null,i*.09));},
 bird(){const f=2200+Math.random()*900;tone(f,.07,'sine',.025,f*1.3);tone(f*1.1,.06,'sine',.02,f*.9,.1);},
 cricket(){for(let i=0;i<3;i++)tone(4300,.025,'square',.006,null,i*.05);},
 goat(){tone(420,.3,'sawtooth',.03,380);},
 card(){tone(660,.06,'triangle',.06,880);},
 coin(){if(lim('coin',60)){tone(1500,.06,'square',.04,2200);tone(2000,.08,'square',.035,2600,.05);}},
 chop(){noise(.09,.2,1400);tone(220,.06,'square',.06,150);},
 swing(){if(lim('sw',80))noise(.12,.12,2600);},
 hit(){if(lim('hit',40)){noise(.08,.22,900);tone(160,.08,'square',.07,90);}},
 yelp(){tone(900,.15,'sawtooth',.06,500);tone(700,.25,'sawtooth',.05,300,.12);},
 laugh(){if(lim('lau',900))for(let i=0;i<6;i++)tone(650+Math.random()*350,.06,'square',.03,950,i*.085);},
 bite(){if(lim('bite',120)){noise(.06,.18,1800);tone(300,.07,'square',.06,180);}},
 howl(){tone(260,.6,'sawtooth',.07,520);tone(520,.9,'sawtooth',.06,300,.5);noise(.8,.08,500);},
 hurt(){if(lim('hurt',150))tone(300,.14,'square',.09,140);},
 win(){[523,659,784,1046,1318].forEach((f,i)=>tone(f,.18,'square',.07,null,i*.1));},
 lose(){[523,440,349,262].forEach((f,i)=>tone(f,.3,'triangle',.12,null,i*.2));},
 clash(){if(lim('cl',70)){noise(.07,.16,3200);tone(1300+Math.random()*500,.06,'square',.03,900);}},
 shout(){for(let i=0;i<4;i++)noise(.25,.06,700+i*150,i*.05);tone(180,.35,'sawtooth',.05,140);},
 slam(){noise(.3,.3,500);tone(90,.3,'sine',.25,40);},
 charge(){if(lim('chg',250))tone(400,.2,'triangle',.04,900);},
 horn(){tone(220,.5,'sawtooth',.06,230);tone(330,.6,'sawtooth',.05,330,.35);}
};
let musicTimer=null,musicStep=0,musicNext=0;
const MEL_DAY=[67,0,69,71,72,0,71,69,67,0,64,0,62,0,0,0,64,0,67,69,71,0,72,71,69,0,67,64,67,0,0,0];
const MEL_NIGHT=[57,0,0,60,0,0,64,0,62,0,0,60,0,0,57,0,55,0,0,57,0,0,60,0,59,0,0,57,0,0,0,0];
const BASS=[48,48,43,43,45,45,40,40,41,41,43,43,48,48,43,43];
function mtof(m){return 440*Math.pow(2,(m-69)/12);}
function startMusic(){if(!AC||musicTimer)return;musicNext=AC.currentTime+.1;
 musicTimer=setInterval(()=>{if(!AC)return;const night=typeof NIGHT!=='undefined'&&NIGHT>.6;const mel=night?MEL_NIGHT:MEL_DAY;
  while(musicNext<AC.currentTime+.3){const st=musicStep%32,t=musicNext;const m=mel[st];
   if(m){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=mtof(m+12);g.gain.setValueAtTime(night?.12:.2,t);g.gain.exponentialRampToValueAtTime(.001,t+(night?.5:.26));o.connect(g);g.connect(musicGain);o.start(t);o.stop(t+.55);}
   if(st%2===0){const b=BASS[(st/2)|0]-(night?3:0);const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=mtof(b);g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(musicGain);o.start(t);o.stop(t+.32);}
   musicStep++;musicNext+=night?.24:.19;}},100);}
function vib(ms){if(SET.vib&&navigator.vibrate)try{navigator.vibrate(ms);}catch(e){}}

/* ====================== GL ENGINE ====================== */
const cv=$('gl');
const gl=cv.getContext('webgl2',{antialias:true,alpha:false});
if(!gl){document.body.innerHTML='<div style="color:#000;font:20px sans-serif;padding:30px">WebGL2 not supported</div>';throw 'nogl';}
let W=1,H_=1;
function resize(){const dpr=Math.min(window.devicePixelRatio||1,SET.hq?1.75:1.25);W=Math.round(innerWidth*dpr);H_=Math.round(innerHeight*dpr);cv.width=W;cv.height=H_;}
addEventListener('resize',resize);resize();
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];}return o;}
function I4(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m;}
function T(x,y,z){const m=I4();m[12]=x;m[13]=y;m[14]=z;return m;}
function Sc(x,y,z){const m=I4();m[0]=x;m[5]=y;m[10]=z;return m;}
function Rx(a){const m=I4(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m;}
function Ry(a){const m=I4(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;}
function Rz(a){const m=I4(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m;}
function M(){let r=arguments[0];for(let i=1;i<arguments.length;i++)r=mul(r,arguments[i]);return r;}
function persp(f,asp,n,fa){const t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m;}
function v3sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function nrm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function lookAt(e,c){const z=nrm(v3sub(e,c)),x=nrm(cross([0,1,0],z)),y=cross(z,x);const m=I4();
 m[0]=x[0];m[4]=x[1];m[8]=x[2];m[1]=y[0];m[5]=y[1];m[9]=y[2];m[2]=z[0];m[6]=z[1];m[10]=z[2];
 m[12]=-dot(x,e);m[13]=-dot(y,e);m[14]=-dot(z,e);return m;}
const NM=new Float32Array(9);
function nmat(m){const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10];
 const A=e*i-f*h,B=-(d*i-f*g),C_=d*h-e*g,D=-(b*i-c*h),E=a*i-c*g,F=-(a*h-b*g),G2=b*f-c*e,Hh=-(a*f-c*d),Ii=a*e-b*d;
 const det=(a*A+b*B+c*C_)||1e-6;NM[0]=A/det;NM[1]=B/det;NM[2]=C_/det;NM[3]=D/det;NM[4]=E/det;NM[5]=F/det;NM[6]=G2/det;NM[7]=Hh/det;NM[8]=Ii/det;return NM;}
/* raw geometry */
function geoSphere(N,Mm){const p=[],n=[],ix=[];for(let i=0;i<=Mm;i++){const th=Math.PI*i/Mm;for(let j=0;j<=N;j++){const ph=2*Math.PI*j/N;const x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);p.push(x,y,z);n.push(x,y,z);}}
 for(let i=0;i<Mm;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1);}return{p,n,ix};}
function geoFrustum(rb,rt,N,caps){const p=[],n=[],ix=[];const sl=rb-rt;
 for(let j=0;j<=N;j++){const ph=2*Math.PI*j/N,x=Math.cos(ph),z=Math.sin(ph);const nn=nrm([x,sl,z]);p.push(x*rb,-.5,z*rb,x*rt,.5,z*rt);n.push(nn[0],nn[1],nn[2],nn[0],nn[1],nn[2]);}
 for(let j=0;j<N;j++){const a=2*j;ix.push(a,a+1,a+2,a+1,a+3,a+2);}
 if(caps!==false)for(const[y,r]of[[-.5,rb],[.5,rt]]){if(r<=0)continue;const c=p.length/3;p.push(0,y,0);n.push(0,Math.sign(y),0);for(let j=0;j<=N;j++){const ph=2*Math.PI*j/N;p.push(Math.cos(ph)*r,y,Math.sin(ph)*r);n.push(0,Math.sign(y),0);}for(let j=0;j<N;j++)ix.push(c,c+1+j,c+2+j);}
 return{p,n,ix};}
function geoBox(){const p=[],n=[],ix=[];const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 for(const f of F){const u=f[1]!==0?[1,0,0]:[0,1,0];const v=cross(f,u);const c=p.length/3;
  for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(.5*(f[0]+s*u[0]+t*v[0]),.5*(f[1]+s*u[1]+t*v[1]),.5*(f[2]+s*u[2]+t*v[2]));n.push(f[0],f[1],f[2]);}
  ix.push(c,c+1,c+2,c,c+2,c+3);}return{p,n,ix};}
function mkVAO(pos,nor,col,idx){const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const att=(loc,data)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);};
 att(0,pos instanceof Float32Array?pos:new Float32Array(pos));att(1,nor instanceof Float32Array?nor:new Float32Array(nor));if(col)att(2,col instanceof Float32Array?col:new Float32Array(col));
 const big=(pos.length/3)>65535;const b3=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b3);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,big?new Uint32Array(idx):new Uint16Array(idx),gl.STATIC_DRAW);
 gl.bindVertexArray(null);return{vao,n:idx.length,it:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT};}
const mk=g=>mkVAO(g.p,g.n,null,g.ix);
const SPH=mk(geoSphere(22,14)),SLO=mk(geoSphere(10,7)),CYL=mk(geoFrustum(1,1,14)),CONE=mk(geoFrustum(1,0,12)),CDOWN=mk(geoFrustum(.28,1,16)),BOX=mk(geoBox());
const VS=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;
uniform mat4 uVP,uM;uniform mat3 uNM;out vec3 vN,vP,vL,vC;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vL=aP;vN=uNM*aN;vC=aC;gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;in vec3 vN,vP,vL,vC;
uniform vec3 uCol,uCam,uFire,uLd,uKey,uSkyU,uSkyD,uFog,uSkyT;uniform int uMat;uniform float uSpec,uA,uFlash,uFireR,uTime,uFogN,uFogF,uNight;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){
 if(uMat==7){vec3 d=normalize(vL);float h=d.y;vec3 c=mix(uFog,uSkyT,smoothstep(-.02,.45,h));float sd=max(dot(d,normalize(uLd)),0.);c+=uKey*(pow(sd,900.)*2.5+pow(sd,12.)*.18)*(1.-uNight*.5);
  vec2 sp=d.xz/(d.y+.25)*90.;float st=step(.996,h2(floor(sp)))*uNight*smoothstep(.05,.3,h);c+=vec3(st);o=vec4(c,1.);return;}
 float dist=length(vP-uCam);float fg=smoothstep(uFogN,uFogF,dist);
 if(uMat==3){float d=length(vL.xz);o=vec4(.05,.07,.12,uA*pow(clamp(1.-d,0.,1.),1.5)*(1.-fg));return;}
 if(uMat==6){o=vec4(uCol,uA);return;}
 if(uMat==2){vec3 c=uCol*vC;o=vec4(mix(c,uFog,fg*.6),1.);return;}
 vec3 n=normalize(vN);vec3 base=uCol*vC;
 if(uMat==1){float a=vn(vP.xz*.21),b=vn(vP.xz*1.3+7.);base*=.88+.16*a+.07*b;}
 if(uMat==5){float w1=vn(vP.xz*.45+vec2(uTime*.5,uTime*.9)),w2=vn(vP.xz*1.4-vec2(uTime*.3,uTime*1.2));n=normalize(vec3((w1-.5)*.55,1.,(w2-.5)*.55));base=mix(base,base*1.3+.05,smoothstep(.55,.8,w2));}
 vec3 v=normalize(uCam-vP);
 float w=max((dot(n,uLd)+.25)/1.25,0.);
 vec3 sky=mix(uSkyD,uSkyU,n.y*.5+.5);
 float rim=pow(1.-max(dot(n,v),0.),3.);
 vec3 hh=normalize(uLd+v);float sp=pow(max(dot(n,hh),0.),uMat==5?70.:32.)*(uMat==5?1.1:uSpec);
 vec3 c=base*(uKey*w+sky*.62)+rim*.14*base*(1.-uNight*.6)+sp*uKey;
 float fd=length(vP-uFire);float fl=uFireR*pow(clamp(1.-fd/11.,0.,1.),2.);
 c+=base*vec3(1.,.58,.25)*fl*1.5;
 c*=1.04;c=c/(1.+.08*c);c=mix(c,vec3(1.),uFlash);c=mix(c,uFog,fg);o=vec4(c,1.);}`;
function sh(t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x;}
const PR=gl.createProgram();gl.attachShader(PR,sh(gl.VERTEX_SHADER,VS));gl.attachShader(PR,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(PR);gl.useProgram(PR);
const U={};for(const k of['uVP','uM','uNM','uCol','uCam','uMat','uSpec','uA','uFlash','uFire','uFireR','uLd','uKey','uSkyU','uSkyD','uFog','uFogN','uFogF','uTime','uNight','uSkyT'])U[k]=gl.getUniformLocation(PR,k);
gl.vertexAttrib3f(2,1,1,1);
let curFlash=0;const ID4=I4();const ONE=[1,1,1];
let DRAWS=0,TRIS=0;
function draw(mesh,m,col,mat,spec){DRAWS++;TRIS+=mesh.n/3;gl.uniformMatrix4fv(U.uM,false,m);gl.uniformMatrix3fv(U.uNM,false,nmat(m));gl.uniform3fv(U.uCol,col);gl.uniform1i(U.uMat,mat||0);gl.uniform1f(U.uSpec,spec===undefined?.15:spec);gl.uniform1f(U.uFlash,curFlash);gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,mesh.n,mesh.it,0);}
function sph(P,x,y,z,sx,sy,sz,col,spec,mat){draw(SPH,M(P,T(x,y,z),Sc(sx,sy,sz)),col,mat,spec);}
function slo(P,x,y,z,sx,sy,sz,col,spec,mat){draw(SLO,M(P,T(x,y,z),Sc(sx,sy,sz)),col,mat,spec);}
function box(P,x,y,z,sx,sy,sz,col,mat,spec){draw(BOX,M(P,T(x,y,z),Sc(sx,sy,sz)),col,mat,spec===undefined?.05:spec);}
function cyl(P,x,y,z,r,h,col,mat,spec){draw(CYL,M(P,T(x,y,z),Sc(r,h,r)),col,mat,spec);}
function cone(P,x,y,z,r,h,col,mat,spec){draw(CONE,M(P,T(x,y,z),Sc(r,h,r)),col,mat,spec);}
function alignY(a,b){const d=v3sub(b,a),Ln=Math.hypot(d[0],d[1],d[2])||1e-4,y=[d[0]/Ln,d[1]/Ln,d[2]/Ln];const up=Math.abs(y[2])<.9?[0,0,1]:[1,0,0];
 const x=nrm(cross(y,up)),z=cross(x,y);return[new Float32Array([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1]),Ln];}
function caps(P,a,b,r,col,spec){const[R_,Ln]=alignY(a,b);draw(CYL,M(P,R_,Sc(r,Ln,r)),col,0,spec);slo(P,a[0],a[1],a[2],r,r,r,col,spec);slo(P,b[0],b[1],b[2],r,r,r,col,spec);}
function seg(P,a,b,r,col,spec){const[R_,Ln]=alignY(a,b);draw(SPH,M(P,R_,Sc(r,Ln/2,r)),col,0,spec);}
let blobs=[];function blob(x,y,z,sx,sz,a){blobs.push([x,y,z,sx,sz===undefined?sx:sz,a===undefined?.33:a]);}

/* ====================== HELPERS / COLORS ====================== */
const cl=(x,a,b)=>x<a?a:x>b?b:x;const lerp=(a,b,t)=>a+(b-a)*t;const rnd=(a,b)=>a+Math.random()*(b-a);
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const sstep=(e0,e1,x)=>{const t=cl((x-e0)/(e1-e0),0,1);return t*t*(3-2*t);};
const C={orange:[1,.5,.1],orange2:[.85,.36,.06],leaf:[.25,.68,.22],leaf2:[.18,.52,.16],white:[.98,.98,.98],black:[.06,.05,.05],red:[.82,.12,.12],pink:[1,.45,.65],
 wood:[.62,.4,.22],wood2:[.45,.28,.15],log:[.7,.45,.25],logEnd:[.92,.76,.52],stone:[.62,.64,.68],stone2:[.47,.49,.53],gold:[1,.78,.12],snow:[.95,.97,1],
 boot:[.25,.16,.1],steel:[.78,.8,.85],roof:[.78,.3,.2],potato:[.72,.52,.3],potato2:[.55,.38,.2],tomato:[.92,.2,.15],onion:[.62,.3,.55],cuke:[.3,.6,.25],zuc:[.2,.46,.18],
 horse:[.55,.33,.18],horse2:[.22,.13,.08],hoof:[.18,.14,.12],leather:[.4,.22,.1],stem:[.96,.91,.8],cream:[.94,.87,.72],thatch:[.84,.7,.38],straw:[.92,.8,.45],goat:[.93,.92,.88],grass:[.4,.65,.28]};
