'use strict';
/* =====================================================================
   ECONOMY v0.05 — empty village start, families, production, collecting,
   gathering by hand, live taxes, quests, council
   ===================================================================== */
const TAXES=[{n:'خفيفة',per:3,hr:.35},{n:'عادية',per:5,hr:0},{n:'تقيلة',per:8,hr:-.45}];
const RES_IC={food:'🍖',wood:'🪵',stone:'🪨',coins:'💰'};
const absNow=()=>G.day+G.ph;
const plotAt=a=>({x:V0.x+Math.sin(a)*22,z:V0.z+Math.cos(a)*22,rot:a+Math.PI});
const PROD=[
 {id:'farm',icon:'🌾',name:'المزرعة',res:'food',out:[24,36,50],cost:[{wood:20},{wood:40,coins:30},{wood:80,coins:80}],plot:{x:(FIELD.x0+FIELD.x1)/2,z:FIELD.z0-2.2,rot:Math.PI},field:true},
 {id:'saw',icon:'🪚',name:'المنشرة',res:'wood',out:[20,30,42],cost:[{wood:15},{wood:35,coins:30},{wood:70,coins:80}],plot:plotAt(2.7)},
 {id:'hunter',icon:'🏹',name:'كوخ الصيّاد',res:'food',out:[16,24,34],cost:[{wood:25},{wood:45,coins:30},{wood:85,coins:80}],plot:plotAt(3.2)}];
const LOCKED=[{icon:'🏚️',name:'مخزن أكبر',why:'بدّو 🪨 صخر — بتشتريه من ضيعة الفطر (0.06)'},{icon:'🧱',name:'سياج ومشاعل',why:'حماية بالليل (0.06)'},{icon:'🐎',name:'إسطبل',why:'تربّي خيلك (بعدين)'},{icon:'⚔️',name:'ثكنة',why:'تدرّب فرسان (بعدين)'}];
const PBY={};for(const b of PROD)PBY[b.id]=b;
const REPAIR={wood:20};const CAP=150;
/* ---------- state ---------- */
function ecoInit(){if(!G.res)G.res={food:20,wood:0,stone:0};if(G.happy===undefined)G.happy=60;if(G.tax===undefined)G.tax=1;if(!G.lv)G.lv={};if(!G.stock)G.stock={};
 if(!G.houses){G.houses=V0.houses.map((h,i)=>i===0?'me':'ruin');}if(!G.hstock)G.hstock=V0.houses.map(()=>0);if(!G.nodes)G.nodes={};if(!G.st)G.st={};if(G.q===undefined)G.q=0;if(!G.qBase)G.qBase={};if(!G.fam)G.fam=[];if(G.taxStreak===undefined)G.taxStreak=0;
 for(const b of PROD)if(G.lv[b.id])addCol(b.plot.x,b.plot.z,b.field?0:1.8);makeNodes();}
const pop=()=>G.fam.length;
const lvl=id=>G.lv[id]||0;
function cap(){return CAP;}
function workers(){const w={};const order=['farm','saw','hunter'];let i=0;for(const id of order){if(lvl(id)&&i<pop()){w[id]=G.fam[i];i++;}}w.idle=pop()-i;return w;}
function rate(id){const b=PBY[id];const L=lvl(id);if(!L)return 0;if(!workers()[id])return 0;return b.out[L-1]*(G.happy<30?.7:1);}
function stockCap(id){return Math.max(10,Math.round(rate(id)*.5));}
function taxPerFamily(){return TAXES[G.tax].per;}
function dayNumbers(){const prod={food:rate('farm')+rate('hunter'),wood:rate('saw'),stone:0,coins:pop()*taxPerFamily()};
 const guard=KNIGHTS.filter(k=>k.state!=='away'&&k.state!=='none').length;
 const use={food:2+pop()*2+guard*3+Math.ceil((G.army||0)/10),wood:0,stone:0,coins:Math.ceil((G.army||0)/15)+guard*2+(G.collector?6:0)};
 return{prod,use,net:{food:prod.food-use.food,wood:prod.wood,stone:0,coins:prod.coins-use.coins}};}
/* ---------- continuous production (bubbles) ---------- */
let ecoAcc=0,hrAcc=0;
function updateEconomy(dt){const dd=dt/DAY_LEN;updateBuild();
 for(const b of PROD){const r=rate(b.id);if(!r)continue;G.stock[b.id]=Math.min(stockCap(b.id),(G.stock[b.id]||0)+r*dd);}
 G.houses.forEach((h,i)=>{if(typeof h==='number'){G.hstock[i]=Math.min(taxPerFamily()*.6,(G.hstock[i]||0)+taxPerFamily()*dd);}});
 hrAcc+=dd*24;while(hrAcc>=1){hrAcc-=1;hourTick();}
 autoCollect();updateArrivals(dt);updateCollector(dt);updateNodes(dt);updateQuests();}
function hourTick(){let d=TAXES[G.tax].hr;if(G.tax===2)d*=1+G.taxStreak*.5;if(G.tax===0)d*=1+Math.min(2,G.lowStreak||0)*.2;d+=(60-G.happy)*.008;G.happy=cl(G.happy+d,0,100);}
function gain(k,n,x,z,y){n=Math.round(n);if(n<=0)return 0;if(k==='coins')G.coins+=n;else{const room=cap()-G.res[k];n=Math.min(n,room);if(n<=0){addText(x,y,z,'المخزن مليان','gain full');return 0;}G.res[k]+=n;}
 addText(x,y,z,`+${n} ${RES_IC[k]}`,'gain');SFX.coin();return n;}
function collectBuilding(id){const b=PBY[id];const n=Math.floor(G.stock[id]||0);if(n<1)return;const got=gain(b.res,n,b.plot.x,b.plot.z,H(b.plot.x,b.plot.z)+3.2);G.stock[id]-=got;G.st.coll=(G.st.coll||0)+got;}
function collectHouse(i){const n=Math.floor(G.hstock[i]||0);if(n<1)return;const h=V0.houses[i];gain('coins',n,h.x,h.z,H(h.x,h.z)+3.8);G.hstock[i]-=n;G.st.tax=(G.st.tax||0)+1;}
function autoCollect(){const r=P.mounted?4.2:3.2;
 for(const b of PROD)if(lvl(b.id)&&(G.stock[b.id]||0)>=1&&Math.hypot(P.x-b.plot.x,P.z-b.plot.z)<r+(b.field?4:1))collectBuilding(b.id);
 V0.houses.forEach((h,i)=>{if((G.hstock[i]||0)>=1&&Math.hypot(P.x-h.door.x,P.z-h.door.z)<r+.8)collectHouse(i);});}
/* ---------- dawn ---------- */
function dailyTick(){const d=dayNumbers();const rep=[];
 G.res.food-=d.use.food;G.coins-=d.use.coins;
 if(G.tax===2){G.taxStreak++;G.lowStreak=0;}else if(G.tax===0){G.lowStreak=(G.lowStreak||0)+1;G.taxStreak=0;}else{G.taxStreak=Math.max(0,G.taxStreak-1);G.lowStreak=0;}
 if(G.res.food<0){const lack=-G.res.food;G.res.food=0;G.happy=cl(G.happy-20,0,100);HERO.hp=Math.round(HERO.max*.5);rep.push(`🍖 نقص ${lack} أكل، الكل جوعان! 😠`);if(G.army>0){const des=Math.ceil(G.army*.15);G.army-=des;rep.push(`${fmt(des)} جندي هربوا`);}}
 if(G.coins<0){G.coins=0;G.happy=cl(G.happy-5,0,100);if(G.army>0){const des=Math.ceil(G.army*.1);G.army-=des;rep.push(`💰 ما في معاشات، ${fmt(des)} جندي فلّوا`);}if(G.collector){G.collector=false;rep.push('💰 الجابي ترك الشغل لأنو ما قبض');}}
 if(G.happy<20&&pop()>0){const f=G.fam.pop();const hi=G.houses.indexOf(NPCS.indexOf(f)>=0?NPCS.indexOf(f):-99);leaveFamily(f);rep.push('🏚️ عيلة زعلانة فلّت من الضيعة');}
 if(campAvailable())G.foe=Math.min(900,Math.max(G.foe||0,250+(G.bwins||0)*60)+20);
 saveGame();
 if(G.hadFam>=2&&pop()===0){gameOver();return;}
 if(rep.length)queueCards([{av:'📜',name:'تقرير الصبح · اليوم '+G.day,text:rep.join(' · ')+' — افتح 🏛️ المجلس لتعرف شو لازم تعمل.'}]);
 else toast(`☀️ اليوم ${G.day}<br><span style="font-size:15px">🍖 −${d.use.food}${d.use.coins?` · 💰 −${d.use.coins}`:''}</span>`,2.6);}
function gameOver(){queueCards([{av:'🏚️',name:'الضيعة فضيت',text:'كل العيل فلّت. الضيعة بلا ناس ما بتعيش… بس فيك تبلّش من جديد وتتعلّم من يلّي صار.',
 choices:[{t:'🔄 بلّش من جديد',cls:'green',f:()=>{NOSAVE=true;localStorage.removeItem(SKEY);location.reload();}}]}]);}
/* ---------- houses & families ---------- */
function repairHouse(i){if(G.houses[i]!=='ruin')return;if(G.res.wood<REPAIR.wood){toast('🪵 بدّك 20 حطب لتصلّح البيت',1.6);return;}G.res.wood-=REPAIR.wood;G.houses[i]='empty';SFX.horn();burst(V0.houses[i].x,H(V0.houses[i].x,V0.houses[i].z)+1.5,V0.houses[i].z,14,[.75,.6,.4],4,false,.12);
 toast('🔨 صلّحت البيت! بتجي عيلة تسكن فيه إذا في أكل بالضيعة',2.6);G.st.repair=(G.st.repair||0)+1;G.nextArr=absNow()+.06;saveGame();}
function freeHouse(){return G.houses.findIndex(h=>h==='empty');}
function nextFamilyNPC(){return NPCS.find(n=>n.v==='jaz'&&!n.arrived);}
function updateArrivals(){const hi=freeHouse();if(hi<0)return;const n=nextFamilyNPC();if(!n)return;if(G.res.food<8||G.happy<35)return;if(absNow()<(G.nextArr||0))return;
 const h=V0.houses[hi];G.houses[hi]=NPCS.indexOf(n);G.fam.push(n.name);G.hadFam=Math.max(G.hadFam||0,pop());n.arrived=true;n.home=h.door;n.inside=false;
 const ent={x:V0.x+Math.sin(.083)*30,z:V0.z+Math.cos(.083)*30};n.x=ent.x;n.z=ent.z;n.mode='arrive';n.path=route(V0,n,h.door);n.sayT=0;G.nextArr=absNow()+.08;SFX.horn();
 queueCards([{av:'🏡',name:'عيلة '+n.name,text:FAMLINE[pop()%FAMLINE.length]}]);saveGame();}
const FAMLINE=['منسكن تحت حمايتك يا جزور. منزرعلك، منشتغل، ومندفعلك ضريبة كل يوم… بس بدّنا أكل وأمان.','سمعنا إنّو الضيعة رجعت تعيش! بدّنا شغل… عمّر شي لنشتغل فيه.','الولاد جوعانين يا جزور. إذا في أكل وشغل، منضل ومنجيب ناس أكتر.','منحب نعيش هون. بس الضباع بالليل بيخوّفونا… فكّر بالحماية.'];
function leaveFamily(name){const n=NPCS.find(x=>x.name===name);if(!n)return;const hi=G.houses.indexOf(NPCS.indexOf(n));if(hi>=0)G.houses[hi]='empty';n.arrived=false;n.inside=true;G.nextArr=absNow()+.5;}
function restoreFamilies(){for(const name of G.fam){const n=NPCS.find(x=>x.name===name);if(!n)continue;n.arrived=true;const hi=G.houses.indexOf(NPCS.indexOf(n));if(hi>=0)n.home=V0.houses[hi].door;}}
/* ---------- building ---------- */
function canPay(c){for(const k in c){const have=k==='coins'?G.coins:G.res[k];if(have<c[k])return false;}return true;}
function pay(c){for(const k in c){if(k==='coins')G.coins-=c[k];else G.res[k]-=c[k];}}
function costTxt(c){return Object.keys(c).map(k=>`${RES_IC[k]} ${c[k]}`).join(' ');}
function buildOrUp(id){const b=PBY[id];const L=lvl(id);if(L>=3||G.build)return;const c=b.cost[L];if(!canPay(c)){toast('ما معك كفاية: '+costTxt(c),1.8);return;}pay(c);G.build={id,start:absNow(),dur:.08+L*.06};SFX.horn();toast(`🔨 ${L?'عم يطوّروا':'عم يعمّروا'} ${b.icon} ${b.name}`,2);saveGame();renderCouncil();}
function updateBuild(){if(!G.build)return;if(absNow()-G.build.start<G.build.dur)return;const b=PBY[G.build.id];const first=!lvl(b.id);G.lv[b.id]=lvl(b.id)+1;G.build=null;if(first&&!b.field)addCol(b.plot.x,b.plot.z,1.8);SFX.found();vib(40);
 toast(`✅ ${b.icon} ${b.name} — مستوى ${G.lv[b.id]}${workers()[b.id]?'':'<br><span style="font-size:15px">بدّها عيلة تشتغل فيها</span>'}`,3);saveGame();}
function buildProgress(){return G.build?cl((absNow()-G.build.start)/G.build.dur,0,1):0;}
function buildingWork(n){if(n.v!=='jaz')return null;const w=workers();for(const id in w){if(w[id]===n.name){const b=PBY[id];const a=Math.atan2(V0.x-b.plot.x,V0.z-b.plot.z);return b.field?{x:(FIELD.x0+FIELD.x1)/2,z:(FIELD.z0+FIELD.z1)/2,r:3.5}:{x:b.plot.x+Math.sin(a)*2.6,z:b.plot.z+Math.cos(a)*2.6,r:1.3};}}return{x:V0.x,z:V0.z,r:5,ring:true};}
/* ---------- context (near plots / ruins) ---------- */
function ctxTarget(){if(STATE!=='play')return null;let best=null,bd=4.6;
 V0.houses.forEach((h,i)=>{if(G.houses[i]!=='ruin')return;const d=Math.hypot(P.x-h.door.x,P.z-h.door.z);if(d<bd){bd=d;best={k:'house',i};}});
 for(const b of PROD){const d=Math.hypot(P.x-b.plot.x,P.z-b.plot.z);if(d<bd+(b.field?2:0)&&lvl(b.id)<3){bd=d;best={k:'prod',id:b.id};}}
 return best;}
function ctxAction(){const t=ctxTarget();if(!t)return;SFX.click();
 if(t.k==='house'){queueCards([{av:'🏚️',name:'بيت مهجور',text:`البيت خربان. إذا صلّحتو (🪵 ${REPAIR.wood})، بتجي عيلة تسكن فيه، بتشتغل معك وبتدفع ضريبة.`,choices:[{t:'🔨 صلّح',cls:'green',f:()=>repairHouse(t.i)},{t:'مش هلّأ',cls:'gray',f:()=>{}}]}]);return;}
 const b=PBY[t.id],L=lvl(b.id);if(G.build){toast('🔨 العمّار مشغول بغير بنا',1.6);return;}const c=b.cost[L];
 queueCards([{av:b.icon,name:`${b.name}${L?' — مستوى '+L:''}`,text:`${L?'تطوير لمستوى '+(L+1):'عمار'}: ${costTxt(c)}. بتنتج ${b.out[L]} ${RES_IC[b.res]} باليوم${L?' بدل '+b.out[L-1]:''}. ${workers()[b.id]||(!L&&workers().idle>0)?'':'⚠️ بدّها عيلة تشتغل فيها.'}`,
  choices:[{t:L?'⬆️ طوّر':'🔨 عمّر',cls:canPay(c)?'green':'gray',f:()=>buildOrUp(b.id)},{t:'مش هلّأ',cls:'gray',f:()=>{}}]}]);}
/* ---------- gathering by hand: trees, berries, rabbits ---------- */
let NODES=[],RABBITS=[];
function makeNodes(){NODES=[];RABBITS=[];const R0=mulberry(505);const pick=(rmin,rmax,n,kind,extra)=>{let tries=0;while(n>0&&tries<800){tries++;const a=R0()*6.28,r=rmin+R0()*(rmax-rmin);const x=V0.x+Math.sin(a)*r,z=V0.z+Math.cos(a)*r;
  if(roadDist(x,z)<3||Math.abs(x-riverX(z))<8||!free(x,z,1.6))continue;if(x>ORCH.x0-2&&x<ORCH.x1+2&&z>ORCH.z0-2&&z<ORCH.z1+2)continue;if(x>FIELD.x0-2&&x<FIELD.x1+2&&z>FIELD.z0-2&&z<FIELD.z1+2)continue;if(PROD.some(b=>Math.hypot(x-b.plot.x,z-b.plot.z)<5))continue;
  NODES.push(Object.assign({kind,x,z,hp:0,shake:0,fall:0,i:NODES.length},extra||{}));addCol(x,z,kind==='tree'?.5:.6);n--;}};
 pick(25,46,16,'tree');pick(24,44,9,'berry');
 for(let i=0;i<7;i++){let x,z,t=0;do{const a=R0()*6.28,r=28+R0()*20;x=V0.x+Math.sin(a)*r;z=V0.z+Math.cos(a)*r;t++;}while((Math.abs(x-riverX(z))<8||!free(x,z,1))&&t<50);RABBITS.push({x,z,hx:x,hz:z,face:R0()*6,state:'idle',t:R0()*3,walk:0,moving:false,dead:0});}}
const nodeDown=n=>(G.nodes[n.i]||0)>absNow();
function updateNodes(dt){for(const n of NODES){n.shake=Math.max(0,n.shake-dt*4);if(n.fall>0)n.fall=Math.min(1.2,n.fall+dt*1.6);if(n.fall>=1.2&&!nodeDown(n))n.fall=0;}
 for(const r of RABBITS){if(r.dead){r.dead-=dt/DAY_LEN;if(r.dead<=0){r.dead=0;r.x=r.hx;r.z=r.hz;}continue;}const d=Math.hypot(P.x-r.x,P.z-r.z);
  if(d<6&&r.state!=='flee'){r.state='flee';r.t=rnd(1.2,2.2);}
  r.t-=dt;if(r.state==='flee'){const a=Math.atan2(r.x-P.x,r.z-P.z)+Math.sin(TIME*3+r.hx)*.5;r.face=turnTo(r.face,a,dt*8);moveEnt(r,Math.sin(r.face)*4.2,Math.cos(r.face)*4.2,dt,.3);r.moving=true;r.walk+=dt*16;if(r.t<=0){r.state='idle';r.t=rnd(1,2.5);}}
  else{r.moving=false;if(r.t<=0){r.state='hop';r.t=rnd(.6,1.2);r.face=Math.atan2(r.hx-r.x,r.hz-r.z)+rnd(-1.5,1.5);}}
  if(r.state==='hop'){moveEnt(r,Math.sin(r.face)*1.6,Math.cos(r.face)*1.6,dt,.3);r.moving=true;r.walk+=dt*10;if(r.t<=0){r.state='idle';r.t=rnd(1,3);}}}}
function gatherHit(){const range=P.mounted?3.2:2.4;let hit=false;
 for(const n of NODES){if(nodeDown(n)||n.kind!=='tree')continue;const dx=n.x-P.x,dz=n.z-P.z,d=Math.hypot(dx,dz);if(d>range)continue;n.hp++;n.shake=1;SFX.chop();burst(n.x,H(n.x,n.z)+1.2,n.z,6,[.75,.55,.3],3,false,.08);hit=true;
  if(n.hp>=3){n.hp=0;n.fall=.01;n.fallDir=Math.atan2(dx,dz);G.nodes[n.i]=absNow()+1;gain('wood',8,n.x,n.z,H(n.x,n.z)+2.5);G.st.chop=(G.st.chop||0)+1;SFX.slam();}break;}
 for(const n of NODES){if(nodeDown(n)||n.kind!=='berry')continue;const d=Math.hypot(n.x-P.x,n.z-P.z);if(d>range)continue;G.nodes[n.i]=absNow()+1;gain('food',6,n.x,n.z,H(n.x,n.z)+1.4);G.st.berry=(G.st.berry||0)+1;burst(n.x,H(n.x,n.z)+.6,n.z,8,[.4,.25,.7],3,true,.07);hit=true;break;}
 for(const r of RABBITS){if(r.dead)continue;const d=Math.hypot(r.x-P.x,r.z-P.z);if(d>range+.3)continue;r.dead=.5;gain('food',10,r.x,r.z,H(r.x,r.z)+1.2);G.st.hunt=(G.st.hunt||0)+1;SFX.yelp();burst(r.x,H(r.x,r.z)+.4,r.z,8,[.95,.95,.95],3,false,.08);hit=true;break;}
 return hit;}
/* ---------- tax collector ---------- */
const COL={x:0,z:0,face:0,walk:0,moving:false,tgt:-1,inside:true,t:0};
function hireCollector(){if(G.collector)return;if(G.coins<60){toast('💰 بدّك 60 لتوظّف جابي',1.6);return;}if(pop()<3){toast('بدّك 3 عيل بالضيعة أوّل',1.6);return;}G.coins-=60;G.collector=true;COL.inside=true;SFX.horn();toast('🧾 وظّفت جابي ضرايب! بيلمّ عنّك من البيوت',2.4);saveGame();renderCouncil();}
function updateCollector(dt){if(!G.collector){COL.inside=true;return;}const night=NIGHT>.6;const me=V0.houses[0].door;
 if(night){if(!COL.inside){if(walkTo(Object.assign(COL,{det:COL.det||0,stuck:COL.stuck||0}),me.x,me.z,2.2,dt,true))COL.inside=true;}return;}
 if(COL.inside){COL.inside=false;COL.x=me.x;COL.z=me.z;COL.tgt=-1;}
 if(COL.tgt<0||(G.hstock[COL.tgt]||0)<1){let best=-1,bv=1.5;G.houses.forEach((h,i)=>{if((G.hstock[i]||0)>bv){bv=G.hstock[i];best=i;}});COL.tgt=best;}
 if(COL.tgt>=0){const d=V0.houses[COL.tgt].door;COL.det=COL.det||0;COL.stuck=COL.stuck||0;if(walkTo(COL,d.x,d.z,2.4,dt,true)){const n=Math.floor(G.hstock[COL.tgt]);if(n>0){G.coins+=n;G.hstock[COL.tgt]-=n;addText(d.x,H(d.x,d.z)+2.4,d.z,`+${n} 💰`,'gain');}COL.tgt=-1;}}else COL.moving=false;}
/* ---------- quests ---------- */
const QUESTS=[
 {t:'اقطع ٣ شجرات',d:'روح عالشجر يلّي عليه 🪓 حوالين الضيعة، واضربو بـ⚔️ تلات مرّات.',stat:'chop',goal:3,rw:{food:10},tgt:()=>nearNode('tree')},
 {t:'جيب أكل: توت أو أرنب',d:'كبس ⚔️ حدّ شجيرة التوت 🫐، أو الحق أرنب واضربو.',stat:['berry','hunt'],goal:2,rw:{wood:6},tgt:()=>nearNode('berry')},
 {t:'صلّح أوّل بيت',d:'روح عبيت مهجور 🏚️ بالضيعة، وكبس 🔨 لتصلّحو بـ٢٠ 🪵.',check:()=>G.houses.some(h=>h!=='ruin'&&h!=='me'),rw:{coins:15},tgt:()=>nearRuin()},
 {t:'استقبل أوّل عيلة',d:'العيلة بتجي لحالها إذا في بيت مصلّح وفي أكل بالضيعة (٨ 🍖 عالأقل).',check:()=>pop()>=1,rw:{food:20},tgt:()=>null},
 {t:'عمّر المزرعة',d:'روح عالحقل الجنوبي وكبس 🔨. العيلة بتشتغل فيها وبتنتج أكل.',check:()=>lvl('farm')>=1,rw:{wood:15},tgt:()=>PBY.farm.plot},
 {t:'لمّ الضرايب من البيوت',d:'العيل بيدفعوا ضريبة. لمّا يطلع 💰 فوق البيت، مرّق حدّو أو كبس عالفقّاعة.',stat:'tax',goal:3,rw:{food:20},tgt:()=>nearTaxHouse()},
 {t:'صلّح تلات بيوت',d:'كل بيت مصلّح = عيلة جديدة = شغل وضرايب أكتر.',check:()=>G.houses.filter(h=>h!=='ruin'&&h!=='me').length>=3,rw:{coins:30},tgt:()=>nearRuin()},
 {t:'عمّر المنشرة',d:'المنشرة بتجيب حطب كل يوم، فبتوقّف تقطع بإيدك.',check:()=>lvl('saw')>=1,rw:{food:30},tgt:()=>PBY.saw.plot},
 {t:'عمّر كوخ الصيّاد',d:'كل ما كترت العيل، كتر الأكل يلّي بدّك ياه.',check:()=>lvl('hunter')>=1,rw:{coins:30},tgt:()=>PBY.hunter.plot},
 {t:'وظّف جابي ضرايب',d:'من 🏛️ المجلس. بيدور عالبيوت وبيلمّ الضرايب عنّك (60 💰 ومعاش 6 باليوم).',check:()=>!!G.collector,rw:{wood:30},tgt:()=>null},
 {t:'وصّل الضيعة لخمس عيل',d:'صلّح بيوت، خلّي في أكل، وخلّي الناس مبسوطين.',check:()=>pop()>=5,rw:{coins:60},tgt:()=>nearRuin()}];
function nearNode(k){let b=null,bd=1e9;for(const n of NODES){if(n.kind!==k||nodeDown(n))continue;const d=Math.hypot(n.x-P.x,n.z-P.z);if(d<bd){bd=d;b=n;}}return b;}
function nearRuin(){let b=null,bd=1e9;V0.houses.forEach((h,i)=>{if(G.houses[i]!=='ruin')return;const d=Math.hypot(h.door.x-P.x,h.door.z-P.z);if(d<bd){bd=d;b=h.door;}});return b;}
function nearTaxHouse(){let b=null,bd=1e9;V0.houses.forEach((h,i)=>{if((G.hstock[i]||0)<1)return;const d=Math.hypot(h.door.x-P.x,h.door.z-P.z);if(d<bd){bd=d;b=h.door;}});return b;}
function statVal(s){return Array.isArray(s)?s.reduce((a,k)=>a+(G.st[k]||0),0):(G.st[s]||0);}
function questProg(q){if(q.check)return q.check()?1:0;return Math.min(q.goal,statVal(q.stat)-(G.qBase[G.q]||0));}
function updateQuests(){const q=QUESTS[G.q];if(!q)return;if(G.qBase[G.q]===undefined)G.qBase[G.q]=q.stat?statVal(q.stat):0;
 const done=q.check?q.check():questProg(q)>=q.goal;if(!done)return;
 for(const k in q.rw){if(k==='coins')G.coins+=q.rw[k];else G.res[k]=Math.min(cap(),G.res[k]+q.rw[k]);}SFX.found();vib(40);
 toast(`✅ ${q.t}<br><span style="font-size:16px">جايزة: ${costTxt(q.rw)}</span>`,2.8);G.q++;saveGame();
 if(G.q>=QUESTS.length)setTimeout(()=>{if(STATE==='play')queueCards([{av:'🎉',name:'خلص الفصل الأوّل',text:'الضيعة رجعت عايشة: عيل، ومزرعة، ومنشرة، وضرايب. بس الضو بالليل جاب انتباه الضباع… والجيران بدّن يتعرّفوا عليك. (الفصل التاني بالنسخة 0.06)'}]);},1500);}
function questTarget(){const q=QUESTS[G.q];return q?q.tgt():null;}
/* ---------- drawing ---------- */
function drawHouse(P,full,occ,i){if(!full){box(P,-1.2,.6,0,.3,1.2+.4*(i%2),3.0,C.cream);box(P,0,.45,-1.45,2.2,.9,.3,C.cream);box(P,1.6,.35,.6,.3,.7,1.6,mix3(C.cream,[.5,.45,.4],.3));
  for(let k=0;k<4;k++)slo(P,-.8+k*.6,.15,.4+(k%2)*.6,.35,.18,.3,C.stone2);draw(BOX,M(P,T(.3,.6,.2),Rz(.5),Sc(2.2,.1,.2)),C.wood2);return;}
 box(P,0,.13,0,3.9,.26,3.3,C.stone2);box(P,0,1.25,0,3.6,2.2,3.0,C.cream);for(const s of[-1,1])draw(BOX,M(P,T(s*.95,2.95,0),Rz(-s*.62),Sc(2.45,.16,3.5)),C.roof);
 for(const sz of[-1,1])draw(BOX,M(P,T(0,2.36,sz*1.46),Rz(Math.PI/4),Sc(1.72,1.72,.07)),C.cream);box(P,0,.9,1.53,.85,1.6,.08,C.wood2);
 const gb=occ?lerp(.42,1.2,sstep(.15,.7,NIGHT)):.25;for(const sx of[-1,1])box(P,sx*1.05,1.45,1.53,.62,.62,.06,[gb,gb*.82,gb*.45],occ?2:0);box(P,.95,3.4,-.7,.4,1.0,.4,C.stone2);}
function drawEconomy(vis){
 V0.houses.forEach((h,i)=>{if(!vis(h.x,h.z))return;const y=H(h.x,h.z);const st=G.houses[i];drawHouse(M(T(h.x,y,h.z),Ry(h.a+Math.PI)),st!=='ruin',st!=='ruin'&&st!=='empty',i);});
 for(const b of PROD){const L=lvl(b.id);const bld=G.build&&G.build.id===b.id;if(!vis(b.plot.x,b.plot.z))continue;const y=H(b.plot.x,b.plot.z);const P0=M(T(b.plot.x,y,b.plot.z),Ry(b.plot.rot));
  if(!L&&!bld){if(!b.field){for(const sx of[-1.3,1.3])for(const sz of[-1.1,1.1])cyl(P0,sx,.3,sz,.06,.6,C.wood2);}continue;}
  if(bld&&!L&&!b.field){const p=buildProgress();for(const sx of[-1.4,1.4])for(const sz of[-1.2,1.2])cyl(P0,sx,1.4,sz,.07,2.8,C.wood2);box(P0,0,p*1.1,0,2.6,p*2.2,2.2,C.cream);continue;}
  if(b.id==='saw'){box(P0,0,1,0,2.6,2,2.2,[.6,.42,.26]);for(const s of[-1,1])draw(BOX,M(P0,T(s*.7,2.35,0),Rz(-s*.65),Sc(1.75,.12,2.5)),[.45,.28,.15]);for(let k=0;k<4+L;k++)draw(CYL,M(P0,T(-1.9,.2+(k%3)*.3,-.8+k*.35),Rx(Math.PI/2),Sc(.17,1.4,.17)),C.log);
   box(P0,1.9,.55,.8,1.6,.12,.7,C.wood);draw(CYL,M(P0,T(1.9,.85,.8),Rx(Math.PI/2),Rz(TIME*6),Sc(.4,.04,.4)),C.steel,0,.9);box(P0,0,.75,1.12,.7,1.4,.06,C.wood2);}
  else if(b.id==='hunter'){box(P0,0,1,0,2.6,2,2.2,[.55,.38,.24]);for(const s of[-1,1])draw(BOX,M(P0,T(s*.7,2.35,0),Rz(-s*.65),Sc(1.75,.12,2.5)),[.38,.3,.2]);box(P0,0,.75,1.12,.7,1.4,.06,C.wood2);
   for(const sx of[1.8,3.0])cyl(P0,sx,.9,.5,.06,1.8,C.wood2);box(P0,2.4,1.7,.5,1.4,.06,.06,C.wood2);for(let k=0;k<1+L;k++)slo(P0,2.0+k*.4,1.4,.5,.12,.25,.08,[.7,.18,.15]);}
  else if(b.field){for(let k=0;k<L;k++){const fx=FIELD.x1+1.5+k*1.2;slo(T(fx,H(fx,FIELD.z0+5),FIELD.z0+5),0,.55,0,.45,.55,.45,C.straw);}cyl(P0,0,.9,0,.08,1.8,C.wood2);box(P0,0,1.5,0,1.0,.5,.08,C.wood);}
  if(bld&&L){for(const sx of[-1.5,1.5])cyl(P0,sx,1.6,1.3,.06,3.2,C.wood2);}}
 for(const n of NODES){if(!vis(n.x,n.z,60))continue;const y=H(n.x,n.z);const down=nodeDown(n);
  if(n.kind==='tree'){if(down&&n.fall===0){cyl(T(n.x,y,n.z),0,.15,0,.22,.3,C.log);slo(T(n.x,y,n.z),0,.32,0,.2,.04,.2,C.logEnd);continue;}
   let P0=T(n.x,y,n.z);if(n.shake>0)P0=M(P0,Rz(Math.sin(TIME*40)*.05*n.shake));if(n.fall>0)P0=M(P0,Ry(n.fallDir),Rx(Math.min(1.5,n.fall*n.fall*1.4)));
   cyl(P0,0,.6,0,.2,1.2,C.wood2);draw(CONE,M(P0,T(0,1.6,0),Sc(1.05,1.5,1.05)),[.2,.46,.32]);draw(CONE,M(P0,T(0,2.4,0),Sc(.8,1.3,.8)),[.25,.52,.36]);draw(CONE,M(P0,T(0,3.1,0),Sc(.55,1.0,.55)),[.3,.58,.4]);
   if(n.fall>=1.2){}}
  else{const P0=T(n.x,y,n.z);sph(P0,0,.45,0,.65,.5,.65,[.25,.5,.22],.1);if(!down)for(let k=0;k<7;k++){const a=k*.9;slo(P0,Math.sin(a)*.55,.5+(k%3)*.15,Math.cos(a)*.55,.09,.09,.09,[.35,.2,.65],.4);}}}
 for(const r of RABBITS){if(r.dead||!vis(r.x,r.z,50))continue;const y=H(r.x,r.z)+(r.moving?Math.abs(Math.sin(r.walk))*.18:0);const P0=M(T(r.x,y,r.z),Ry(r.face));sph(P0,0,.22,0,.16,.15,.24,[.78,.7,.6],.1);sph(P0,0,.36,.18,.11,.1,.12,[.78,.7,.6]);
  for(const s of[-1,1])draw(SLO,M(P0,T(s*.05,.5,.14),Rx(-.3),Sc(.03,.12,.02)),[.8,.7,.62]);slo(P0,0,.26,-.24,.06,.06,.06,C.white);blob(r.x,H(r.x,r.z),r.z,.2,.28);}
 if(G.collector&&!COL.inside&&vis(COL.x,COL.z)){const y=groundY(COL.x,COL.z);veggieModel(M(T(COL.x,y,COL.z),Ry(COL.face),Sc(.85,.85,.85)),{kind:'potato',hat:[.2,.2,.25],moving:COL.moving,walk:COL.walk,t:TIME,carry:true,load:'wool'});blob(COL.x,y,COL.z,.35);}
 const qt=questTarget();if(qt&&Math.hypot(qt.x-P.x,qt.z-P.z)>4){const y=H(qt.x,qt.z)+4.2+Math.sin(TIME*4)*.3;draw(CONE,M(T(qt.x,y,qt.z),Rx(Math.PI),Ry(TIME*2),Sc(.45,.9,.45)),[1,.85,.2],2);}}
function ecoLabels(label,vis){if(STATE==='menu')return;
 for(const b of PROD){const n=Math.floor(G.stock[b.id]||0);if(n>=1&&vis(b.plot.x,b.plot.z))label(b.plot.x,H(b.plot.x,b.plot.z)+(b.field?2.2:3.4),b.plot.z,`<span class="bubc" data-k="b:${b.id}">${RES_IC[b.res]} ${n}</span>`,'bubw');
  else if(G.build&&G.build.id===b.id&&vis(b.plot.x,b.plot.z))label(b.plot.x,H(b.plot.x,b.plot.z)+3.4,b.plot.z,`🔨 ${Math.round(buildProgress()*100)}%`,'nm');
  else if(!lvl(b.id)&&Math.hypot(P.x-b.plot.x,P.z-b.plot.z)<22)label(b.plot.x,H(b.plot.x,b.plot.z)+2,b.plot.z,`🔨 ${b.name}`,'nm');}
 V0.houses.forEach((h,i)=>{const n=Math.floor(G.hstock[i]||0);if(n>=1&&vis(h.x,h.z))label(h.door.x,H(h.x,h.z)+3.9,h.door.z,`<span class="bubc" data-k="h:${i}">💰 ${n}</span>`,'bubw');
  else if(G.houses[i]==='ruin'&&Math.hypot(P.x-h.x,P.z-h.z)<16)label(h.door.x,H(h.x,h.z)+2.2,h.door.z,'🏚️','nm');});
 for(const n of NODES){if(nodeDown(n)||Math.hypot(P.x-n.x,P.z-n.z)>14)continue;label(n.x,H(n.x,n.z)+(n.kind==='tree'?3.9:1.5),n.z,n.kind==='tree'?'🪓':'🫐','nm');}}
document.getElementById('labels').addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.bubc');if(!t||STATE!=='play')return;e.stopPropagation();const k=t.dataset.k;if(k[0]==='b')collectBuilding(k.slice(2));else collectHouse(+k.slice(2));},true);
/* ---------- council ---------- */
let councilTab='state';
function openCouncil(){if(STATE!=='play')return;joyEnd();STATE='council';show('council');renderCouncil();SFX.click();}
function closeCouncil(){STATE='play';show(null);SFX.click();}
function renderCouncil(){if(STATE!=='council')return;const el=$('cBody');document.querySelectorAll('.ctab').forEach(t=>t.classList.toggle('on',t.dataset.tab===councilTab));const d=dayNumbers();const w=workers();
 if(councilTab==='state'){const row=(ic,name,have,net,capv)=>`<div class="crow"><span>${ic} ${name}</span><b>${fmt(have)}${capv?` <small>/${capv}</small>`:''}</b><span class="${net<0?'neg':net>0?'pos':''}">${net>0?'+':''}${Math.round(net)} باليوم</span></div>`;
  const ruins=G.houses.filter(h=>h==='ruin').length,empty=G.houses.filter(h=>h==='empty').length;
  const warn=[];if(d.net.food<0&&G.res.food/-d.net.food<4)warn.push({l:2,t:`🍖 الأكل بيكفي ${Math.max(0,Math.floor(G.res.food/-d.net.food))} يوم بس`});if(w.idle>0)warn.push({l:1,t:`👪 في ${w.idle} عيلة بلا شغل — عمّر بناية`});
  if(G.happy<40)warn.push({l:2,t:'😠 الناس زعلانين — وطّي الضرايب أو جيب أكل'});if(G.tax===2&&G.taxStreak>0)warn.push({l:1,t:`🪙 الضرايب تقيلة من ${G.taxStreak} ${G.taxStreak===1?'يوم':'أيام'} — الزعل عم يكبر`});
  if(empty&&G.res.food<8)warn.push({l:1,t:'🏡 في بيت فاضي، بس العيل ما بتجي إذا ما في ٨ 🍖'});
  el.innerHTML=`<div class="csec">الموارد</div>${row('🍖','أكل',G.res.food,d.net.food,cap())}${row('🪵','حطب',G.res.wood,d.net.wood,cap())}${row('🪨','صخر',G.res.stone,0,cap())}${row('💰','مصاري',G.coins,d.net.coins)}
  <div class="csec">الضيعة</div><div class="crow"><span>👪 العيل</span><b>${pop()}</b><span>🏚️ ${ruins} خربان · 🏡 ${empty} فاضي</span></div>
  <div class="crow"><span>${G.happy>=70?'😊':G.happy>=40?'😐':'😠'} الرضا</span><b>${Math.round(G.happy)}%</b><span>${G.happy<35?'العيل ما بتجي':''}</span></div>
  <div class="crow"><span>🪙 الضرايب</span><span class="taxb">${TAXES.map((t,i)=>`<button class="btn small ${i===G.tax?'green':'gray'}" data-tax="${i}">${t.n}</button>`).join('')}</span></div>
  <div class="cnote">كل عيلة بتدفع ${taxPerFamily()} 💰 باليوم. الضرايب التقيلة بتزعّل الناس كل ساعة، وكل ما طوّلت أكتر بيزعلوا أسرع.</div>
  <div class="csec">⚠️ انتبه</div>${warn.length?warn.map(x=>`<div class="cwarn l${x.l}">${x.t}</div>`).join(''):'<div class="cwarn l0">✅ كل شي ماشي منيح</div>'}`;
  el.querySelectorAll('[data-tax]').forEach(b=>b.onclick=()=>{G.tax=+b.dataset.tax;SFX.click();saveGame();renderCouncil();});}
 else{let h='<div class="cnote">البنا بيصير من الأرض: روح عالمحل وكبس 🔨. هون بتشوف كل شي.</div><div class="csec">الإنتاج</div>';
  for(const b of PROD){const L=lvl(b.id);const wk=w[b.id];h+=`<div class="cb ${L?'done':''}"><div class="cbi">${b.icon}</div><div class="cbt"><b>${b.name} ${L?'· مستوى '+L:''}</b><small>${L?(wk?`👤 ${wk} · ${b.out[L-1]} ${RES_IC[b.res]} باليوم`:'⚠️ ما في حدا يشتغل'):'ما انعمّرت بعد'}</small><small>${L<3?(L?'التطوير: ':'العمار: ')+costTxt(b.cost[L]):'أعلى مستوى'}</small></div>${G.build&&G.build.id===b.id?`<span class="cdone">🔨 ${Math.round(buildProgress()*100)}%</span>`:''}</div>`;}
  h+='<div class="csec">التوظيف</div>'+`<div class="cb ${G.collector?'done':''}"><div class="cbi">🧾</div><div class="cbt"><b>جابي ضرايب</b><small>بيلمّ الضرايب من البيوت عنّك · معاش 6 💰 باليوم</small><small>60 💰 · بدّو 3 عيل</small></div>${G.collector?'<span class="cdone">✅ موظّف</span>':`<button class="btn small ${G.coins>=60&&pop()>=3?'green':'gray'}" id="hireCol">وظّف</button>`}</div>`;
  h+='<div class="csec">لبعدين</div>'+LOCKED.map(b=>`<div class="cb locked"><div class="cbi">${b.icon}</div><div class="cbt"><b>${b.name}</b><small>${b.why}</small></div><span class="clock">🔒</span></div>`).join('');
  el.innerHTML=h;const hc=$('hireCol');if(hc)hc.onclick=()=>hireCollector();}}
