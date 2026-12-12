'use strict';
/* =====================================================================
   ECONOMY — resources, daily cycle, happiness, taxes, buildings, council
   ===================================================================== */
const TAXES=[{n:'خفيفة',per:3,happy:6},{n:'عادية',per:5,happy:0},{n:'تقيلة',per:8,happy:-8}];
const CAP=150;
const plotAt=a=>({x:V0.x+Math.sin(a)*22,z:V0.z+Math.cos(a)*22,rot:a+Math.PI});
const BUILDINGS=[
 {id:'lumber',icon:'🪓',name:'كوخ الحطّاب',floor:2,cost:{wood:15},eff:'+20 🪵 كل يوم',plot:plotAt(2.7),worker:'سمير'},
 {id:'hunter',icon:'🏹',name:'كوخ الصيّاد',floor:2,cost:{wood:25},eff:'+16 🍖 كل يوم',plot:plotAt(3.2),worker:'أبو جميل'},
 {id:'field2',icon:'🌾',name:'حقل تاني',floor:2,cost:{wood:30},eff:'+20 🍖 كل يوم',plot:plotAt(3.9),worker:'أم سليم'},
 {id:'house',icon:'🏠',name:'بيت جديد',floor:2,cost:{wood:40},eff:'محل لعيلتين جداد (+2 ناس)',plot:plotAt(1.1)},
 {id:'store2',icon:'🏚️',name:'مخزن أكبر',floor:2,cost:{wood:60,stone:30},eff:'كل مورد بيوسع 300 بدل 150',req:'stone'},
 {id:'wall',icon:'🧱',name:'سور الضيعة',floor:3,cost:{wood:80,stone:60},eff:'الضباع ما بيفوتوا بالليل',req:'stone'},
 {id:'hospital',icon:'🏥',name:'مستشفى',floor:4,cost:{wood:60,stone:40,coins:80},eff:'الجرحى بيتعالجوا وبيرجعوا للجيش',req:'stone'},
 {id:'barracks',icon:'⚔️',name:'ثكنة',floor:4,cost:{wood:60,stone:50,coins:100},eff:'بتشتري وبتدرّب فرسان',req:'stone'}];
const BYID={};for(const b of BUILDINGS)BYID[b.id]=b;
const RES_IC={food:'🍖',wood:'🪵',stone:'🪨',coins:'💰'};
const absNow=()=>G.day+G.ph;
function ecoInit(){if(!G.res)G.res={food:80,wood:40,stone:0};if(!G.ecoV){G.ecoV=1;if(!G.coins)G.coins=60;}if(G.happy===undefined)G.happy=70;if(G.tax===undefined)G.tax=1;if(G.pop===undefined)G.pop=7;if(!G.b)G.b={};if(G.coins===undefined)G.coins=0;
 for(const b of BUILDINGS)if(G.b[b.id]&&b.plot)addBuildingCol(b);}
function cap(){return G.b.store2?300:CAP;}
function popCap(){return 8+(G.b.house?2:0);}
/* ---- daily numbers (one source of truth for forecast and tick) ---- */
function dayNumbers(){const happyF=G.happy<30?.7:1;
 const prod={food:Math.round((24+(G.b.hunter?16:0)+(G.b.field2?20:0))*happyF),wood:Math.round((8+(G.b.lumber?20:0))*happyF),stone:0,coins:G.pop*TAXES[G.tax].per};
 const guard=KNIGHTS.filter(k=>k.state!=='away').length;
 const use={food:G.pop*2+guard*3+Math.ceil((G.army||0)/10),wood:0,stone:0,coins:Math.ceil((G.army||0)/15)+guard*2};
 return{prod,use,net:{food:prod.food-use.food,wood:prod.wood-use.wood,stone:0,coins:prod.coins-use.coins}};}
function warnings(){const w=[];const d=dayNumbers();
 if(d.net.food<0&&G.res.food/-d.net.food<8){const days=Math.floor(G.res.food/-d.net.food);w.push({lvl:days<=1?2:1,t:days<=0?'🍖 الأكل خلص! الناس والجيش جوعانين':`🍖 الأكل بيخلص بعد ${days} ${days===1?'يوم':'أيام'}`});}
 if(d.net.coins<0&&G.coins/-d.net.coins<8){const days=Math.floor(G.coins/-d.net.coins);w.push({lvl:days<=1?2:1,t:days<=0?'💰 المصاري خلصت! الجيش ما رح ياخد معاشو':`💰 المصاري بتخلص بعد ${days} ${days===1?'يوم':'أيام'}`});}
 if(G.happy<30)w.push({lvl:2,t:'😠 الناس زعلانين كتير، وفي عيل رح تفلّ'});else if(G.happy<50)w.push({lvl:1,t:'😐 الناس مش مبسوطين'});
 if((G.armyW||0)>0&&!G.b.hospital)w.push({lvl:1,t:`🤕 في ${fmt(G.armyW)} جريح بلا مستشفى`});
 for(const k of ['food','wood'])if(G.res[k]>=cap())w.push({lvl:0,t:`${RES_IC[k]} المخزن مليان، يلّي زيادة رح يضيع`});
 if(campAvailable()&&(G.foe||0)>(G.army||0)*1.3)w.push({lvl:1,t:`🧅 جيش البصل (${fmt(G.foe)}) صار أكبر من جيشك`});
 return w;}
/* ---- dawn ---- */
function dailyTick(){const d=dayNumbers();const rep=[];
 const joins=G.happy>=50&&G.res.food>0&&d.net.food>=0;if(joins){G.army=(G.army||0)+20;rep.push('🎺 +٢٠ متطوّع');}else rep.push('🎺 ما إجا متطوّعين (الضيعة لازم تكون مبسوطة وفيها أكل)');
 for(const k of['food','wood'])G.res[k]=Math.min(cap(),G.res[k]+d.prod[k]-d.use[k]);G.coins+=d.prod.coins-d.use.coins;
 let dh=TAXES[G.tax].happy+(60-G.happy)*.08;
 if(G.res.food<0){const lack=-G.res.food;G.res.food=0;dh-=20;G.starve=(G.starve||0)+1;const des=Math.ceil(G.army*.15);G.army-=des;for(const k of KNIGHTS)if(k.state==='ok')k.hp=Math.max(10,k.hp*.7);rep.push(`🍖 نقص ${lack} أكل! 😠 الناس زعلت و${fmt(des)} جندي هربوا`);}else{G.starve=0;if(d.net.food>0)dh+=3;}
 if(G.coins<0){const des=Math.ceil(G.army*.1);G.army-=des;G.coins=0;dh-=5;rep.push(`💰 ما في معاشات! ${fmt(des)} جندي فلّوا`);}
 G.happy=cl(Math.round(G.happy+dh),0,100);
 if(G.happy<20&&G.pop>0){G.pop--;rep.push('🏚️ عيلة زعلانة فلّت من الضيعة');}
 else if(G.happy>=70&&G.pop<popCap()){G.pop++;rep.push('🏡 عيلة جديدة سكنت بالضيعة');}
 if(campAvailable())G.foe=Math.min(900,Math.max(G.foe||0,250+(G.bwins||0)*60)+20);
 saveGame();
 if(G.pop<=2){gameOver();return;}
 const bad=rep.some(r=>/نقص|ما في|فلّت|فلّوا/.test(r));
 if(bad||!G.ecoCard){G.ecoCard=true;queueCards([{av:'📜',name:'تقرير الصبح · اليوم '+G.day,text:`🍖 ${d.prod.food>=0?'+':''}${d.prod.food} −${d.use.food} · 🪵 +${d.prod.wood} · 💰 +${d.prod.coins} −${d.use.coins}. ${rep.join('. ')}. افتح 🏛️ مجلس الضيعة لتشوف كل شي.`}]);}
 else toast(`☀️ اليوم ${G.day}<br><span style="font-size:15px">🍖 ${d.net.food>=0?'+':''}${d.net.food} · 🪵 +${d.net.wood} · 💰 ${d.net.coins>=0?'+':''}${d.net.coins}${joins?' · 🎺 +٢٠':''}</span>`,3);}
function gameOver(){queueCards([{av:'🏚️',name:'الضيعة فضيت',text:'الناس جاعت وزعلت وفلّت كلّها. جزور بقي لحالو… الضيعة بلا ناس ما بتعيش. بس فيك تبلّش من جديد وتتعلّم من يلّي صار.',
 choices:[{t:'🔄 بلّش من جديد',cls:'green',f:()=>{NOSAVE=true;localStorage.removeItem(SKEY);location.reload();}}]}]);}
/* ---- building ---- */
function reqMet(b){if(b.req==='stone')return false;return true;}
function affordable(b){for(const k in b.cost){const have=k==='coins'?G.coins:G.res[k];if(have<b.cost[k])return false;}return true;}
function buildState(b){if(G.b[b.id])return'done';if(G.build&&G.build.id===b.id)return'building';if(!reqMet(b))return'locked';if(G.build)return'busy';return affordable(b)?'ok':'poor';}
function startBuild(id){const b=BYID[id];if(buildState(b)!=='ok')return;for(const k in b.cost){if(k==='coins')G.coins-=b.cost[k];else G.res[k]-=b.cost[k];}
 G.build={id,start:absNow(),dur:.15};SFX.click();SFX.horn();toast(`🔨 بلّشوا يعمّروا ${b.icon} ${b.name}`,2);saveGame();renderCouncil();}
function updateEconomy(){if(!G.build)return;const p=(absNow()-G.build.start)/G.build.dur;if(p>=1){const b=BYID[G.build.id];G.b[b.id]=1;G.build=null;if(b.plot)addBuildingCol(b);SFX.found();vib(40);
 toast(`✅ خلص ${b.icon} ${b.name}! ${b.eff}`,3);if(b.worker){const n=NPCS.find(n=>n.name===b.worker);if(n){n.mode='';}}saveGame();}}
function addBuildingCol(b){if(b.id==='field2')return;addCol(b.plot.x,b.plot.z,b.id==='house'?2.4:1.8);}
function buildProgress(){return G.build?cl((absNow()-G.build.start)/G.build.dur,0,1):0;}
/* worker NPCs move to the new building */
function buildingWork(n){for(const b of BUILDINGS)if(b.worker===n.name&&G.b[b.id]&&b.plot){const a=Math.atan2(V0.x-b.plot.x,V0.z-b.plot.z);return{x:b.plot.x+Math.sin(a)*2.6,z:b.plot.z+Math.cos(a)*2.6,r:1.4};}return null;}
/* ---- drawing (dynamic, only the few built plots) ---- */
function drawBuildings(vis){
 for(const b of BUILDINGS){if(!b.plot)continue;const st=G.b[b.id]?'done':(G.build&&G.build.id===b.id?'building':null);if(!st||!vis(b.plot.x,b.plot.z))continue;
  const y=H(b.plot.x,b.plot.z);const P=M(T(b.plot.x,y,b.plot.z),Ry(b.plot.rot));
  if(st==='building'){const p=buildProgress();for(const sx of[-1.4,1.4])for(const sz of[-1.2,1.2])cyl(P,sx,1.4,sz,.07,2.8,C.wood2);box(P,0,2.6,0,3.0,.08,.1,C.wood);box(P,0,1.4,1.2,3.0,.08,.1,C.wood);
   box(P,0,p*1.1,0,2.6,p*2.2,2.2,C.cream);for(let i=0;i<4;i++)cyl(P,-1.6+i*.25,.15,1.9,.12,1.0,C.log);continue;}
  if(b.id==='lumber'){box(P,0,1,0,2.6,2,2.2,[.6,.42,.26]);for(const s of[-1,1])draw(BOX,M(P,T(s*.7,2.35,0),Rz(-s*.65),Sc(1.75,.12,2.5)),[.45,.28,.15]);for(let i=0;i<5;i++)draw(CYL,M(P,T(-1.9+i*.0,.2+(i%3)*.3,-.6+i*.3),Rx(Math.PI/2),Sc(.17,1.4,.17)),C.log);
   cyl(P,1.9,.3,1.3,.35,.6,C.log);box(P,1.9,.85,1.3,.08,.6,.08,C.wood2);box(P,1.9,1.1,1.42,.25,.18,.04,C.steel,0,.8);box(P,0,.75,1.12,.7,1.4,.06,C.wood2);}
  else if(b.id==='hunter'){box(P,0,1,0,2.6,2,2.2,[.55,.38,.24]);for(const s of[-1,1])draw(BOX,M(P,T(s*.7,2.35,0),Rz(-s*.65),Sc(1.75,.12,2.5)),[.38,.3,.2]);box(P,0,.75,1.12,.7,1.4,.06,C.wood2);
   for(const s of[-1,1]){cyl(P,s*.35,3.0,1.0,.04,.5,[.85,.8,.7]);draw(CONE,M(P,T(s*.5,3.25,1.0),Rz(-s*.8),Sc(.04,.35,.04)),[.85,.8,.7]);}
   for(const sx of[1.8,3.0])cyl(P,sx,.9,.5,.06,1.8,C.wood2);box(P,2.4,1.7,.5,1.4,.06,.06,C.wood2);for(let i=0;i<3;i++)slo(P,2.0+i*.4,1.4,.5,.12,.25,.08,[.7,.18,.15]);}
  else if(b.id==='field2'){for(let i=0;i<5;i++){box(P,-2+i,.1,0,.7,.22,5,[.5,.33,.2]);for(let j=0;j<6;j++)slo(P,-2+i,.42,-2.2+j*.88,.26,.3,.26,i%2?[.35,.62,.22]:[.45,.68,.25]);}}
  else if(b.id==='house'){box(P,0,1.25,0,3.6,2.2,3,C.cream);for(const s of[-1,1])draw(BOX,M(P,T(s*.95,2.95,0),Rz(-s*.62),Sc(2.45,.16,3.5)),C.roof);for(const sz of[-1,1])draw(BOX,M(P,T(0,2.36,sz*1.46),Rz(Math.PI/4),Sc(1.72,1.72,.07)),C.cream);
   box(P,0,.9,1.53,.85,1.6,.08,C.wood2);const gb=lerp(.42,1.2,sstep(.15,.7,NIGHT));for(const sx of[-1,1])box(P,sx*1.05,1.45,1.53,.62,.62,.06,[gb,gb*.82,gb*.45],2);}}}
/* ---- council screen ---- */
let councilTab='state';
function openCouncil(){if(STATE!=='play')return;joyEnd();STATE='council';show('council');renderCouncil();SFX.click();}
function closeCouncil(){STATE='play';show(null);SFX.click();}
function costTxt(c){return Object.keys(c).map(k=>`${RES_IC[k]} ${c[k]}`).join(' ');}
function renderCouncil(){if(STATE!=='council')return;const el=$('cBody');document.querySelectorAll('.ctab').forEach(t=>t.classList.toggle('on',t.dataset.tab===councilTab));
 if(councilTab==='state'){const d=dayNumbers();const w=warnings();const row=(ic,name,have,net,capv)=>`<div class="crow"><span>${ic} ${name}</span><b>${fmt(have)}${capv?` <small>/${capv}</small>`:''}</b><span class="${net<0?'neg':net>0?'pos':''}">${net>0?'+':''}${net} باليوم</span></div>`;
  el.innerHTML=`<div class="csec">الموارد</div>${row('🍖','أكل',G.res.food,d.net.food,cap())}${row('🪵','حطب',G.res.wood,d.net.wood,cap())}${row('🪨','صخر',G.res.stone,0,cap())}${row('💰','مصاري',G.coins,d.net.coins)}
  <div class="csec">الضيعة</div><div class="crow"><span>👪 الناس</span><b>${G.pop} <small>/${popCap()}</small></b><span>بياكلوا ${G.pop*2} 🍖</span></div>
  <div class="crow"><span>${G.happy>=70?'😊':G.happy>=40?'😐':'😠'} الرضا</span><b>${G.happy}%</b><span>${G.happy>=70?'عيل جديدة بتجي':G.happy<20?'العيل عم تفلّ':''}</span></div>
  <div class="crow"><span>🪙 الضرايب</span><span class="taxb">${TAXES.map((t,i)=>`<button class="btn small ${i===G.tax?'green':'gray'}" data-tax="${i}">${t.n}</button>`).join('')}</span></div>
  <div class="csec">الجيش</div><div class="crow"><span>⚔️ الجيش</span><b>${fmt(G.army)}</b><span>بياكل ${Math.ceil(G.army/10)} 🍖 · معاش ${Math.ceil(G.army/15)} 💰</span></div>
  <div class="crow"><span>🤕 بالمستشفى</span><b>${fmt(G.armyW||0)}</b><span>${G.b.hospital?'عم يتعالجوا':'ما في مستشفى'}</span></div>
  <div class="csec">⚠️ انتبه</div>${w.length?w.map(x=>`<div class="cwarn l${x.lvl}">${x.t}</div>`).join(''):'<div class="cwarn l0">✅ كل شي ماشي منيح</div>'}`;
  el.querySelectorAll('[data-tax]').forEach(b=>b.onclick=()=>{G.tax=+b.dataset.tax;SFX.click();saveGame();renderCouncil();});}
 else{let h='<div class="cnote">كل طابق مبني عاللي تحتو. عمّار واحد بيشتغل بنفس الوقت.</div>';let lastF=0;const FL={2:'٢. الأساس',3:'٣. الحيطان',4:'٤. السقف'};
  for(const b of BUILDINGS){if(b.floor!==lastF){lastF=b.floor;h+=`<div class="csec">${FL[b.floor]}</div>`;}const st=buildState(b);
   const btn=st==='done'?'<span class="cdone">✅ معمّر</span>':st==='building'?`<span class="cdone">🔨 ${Math.round(buildProgress()*100)}%</span>`:st==='locked'?'<span class="clock">🔒</span>':`<button class="btn small ${st==='ok'?'green':'gray'}" data-build="${b.id}" ${st==='ok'?'':'disabled'}>عمّر</button>`;
   h+=`<div class="cb ${st}"><div class="cbi">${b.icon}</div><div class="cbt"><b>${b.name}</b><small>${b.eff}</small><small>${costTxt(b.cost)}${st==='locked'?' · بدّو 🪨 صخر من ضيعة الفطر (بالنسخة الجاية)':st==='busy'?' · العمّار مشغول':st==='poor'?' · ما معك كفاية':''}</small></div>${btn}</div>`;}
  el.innerHTML=h;el.querySelectorAll('[data-build]').forEach(b=>b.onclick=()=>startBuild(b.dataset.build));}}
