'use strict';
/* ====================== UPDATE ====================== */
let saveT=0,regT=0,stepT=0,ambT=0,curRegion='';
function foundCount(){return PLACES.filter(p=>G.found[p.id]).length;}
function phaseName(ph){if(ph<.17||ph>=.87)return'الليل';if(ph<.27)return'الفجر';if(ph<.42)return'الصبح';if(ph<.58)return'الضهر';if(ph<.74)return'العصر';return'المغرب';}
function lightAt(ph){if(ph<.17||ph>.87)return 0;if(ph<.27)return sstep(.17,.27,ph);if(ph>.77)return 1-sstep(.77,.87,ph);return 1;}
function updatePlayer(dt){
 let mx=JOY.dx,mz=JOY.dy;if(KEYS['a']||KEYS['arrowleft'])mx-=1;if(KEYS['d']||KEYS['arrowright'])mx+=1;if(KEYS['w']||KEYS['arrowup'])mz-=1;if(KEYS['s']||KEYS['arrowdown'])mz+=1;
 const l=Math.hypot(mx,mz);const maxSp=P.mounted?11:4.6;const want=l>.15?Math.min(1,l)*maxSp:0;P.sp=lerp(P.sp,want,Math.min(1,dt*(P.mounted?(want>P.sp?5.5:7):10)));
 if(l>.15){const wa=CAM.yaw-Math.atan2(mx,-mz);P.head=wa;P.face=turnTo(P.face,wa,dt*(P.mounted?9.5:16));}
 if(P.sp>.05){const r=P.mounted?.8:.42;const mv=moveEnt(P,Math.sin(P.face)*P.sp,Math.cos(P.face)*P.sp,dt,r);P.moving=mv>.002;
  if(P.mounted){HORSE.g+=dt*(4+P.sp*.85);HORSE.sp=P.sp/11;const ph=Math.floor(HORSE.g/Math.PI);if(ph!==HORSE.lastPh){HORSE.lastPh=ph;if(P.sp>1)SFX.hoof();}}
  else{P.walk+=dt*P.sp*2.6;stepT-=dt;if(stepT<=0){stepT=.34;SFX.step();}}}
 else{P.moving=false;if(P.mounted)HORSE.sp=lerp(HORSE.sp,0,Math.min(1,dt*5));}
 if(P.mounted){HORSE.x=P.x;HORSE.z=P.z;HORSE.face=P.face;HORSE.graze=0;}
 HERO.atkT-=dt;HERO.swing=Math.max(0,HERO.swing-dt/.35);HERO.hurtT-=dt;if(HERO.hitT>0){HERO.hitT-=dt;if(HERO.hitT<=0)heroHit();}
 if(KEYS['j']&&HERO.atkT<=0)trySwing();if(HERO.holding){HERO.holdT+=dt;if(HERO.holdT>.35){if(Math.random()<.5)burst(P.x+Math.sin(P.face)*.6,groundY(P.x,P.z)+(P.mounted?2.4:1.3),P.z+Math.cos(P.face)*.6,1,[1,.85,.4],1.5,true,.06);if(HERO.holdT>.65&&!HERO.charged){HERO.charged=true;SFX.charge();}}}else HERO.charged=false;
 HERO.spin=Math.max(0,HERO.spin-dt/.35);
 if(!fightOn()&&HERO.hp<HERO.max)HERO.hp=Math.min(HERO.max,HERO.hp+10*dt);}
function updateHorse(dt){HORSE.hurtT-=dt;if(!fightOn()&&HORSE.hp<HORSE.max)HORSE.hp=Math.min(HORSE.max,HORSE.hp+4*dt);if(HORSE.state==='ridden')return;
 if(HORSE.state==='gone')return;if(HORSE.state==='fled'){HORSE.fleeT-=dt;HORSE.g+=dt*13;HORSE.sp=1;moveEnt(HORSE,Math.sin(HORSE.face)*10,Math.cos(HORSE.face)*10,dt,.8);if(HORSE.fleeT<=0){HORSE.state='gone';}return;}
 if(HORSE.state==='come'){const dx=P.x-HORSE.x,dz=P.z-HORSE.z,d=Math.hypot(dx,dz);
  if(d<2){mount();return;}
  HORSE.face=turnTo(HORSE.face,Math.atan2(dx,dz),dt*6);const sp=Math.min(10,2+d);const mv=moveEnt(HORSE,Math.sin(HORSE.face)*sp,Math.cos(HORSE.face)*sp,dt,.8);HORSE.g+=dt*(4+sp*.85);HORSE.sp=sp/11;HORSE.graze=0;
  const ph=Math.floor(HORSE.g/Math.PI);if(ph!==HORSE.lastPh){HORSE.lastPh=ph;if(d<40)SFX.hoof();}
  if(mv<sp*dt*.3)HORSE.stuck+=dt;else HORSE.stuck=Math.max(0,HORSE.stuck-dt);
  if(HORSE.stuck>1.5||d>70){for(let k=0;k<20;k++){const a=Math.random()*6.28,r_=rnd(4,7);const tx=P.x+Math.sin(a)*r_,tz=P.z+Math.cos(a)*r_;if(free(tx,tz,.9)&&!inWater(tx,tz)&&Math.hypot(tx,tz)<LIMIT){HORSE.x=tx;HORSE.z=tz;break;}}HORSE.stuck=0;}}
 else{HORSE.sp=lerp(HORSE.sp,0,Math.min(1,dt*4));HORSE.gt-=dt;if(HORSE.gt<=0){HORSE.gt=rnd(3,7);HORSE.grazeOn=!HORSE.grazeOn;}HORSE.graze=lerp(HORSE.graze,HORSE.grazeOn?1:0,Math.min(1,dt*2));}}
function walkTo(n,tx,tz,sp,dt,coll){const dx=tx-n.x,dz=tz-n.z,d=Math.hypot(dx,dz);if(d<.35){n.moving=false;return true;}
 let ang=Math.atan2(dx,dz);if(n.det>0){n.det-=dt;ang+=n.detA;}n.face=turnTo(n.face,ang,dt*8);const vx=Math.sin(n.face)*sp,vz=Math.cos(n.face)*sp;
 let mv;if(coll){mv=moveEnt(n,vx,vz,dt,.35,false);}else{n.x+=vx*dt;n.z+=vz*dt;mv=sp*dt;}
 n.moving=true;n.walk+=dt*sp*3;if(mv<sp*dt*.35){n.stuck+=dt;if(n.stuck>.5){n.det=.9;n.detA=(Math.random()<.5?1:-1)*1.2;n.stuck=0;}}else n.stuck=Math.max(0,n.stuck-dt);return false;}
function npcMode(n,ph){const w=.23+n.off,s=.8+n.off;if(ph<w||ph>s)return'home';if(ph<.62+n.off)return'work';if(ph<.74+n.off)return'square';return'home';}
function npcTarget(n,mode){const v=VBY[n.v];if(mode==='home')return n.home;if(mode==='work')return randIn(workArea(n));return randIn({x:v.x,z:v.z,r:5.5,ring:true});}
function setMode(n,mode){n.mode=mode;const tg=npcTarget(n,mode);n.path=route(VBY[n.v],n,tg);n.wait=0;}
function placeNPC(n,ph){const mode=npcMode(n,ph);n.mode=mode;n.path=[];if(mode==='home'){n.inside=true;n.x=n.home.x;n.z=n.home.z;}else{n.inside=false;const p=npcTarget(n,mode);n.x=p.x;n.z=p.z;}}
function updateNPCs(dt,ph){
 for(const n of NPCS){if(n.v==='jaz'&&!n.arrived){n.inside=true;continue;}
  if(n.mode==='arrive'){n.inside=false;if(n.path.length){const p=n.path[0];if(walkTo(n,p.x,p.z,2,dt,true))n.path.shift();}else n.mode='';continue;}
  const mode=npcMode(n,ph);
  if(mode!==n.mode){if(n.inside&&mode!=='home'){n.inside=false;n.x=n.home.x;n.z=n.home.z;}setMode(n,mode);}
  if(n.inside)continue;
  if(n.sayT>0){n.sayT-=dt;n.moving=false;n.face=turnTo(n.face,Math.atan2(P.x-n.x,P.z-n.z),dt*6);continue;}
  if(n.path.length){const p=n.path[0];if(walkTo(n,p.x,p.z,1.7,dt,true)){n.path.shift();if(!n.path.length){n.wait=rnd(2,6);if(n.mode==='home'){n.inside=true;}}}}
  else{n.moving=false;n.wait-=dt;if(n.wait<=0){const a=n.mode==='work'?workArea(n):{x:VBY[n.v].x,z:VBY[n.v].z,r:5.5,ring:true};const p=randIn(a);n.path=[p];if(a.pen&&!inPen(n.x,n.z))n.path=route(VBY[n.v],n,p);}}}
 for(const t of TRAV){
  if(t.state==='home'){if(ph>t.dep&&ph<t.ret-.04){t.state='go';t.inside=false;t.i=1;t.x=t.path[0].x;t.z=t.path[0].z;t.load=t.out;}else{t.inside=true;continue;}}
  if(t.sayT>0){t.sayT-=dt;t.moving=false;t.face=turnTo(t.face,Math.atan2(P.x-t.x,P.z-t.z),dt*6);continue;}
  if(t.state==='go'){const p=t.path[t.i];if(walkTo(t,p.x,p.z,1.9,dt,false)){t.i++;if(t.i>=t.path.length){t.state='there';t.wait=1;t.load=null;}}}
  else if(t.state==='there'){t.moving=false;if(ph>t.ret||ph<t.dep-.02){t.state='back';t.i=t.path.length-2;t.load=t.back;}}
  else if(t.state==='back'){const p=t.path[t.i];if(walkTo(t,p.x,p.z,1.9,dt,false)){t.i--;if(t.i<0){t.state='home';t.inside=true;t.load=null;}}}
  if(t.goat){const gx=t.x-Math.sin(t.face)*1.6,gz=t.z-Math.cos(t.face)*1.6;const d=Math.hypot(gx-t.gx,gz-t.gz);if(d>.2){t.gx=lerp(t.gx,gx,Math.min(1,dt*3));t.gz=lerp(t.gz,gz,Math.min(1,dt*3));t.gw+=dt*6;t.gf=Math.atan2(t.x-t.gx,t.z-t.gz);t.gm=true;}else t.gm=false;}}
 for(const g of GOATS){g.wait-=dt;if(g.wait<=0&&!g.moving){g.tx=PEN.x+rnd(-PEN.hx+1,PEN.hx-1);g.tz=PEN.z+rnd(-PEN.hz+1,PEN.hz-1);g.moving=true;g.graze=0;}
  if(g.moving){const dx=g.tx-g.x,dz=g.tz-g.z,d=Math.hypot(dx,dz);if(d<.2){g.moving=false;g.wait=rnd(2,7);g.graze=Math.random()<.7?1:0;}else{g.face=turnTo(g.face,Math.atan2(dx,dz),dt*5);g.x+=Math.sin(g.face)*1.1*dt;g.z+=Math.cos(g.face)*1.1*dt;g.walk+=dt*7;}}
  g.lie=lerp(g.lie||0,NIGHT>.6&&!g.moving?1:0,Math.min(1,dt));if(NIGHT>.6){g.moving=false;g.wait=2;}}
 for(const n of NPCS.concat(TRAV)){if(n.inside)continue;n.cool-=dt;const d=Math.hypot(n.x-P.x,n.z-P.z);
  if(STATE==='play'&&d<3.6&&n.cool<=0&&n.sayT<=0){const L_=LINES[n.dep!==undefined?'trav':n.v];n.say=L_[Math.floor(Math.random()*L_.length)];n.sayT=3.6;n.cool=22;SFX.talk();}}}
function updateWorld(dt){TIME+=dt;G.ph+=dt/DAY_LEN;if(G.ph>=1){G.ph-=1;G.day++;dailyTick();}
 LIGHT=lightAt(G.ph);NIGHT=1-LIGHT;updateNPCs(dt,G.ph);
 for(const b of BIRDS){b.a+=b.sp*dt;b.ph+=dt*9;}for(const f of FLIES){f.a+=f.sp*dt;f.ph+=dt;}
 ambT-=dt;if(ambT<=0&&STATE==='play'){ambT=rnd(1.5,4);if(NIGHT<.4)SFX.bird();else if(NIGHT>.7)SFX.cricket();}}
function update(dt){updatePlayer(dt);updateHorse(dt);updateKnights(dt);updateFight(dt);updateBattle(dt);updateWorld(dt);updateEconomy(dt);
 {const dB=Math.hypot(P.x-BF.x,P.z-BF.z);if(BATTLE.state==='idle'&&!BATTLE.asked&&dB<26&&FIGHT.state!=='on')askBattle();if(dB>40)BATTLE.asked=false;}
 for(const p of PARTS){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=12*dt;p.vx*=.96;p.vz*=.96;}PARTS=PARTS.filter(p=>p.t<p.life);
 for(const t of TEXTS)t.t+=dt;TEXTS=TEXTS.filter(t=>t.t<.9);SHAKE=Math.max(0,SHAKE-dt);
 G.x=P.x;G.z=P.z;G.face=P.face;G.mounted=P.mounted;G.hx=HORSE.x;G.hz=HORSE.z;
 regT-=dt;if(regT<=0){regT=.3;const rn=regionName(P.x,P.z);if(rn!==curRegion){curRegion=rn;$('place').textContent=rn;}
  for(const p of PLACES){if(!G.found[p.id]&&p.t(P.x,P.z)){G.found[p.id]=1;SFX.found();vib(40);toast(`✨ اكتشفت: ${p.icon} ${p.name}<br><span style="font-size:17px">${foundCount()} من ${PLACES.length}</span>`,3);saveGame();
    if(p.id==='mush')setTimeout(()=>{if(STATE==='play')queueCards(CARD_MUSH);},1600);if(p.id==='zuc')setTimeout(()=>{if(STATE==='play')queueCards(CARD_ZUC);},1600);
    if(foundCount()===PLACES.length&&!G.allDone){G.allDone=true;setTimeout(()=>{if(STATE==='play')queueCards(CARD_ALL);},3200);}}}
  if(!G.sawNight&&NIGHT>.85&&!fightOn()){G.sawNight=true;queueCards(CARD_NIGHT);}
  for(const g of GOATS)if(Math.hypot(g.x-P.x,g.z-P.z)<6&&Math.random()<.03)SFX.goat();}
 saveT-=dt;if(saveT<=0){saveT=5;saveGuard();saveGame();}}

/* ====================== RENDER ====================== */
const labelsEl=$('labels');const LPOOL=[];let lUsed=0;let VPc=null;
function label(x,y,z,html,cls){const V=VPc;const cx=V[0]*x+V[4]*y+V[8]*z+V[12],cy=V[1]*x+V[5]*y+V[9]*z+V[13],cw=V[3]*x+V[7]*y+V[11]*z+V[15];if(cw<=0)return;
 const sx=(cx/cw*.5+.5)*innerWidth,sy=(1-(cy/cw*.5+.5))*innerHeight;if(sx<-120||sx>innerWidth+120||sy<-80||sy>innerHeight+80)return;
 let e=LPOOL[lUsed];if(!e){e=document.createElement('div');labelsEl.appendChild(e);LPOOL.push(e);e._h='';e._c='';}lUsed++;
 if(e._h!==html){e.innerHTML=html;e._h=html;}if(e._c!==cls){e.className='lb '+cls;e._c=cls;}e.style.display='';e.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`;}
const CAM={x:P.x,z:P.z,y:0,d:16,yaw:P.head,pitch:.45};
const SKY={day:{key:[1,.95,.86],u:[.6,.72,.9],d:[.5,.46,.38],fog:[.76,.86,.95],top:[.36,.58,.92]},warm:{key:[1.05,.66,.42],u:[.72,.58,.6],d:[.45,.33,.28],fog:[.97,.72,.55],top:[.45,.42,.7]},
 night:{key:[.36,.44,.72],u:[.22,.28,.5],d:[.1,.1,.17],fog:[.1,.13,.25],top:[.03,.05,.14]}};
function npcDraw(n,lite){const y=groundY(n.x,n.z);const s=n.sc||.9;const P0=M(T(n.x,y,n.z),Ry(n.face),Sc(s,s,s));if(lite){figureLite(P0,n);return;}const o={moving:n.moving,walk:n.walk,t:TIME+(n.off||0)*90,hat:n.hat,scarf:n.scarf,female:n.female,cap:n.cap,beard:n.beard,load:n.load,carry:!!n.load,kind:n.kind,wave:n.sayT>2.6};
 if(n.kind==='carrot')carrotModel(P0,o);else if(n.kind==='mush')mushModel(P0,o);else veggieModel(P0,o);blob(n.x,y,n.z,.42*s/.9);}
function render(dt){
 blobs=[];lUsed=0;const playing=STATE!=='menu';const inF=fightOn();
 let tx,tz,D,pitch,yaw;
 if(playing){tx=P.x+Math.sin(P.face)*1.5;tz=P.z+Math.cos(P.face)*1.5;D=(inF?(P.mounted?16:13):(P.mounted?12.5:9.5))*(G.zoom?1.5:1);pitch=inF?.72:(P.mounted?.36:.42);
  const k_=inF?1.4:(P.sp>1?3.4:.8);CAM.yaw=turnTo(CAM.yaw,P.head,dt*k_);yaw=CAM.yaw;}
 else{const t=performance.now()/1000;tx=V0.x;tz=V0.z;D=26;pitch=.42;CAM.yaw=t*.05+.6;yaw=CAM.yaw;}
 const k=Math.min(1,dt*(playing?10:2));CAM.x=lerp(CAM.x,tx,k);CAM.z=lerp(CAM.z,tz,k);CAM.d=lerp(CAM.d,D,Math.min(1,dt*2.5));CAM.pitch=lerp(CAM.pitch,pitch,Math.min(1,dt*2.5));
 const ty=lerp(CAM.y,groundY(CAM.x,CAM.z),Math.min(1,dt*4));CAM.y=ty;
 const asp=W/H_;const fov=(asp<.6?58:48)*Math.PI/180;const dd=CAM.d;const cp=Math.cos(CAM.pitch),spi=Math.sin(CAM.pitch);
 const shx=(Math.random()-.5)*SHAKE*.8,shy=(Math.random()-.5)*SHAKE*.8;
 const eye=[CAM.x-Math.sin(yaw)*cp*dd+shx,ty+1.4+spi*dd+shy,CAM.z-Math.cos(yaw)*cp*dd],ctr=[CAM.x+shx,ty+1.4+shy,CAM.z];
 eye[1]=Math.max(eye[1],H(eye[0],eye[2])+1.3);
 const fogF=dd*3+48,fogN=dd*1.3+10;
 if(window.CAMO){CAM.x=CAMO.c[0];CAM.z=CAMO.c[2];eye[0]=CAMO.e[0];eye[1]=CAMO.e[1];eye[2]=CAMO.e[2];ctr[0]=CAMO.c[0];ctr[1]=CAMO.c[1];ctr[2]=CAMO.c[2];}
 const VP=mul(persp(fov,asp,.4,fogF+80),lookAt(eye,ctr));VPc=VP;const far=(x,z)=>Math.hypot(x-eye[0],z-eye[2]);
 // lighting
 const ph=G.ph;const warm=(ph>.14&&ph<.34)||(ph>.7&&ph<.9)?Math.sin(LIGHT*Math.PI):0;
 const pick=k_=>mix3(mix3(SKY.night[k_],SKY.day[k_],LIGHT),SKY.warm[k_],warm*.75);const key=pick('key'),su=pick('u'),sd=pick('d'),fog=pick('fog'),top=pick('top');
 const sa=cl((ph-.2)/.62,0,1)*Math.PI;const ldDay=nrm([Math.cos(sa)*.75,.32+Math.sin(sa)*.8,.42]),ldN=nrm([-.35,.8,.45]);const Ld=nrm(mix3(ldN,ldDay,LIGHT));
 gl.viewport(0,0,W,H_);gl.clearColor(fog[0],fog[1],fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3fv(U.uCam,eye);gl.uniform3fv(U.uLd,Ld);gl.uniform3fv(U.uKey,key);gl.uniform3fv(U.uSkyU,su);gl.uniform3fv(U.uSkyD,sd);gl.uniform3fv(U.uFog,fog);gl.uniform3fv(U.uSkyT,top);
 gl.uniform1f(U.uFogN,fogN);gl.uniform1f(U.uFogF,fogF);gl.uniform1f(U.uTime,TIME);gl.uniform1f(U.uNight,NIGHT);
 // sky dome
 gl.disable(gl.DEPTH_TEST);gl.depthMask(false);const sk=fogF+40;draw(SPH,M(T(eye[0],eye[1],eye[2]),Sc(sk,sk,sk)),ONE,7);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
 let fire=null,fd=1e9;for(const f of FIRES){const d=Math.hypot(f.x-CAM.x,f.z-CAM.z);if(d<fd){fd=d;fire=f;}}
 if(fire&&fd<45){gl.uniform3fv(U.uFire,[fire.x,H(fire.x,fire.z)+.9,fire.z]);gl.uniform1f(U.uFireR,(.3+.85*sstep(.2,.7,NIGHT))*(1+Math.sin(TIME*11)*.06));}else gl.uniform1f(U.uFireR,0);
 // static world (cull by distance + behind camera)
 const fx=Math.sin(yaw),fz=Math.cos(yaw);const R2=fogF+23;
 const inView=(x,z,rad)=>{const dx=x-CAM.x,dz=z-CAM.z;const d=Math.hypot(dx,dz);if(d>R2)return false;if(window.CAMO)return true;return dx*fx+dz*fz>-(rad+dd+8);};
 for(const c of CHUNKS.values())if(inView(c.cx,c.cz,23))draw(c.vs,ID4,ONE,1,.04);
 const gb=lerp(.42,1.2,sstep(.15,.7,NIGHT));for(const c of CHUNKS.values())if(c.vg&&inView(c.cx,c.cz,23))draw(c.vg,ID4,[gb,gb,gb],2);
 draw(WATER,ID4,ONE,5,1);
 const vis=(x,z,m)=>{const dx=x-CAM.x,dz=z-CAM.z;const d=Math.hypot(dx,dz);if(d>(m||fogF))return false;if(window.CAMO)return true;return dx*fx+dz*fz>-(dd+4);};
 drawEconomy(vis);
 for(const f of FIRES){if(!vis(f.x,f.z))continue;const y=H(f.x,f.z);const s=.75+.35*sstep(.2,.7,NIGHT);for(let i=0;i<5;i++){const a=i*1.3+TIME*2;const fl=1+Math.sin(TIME*13+i*2)*.15;draw(CONE,M(T(f.x+Math.sin(a)*.15*s,y+.35+.35*s*fl,f.z+Math.cos(a)*.15*s),Sc(.28*s,.9*s*fl,.28*s)),i%2?[1,.55,.1]:[1,.82,.25],2);}draw(CONE,M(T(f.x,y+.35+.2*s,f.z),Sc(.18*s,.5*s,.18*s)),[1,.97,.7],2);}
 // horse + jazour
 if(HORSE.state!=='gone'&&HORSE.state!=='none'){const hy=groundY(HORSE.x,HORSE.z);const P0=M(T(HORSE.x,hy,HORSE.z),Ry(HORSE.face));curFlash=HORSE.hurtT>0?.5:(P.mounted&&HERO.hurtT>0?.4:0);const B=horseModel(P0,{g:HORSE.g,sp:HORSE.sp,t:TIME,saddle:true,graze:HORSE.state==='idle'?HORSE.graze:0});blob(HORSE.x,hy,HORSE.z,.75,1.3,.35);
  if(P.mounted&&playing)carrotModel(M(B,T(0,1.2,-.08),Sc(.9,.9,.9)),{seated:true,reins:!inF&&HERO.swing<=0,bandana:true,cape:C.red,capeSp:HORSE.sp,sword:true,swordHand:inF||HERO.swing>0,swing:HERO.swing,t:TIME});curFlash=0;}
 if(!P.mounted&&playing){const y=groundY(P.x,P.z);curFlash=HERO.hurtT>0?.5:0;carrotModel(M(T(P.x,y,P.z),Ry(P.face+(HERO.spin>0?(1-HERO.spin)*Math.PI*2:0)),Sc(.95,.95,.95)),{bandana:true,cape:C.red,capeSp:P.sp/5,sword:true,swordHand:inF||HERO.swing>0,swing:HERO.swing,moving:P.moving,walk:P.walk,t:TIME});curFlash=0;blob(P.x,y,P.z,.45);}
 // knights
 if(playing)for(const k of KNIGHTS){if(k.state==='none'||!vis(k.x,k.z))continue;const y=groundY(k.x,k.z);curFlash=k.flash>0?.6:0;
  if(k.state==='away')continue;
  if(k.state==='down'){carrotModel(M(T(k.x,y-.45,k.z),Ry(k.face),Rx(-1.35),Sc(.85,.85,.85)),{helmet:true,shield:k.shield,t:TIME});curFlash=0;continue;}
  const P0=M(T(k.x,y,k.z),Ry(k.face),Sc(.92,.92,.92));const hcol=k.i%2?[.3,.2,.14]:[.62,.6,.58];
  if(!SET.hq||far(k.x,k.z)>15){const B=horseLite(P0,{g:k.g,sp:k.sp,t:TIME,saddle:true,col:hcol,blanket:k.shield});riderLite(B,{helmet:true,shield:k.shield,swing:k.swing});curFlash=0;blob(k.x,y,k.z,.7,1.2,.33);continue;}
  const B=horseModel(P0,{g:k.g,sp:k.sp,t:TIME+k.i,saddle:true,col:hcol});
  carrotModel(M(B,T(0,1.2,-.08),Sc(.88,.88,.88)),{seated:true,helmet:true,plume:k.shield,shield:k.shield,swordHand:true,swing:k.swing,scarf:k.shield,t:TIME+k.i,reins:true});curFlash=0;blob(k.x,y,k.z,.7,1.2,.33);}
 if(playing)for(const k of KNIGHTS){if(k.state!=='away'||k.healAt<=G.day+G.ph)continue;if(!vis(TENT.x,TENT.z))break;const a=k.i*.5-1;const x=TENT.x+Math.sin(a)*2.6,z=TENT.z+Math.cos(a)*2.6;const y=H(x,z);carrotModel(M(T(x,y+.12,z),Ry(a),Rx(-1.45),Sc(.85,.85,.85)),{helmet:true,shield:k.shield,t:TIME});slo(T(x,y,z),0,.08,-.35,.5,.06,.9,[.9,.88,.8],.05);}
 for(const u of UNITS){if(vis(u.x,u.z))soldierModel(u,TIME);}
 for(const p of PARTS){const s=p.s*(1-p.t/p.life*.5);slo(T(p.x,p.y,p.z),0,0,0,s,s,s,p.col,0,p.glow?2:0);}
 for(const h of HYENAS){if(vis(h.x,h.z))hyenaModel(h,TIME);}
 // npcs
 const LODD=SET.hq?30:20;for(const n of NPCS){if(n.inside||!vis(n.x,n.z,70))continue;npcDraw(n,far(n.x,n.z)>LODD);}
 for(const t of TRAV){if(t.inside||!vis(t.x,t.z,70))continue;npcDraw(t,far(t.x,t.z)>LODD);if(t.goat){const y=groundY(t.gx,t.gz);goatModel(M(T(t.gx,y,t.gz),Ry(t.gf||0),Sc(.85,.85,.85)),{moving:t.gm,walk:t.gw,t:TIME,col:[.9,.86,.78]});blob(t.gx,y,t.gz,.4,.55);}}
 if(vis(PEN.x,PEN.z,70))for(const g of GOATS){const y=H(g.x,g.z);goatModel(M(T(g.x,y,g.z),Ry(g.face)),{moving:g.moving,walk:g.walk,t:TIME,graze:g.graze&&!g.moving,lie:g.lie,col:g.col});blob(g.x,y,g.z,.38,.55);}
 if(NIGHT<.55)for(const b of BIRDS){const x=b.cx+Math.sin(b.a)*b.r,z=b.cz+Math.cos(b.a)*b.r;if(!vis(x,z))continue;birdModel(x,H(x,z)+b.y,z,b.a+(b.sp>0?Math.PI/2:-Math.PI/2),Math.sin(b.ph)*.6);}
 if(NIGHT>.6&&!inF){for(const e of EYES){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<10||!vis(e.x,e.z))continue;if((TIME+e.bl)%5<.15)continue;const P0=M(T(e.x,e.y,e.z),Ry(Math.atan2(P.x-e.x,P.z-e.z)));for(const s of[-1,1])slo(P0,s*.13,0,0,.06,.045,.04,[1,.85,.2],0,2);}
  for(const f of FLIES){const x=f.cx+Math.sin(f.a)*f.r,z=f.cz+Math.cos(f.a*1.3)*f.r;if(!vis(x,z,40))continue;if(Math.sin(f.ph*3)<-.3)continue;slo(T(x,H(x,z)+f.y+Math.sin(f.ph)*.3,z),0,0,0,.05,.05,.05,[.85,1,.4],0,2);}}
 // shadows
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const[x,y,z,sx,sz,a]of blobs){gl.uniform1f(U.uA,a*(1-NIGHT*.5));draw(SLO,M(T(x,y+.05,z),Sc(sx,.001,sz)),[0,0,0],3);}gl.depthMask(true);gl.disable(gl.BLEND);
 // labels
 if(playing){ecoLabels(label,vis);for(const s of SIGNS){const d=Math.hypot(s.x-P.x,s.z-P.z);if(d<26&&vis(s.x,s.z))label(s.x,s.y,s.z,s.txt,'sign');}
  for(const n of NPCS.concat(TRAV)){if(n.inside||!vis(n.x,n.z))continue;const d=Math.hypot(n.x-P.x,n.z-P.z);const y=groundY(n.x,n.z)+1.7*(n.sc||.9)/.9;
   if(n.sayT>0)label(n.x,y+.45,n.z,`<b style="color:#b2560e">${n.name}:</b> ${n.say}`,'bub');else if(d<8)label(n.x,y+.25,n.z,n.name,'nm');}
  for(const h of HYENAS){if(h.state==='dead'||h.leader||h.hp>=h.max||!vis(h.x,h.z))continue;const f=cl(h.hp/h.max,0,1);label(h.x,groundY(h.x,h.z)+1.45,h.z,`<i style="width:${(f*100).toFixed(0)}%;background:linear-gradient(#ffb36b,#e8561c)"></i>`,'bar');}
  for(const u of UNITS){if(u.state==='down'||u.state==='flee'||u.hp>=u.max||u.cmd||!vis(u.x,u.z))continue;const f=cl(u.hp/u.max,0,1);label(u.x,groundY(u.x,u.z)+1.75,u.z,`<i style="width:${(f*100).toFixed(0)}%;background:${u.side?'linear-gradient(#d68cf0,#7a2a8a)':'linear-gradient(#9cf07f,#2fb34a)'}"></i>`,'bar');}
  for(const k of KNIGHTS){if(k.state!=='ok'||k.hp>=k.max||!vis(k.x,k.z))continue;const f=cl(k.hp/k.max,0,1);label(k.x,groundY(k.x,k.z)+2.9,k.z,`<i style="width:${(f*100).toFixed(0)}%;background:linear-gradient(#9cf07f,#2fb34a)"></i>`,'bar');}
  for(const k of KNIGHTS)if(k.state==='down'&&vis(k.x,k.z))label(k.x,groundY(k.x,k.z)+1,k.z,'🤕','nm');
  if(BATTLE.state==='on'){const c=UNITS.find(u=>u.cmd&&u.state!=='down');if(c&&vis(c.x,c.z))label(c.x,groundY(c.x,c.z)+2.9,c.z,'👑 قائد البصل','nm');}
  for(const t of TEXTS)label(t.x,t.y+t.t*1.3,t.z,t.txt,t.cls);}
 for(let i=lUsed;i<LPOOL.length;i++)if(LPOOL[i].style.display!=='none')LPOOL[i].style.display='none';
}

/* ====================== HUD / MAPS ====================== */
const mini=$('mini'),mctx=mini.getContext('2d');
function drawMini(){const dpr=Math.min(window.devicePixelRatio||1,2);const S=Math.round(118*dpr);if(mini.width!==S){mini.width=mini.height=S;}
 const c=mctx;c.save();c.clearRect(0,0,S,S);c.beginPath();c.arc(S/2,S/2,S/2,0,Math.PI*2);c.clip();
 const span=110;const sc=S/span;const th=CAM.yaw+Math.PI;c.imageSmoothingEnabled=true;
 c.save();c.translate(S/2,S/2);c.rotate(th);c.drawImage(MAPIMG,(P.x-span+WS)/2,(P.z-span+WS)/2,span,span,-span*sc,-span*sc,2*span*sc,2*span*sc);c.restore();
 if(NIGHT>.3){c.fillStyle=`rgba(10,15,40,${(NIGHT-.3)*.5})`;c.fillRect(0,0,S,S);}
 const ct=Math.cos(th),st=Math.sin(th);const toS=(x,z)=>{const dx=(x-P.x)*sc,dz=(z-P.z)*sc;return[S/2+ct*dx-st*dz,S/2+st*dx+ct*dz];};
 c.font=`${Math.round(13*dpr)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';
 for(const v of VIL){const[x,y]=toS(v.x,v.z);if(x>-10&&x<S+10&&y>-10&&y<S+10)c.fillText(v.icon,x,y);}
 if(G.found.den){const[x,y]=toS(DEN.x,DEN.z);if(x>-10&&x<S+10&&y>-10&&y<S+10)c.fillText('🐺',x,y);}
 if(!P.mounted){const[x,y]=toS(HORSE.x,HORSE.z);c.font=`${Math.round(11*dpr)}px sans-serif`;c.fillText('🐴',cl(x,8*dpr,S-8*dpr),cl(y,8*dpr,S-8*dpr));}
 c.translate(S/2,S/2);c.rotate(th-P.face+Math.PI);c.fillStyle='#ff3b2f';c.strokeStyle='#fff';c.lineWidth=2*dpr;c.beginPath();c.moveTo(0,-8*dpr);c.lineTo(6*dpr,7*dpr);c.lineTo(0,3*dpr);c.lineTo(-6*dpr,7*dpr);c.closePath();c.fill();c.stroke();c.restore();}
function drawBigMap(){const cvs=$('bigmap');const dpr=Math.min(window.devicePixelRatio||1,2);const r=cvs.getBoundingClientRect();const S=Math.round((r.width||340)*dpr);cvs.width=cvs.height=S;const c=cvs.getContext('2d');
 const span=2*LIMIT+14,ox=-span/2,oz=-span/2,sc=S/span;c.imageSmoothingEnabled=true;c.drawImage(MAPIMG,(ox+WS)/2,(oz+WS)/2,span/2,span/2,0,0,S,S);
 c.textAlign='center';c.textBaseline='middle';
 for(const p of PLACES){const x=(p.x-ox)*sc,y=(p.z-oz)*sc;const f=G.found[p.id];c.font=`${Math.round(18*dpr)}px sans-serif`;c.globalAlpha=f?1:.55;c.fillText(f?p.icon:'❔',x,y);
  if(f){c.font=`bold ${Math.round(11*dpr)}px sans-serif`;c.lineWidth=3*dpr;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(p.name,x,y+15*dpr);c.fillStyle='#fff';c.fillText(p.name,x,y+15*dpr);}c.globalAlpha=1;}
 const x=(P.x-ox)*sc,y=(P.z-oz)*sc;c.save();c.translate(x,y);c.rotate(-P.face+Math.PI);c.fillStyle='#ff3b2f';c.strokeStyle='#fff';c.lineWidth=2*dpr;c.beginPath();c.moveTo(0,-10*dpr);c.lineTo(7*dpr,8*dpr);c.lineTo(0,4*dpr);c.lineTo(-7*dpr,8*dpr);c.closePath();c.fill();c.stroke();c.restore();
 $('foundTxt').textContent=`🧭 اكتشفت ${foundCount()} من ${PLACES.length} أماكن`;}
let hudT=0;
function hud(dt){if(STATE==='menu')return;
 $('flash').style.opacity=HERO.hurtT>0?1:0;
 hudT-=dt;if(hudT>0)return;hudT=.1;
 const ic=NIGHT>.6?'🌙':(G.ph>.7||G.ph<.3)?'🌅':'☀️';$('daypill').textContent=`${ic} اليوم ${G.day} · ${phaseName(G.ph)}`;
 $('horseBtn').textContent=P.mounted?'🚶':'🐴';$('horseBtn').style.display=HORSE.state==='none'?'none':'flex';const gN=KNIGHTS.some(k=>k.state!=='none');$('knBtn').style.display=gN?'flex':'none';$('knLbl').style.display=gN?'block':'none';
 const ct=ctxTarget();const cb=$('ctxBtn');cb.style.display=ct?'flex':'none';if(ct)cb.textContent=ct.k==='house'?'🔨':lvl(ct.id)?'⬆️':'🔨';
 const q=QUESTS[G.q];const qe=$('quest');if(q&&STATE!=='menu'){qe.style.display='block';const pr=q.check?'':` <span class="qp">${questProg(q)}/${q.goal}</span>`;qe.innerHTML=`📜 ${q.t}${pr}`;}else qe.style.display='none';
 const hpE=$('hp');const showHp=fightOn()||HERO.hp<HERO.max;hpE.style.display=showHp?'block':'none';if(showHp)hpE.firstChild.style.width=(HERO.hp/HERO.max*100).toFixed(0)+'%';
 const hh=$('hhp');const showH=P.mounted&&(fightOn()||HORSE.hp<HORSE.max);hh.style.display=showH?'block':'none';if(showH)hh.firstChild.style.width=(HORSE.hp/HORSE.max*100).toFixed(0)+'%';
 $('armyPill').textContent=`⚔️ ${fmt(G.army)} · 🛡️ ${guardCount()}/5`;const dn=dayNumbers();$('resPill').innerHTML=`<span class="${dn.net.food<0&&G.res.food<-dn.net.food*2?'lo':''}">🍖 ${fmt(G.res.food)}</span> · 🪵 ${fmt(G.res.wood)} · 🪨 ${fmt(G.res.stone)} · <span class="${G.coins<20?'lo':''}">💰 ${fmt(G.coins)}</span>`;
 if(STATE==='council'&&councilTab==='build'&&G.build)renderCouncil();
 const fb=$('fightBar');if(BATTLE.state==='on'){fb.style.display='block';$('place').style.display='none';const my=sideStr(0)/Math.max(.001,BATTLE.my0),fo=sideStr(1)/Math.max(.001,BATTLE.foe0);const c=UNITS.find(u=>u.cmd);
  $('fbTxt').innerHTML=`<div class="fbRow">🥕 ${fmt(G.army*my)}<div class="bb"><i style="width:${(my*100).toFixed(0)}%;background:linear-gradient(#9cf07f,#2fb34a)"></i></div><div class="bb"><i style="width:${(fo*100).toFixed(0)}%;background:linear-gradient(#d68cf0,#7a2a8a)"></i></div>${fmt(G.foe*fo)} 🧅</div>`;$('lbarW').style.display=c&&c.state!=='down'?'block':'none';if(c)$('lbar').style.width=(c.hp/c.max*100).toFixed(0)+'%';}
 else if(fightOn()){fb.style.display='block';$('place').style.display='none';
  const alive=HYENAS.filter(h=>h.state!=='dead');const rest=alive.length+FIGHT.spawnQ+(FIGHT.wave<2?4:0)+(FIGHT.wave<3?1:0);const L_=alive.find(h=>h.leader);
  $('fbTxt').textContent=`⚔️ ضباع باقيين: ${rest}`+(FIGHT.wounded?` · 🤕 ${FIGHT.wounded}`:'');$('lbarW').style.display=L_?'block':'none';if(L_)$('lbar').style.width=(L_.hp/L_.max*100).toFixed(0)+'%';}
 else{fb.style.display='none';$('place').style.display='block';}
 drawMini();}

/* ====================== LOOP ====================== */
let last=performance.now();
let fpsN=0,fpsT=0;
function frame(now){let dt=Math.min(.05,(now-last)/1000);if(SET.fps){fpsN++;fpsT+=(now-last)/1000;if(fpsT>=.5){$('fps').textContent=Math.round(fpsN/fpsT)+' FPS';fpsN=0;fpsT=0;}}last=now;
 try{if(HITSTOP>0){HITSTOP-=dt;}else if(STATE==='play')update(dt);else if(STATE==='menu')updateWorld(dt*.6);
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on');}render(dt);hud(dt);}catch(err){console.error(err);}
 requestAnimationFrame(frame);}
buildWorld();ecoInit();makeEntities();restoreFamilies();makeKnights();LIGHT=lightAt(G.ph);NIGHT=1-LIGHT;for(const n of NPCS)placeNPC(n,G.ph);
CAM.x=V0.x;CAM.z=V0.z;applySet();updOrderBtn();goMenu();requestAnimationFrame(frame);
window.__dbg={V0,dailyTick,dayNumbers,openCouncil,updateEconomy,repairHouse,buildOrUp,gatherHit,get NODES(){return NODES},get RABBITS(){return RABBITS},QUESTS,ctxTarget,ctxAction,hireCollector,COL,PROD,get UNITS(){return UNITS},BATTLE,startBattle,slam,get HITSTOP(){return HITSTOP},set HITSTOP(v){HITSTOP=v},askBattle,BF,CAMP,KN,saveGuard,get DRAWS(){return DRAWS},get TRIS(){return TRIS},resetD(){DRAWS=0;TRIS=0;},horseBtn,knBtn,PLACES,get G(){return G},P,HORSE,HERO,JOY,KEYS,CAM,update,render,updateWorld,setState:s=>{STATE=s;},NPCS:()=>NPCS,TRAV:()=>TRAV,KNIGHTS:()=>KNIGHTS,HYENAS:()=>HYENAS,get FIGHT(){return FIGHT},trySwing,startFight,BRIDGES,CHUNKS,H,ARENA,DEN,queueCards,show,get CARDQ(){return CARDQ},nextCard};
