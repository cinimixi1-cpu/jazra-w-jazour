'use strict';
/* ====================== COMBAT ====================== */
const fightOn=()=>FIGHT.state==='on'||BATTLE.state==='on';
let HITSTOP=0,PARTS=[];
function addText(x,y,z,txt,cls){TEXTS.push({x,y,z,txt,cls:cls||'dmg',t:0});}
function burst(x,y,z,n,col,sp,glow,s){for(let i=0;i<n&&PARTS.length<160;i++){const a=Math.random()*6.28,e=Math.random()*1.2;PARTS.push({x,y,z,vx:Math.cos(a)*Math.cos(e)*sp,vy:Math.sin(e)*sp+1,vz:Math.sin(a)*Math.cos(e)*sp,t:0,life:rnd(.25,.5),col,glow,s:s||.07});}}
function foes(){const out=[];for(const h of HYENAS)if(h.state!=='dead'&&h.state!=='flee')out.push(h);for(const u of UNITS)if(u.side===1&&u.state!=='down'&&u.state!=='flee')out.push(u);return out;}
function nearestFoe(x,z,maxD){let best=null,bd=maxD;for(const f of foes()){const d=Math.hypot(f.x-x,f.z-z);if(d<bd){bd=d;best=f;}}return best;}
/* ---- hero attacks ---- */
function trySwing(){if(HERO.atkT>0)return;const now=TIME;HERO.combo=(now-HERO.lastSw<.9)?(HERO.combo+1)%3:0;HERO.lastSw=now;
 HERO.atkT=HERO.combo===2?.6:(P.mounted?.45:.36);HERO.swing=1;HERO.spin=HERO.combo===2&&!P.mounted?1:0;HERO.hitT=.1;SFX.swing();
 const f=nearestFoe(P.x,P.z,P.mounted?5.5:4.5);if(f)P.face=Math.atan2(f.x-P.x,f.z-P.z);}
function heroHit(){const third=HERO.combo===2;const range=(P.mounted?3.0:2.3)+(third?.5:0),dmg=third?34:19,kb=third?11:5;let any=false;
 const hits=[];for(const f of foes()){const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);if(d>range+(f.leader||f.cmd?.6:0))continue;if(!third&&Math.abs(angDiff(Math.atan2(dx,dz),P.face))>1.3&&d>1)continue;hits.push([d,f,dx,dz]);}
 hits.sort((a,b)=>a[0]-b[0]);let nU=0;for(const[d,f,dx,dz]of hits){if(f.side===1){if(nU>=(third?3:2))continue;nU++;}damageFoe(f,f.side===1?Math.round(dmg*.6):dmg,dx/(d||1),dz/(d||1),kb,true);any=true;}
 if(any){HITSTOP=third?.1:.055;vib(third?45:22);if(third)SHAKE=Math.max(SHAKE,.35);}else if(gatherHit()){HITSTOP=.04;vib(15);}}
function slam(){HERO.atkT=1.0;HERO.swing=1;HERO.combo=2;SFX.slam();SHAKE=.65;HITSTOP=.14;vib(80);const y=groundY(P.x,P.z);
 for(let i=0;i<22;i++){const a=i/22*6.28;PARTS.push({x:P.x+Math.sin(a)*1.2,y:y+.2,z:P.z+Math.cos(a)*1.2,vx:Math.sin(a)*7,vy:1.5,vz:Math.cos(a)*7,t:0,life:.45,col:[.7,.6,.45],glow:false,s:.18});}
 for(const f of foes()){const dx=f.x-P.x,dz=f.z-P.z,d=Math.hypot(dx,dz);if(d<4.2)damageFoe(f,f.side===1?28:45,dx/(d||1),dz/(d||1),12,true);}}
function damageFoe(f,dmg,kx,kz,kb,byHero){if(f.side===1){damageUnit(f,dmg,kx,kz,kb,byHero);return;}damageHyena(f,dmg,kx,kz,kb,byHero);}
function damageHyena(h,dmg,kx,kz,kb,byHero){h.hp-=dmg;h.flash=.15;h.vx=kx*kb*(h.leader?.5:1);h.vz=kz*kb*(h.leader?.5:1);if(h.state!=='dead'&&h.state!=='flee'){h.state='stun';h.t=h.leader?.12:.22;}
 const y=groundY(h.x,h.z)+(h.leader?1.4:.9);addText(h.x,y+.6,h.z,'-'+dmg,dmg>=35?'dmg big':'dmg');SFX.hit();SHAKE=Math.max(SHAKE,.15);if(byHero)burst(h.x,y,h.z,dmg>=35?14:8,[1,.85,.35],5,true);
 if(h.hp<=0){h.state='dead';h.deadT=0;h.moving=false;FIGHT.kills++;SFX.yelp();burst(h.x,y-.5,h.z,10,[.6,.5,.38],3,false,.12);if(h.leader){SHAKE=.6;vib(80);toast('👑 ملك الضباع وقع!',2);}}}
function damageHero(d,src){if(HERO.hp<=0)return;
 if(P.mounted&&HORSE.hp>0){const hd=Math.round(d*.45);d=Math.max(1,Math.round(d*.35));HORSE.hp-=hd;HORSE.hurtT=.2;if(HORSE.hp<=0){HORSE.hp=0;horseFalls();}}
 HERO.hp-=d;HERO.hurtT=.25;SFX.hurt();vib(45);SHAKE=Math.max(SHAKE,.3);addText(P.x,groundY(P.x,P.z)+(P.mounted?3.1:2.1),P.z,'-'+d,'dmg');
 if(HERO.hp<=0){HERO.hp=0;knockOut();}}
function horseFalls(){P.mounted=false;HORSE.state='fled';HORSE.fleeT=3;const f=nearestFoe(P.x,P.z,30);const a=f?Math.atan2(P.x-f.x,P.z-f.z):P.face+Math.PI;HORSE.face=a;
 const sx=Math.cos(P.face),sz=-Math.sin(P.face);P.x+=sx*1.3;P.z+=sz*1.3;SFX.neigh();SHAKE=.5;vib(90);toast('🐴 الحصان انجرح وهرب! كمّل عإجريك',2.2);}
/* ---- guard knights ---- */
function damageKnight(k,d){if(k.state!=='ok')return;if(FIGHT.order!=='attack'||k.block>0){d=Math.max(1,Math.round(d*.35));k.block=.6;SFX.clash();burst(k.x,groundY(k.x,k.z)+1.4,k.z,4,[1,.9,.5],3,true);}
 k.hp-=d;k.flash=.15;addText(k.x,groundY(k.x,k.z)+2.6,k.z,'-'+d,'dmg');if(k.hp<=0){k.hp=0;k.state='down';k.downT=0;FIGHT.wounded++;SFX.hurt();toast('🤕 فارس من الحرس انجرح',1.4);}}
const SLOTS=[[-3.6,-3],[3.6,-3],[-6.6,-5.8],[6.6,-5.8],[0,6]];
function slotPos(i){if(KN.circle){const a=P.face+(-1.9+[2,1,3,0,4][i]*.95);return{x:P.x+Math.sin(a)*5,z:P.z+Math.cos(a)*5};}
 const s=SLOTS[i];const f=P.face,ca=Math.cos(f),sa=Math.sin(f);return{x:P.x+s[0]*ca+s[1]*sa,z:P.z-s[0]*sa+s[1]*ca};}
function placeKnights(){for(const k of KNIGHTS){const p=slotPos(k.i);let x=p.x,z=p.z;if(!free(x,z,.8)||inWater(x,z)){x=P.x+rnd(-2,2);z=P.z+rnd(-2,2);}k.x=x;k.z=z;k.face=P.face;}}
const KN={circle:false,stillT:0,hold:null};
function makeKnights(){KNIGHTS=[];const cols=[[.85,.15,.12],[.15,.35,.8],[.85,.15,.12],[.15,.35,.8],[.85,.6,.1]];const gs=G.guard||[];
 for(let i=0;i<5;i++){const g=gs[i]||{};KNIGHTS.push({i,x:P.x,z:P.z,face:P.face,g:rnd(0,6),sp:0,moving:false,hp:g.hp||120,max:120,state:i>=(G.guardN||0)?'none':g.away?'away':'ok',healAt:g.healAt||0,atkT:rnd(0,1),swing:0,flash:0,block:0,target:null,tgT:0,shield:cols[i],stuck:0,det:0,detA:0});}placeKnights();}
function saveGuard(){G.guard=KNIGHTS.map(k=>({none:k.state==='none',hp:Math.round(k.hp),away:k.state==='away'||k.state==='leaving'||k.state==='down',healAt:k.healAt}));}
function guardCount(){return KNIGHTS.filter(k=>k.state==='ok').length;}
function updateKnights(dt){const inF=fightOn();const now=G.day+G.ph;
 if(P.sp<.6)KN.stillT+=dt;else KN.stillT=0;KN.circle=KN.stillT>1.2&&!inF;
 for(const k of KNIGHTS){if(k.state==='none')continue;k.flash-=dt;k.block-=dt;k.swing=Math.max(0,k.swing-dt/.35);k.atkT-=dt;
  if(k.hitT>0){k.hitT-=dt;if(k.hitT<=0){const T_=k.hitTg;if(T_&&k.state==='ok'&&T_.state!=='dead'&&T_.state!=='down'&&T_.state!=='flee'){const dx=T_.x-k.x,dz=T_.z-k.z,d=Math.hypot(dx,dz);if(d<2.9){damageFoe(T_,T_.side===1?10:16,dx/(d||1),dz/(d||1),4);SFX.clash();}}}}
  if(k.state==='down'){k.downT+=dt;k.moving=false;k.sp=0;if(k.downT>2.5&&!inF){k.state='leaving';k.healAt=now+1;k.leaveT=0;k.face=Math.atan2(V0.x-k.x,V0.z-k.z);saveGuard();toast('🤕 الفارس رجع عالضيعة يتعالج بخيمة الحكيم',2.2);if(!G.woundCard){G.woundCard=true;setTimeout(()=>{if(STATE==='play')queueCards(CARD_WOUND);},2400);}}continue;}
  if(k.state==='leaving'){k.leaveT+=dt;k.sp=.8;k.g+=dt*12;k.x+=Math.sin(k.face)*9*dt;k.z+=Math.cos(k.face)*9*dt;k.moving=true;if(k.leaveT>3){k.state='away';}continue;}
  if(k.state==='away'){if(now>=k.healAt&&Math.hypot(P.x-V0.x,P.z-V0.z)<26){k.state='ok';k.hp=k.max;k.x=TENT.x;k.z=TENT.z;saveGuard();SFX.horn();toast('🛡️ فارس رجع للحرس بعد ما تعالج!',2);}continue;}
  if(!inF&&k.hp<k.max)k.hp=Math.min(k.max,k.hp+3*dt);
  let tg=null;
  if(inF&&FIGHT.order==='attack'){k.tgT-=dt;if(k.tgT<=0||!k.target||k.target.state==='dead'||k.target.state==='down'||k.target.state==='flee'){k.tgT=.6;k.target=null;let best=null,bs=1e9;
    for(const f of foes()){if(Math.hypot(f.x-P.x,f.z-P.z)>30)continue;const dk=Math.hypot(f.x-k.x,f.z-k.z);const crowd=KNIGHTS.filter(o=>o!==k&&o.target===f).length;const sc=dk+crowd*3;if(sc<bs){bs=sc;best=f;}}k.target=best;}tg=k.target;}
  if(tg){const dx=tg.x-k.x,dz=tg.z-k.z,d=Math.hypot(dx,dz);k.face=turnTo(k.face,Math.atan2(dx,dz),dt*8);
   if(d>2.1){const sp=8;const mv=moveEnt(k,Math.sin(k.face)*sp,Math.cos(k.face)*sp,dt,.8);k.moving=mv>.002;k.sp=lerp(k.sp,.7,dt*4);k.g+=dt*(4+sp*.85);}
   else{k.moving=false;k.sp=lerp(k.sp,0,dt*5);if(k.atkT<=0){k.atkT=rnd(.8,1.1);k.swing=1;SFX.swing();k.hitT=.12;k.hitTg=tg;}}}
  else{let p;if(FIGHT.order==='hold'&&KN.hold)p={x:KN.hold.x+Math.sin(k.i*1.26)*3,z:KN.hold.z+Math.cos(k.i*1.26)*3};else p=slotPos(k.i);
   const dx=p.x-k.x,dz=p.z-k.z,d=Math.hypot(dx,dz);
   if(d>50){k.x=p.x;k.z=p.z;continue;}
   if(d>(k.moving?.8:2.2)){const sp=Math.min(13,2+d*1.8);let ang=Math.atan2(dx,dz);if(k.det>0){k.det-=dt;ang+=k.detA;}k.face=turnTo(k.face,ang,dt*10);const mv=moveEnt(k,Math.sin(k.face)*sp,Math.cos(k.face)*sp,dt,.8);k.moving=mv>.002;k.sp=lerp(k.sp,Math.min(1,sp/11),dt*7);k.g+=dt*(4+sp*.85);
    if(mv<sp*dt*.3){k.stuck+=dt;if(k.stuck>.6){k.det=.8;k.detA=(Math.random()<.5?1:-1)*1.3;k.stuck=0;}if(d>16&&k.stuck>.3){k.x=p.x;k.z=p.z;}}else k.stuck=0;}
   else{k.moving=false;k.sp=lerp(k.sp,0,dt*4);const look=KN.circle?Math.atan2(k.x-P.x,k.z-P.z):P.face;k.face=turnTo(k.face,look,dt*3);}}}}
/* ---- hyenas ---- */
function spawnHyena(leader){const m=DEN.mouth;const a=Math.atan2(ARENA.x-m.x,ARENA.z-m.z);
 HYENAS.push({x:m.x+rnd(-1,1),z:m.z+rnd(-1,1),face:a,hp:leader?380:85,max:leader?380:85,leader,state:'emerge',t:0,ang:rnd(0,6.28),dir:Math.random()<.5?1:-1,walk:0,moving:true,flash:0,vx:0,vz:0,chargeCd:0,target:null,tgT:0,ph:rnd(0,6),R:rnd(4,5.5),off:rnd(-1.3,1.3)});}
function startFight(){resetFight(false);FIGHT.state='on';FIGHT.wave=1;FIGHT.spawnQ=4;FIGHT.spawnT=.3;FIGHT.howlT=8;SFX.laugh();SHAKE=.2;
 if(!G.denCard){G.denCard=true;queueCards(CARD_DEN);}else toast('🐺 الضباع طالعين!',1.8);}
function resetFight(){HYENAS=[];FIGHT.state='idle';FIGHT.wave=0;FIGHT.spawnQ=0;FIGHT.kills=0;FIGHT.wounded=0;FIGHT.leaderOut=false;FIGHT.rage=0;FIGHT.t=0;}
function knockOut(){const wasBattle=BATTLE.state==='on';if(wasBattle)endBattle(false,true);FIGHT.state=FIGHT.state==='on'?'lost':FIGHT.state;SFX.lose();HYENAS=[];
 const h=V0.houses[0];P.x=h.door.x;P.z=h.door.z;P.face=h.a+Math.PI;P.head=P.face;CAM.yaw=P.head;HERO.hp=HERO.max;
 if(G.hasHorse){if(HORSE.state==='fled'||HORSE.hp<=0){HORSE.hp=HORSE.max*.5;}P.mounted=true;HORSE.state='ridden';HORSE.x=P.x;HORSE.z=P.z;}else{P.mounted=false;HORSE.state='none';}
 for(const k of KNIGHTS){if(k.state==='down'){k.state='away';k.healAt=G.day+G.ph+1;}}saveGuard();placeKnights();CAM.x=P.x;CAM.z=P.z;
 queueCards([{av:'😵',name:'جزور',text:'وقعت بالمعركة… رجّعوك عالضيعة. الفرسان المجروحين بخيمة الحكيم. ارتاح، قوّي حالك، وارجع جرّب.'}]);}
function winFight(){FIGHT.state='done';G.wins++;G.coins=(G.coins||0)+60;SFX.win();vib(60);saveGame();
 setTimeout(()=>{if(STATE==='play'||STATE==='story')queueCards([{av:'🏆',name:'انتصرنا!',text:`قتلنا ${FIGHT.kills} ضباع ومعهن ملكهن 👑. غنيمة: 💰 60. ${FIGHT.wounded?FIGHT.wounded+' من الحرس انجرحوا ورجعوا يتعالجوا.':'وما حدا من الحرس انجرح!'} لتعيدها، ابعد عن الوكر شوي وارجع.`}]);},1400);}
function updateHyenas(dt){
 const lunging=HYENAS.filter(h=>h.state==='lunge').length;FIGHT.rage-=dt;const rage=FIGHT.rage>0?1.35:1;
 for(const h of HYENAS){h.ph+=dt;h.flash-=dt;h.chargeCd-=dt;
  if(h.state==='dead'){h.deadT+=dt;continue;}
  if(Math.abs(h.vx)+Math.abs(h.vz)>.05){moveEnt(h,h.vx,h.vz,dt,.5);const f=Math.pow(.004,dt);h.vx*=f;h.vz*=f;}
  h.tgT-=dt;if(h.tgT<=0||!h.target||(h.target!==HERO&&h.target.state!=='ok')){h.tgT=rnd(1,2);let best=HERO,bs=Math.hypot(P.x-h.x,P.z-h.z)*.6+rnd(0,2);
   if(Math.hypot(P.x-h.x,P.z-h.z)<16)for(const k of KNIGHTS){if(k.state!=='ok')continue;const s=Math.hypot(k.x-h.x,k.z-h.z)+rnd(0,2);if(s<bs){bs=s;best=k;}}h.target=best;}
  const T_=h.target===HERO?P:h.target;const dx=T_.x-h.x,dz=T_.z-h.z,d=Math.hypot(dx,dz)||1;const ld=h.leader?1.5:1;
  const go=(tx,tz,sp)=>{const ax=tx-h.x,az=tz-h.z,ad=Math.hypot(ax,az);if(ad<.3){h.moving=false;return;}h.face=turnTo(h.face,Math.atan2(ax,az),dt*9);const mv=moveEnt(h,Math.sin(h.face)*sp,Math.cos(h.face)*sp,dt,.5*ld);h.moving=mv>.002;h.walk+=dt*sp*2.2;if(mv<sp*dt*.2){h.stk=(h.stk||0)+dt;if(h.stk>2.5&&h.state!=='flee'){h.stk=0;h.x=DEN.mouth.x;h.z=DEN.mouth.z;h.state='emerge';h.t=0;}}else h.stk=0;};
  if(h.state==='flee'){const m=DEN.mouth;go(m.x,m.z,9);if(Math.hypot(h.x-m.x,h.z-m.z)<1.6){h.state='dead';h.deadT=99;}continue;}
  if(h.state==='emerge'){h.t+=dt;go(ARENA.x+Math.sin(h.ang)*3,ARENA.z+Math.cos(h.ang)*3,7);if(h.t>2||Math.hypot(h.x-ARENA.x,h.z-ARENA.z)<5){h.state='circle';h.t=rnd(1,2.5);}}
  else if(h.state==='circle'){const tf=h.target===HERO?P.face:(h.target.face||0);const want=tf+Math.PI+h.off;h.ang+=angDiff(want,h.ang)*Math.min(1,dt*.8)+h.dir*dt*.25;const R=h.R*ld;go(T_.x+Math.sin(h.ang)*R,T_.z+Math.cos(h.ang)*R,6*rage);h.t-=dt;if(Math.random()<dt*.15)SFX.laugh();
   if(h.t<=0&&(lunging<4||h.leader)){h.state='lunge';h.t=1.3;}}
  else if(h.state==='lunge'){h.t-=dt;go(T_.x,T_.z,(h.leader?9.5:10.5)*rage);if(d<1.25*ld+(h.target===HERO&&P.mounted?.15:0)){
    if(h.target===HERO)damageHero(h.leader?18:11);else damageKnight(h.target,h.leader?18:10);SFX.bite();h.state='retreat';h.t=.9;}
   else if(h.t<=0){h.state='retreat';h.t=.6;}}
  else if(h.state==='retreat'){h.t-=dt;go(h.x-dx/d*4,h.z-dz/d*4,6.5);if(h.t<=0){h.state='circle';h.t=rnd(.7,2)/rage;h.ang=Math.atan2(h.x-T_.x,h.z-T_.z);}}
  else if(h.state==='stun'){h.t-=dt;h.moving=false;if(h.t<=0){if(Math.random()<.45&&d<3){h.state='lunge';h.t=.8;}else{h.state='retreat';h.t=.45;}}}
  if(P.mounted&&P.sp>6.5&&h.chargeCd<=0&&h.state!=='dead'){const cd=Math.hypot(h.x-P.x,h.z-P.z);if(cd<1.6*ld){h.chargeCd=2;const kx=Math.sin(P.face)+(h.x-P.x)/cd,kz=Math.cos(P.face)+(h.z-P.z)/cd,kl=Math.hypot(kx,kz)||1;damageHyena(h,10,kx/kl,kz/kl,7,true);vib(30);}}}
 separate(HYENAS.filter(h=>h.state!=='dead'));
 HYENAS=HYENAS.filter(h=>h.state!=='dead'||h.deadT<5);}
function separate(list){const ents=list.concat(KNIGHTS.filter(k=>k.state==='ok'));
 for(let i=0;i<ents.length;i++)for(let j=i+1;j<ents.length;j++){const a=ents[i],b=ents[j];const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);const m=(a.leader||b.leader||a.cmd||b.cmd)?1.5:(a.i!==undefined||b.i!==undefined?1.3:.95);if(d<m&&d>1e-4){const p=(m-d)/2;a.x-=dx/d*p;a.z-=dz/d*p;b.x+=dx/d*p;b.z+=dz/d*p;}}
 for(const h of list){const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz),m=P.mounted?1.3:.9;if(d<m&&d>1e-4){h.x=P.x+dx/d*m;h.z=P.z+dz/d*m;}}}
function updateFight(dt){
 const dA=Math.hypot(P.x-ARENA.x,P.z-ARENA.z);
 if(FIGHT.state==='idle'){if(dA<19&&BATTLE.state!=='on')startFight();return;}
 if(FIGHT.state==='done'||FIGHT.state==='lost'){updateHyenas(dt);if(dA>40)FIGHT.state='idle';return;}
 if(dA>48){resetFight();toast('🏃 هربت من الضباع… رجعوا عالوكر',2);return;}
 FIGHT.t+=dt;
 if(FIGHT.spawnQ>0){FIGHT.spawnT-=dt;if(FIGHT.spawnT<=0){FIGHT.spawnT=.7;FIGHT.spawnQ--;spawnHyena(false);}}
 const alive=HYENAS.filter(h=>h.state!=='dead'&&h.state!=='flee');
 if(FIGHT.spawnQ===0&&alive.length<=1&&FIGHT.wave===1){FIGHT.wave=2;FIGHT.spawnQ=4;FIGHT.spawnT=1.2;SFX.laugh();toast('🐺 كمان ضباع جايين!',1.6);}
 else if(FIGHT.spawnQ===0&&alive.length<=1&&FIGHT.wave===2){FIGHT.wave=3;spawnHyena(true);FIGHT.leaderOut=true;SFX.howl();SHAKE=.45;vib(60);toast('👑 ملك الضباع طلع!',2.2);FIGHT.howlT=7;}
 else if(FIGHT.wave===3&&!alive.some(h=>h.leader)){for(const h of alive){h.state='flee';}if(alive.length)toast('🐺 الضباع هربوا عالوكر!',1.6);winFight();}
 if(FIGHT.leaderOut){FIGHT.howlT-=dt;if(FIGHT.howlT<=0&&alive.some(h=>h.leader)){FIGHT.howlT=9;FIGHT.rage=3.5;SFX.howl();toast('🐺 الملك عيّط… الضباع عصّبوا!',1.4);if(alive.length<3){spawnHyena(false);}}}
 updateHyenas(dt);}
/* ---- army battle ---- */
let UNITS=[];const BATTLE={state:'idle',t:0,my0:0,foe0:0,perMy:1,perFoe:1,cmdDead:false,asked:false,result:null,lost0:0};
const fmt=n=>Math.max(0,Math.round(n)).toLocaleString('ar-EG');
function armyPower(){return Math.round((G.army||0)*10+guardCount()*150+HERO.max*3);}
function foePower(){return Math.round((G.foe||0)*9+600);}
function campAvailable(){return G.day>=(G.campBack||0);}
function askBattle(){BATTLE.asked=true;if((G.army||0)<=0){toast('⚔️ ما عندك جيش… جيش البصل أقوى منّك بكتير. عمّر ضيعتك أوّل',2.6);return;}
 if(!campAvailable()){toast('⛺ المخيّم فاضي… جيش البصل رح يرجع بعد كم يوم',2.4);return;}
 const mp=armyPower(),fp=foePower();const adv=mp>fp*1.15?'جيشك أقوى 💪':mp<fp*.85?'جيشن أقوى… انتبه ⚠️':'القوّتين متقاربين ⚖️';
 queueCards([{av:'🧅',name:'جيش البصل الغازي',text:`جيش البصل مخيّم هون، وجايين ليغزوا الوادي. جيشك: ⚔️ ${fmt(G.army)} فارس (قوّة ${fmt(mp)}). جيشن: ⚔️ ${fmt(G.foe)} (قوّة ${fmt(fp)}). ${adv}`,
  choices:[{t:'⚔️ هجوم!',cls:'red',f:()=>startBattle()},{t:'↩️ رجوع',cls:'gray',f:()=>{toast('↩️ رجعنا… بس هنّي بعدن هون',1.6);}}]}]);
 if(!G.battleCard){G.battleCard=true;CARDQ.unshift({av:'🎺',name:'معركة الجيوش',text:'جيشك رقم، وكل جندي بتشوفو عالساحة بيمثّل كذا فارس. 🛡️ بتعطي أوامر للجيش والحرس سوا: «لحقوني»، «وقفوا هون»، «هجوم!». بلا أمر ما حدا بيهجم. إذا خسر جيش أكتر من نصّو بيهرب.'});showCard();}}
function startBattle(){if(BATTLE.state==='on')return;resetFight();UNITS=[];const myN=Math.max(1,G.army),foeN=Math.max(1,G.foe);
 const ax=Math.atan2(CAMP.x-P.x,CAMP.z-P.z);const fx=Math.sin(ax),fz=Math.cos(ax),rx=Math.cos(ax),rz=-Math.sin(ax);
 const myVis=Math.max(2,Math.min(12,Math.ceil(myN/10))),foeVis=Math.min(12,Math.max(2,Math.ceil(foeN/10)));
 BATTLE.perMy=myN/myVis;BATTLE.perFoe=foeN/foeVis;const base=16;
 for(let i=0;i<myVis;i++){const row=i<6?0:1,col=(i%6)-2.5;const x=P.x+rx*col*2.2-fx*(3+row*2.4),z=P.z+rz*col*2.2-fz*(3+row*2.4);
  UNITS.push({side:0,x,z,face:ax,hp:240*BATTLE.perMy/base,max:240*BATTLE.perMy/base,dmg:6.5,state:'idle',t:0,target:null,tgT:0,atkT:rnd(0,1),swing:0,walk:rnd(0,6),moving:false,flash:0,vx:0,vz:0,hx:x,hz:z,col:[[.85,.15,.12],[.15,.35,.8]][i%2]});}
 const ex=CAMP.x-fx*5,ez=CAMP.z-fz*5;
 for(let i=0;i<foeVis;i++){const row=i<6?0:1,col=(i%6)-2.5;const x=ex+rx*col*2.2+fx*row*2.4,z=ez+rz*col*2.2+fz*row*2.4;
  UNITS.push({side:1,x,z,face:ax+Math.PI,hp:225*BATTLE.perFoe/base,max:225*BATTLE.perFoe/base,dmg:6.5,state:'idle',t:0,target:null,tgT:0,atkT:rnd(0,1),swing:0,walk:rnd(0,6),moving:false,flash:0,vx:0,vz:0,hx:x,hz:z});}
 UNITS.push({side:1,cmd:true,x:CAMP.x+fx*1.5,z:CAMP.z+fz*1.5,face:ax+Math.PI,hp:600,max:600,dmg:16,state:'idle',t:0,target:null,tgT:0,atkT:1,swing:0,walk:0,moving:false,flash:0,vx:0,vz:0,hx:CAMP.x,hz:CAMP.z});
 BATTLE.state='on';BATTLE.t=0;BATTLE.cmdDead=false;BATTLE.my0=sideStr(0);BATTLE.foe0=sideStr(1);BATTLE.fx=fx;BATTLE.fz=fz;BATTLE.lost=0;
 FIGHT.order='hold';KN.hold={x:P.x,z:P.z};updOrderBtn();SFX.horn();setTimeout(()=>SFX.shout(),300);SHAKE=.25;toast('🎺 جيشك وصل! أعطيهن أمر بـ🛡️',2.4);}
function sideStr(s){let t=0;for(const u of UNITS)if(u.side===s&&!u.cmd&&u.state!=='down'&&u.state!=='flee')t+=Math.max(0,u.hp)/u.max;return t;}
function damageUnit(u,dmg,kx,kz,kb,byHero){if(u.state==='down'||u.state==='flee')return;u.hp-=dmg;u.flash=.15;u.vx=kx*kb*(u.cmd?.4:.8);u.vz=kz*kb*(u.cmd?.4:.8);u.stun=u.cmd?.1:.2;
 const y=groundY(u.x,u.z)+(u.cmd?2.2:1.5);if(byHero||u.side===1)addText(u.x,y,u.z,'-'+Math.round(dmg),dmg>=35?'dmg big':'dmg');if(byHero){SFX.hit();burst(u.x,y-.4,u.z,dmg>=35?14:8,[1,.85,.35],5,true);}else SFX.clash();
 if(u.hp<=0){u.hp=0;u.state='down';u.moving=false;burst(u.x,y-1,u.z,8,[.6,.5,.38],3,false,.12);if(u.cmd){BATTLE.cmdDead=true;SHAKE=.6;vib(90);SFX.shout();toast('👑 قائد البصل وقع! جيشن خايف',2.2);for(const o of UNITS)if(o.side===1&&o.state!=='down')o.morale=true;}}}
function unitTargets(u){const out=[];if(u.side===1){if(HERO.hp>0)out.push(HERO);for(const k of KNIGHTS)if(k.state==='ok')out.push(k);for(const o of UNITS)if(o.side===0&&o.state!=='down'&&o.state!=='flee')out.push(o);}
 else for(const o of UNITS)if(o.side===1&&o.state!=='down'&&o.state!=='flee')out.push(o);return out;}
function posOf(t){return t===HERO?P:t;}
function updateBattle(dt){if(BATTLE.state!=='on'&&BATTLE.state!=='after')return;BATTLE.t+=dt;
 if(BATTLE.state==='after'){BATTLE.t2-=dt;for(const u of UNITS)if(u.state==='flee'){u.x+=Math.sin(u.face)*7*dt;u.z+=Math.cos(u.face)*7*dt;u.walk+=dt*18;u.moving=true;}if(BATTLE.t2<=0){UNITS=[];BATTLE.state='idle';}return;}
 const dB=Math.hypot(P.x-BF.x,P.z-BF.z);if(dB>60){endBattle(false,false,true);return;}
 for(const u of UNITS){u.flash-=dt;u.swing=Math.max(0,u.swing-dt/.35);u.atkT-=dt;if(u.state==='down'){continue;}
  if(u.hitT>0){u.hitT-=dt;if(u.hitT<=0){const T_=u.hitTg;const p2=T_?posOf(T_):null;if(p2&&T_.state!=='down'&&T_.state!=='flee'&&Math.hypot(p2.x-u.x,p2.z-u.z)<=2.6*(u.cmd?1.3:1)){const dmg=u.dmg*rnd(.8,1.2);
    if(T_===HERO)damageHero(Math.round(u.cmd?14:7));else if(T_.i!==undefined)damageKnight(T_,Math.round(u.cmd?14:7));else{const dd=Math.hypot(T_.x-u.x,T_.z-u.z)||1;damageUnit(T_,dmg,(T_.x-u.x)/dd,(T_.z-u.z)/dd,2.5);}}}}
  if(Math.abs(u.vx)+Math.abs(u.vz)>.05){moveEnt(u,u.vx,u.vz,dt,.45);const f=Math.pow(.01,dt);u.vx*=f;u.vz*=f;}
  if(u.stun>0){u.stun-=dt;u.moving=false;continue;}
  let order;if(u.side===1)order=(BATTLE.t>5||u.morale===false)?'attack':'hold';else order=FIGHT.order;if(u.cmd&&BATTLE.t<9)order='hold';
  u.tgT-=dt;if(u.tgT<=0||!u.target||u.target.state==='down'||u.target.state==='flee'||(u.target===HERO&&HERO.hp<=0)){u.tgT=rnd(.6,1.2);let best=null,bd=1e9;
   const onHero=UNITS.filter(o=>o!==u&&o.target===HERO&&o.state!=='down').length;for(const t of unitTargets(u)){if(t===HERO&&onHero>=3)continue;const p=posOf(t);const d=Math.hypot(p.x-u.x,p.z-u.z)+(t===HERO?-.5:0)+rnd(0,1.5);if(d<bd){bd=d;best=t;}}u.target=best;}
  const tg=u.target;const tp=tg?posOf(tg):null;const td=tp?Math.hypot(tp.x-u.x,tp.z-u.z):1e9;
  const engage=order==='attack'?tg:(tg&&td<2.4?tg:null);
  const sp=u.cmd?3.6:4.2;const go=(x,z,s)=>{const dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz);if(d<.4){u.moving=false;return;}u.face=turnTo(u.face,Math.atan2(dx,dz),dt*7);const mv=moveEnt(u,Math.sin(u.face)*s,Math.cos(u.face)*s,dt,.45);u.moving=mv>.002;u.walk+=dt*s*2.6;};
  if(engage){if(td>1.7*(u.cmd?1.3:1)){go(tp.x,tp.z,sp);}else{u.moving=false;u.face=turnTo(u.face,Math.atan2(tp.x-u.x,tp.z-u.z),dt*8);
    if(u.atkT<=0){u.atkT=rnd(1,1.4)*(u.cmd?1.2:1);u.swing=1;u.hitT=.13;u.hitTg=engage;}}}
  else if(u.side===0&&order==='follow'){const a=u.hx-BF.x;const i=UNITS.indexOf(u);const col=(i%6)-2.5,row=i<6?0:1;const f=P.face;const x=P.x+Math.cos(f)*col*2.2-Math.sin(f)*(3.5+row*2.4),z=P.z-Math.sin(f)*col*2.2-Math.cos(f)*(3.5+row*2.4);go(x,z,5.5);}
  else{u.moving=false;}}
 separateUnits();
 const my=sideStr(0),foe=sideStr(1);
 if(foe<BATTLE.foe0*(BATTLE.cmdDead?.6:.3))endBattle(true);
 else if(my<BATTLE.my0*.3&&BATTLE.my0>0)endBattle(false,false);}
function separateUnits(){const ents=UNITS.filter(u=>u.state!=='down'&&u.state!=='flee').concat(KNIGHTS.filter(k=>k.state==='ok'));
 for(let i=0;i<ents.length;i++)for(let j=i+1;j<ents.length;j++){const a=ents[i],b=ents[j];const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);const m=(a.cmd||b.cmd)?1.6:(a.i!==undefined||b.i!==undefined?1.4:1.0);if(d<m&&d>1e-4){const p=(m-d)/2;a.x-=dx/d*p;a.z-=dz/d*p;b.x+=dx/d*p;b.z+=dz/d*p;}}
 for(const h of ents){if(h.i!==undefined)continue;const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz),m=P.mounted?1.3:.9;if(d<m&&d>1e-4){h.x=P.x+dx/d*m;h.z=P.z+dz/d*m;}}}
function endBattle(win,ko,fled){if(BATTLE.state!=='on')return;const my=sideStr(0),foe=sideStr(1);
 const myLost=Math.round((1-my/Math.max(.001,BATTLE.my0))*G.army),foeLost=Math.round((1-foe/Math.max(.001,BATTLE.foe0))*G.foe);
 G.army=Math.max(0,G.army-myLost);G.armyW=(G.armyW||0)+myLost;
 BATTLE.state='after';BATTLE.t2=4;
 for(const u of UNITS){if(u.state==='down')continue;if((win&&u.side===1)||(!win&&u.side===0)){u.state='flee';u.face=Math.atan2(u.side===1?BATTLE.fx:-BATTLE.fx,u.side===1?BATTLE.fz:-BATTLE.fz);}}
 for(const k of KNIGHTS)if(k.state==='down'){k.downT=2.5;}
 if(win){G.foe=0;G.campBack=G.day+2;G.bwins=(G.bwins||0)+1;const loot=200+foeLost*2;G.coins=(G.coins||0)+loot;SFX.win();vib(70);
  setTimeout(()=>{if(STATE==='play'||STATE==='story')queueCards([{av:'🏆',name:'انتصرنا عالبصل!',text:`جيش البصل هرب${BATTLE.cmdDead?' وقائدن وقع':''}! قتلنا ${fmt(foeLost)} منّن. خسرنا ${fmt(myLost)} فارس، وهنّي مجروحين بالمستشفى (🤕 ${fmt(G.armyW)}). غنيمة: 💰 ${fmt(loot)}. المخيّم فاضي يومين.`}]);},1500);}
 else if(!ko){G.foe=Math.max(50,G.foe-foeLost);SFX.lose();
  setTimeout(()=>{if(STATE==='play'||STATE==='story')queueCards([{av:'🏳️',name:fled?'انسحبنا':'جيشنا هرب',text:`${fled?'بعدنا عن الساحة والمعركة وقفت.':'جيشنا خسر أكتر من نصّو وهرب.'} خسرنا ${fmt(myLost)} فارس (بالمستشفى). جيش البصل بقي منّن ${fmt(G.foe)}. قوّي جيشك وارجع.`}]);},900);}
 else{G.foe=Math.max(50,G.foe-foeLost);}
 FIGHT.order='follow';updOrderBtn();saveGuard();saveGame();}

