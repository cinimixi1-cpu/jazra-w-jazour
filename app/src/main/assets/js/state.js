'use strict';

/* ====================== GAME STATE ====================== */
const DAY_LEN=300;
const PLACES=[
 {id:'jaz',name:'ضيعة جزور',icon:'🏡',x:V0.x,z:V0.z,t:(x,z)=>Math.hypot(x-V0.x,z-V0.z)<V0.r},
 {id:'mush',name:'ضيعة الفطر',icon:'🍄',x:V1.x,z:V1.z,t:(x,z)=>Math.hypot(x-V1.x,z-V1.z)<V1.r},
 {id:'zuc',name:'ضيعة الكوسا',icon:'🥒',x:V2.x,z:V2.z,t:(x,z)=>Math.hypot(x-V2.x,z-V2.z)<V2.r},
 {id:'quarry',name:'المقلع',icon:'⛏️',x:QUARRY.x,z:QUARRY.z,t:(x,z)=>Math.hypot(x-QUARRY.x,z-QUARRY.z)<11},
 {id:'sea',name:'طريق البحر',icon:'🌊',x:SEA.x,z:SEA.z,t:(x,z)=>Math.hypot(x-SEA.x,z-SEA.z)<9},
 {id:'orchard',name:'بستان التفّاح',icon:'🍎',x:(ORCH.x0+ORCH.x1)/2,z:(ORCH.z0+ORCH.z1)/2,t:(x,z)=>x>ORCH.x0-2&&x<ORCH.x1+2&&z>ORCH.z0-2&&z<ORCH.z1+2},
 {id:'bridge',name:'جسر النهر',icon:'🌉',x:BRIDGES[0]?BRIDGES[0].x:-25,z:BRIDGES[0]?BRIDGES[0].z:0,t:(x,z)=>!!onBridge(x,z)},
 {id:'camp',name:'مخيّم البصل',icon:'⚔️',x:CAMP.x,z:CAMP.z,t:(x,z)=>Math.hypot(x-CAMP.x,z-CAMP.z)<14},
 {id:'den',name:'وكر الضباع',icon:'🐺',x:DEN.x,z:DEN.z,t:(x,z)=>Math.hypot(x-ARENA.x,z-ARENA.z)<14},
 {id:'forest',name:'غابة الصنوبر',icon:'🌲',x:FOREST.x,z:FOREST.z,t:(x,z)=>Math.hypot(x-FOREST.x,z-FOREST.z)<FOREST.r-4}];
function regionName(x,z){for(const p of PLACES)if(p.t(x,z))return p.icon+' '+p.name;if(Math.abs(x-riverX(z))<13)return'💧 جنب النهر';if(Math.hypot(x,z)>LIMIT-8)return'⛰️ طرف الوادي';return'🌄 الوادي';}
let G=null;
function newGame(){return{x:13,z:33,face:Math.PI,mounted:false,hasHorse:false,hx:0,hz:0,ph:.3,day:1,found:{},intro:false,sawNight:false,zoom:0,allDone:false,denCard:false,wins:0,army:0,armyW:0,foe:250,coins:0,campBack:0,guard:null,guardN:0,bwins:0};}
function loadGame(){try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');if(s&&typeof s.x==='number')return Object.assign(newGame(),s);}catch(e){}return newGame();}
let NOSAVE=false;
function saveGame(){if(!G||NOSAVE)return;try{localStorage.setItem(SKEY,JSON.stringify(G));}catch(e){}}
G=loadGame();
const P={x:G.x,z:G.z,face:G.face,head:G.face,walk:0,moving:false,sp:0,mounted:G.mounted};
const HORSE={x:G.hx,z:G.hz,face:G.face,g:0,sp:0,state:!G.hasHorse?'none':G.mounted?'ridden':'idle',stuck:0,graze:0,gt:0,hp:140,max:140,hurtT:0,fleeT:0};
const HERO={hp:120,max:120,atkT:0,swing:0,hitT:0,hurtT:0,combo:0,lastSw:-9,spin:0,holding:false,holdT:0};
let STATE='menu',NIGHT=0,LIGHT=1,TIME=0,SHAKE=0,ATK=false;
let KNIGHTS=[],HYENAS=[],TEXTS=[];
let FIGHT={state:'idle',order:'follow',wave:0,spawnQ:0,spawnT:0,kills:0,wounded:0,t:0,rage:0,howlT:8,leaderOut:false};

/* ====================== MOVEMENT / COLLISION ====================== */
function moveEnt(e,vx,vz,dt,r,water){let nx=e.x+vx*dt,nz=e.z+vz*dt;
 for(let it=0;it<2;it++){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=CG.get((Math.floor(nx/CGS)+i)+','+(Math.floor(nz/CGS)+j));if(!a)continue;
   for(const c of a){const dx=nx-c.x,dz=nz-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>1e-5){nx=c.x+dx/d*m;nz=c.z+dz/d*m;}}}}
 if(water!==false){const bad=(x,z)=>inWater(x,z)&&!onBridge(x,z);if(bad(nx,nz)){if(!bad(nx,e.z))nz=e.z;else if(!bad(e.x,nz))nx=e.x;else{nx=e.x;nz=e.z;}}}
 const rr_=Math.hypot(nx,nz);if(rr_>LIMIT){nx*=LIMIT/rr_;nz*=LIMIT/rr_;}
 const moved=Math.hypot(nx-e.x,nz-e.z);e.x=nx;e.z=nz;return moved;}
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;}
function turnTo(cur,target,k){return cur+angDiff(target,cur)*Math.min(1,k);}

/* ====================== INPUT ====================== */
const JOY={on:false,id:null,cx:0,cy:0,dx:0,dy:0};const joyEl=$('joy'),knob=$('knob');
addEventListener('pointerdown',e=>{audioInit();if(STATE!=='play')return;if(e.target.closest&&e.target.closest('.auto'))return;if(JOY.on)return;JOY.on=true;JOY.id=e.pointerId;JOY.cx=e.clientX;JOY.cy=e.clientY;JOY.dx=JOY.dy=0;joyEl.style.display='block';joyEl.style.left=JOY.cx+'px';joyEl.style.top=JOY.cy+'px';knob.style.transform='translate(0,0)';});
addEventListener('pointermove',e=>{if(!JOY.on||e.pointerId!==JOY.id)return;let dx=e.clientX-JOY.cx,dy=e.clientY-JOY.cy;const l=Math.hypot(dx,dy),Rr=60;if(l>Rr){dx*=Rr/l;dy*=Rr/l;}JOY.dx=dx/Rr;JOY.dy=dy/Rr;knob.style.transform=`translate(${dx}px,${dy}px)`;});
function joyEnd(e){if(e&&e.pointerId!==undefined&&e.pointerId!==JOY.id)return;JOY.on=false;JOY.dx=JOY.dy=0;joyEl.style.display='none';}
addEventListener('pointerup',joyEnd);addEventListener('pointercancel',joyEnd);
const KEYS={};addEventListener('keydown',e=>{const k=e.key.toLowerCase();KEYS[k]=1;if(k===' '&&STATE==='play')horseBtn();if(k==='k'&&STATE==='play')knBtn();if(k==='enter'&&STATE==='story')nextCard();});addEventListener('keyup',e=>{KEYS[e.key.toLowerCase()]=0;});
const atkEl=$('atkBtn');atkEl.addEventListener('pointerdown',e=>{audioInit();if(STATE!=='play')return;trySwing();HERO.holding=true;HERO.holdT=0;});
for(const ev of['pointerup','pointerleave','pointercancel'])atkEl.addEventListener(ev,()=>{if(HERO.holding&&HERO.holdT>=.65&&STATE==='play')slam();HERO.holding=false;HERO.holdT=0;});

/* ====================== UI ====================== */
let toastT=0;function toast(t,d){const e=$('toast');e.innerHTML=t;e.classList.add('on');toastT=d||2.2;}
function show(id){for(const s of['menu','settings','pause','story','mapScr','council'])$(s).style.display=s===id?'flex':'none';$('hud').style.display=(STATE==='play'||STATE==='story'||STATE==='pause'||STATE==='map'||STATE==='council')&&id!=='menu'&&id!=='settings'?'block':'none';if(id==='settings'&&STATE!=='menu')$('hud').style.display='block';}
let setFrom='menu';
$('playBtn').onclick=()=>{audioInit();SFX.click();STATE='play';show(null);CAM.yaw=P.head;if(!G.intro){G.intro=true;queueCards(INTRO);}saveGame();};
$('setBtn').onclick=()=>{SFX.click();setFrom='menu';applySet();show('settings');};
$('pSetBtn').onclick=()=>{SFX.click();setFrom='pause';applySet();show('settings');};
$('setBack').onclick=()=>{SFX.click();if(setFrom==='pause'){STATE='pause';openPause();}else goMenu();};
document.querySelectorAll('[data-tog]').forEach(b=>b.onclick=()=>{const k=b.dataset.tog;SET[k]=SET[k]?0:1;saveSet();applySet();if(k==='music'&&musicGain)musicGain.gain.value=SET.music?.11:0;if(k==='hq')resize();SFX.click();});
$('resetBtn').onclick=()=>{if(!confirm('أكيد بدّك تمسح كل شي وتبلّش من الأوّل؟'))return;NOSAVE=true;localStorage.removeItem(SKEY);location.reload();};
$('pauseBtn').onclick=()=>{SFX.click();STATE='pause';joyEnd();ATK=false;openPause();saveGame();};
$('resumeBtn').onclick=()=>{SFX.click();STATE='play';show(null);};
$('quitBtn').onclick=()=>{SFX.click();saveGame();goMenu();};
$('pMapBtn').onclick=()=>{SFX.click();openMap('pause');};
$('mini').onclick=()=>{SFX.click();if(STATE==='play'){joyEnd();openMap('play');}};
let mapFrom='play';function openMap(from){mapFrom=from;STATE='map';show('mapScr');drawBigMap();}
$('mapClose').onclick=()=>{SFX.click();if(mapFrom==='pause'){STATE='pause';openPause();}else{STATE='play';show(null);}};
$('igBtn').onclick=()=>openUrl('https://www.instagram.com/jazrajazour');$('ytBtn').onclick=()=>openUrl('https://www.youtube.com/@jazrajazour');
$('horseBtn').onclick=()=>horseBtn();
$('zoomBtn').onclick=()=>{SFX.click();G.zoom=G.zoom?0:1;};
$('knBtn').onclick=()=>knBtn();
$('councilBtn').onclick=()=>openCouncil();$('ctxBtn').onclick=()=>ctxAction();$('quest').onclick=()=>{const q=QUESTS[G.q];if(q&&STATE==='play')queueCards([{av:'📜',name:q.t,text:q.d+' — الجايزة: '+costTxt(q.rw)}]);};$('councilClose').onclick=()=>closeCouncil();document.querySelectorAll('.ctab').forEach(t=>t.onclick=()=>{councilTab=t.dataset.tab;SFX.click();renderCouncil();});
const ORD={follow:['🛡️','لحقوني','🛡️ الحرس والجيش: لحقوني!'],hold:['✋','وقفوا هون','✋ الحرس والجيش: وقفوا هون!'],attack:['🚩','هجوم!','🚩 الحرس والجيش: هجوم!']};
function updOrderBtn(){const o=ORD[FIGHT.order];$('knBtn').textContent=o[0];$('knLbl').textContent=o[1];}
function knBtn(){if(STATE!=='play')return;FIGHT.order=FIGHT.order==='follow'?'hold':FIGHT.order==='hold'?'attack':'follow';if(FIGHT.order==='hold')KN.hold={x:P.x,z:P.z};SFX.horn();if(FIGHT.order==='attack')SFX.shout();vib(20);updOrderBtn();toast(ORD[FIGHT.order][2],1.2);}
function openPause(){show('pause');$('pFound').innerHTML=`🧭 اكتشفت ${foundCount()} من ${PLACES.length} أماكن<br>⚔️ الجيش: ${fmt(G.army)} · 🤕 بالمستشفى: ${fmt(G.armyW||0)}<br>🛡️ الحرس: ${guardCount()}/5 · 💰 ${fmt(G.coins||0)}<br>🐺 ${G.wins} · 🧅 ${G.bwins||0} انتصارات`;}
function goMenu(){toastT=0;$('toast').classList.remove('on');STATE='menu';applySet();show('menu');joyEnd();ATK=false;}
function openUrl(u){try{if(window.AndroidBridge&&AndroidBridge.openUrl){AndroidBridge.openUrl(u);return;}}catch(e){}window.open(u,'_blank');}
window.onAndroidBack=function(){if(STATE==='play'){STATE='pause';openPause();joyEnd();saveGame();return true;}if(STATE==='pause'){STATE='play';show(null);return true;}if(STATE==='map'){$('mapClose').onclick();return true;}if(STATE==='council'){closeCouncil();return true;}if(STATE==='story'){if(CARDQ[0]&&CARDQ[0].choices)return true;nextCard();return true;}
 if(STATE==='menu'){if($('settings').style.display==='flex'){goMenu();return true;}saveGame();return false;}return false;};
window.onAndroidPause=function(){if(STATE==='play'){STATE='pause';openPause();joyEnd();ATK=false;}saveGame();if(AC)AC.suspend();};
window.onAndroidResume=function(){if(AC)AC.resume();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.onAndroidPause();else window.onAndroidResume();});

/* ====================== STORY CARDS ====================== */
const INTRO=[
 {av:'🥕',name:'جزور',text:'وصلت عالوادي لحالي… لقيت ضيعة مهجورة، بيوتها خربانة وما فيها حدا. هون رح عمّر حياتي من الصفر.'},
 {av:'📜',name:'النسخة 0.05',text:'ما معك حصان ولا حرس ولا جيش. اقطع شجر 🪓، لقّط توت 🫐، صيد أرانب، وصلّح البيوت 🏚️. العيل بتجي تسكن تحت حمايتك: بتشتغل وبتدفع ضريبة.'},
 {av:'⚠️',name:'انتبه',text:'وكر الضباع بآخر غابة الصنوبر، وجيش البصل مخيّم بالسهل الجنوبي. هلّأ إنت لحالك… ما تقرّب عليهن قبل ما تقوى.'},
 {av:'👆',name:'كيف بتلعب',text:'حرّك إصبعك لتمشي. ⚔️ بتضرب وبتقطع شجر. حدّ البيت الخربان أو أرض البنا بيطلعلك 🔨. الفقّاعات 💰🍖🪵 بتلمّها إذا مرقت حدّها أو كبستها. 📜 المهمّة عالشمال بتقلّك شو تعمل، والسهم الأصفر بيدلّك.'},
 {av:'🗺️',name:'الخريطة',text:'الخريطة فوق، كبسها لتكبر. في '+PLACES.length+' أماكن بالوادي… قدّيش فيك تكتشف؟'}];
const CARD_MUSH=[{av:'🍄',name:'الحكيم',text:'أهلا يا غريب… نحنا عنّا صخر كتير، بس الحطب عنّا قليل. يمكن نحكي بهالشي بعدين.'}];
const CARD_ZUC=[{av:'🥒',name:'أبو كوسا',text:'أهلا وسهلا بضيعة الكوسا! عنّا معزات وصوف… بس بيوتنا بدّها صخر لنعمّرها.'}];
const CARD_NIGHT=[{av:'🌙',name:'الليل',text:'الناس فاتت عبيوتها… شايف العيون يلّي عم تلمع بالغابة؟ هيدي الضباع. وكرهن بآخر غابة الصنوبر.'}];
const CARD_ALL=[{av:'🎉',name:'جزور',text:'اكتشفنا كل الوادي! استنّى النسخة الجاية… جيراننا بدّن حكي.'}];
const CARD_DEN=[{av:'🐺',name:'وكر الضباع',text:'الضباع شمّوا ريحتنا! الضباع بيعضّوا الحصان كمان، وإذا انجرح كتير بيوقّعك وبيهرب. انتبه لدمّو تحت دمّك.'},
 {av:'🛡️',name:'الحرس',text:'الحرس منضبطين: بلا أمر «هجوم!» ما بيهجموا، بس بيرفعوا التروس. كبسة 🛡️ بتغيّر الأمر: لحقوني ← وقفوا هون ← هجوم!'}];
const CARD_WOUND=[{av:'⛺',name:'خيمة الحكيم',text:'الفارس المجروح ما بيشفى لحالو. رجع عالضيعة، وبيتعالج بخيمة الحكيم يوم كامل. بعدها بيرجع للحرس أوّل ما تمرق عالضيعة.'}];
let CARDQ=[];
function queueCards(list){CARDQ.push(...list);if(STATE!=='story'){STATE='story';joyEnd();ATK=false;showCard();}}
function showCard(){const c=CARDQ[0];if(!c){STATE='play';show(null);return;}show('story');$('sav').textContent=c.av;$('sname').textContent=c.name;$('stext').textContent=c.text;
 const ch=$('sCh');if(c.choices){$('sRow').style.display='none';ch.style.display='flex';ch.innerHTML='';for(const o of c.choices){const b=document.createElement('button');b.className='btn small '+(o.cls||'green');b.textContent=o.t;b.onclick=()=>{CARDQ.shift();o.f();showCard();};ch.appendChild(b);}}
 else{ch.style.display='none';$('sRow').style.display='flex';$('sNext').textContent=CARDQ.length>1?'التالي ◀':'يلّا ✔';$('sSkip').style.visibility=CARDQ.length>1?'visible':'hidden';}SFX.card();}
function nextCard(){CARDQ.shift();showCard();}
$('sNext').onclick=()=>nextCard();$('sSkip').onclick=()=>{CARDQ=CARDQ.filter(c=>c.choices);showCard();};

/* ====================== HORSE ====================== */
function horseBtn(){if(STATE!=='play')return;audioInit();
 if(P.mounted){P.mounted=false;HORSE.state='idle';HORSE.x=P.x;HORSE.z=P.z;HORSE.face=P.face;const sx=Math.cos(P.face),sz=-Math.sin(P.face);let ok=false;
  for(const k of[1,-1]){const tx=P.x+sx*1.4*k,tz=P.z+sz*1.4*k;if(free(tx,tz,.45)&&!inWater(tx,tz)){P.x=tx;P.z=tz;ok=true;break;}}if(!ok){P.x+=Math.sin(P.face)*1.6;P.z+=Math.cos(P.face)*1.6;}
  HORSE.sp=0;SFX.step();vib(15);toast('🚶 نزلت عن الحصان',1.2);}
 else if(HORSE.state==='none'){toast('🐴 ما عندك حصان بعد — بتشتري واحد من ضيعة الكوسا (بالنسخة الجاية)',2.4);return;}
 else if(HORSE.state==='fled'||HORSE.state==='gone'){if(fightOn()){toast('🐴 الحصان خايف… بيرجع بعد المعركة',1.6);return;}const a=Math.random()*6.28;let ok=false;for(let k=0;k<20&&!ok;k++){const tx=P.x+Math.sin(a+k)*22,tz=P.z+Math.cos(a+k)*22;if(free(tx,tz,.9)&&!inWater(tx,tz)&&Math.hypot(tx,tz)<LIMIT){HORSE.x=tx;HORSE.z=tz;ok=true;}}if(!ok){HORSE.x=P.x+3;HORSE.z=P.z;}HORSE.state='come';HORSE.stuck=0;SFX.whistle();setTimeout(()=>SFX.neigh(),450);toast('🎶 ناديت الحصان',1.2);}
 else{const d=Math.hypot(HORSE.x-P.x,HORSE.z-P.z);if(d<3.2){mount();}else{HORSE.state='come';HORSE.stuck=0;SFX.whistle();setTimeout(()=>SFX.neigh(),450);toast('🎶 ناديت الحصان',1.2);}}}
function mount(){if(HORSE.hp<20){toast('🐴 الحصان بعدو تعبان… استنّى شوي',1.6);HORSE.state='idle';return;}P.mounted=true;HORSE.state='ridden';P.x=HORSE.x;P.z=HORSE.z;P.face=HORSE.face;SFX.neigh();vib(25);}

