'use strict';

/* ====================== CHARACTER MODELS ====================== */
function carrotModel(P0,o){
 const t=o.t||0;const sw=o.moving?Math.sin(o.walk):0;const bob=o.moving&&!o.seated?Math.abs(Math.cos(o.walk))*.05:0;const Rm=M(P0,T(0,bob,0));
 if(o.seated){for(const s of[-1,1]){caps(Rm,[s*.1,.42,0],[s*.38,.3,.14],.06,C.orange2,.1);caps(Rm,[s*.38,.3,.14],[s*.42,-.05,.04],.055,C.orange2,.1);slo(Rm,s*.42,-.09,.08,.08,.06,.14,C.boot,.3);}}
 else for(const s of[-1,1]){const a=s*sw;caps(Rm,[s*.09,.42,0],[s*.1,.14,Math.sin(a)*.14],.055,C.orange2,.1);slo(Rm,s*.1,.07,.05+Math.sin(a)*.14,.08,.055,.13,C.boot,.3);}
 const body=C.orange;draw(CDOWN,M(Rm,T(0,.82,0),Sc(.3,.78,.3)),body,0,.25);sph(Rm,0,1.2,0,.3,.17,.3,body,.25);
 for(const[y,r_]of[[.62,.165],[.8,.21]])cyl(Rm,0,y,0,r_+.012,.018,C.orange2,0,.1);
 if(o.hat){draw(SLO,M(Rm,T(0,1.27,0),Sc(.33,.22,.33)),o.hat,0,.1);cyl(Rm,0,1.22,0,.42,.03,o.hat,0,.1);}
 else if(o.helmet){sph(Rm,0,1.25,0,.335,.24,.335,C.steel,.9);cyl(Rm,0,1.17,0,.345,.05,mix3(C.steel,[.3,.3,.35],.4),0,.6);box(Rm,0,1.13,.32,.045,.2,.04,C.steel,0,.9);draw(CONE,M(Rm,T(0,1.55,-.05),Rx(-.3),Sc(.07,.3,.12)),o.plume||C.red,0,.1);}
 else{const lw=Math.sin(t*3)*.08;for(const[a,c]of[[-.45,C.leaf],[0,C.leaf2],[.45,C.leaf]])draw(SLO,M(Rm,T(0,1.38,0),Rz(a+lw),T(0,.17,0),Sc(.07,.22,.05)),c,0,.2);}
 if(o.scarf){cyl(Rm,0,.98,0,.27,.09,o.scarf,0,.1);caps(Rm,[.12,.96,.22],[.16,.7,.27],.05,o.scarf);}
 const bl=(t%3.3<.12)?.15:1;
 for(const s of[-1,1]){const E=M(Rm,T(s*.11,1.04,.215),Sc(1,bl,1));slo(E,0,0,0,.085,.095,.06,C.white,.6);slo(E,0,-.005,.05,.045,.052,.03,C.black,.8);slo(E,-.015,.018,.075,.013,.015,.008,C.white,0,2);if(o.female)box(Rm,s*.17,1.14,.25,.07,.015,.015,C.black);}
 if(!o.female&&!o.hat)for(const s of[-1,1])caps(Rm,[s*.04,1.16,.24],[s*.17,1.17,.2],.022,[.35,.12,.02],.1);
 sph(Rm,0,.88,.245,.06,o.female?.022:.016,.02,o.female?C.pink:[.35,.05,.05],.3);
 if(o.bandana){cyl(Rm,0,1.15,0,.31,.08,C.red,0,.2);slo(Rm,0,1.14,-.31,.07,.06,.05,C.red);caps(Rm,[0,1.12,-.33],[.07,.97,-.4],.03,C.red);caps(Rm,[0,1.12,-.33],[-.08,.99,-.41],.03,C.red);}
 if(o.female&&!o.hat){draw(SLO,M(Rm,T(-.2,1.33,.05),Rz(.6),Sc(.11,.07,.05)),C.pink,0,.4);draw(SLO,M(Rm,T(-.08,1.36,.05),Rz(-.6),Sc(.11,.07,.05)),C.pink,0,.4);slo(Rm,-.14,1.345,.06,.045,.045,.045,[.9,.2,.45]);}
 if(o.female)for(const s of[-1,1])slo(Rm,s*.17,.93,.2,.05,.035,.02,[1,.55,.55],.1);
 if(o.swordHand){const sh=[.25,.88,0];const p=o.swing>0?1-o.swing:1;const a=o.swing>0?lerp(2.7,.45,sstep(0,1,p*1.6)):1.05;const hand=[.33,.88-Math.cos(a)*.4,Math.sin(a)*.4];
  caps(Rm,sh,hand,.045,C.orange2,.1);slo(Rm,hand[0],hand[1],hand[2],.075,.075,.075,C.orange,.2);const sa=a+1.2;const tip=[hand[0]+.04,hand[1]-Math.cos(sa)*.8,hand[2]+Math.sin(sa)*.8];
  const[R_,Ln]=alignY(hand,tip);draw(BOX,M(Rm,R_,T(0,0,0),Sc(.055,Ln,.022)),C.steel,0,.95);const g=M(Rm,T(hand[0],hand[1],hand[2]));const[R2,]=alignY([0,0,0],[0,-Math.cos(sa),Math.sin(sa)]);R2[12]=R2[13]=R2[14]=0;draw(BOX,M(g,R2,Sc(.2,.035,.07)),C.gold,0,.6);
  if(o.swing>0&&p<.7){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);gl.uniform1f(U.uA,.35*(1-p/.7));for(let i=1;i<4;i++){const aa=a+i*.28;const tp=[hand[0]+.04,.88-Math.cos(aa)*.4-Math.cos(aa+1.2)*.8,Math.sin(aa)*.4+Math.sin(aa+1.2)*.8];slo(Rm,tp[0],tp[1],tp[2],.09,.09,.09,[1,.95,.8],0,6);}gl.depthMask(true);gl.disable(gl.BLEND);}}
 if(o.shield){const S=M(Rm,T(-.3,.74,.3),Ry(-.25));box(S,0,0,0,.46,.56,.06,o.shield,0,.2);box(S,0,0,-.01,.52,.62,.04,C.gold,0,.6);slo(S,0,.02,.04,.1,.1,.04,C.gold,.8);caps(Rm,[-.25,.88,0],[-.28,.72,.24],.045,C.orange2,.1);}
 for(const s of[-1,1]){if(s===1&&o.swordHand)continue;if(s===-1&&o.shield)continue;const sh=[s*.25,.88,0];let hand;
  if(o.reins)hand=[s*.13,.8,.36];else if(o.wave&&s===1)hand=[.42,1.35+Math.sin(t*12)*.06,.05];
  else if(o.carry)hand=[s*.2,.98,-.15];else hand=[s*.36,.6+(o.moving?Math.sin(o.walk+(s>0?Math.PI:0))*.05:0),Math.sin(-s*sw)*.12];
  caps(Rm,sh,hand,.045,C.orange2,.1);slo(Rm,hand[0],hand[1],hand[2],.075,.075,.075,C.orange,.2);}
 if(o.cape){let Pc=M(Rm,T(0,1.02,-.29));const sp=o.capeSp||0;for(let i=0;i<4;i++){const a=(i===0?.16:.02)+sp*.3+Math.sin(t*(6+sp*6)-i*1.3)*(.03+sp*.09);Pc=M(Pc,Rx(a));box(Pc,0,-.12,0,.52-i*.03,.25,.035,o.cape,0,.12);Pc=M(Pc,T(0,-.23,0));}
  for(const s of[-1,1])slo(Rm,s*.2,1.0,-.24,.06,.06,.06,C.gold,.6);}
 if(o.sword&&!o.swordHand){const S=M(Rm,T(-.31,.58,0),Rx(o.seated?-1.1:.25));box(S,0,-.28,0,.045,.5,.02,C.steel,0,.9);box(S,0,0,0,.18,.035,.06,C.gold,0,.6);box(S,0,.09,0,.04,.15,.04,C.wood2);slo(S,0,.18,0,.035,.035,.035,C.gold,.6);}
 if(o.load)loadModel(M(Rm,T(0,.95,-.36)),o.load);
}
function loadModel(B,kind){
 if(kind==='wood'){for(let i=0;i<4;i++)draw(CYL,M(B,T(0,i*.15,0),Rz(Math.PI/2),Sc(.075,.55,.075)),C.log,0,.1);}
 else if(kind==='stone'){for(let i=0;i<4;i++)slo(B,(i%2-.5)*.2,i*.12,0,.17,.13,.15,C.stone,.2);}
 else if(kind==='wool'){for(let i=0;i<4;i++)slo(B,(i%2-.5)*.2,i*.13,0,.18,.15,.16,[.97,.96,.93],.05);}}
function veggieModel(P0,o){
 const sw=o.moving?Math.sin(o.walk):0;const bob=o.moving?Math.abs(Math.cos(o.walk))*.05:0;const Rm=M(P0,T(0,bob,0));const t=o.t||0;const k=o.kind;
 for(const s of[-1,1]){const a=s*sw;caps(Rm,[s*.12,.34,0],[s*.13,.12,Math.sin(a)*.13],.05,[.35,.25,.2],.1);slo(Rm,s*.13,.07,.04+Math.sin(a)*.13,.085,.055,.13,C.boot,.3);}
 const col=k==='potato'?C.potato:k==='tomato'?C.tomato:k==='onion'?C.onion:k==='zuc'?C.zuc:C.cuke;
 let topY=1.25,eyeY=.88,fz=.3;
 if(k==='potato'){sph(Rm,0,.72,0,.4,.45,.36,col,.15);for(const[x,y,z]of[[.2,.9,.27],[-.25,.6,.25],[.1,.5,.32]])slo(Rm,x,y,z,.04,.04,.02,C.potato2,.1);topY=1.15;eyeY=.85;fz=.33;}
 else if(k==='tomato'){sph(Rm,0,.75,0,.42,.38,.42,col,.6);for(let i=0;i<5;i++)draw(SLO,M(Rm,T(0,1.12,0),Ry(i*1.256),Rz(1.1),T(0,.12,0),Sc(.04,.13,.03)),C.leaf2);topY=1.15;eyeY=.85;fz=.38;}
 else if(k==='onion'){sph(Rm,0,.7,0,.4,.42,.4,col,.5);cone(Rm,0,1.18,0,.12,.3,col);for(const a of[-.3,.3])draw(SLO,M(Rm,T(0,1.32,0),Rz(a),T(0,.15,0),Sc(.04,.2,.04)),C.leaf);topY=1.2;eyeY=.85;fz=.36;}
 else{caps(Rm,[0,.45,0],[0,1.05,0],.27,col,.4);for(const[x,y]of[[.12,.6],[-.1,.85],[.05,.95],[-.14,.55]])slo(Rm,x,y,.25,.03,.06,.02,mix3(col,[.85,.95,.7],.6),0,2);slo(Rm,0,1.33,0,.08,.06,.08,[.45,.35,.2]);eyeY=.92;fz=.25;topY=1.32;}
 if(o.hat){draw(SLO,M(Rm,T(0,topY,0),Sc(.3,.16,.3)),o.hat,0,.1);cyl(Rm,0,topY-.04,0,.44,.025,o.hat,0,.1);}
 if(o.scarf)cyl(Rm,0,eyeY-.28,0,k==='zuc'||k==='cuke'?.29:.36,.08,o.scarf,0,.1);
 const bl=(t%3.7<.12)?.15:1;for(const s of[-1,1]){const E=M(Rm,T(s*.12,eyeY,fz),Sc(1,bl,1));slo(E,0,0,0,.08,.09,.05,C.white,.6);slo(E,0,-.005,.045,.042,.05,.03,C.black,.8);}
 if(k==='potato'&&!o.female)for(const s of[-1,1])draw(SLO,M(Rm,T(s*.08,eyeY-.13,fz+.04),Rz(s*.3),Sc(.1,.035,.04)),[.25,.15,.08]);
 else sph(Rm,0,eyeY-.15,fz+.02,.05,.016,.02,[.35,.05,.05],.3);
 for(const s of[-1,1]){const hand=o.wave&&s===1?[.5,1.2+Math.sin(t*12)*.06,.05]:o.carry?[s*.22,.98,-.18]:[s*.48,.55+(o.moving?Math.sin(o.walk+(s>0?Math.PI:0))*.05:0),0];caps(Rm,[s*.33,.75,0],hand,.04,[.35,.25,.2],.1);slo(Rm,hand[0],hand[1],hand[2],.07,.07,.07,col,.2);}
 if(o.load)loadModel(M(Rm,T(0,.95,-.42)),o.load);}
function mushModel(P0,o){
 const sw=o.moving?Math.sin(o.walk):0;const bob=o.moving?Math.abs(Math.cos(o.walk))*.05:0;const Rm=M(P0,T(0,bob,0));const t=o.t||0;
 for(const s of[-1,1]){const a=s*sw;caps(Rm,[s*.11,.3,0],[s*.12,.11,Math.sin(a)*.13],.05,[.85,.78,.66],.1);slo(Rm,s*.12,.07,.04+Math.sin(a)*.13,.08,.055,.12,C.boot,.3);}
 cyl(Rm,0,.62,0,.25,.62,C.stem,0,.15);slo(Rm,0,.33,0,.26,.1,.26,C.stem,.1);
 const cap=o.cap||[.8,.15,.12];sph(Rm,0,1.03,0,.55,.33,.55,cap,.45);cyl(Rm,0,.95,0,.5,.03,[.88,.8,.68],0,.1);
 for(let i=0;i<5;i++){const a=i*1.26+.4,e=.45+(i%2)*.35;slo(Rm,Math.sin(a)*Math.cos(e)*.53,1.03+Math.sin(e)*.31,Math.cos(a)*Math.cos(e)*.53,.1,.05,.1,[.98,.97,.92],.1);}
 const bl=(t%3.9<.12)?.15:1;for(const s of[-1,1]){const E=M(Rm,T(s*.1,.74,.22),Sc(1,bl,1));slo(E,0,0,0,.07,.08,.04,C.white,.6);slo(E,0,-.005,.035,.038,.045,.025,C.black,.8);}
 if(o.beard){draw(CONE,M(Rm,T(0,.48,.22),Rx(Math.PI),Sc(.15,.3,.08)),[.95,.95,.95],0,.1);for(const s of[-1,1])draw(SLO,M(Rm,T(s*.07,.62,.26),Rz(s*.3),Sc(.09,.03,.03)),[.95,.95,.95]);}
 else sph(Rm,0,.6,.24,.045,o.female?.02:.014,.02,o.female?C.pink:[.35,.05,.05],.3);
 if(o.female)for(const s of[-1,1])slo(Rm,s*.15,.65,.2,.045,.03,.02,[1,.55,.55],.1);
 for(const s of[-1,1]){const hand=o.carry?[s*.2,.92,-.15]:[s*.4,.45+(o.moving?Math.sin(o.walk+(s>0?Math.PI:0))*.05:0),0];caps(Rm,[s*.22,.72,0],hand,.04,[.86,.8,.68],.1);slo(Rm,hand[0],hand[1],hand[2],.065,.065,.065,C.stem,.2);}
 if(o.load)loadModel(M(Rm,T(0,.85,-.35)),o.load);}
function horseModel(P0,o){const g=o.g||0,sp=o.sp||0,t=o.t||0;const gal=sp>.08;
 const bob=gal?Math.abs(Math.sin(g))*.1*Math.min(1,sp*1.4):Math.sin(t*1.6)*.012;const B=M(P0,T(0,bob,0),Rx(gal?Math.sin(g)*.05*sp:0));
 const col=o.col||C.horse,dk=C.horse2;
 for(const[x,z,ph]of[[.24,.6,0],[-.24,.6,.55],[.24,-.62,Math.PI],[-.24,-.62,Math.PI+.55]]){const a=gal?Math.sin(g+ph)*.75*Math.min(1,sp*1.3):0;const lift=gal?Math.max(0,Math.cos(g+ph))*.25*Math.min(1,sp*1.3):0;
  const hip=[x,1.0+bob,z],knee=[x,.55+lift*.6,z+Math.sin(a)*.28],hoof=[x,.08+lift,z+Math.sin(a)*.45];caps(P0,hip,knee,.1,col,.25);caps(P0,knee,hoof,.075,col,.25);slo(P0,hoof[0],hoof[1]-.02,hoof[2]+.03,.095,.065,.12,C.hoof,.4);}
 sph(B,0,1.15,0,.43,.45,.95,col,.35);sph(B,0,1.18,.6,.41,.44,.42,col,.35);sph(B,0,1.2,-.62,.43,.43,.43,col,.35);
 const graze=o.graze?Math.min(1,o.graze):0;
 const nb=[0,1.38,.78],nt=[0,lerp(2.05,.75,graze),lerp(1.12,1.45,graze)],mz=[0,lerp(1.9,.18,graze),lerp(1.72,1.75,graze)];
 seg(B,nb,nt,.22,col,.3);caps(B,nb,nt,.17,col,.3);seg(B,nt,mz,.18,col,.3);slo(B,mz[0],mz[1],mz[2],.15,.14,.15,mix3(col,[.15,.1,.08],.4),.3);
 for(const s of[-1,1]){const e=[s*.15,lerp(nt[1],mz[1],.3)+.04,lerp(nt[2],mz[2],.3)];slo(B,e[0],e[1],e[2],.05,.055,.05,C.black,.8);
  draw(CONE,M(B,T(s*.08,nt[1]+.2*(1-graze),nt[2]-.05+graze*.15),Rx(-.2+graze*1.6),Rz(-s*.2),Sc(.06,.2,.05)),col);}
 for(let i=0;i<6;i++){const u=i/5;const p=[0,lerp(nb[1],nt[1],u)+.16,lerp(nb[2],nt[2],u)-.12];box(B,p[0],p[1],p[2],.07,.22,.16,dk,0,.1);}
 const sw_=Math.sin(t*2.2)*.12+(gal?.25:0);caps(B,[0,1.38,-1.0],[sw_*.3,.95+(gal?.3:0),-1.32-(gal?.25:0)],.08,dk);caps(B,[sw_*.3,.95+(gal?.3:0),-1.32-(gal?.25:0)],[sw_*.6,.55+(gal?.4:0),-1.4-(gal?.35:0)],.07,dk);
 if(o.saddle){box(B,0,1.6,-.05,.92,.08,.78,C.red,0,.15);box(B,0,1.6,-.05,.96,.05,.82,C.gold,0,.5);sph(B,0,1.66,-.05,.32,.13,.38,C.leather,.4);slo(B,0,1.78,.25,.08,.1,.08,C.leather,.4);
  caps(B,mz,[.12,1.78,.38],.015,dk);caps(B,mz,[-.12,1.78,.38],.015,dk);}
 return B;}
function goatModel(P0,o){const t=o.t||0;const sw=o.moving?Math.sin(o.walk):0;const lie=o.lie||0;const B=M(P0,T(0,-lie*.32,0));const col=o.col||C.goat;
 for(const[x,z,ph]of[[.14,.3,0],[-.14,.3,Math.PI],[.14,-.3,Math.PI],[-.14,-.3,0]])caps(P0,[x,.5-lie*.3,z],[x,.05,z+Math.sin(sw*1+ph)*.1*(1-lie)],.045,mix3(col,[.4,.35,.3],.4));
 sph(B,0,.58,0,.27,.27,.45,col,.1);const gr=o.graze?1:0;const hp=[0,lerp(.82,.42,gr),lerp(.48,.6,gr)];sph(B,hp[0],hp[1],hp[2],.15,.15,.2,col,.1);
 for(const s of[-1,1]){draw(CONE,M(B,T(s*.07,hp[1]+.14,hp[2]-.06),Rx(-.9),Sc(.035,.2,.035)),[.55,.5,.42]);box(B,s*.15,hp[1]+.04,hp[2]-.02,.12,.04,.06,col);slo(B,s*.08,hp[1]+.04,hp[2]+.13,.03,.035,.03,C.black,.8);}
 draw(CONE,M(B,T(0,hp[1]-.15,hp[2]+.08),Rx(Math.PI),Sc(.04,.14,.04)),mix3(col,[.5,.45,.4],.4));slo(B,0,.72,-.45,.05,.08,.05,col);}
function hyenaModel(h,t){const s=h.leader?1.5:1;const y=groundY(h.x,h.z);let P0=M(T(h.x,y,h.z),Ry(h.face));
 if(h.state==='dead'){const k=Math.min(1,h.deadT*3);P0=M(P0,T(0,-Math.max(0,h.deadT-2.2)*.35,0),Rz(k*1.45));}
 P0=M(P0,Sc(s,s,s));curFlash=h.flash>0?.75:0;const col=h.leader?[.46,.36,.26]:[.76,.62,.42],dk=[.28,.2,.13];const lg=mix3(col,dk,.25);
 for(const[x,z,ph,top]of[[.16,.3,0,.75],[-.16,.3,Math.PI,.75],[.15,-.34,Math.PI,.56],[-.15,-.34,0,.56]])caps(P0,[x,top,z],[x,.05,z+Math.sin(h.walk+ph)*(h.moving?.2:0)],.055,lg);
 sph(P0,0,.74,.2,.32,.33,.36,col,.15);sph(P0,0,.6,-.22,.27,.25,.34,col,.15);
 for(let i=0;i<6;i++)box(P0,0,1.03-i*.075,.4-i*.15,.05,.16,.14,dk,0,.1);
 for(const[x,yy,z]of[[.25,.75,.15],[-.27,.7,.25],[.22,.55,-.25],[-.2,.62,-.15],[.28,.85,.3],[-.26,.5,-.3]])slo(P0,x,yy,z,.07,.06,.06,dk,.1);
 const lung=h.state==='lunge'?1:0;const H0=M(P0,T(0,.93,.56),Rx(lung*.3-.1));sph(H0,0,0,.08,.2,.19,.24,col,.15);sph(H0,0,-.06,.3,.12,.1,.17,mix3(col,dk,.45),.15);slo(H0,0,-.01,.46,.05,.04,.04,C.black,.8);
 box(H0,0,-.15-lung*.07,.3,.15,.04,.2,dk);if(lung)for(const sx of[-.05,.05])draw(CONE,M(H0,T(sx,-.11,.4),Rx(Math.PI),Sc(.015,.05,.015)),C.white);
 for(const sx of[-1,1]){slo(H0,sx*.13,.17,.0,.085,.1,.04,col,.1);slo(H0,sx*.13,.17,.02,.05,.06,.02,dk,.1);slo(H0,sx*.1,.06,.27,.035,.03,.02,h.leader?[1,.25,.1]:[1,.8,.2],0,2);}
 caps(P0,[0,.66,-.52],[0,.46+Math.sin(t*7+h.ph)*.06,-.78],.05,col);slo(P0,0,.44,-.8,.07,.07,.07,dk,.1);
 if(h.leader)for(let i=0;i<4;i++)draw(CONE,M(P0,T(0,1.12-i*.04,.3-i*.16),Rx(-.5),Sc(.05,.22,.05)),[.25,.12,.08]);
 curFlash=0;blob(h.x,y,h.z,.5*s,.75*s,.3);}
function soldierModel(u,t){const y=groundY(u.x,u.z);let P0=M(T(u.x,y,u.z),Ry(u.face));const en=u.side===1;const big=u.cmd?1.45:1;
 if(u.state==='down'){P0=M(P0,T(0,-.3,0),Rx(-1.4));}P0=M(P0,Sc(big*.92,big*.92,big*.92));curFlash=u.flash>0?.7:0;
 const sw=u.moving&&u.state!=='down'?Math.sin(u.walk):0;const legc=en?[.25,.2,.3]:C.orange2;
 for(const s of[-1,1]){const a=s*sw;caps(P0,[s*.1,.4,0],[s*.11,.1,Math.sin(a)*.15],.06,legc);}
 if(en){sph(P0,0,.78,0,.42,.44,.42,u.cmd?[.5,.22,.48]:C.onion,.45);draw(CONE,M(P0,T(0,1.25,0),Sc(.13,.3,.13)),C.onion);box(P0,0,.75,.38,.5,.42,.06,[.28,.28,.32],0,.5);}
 else{draw(CDOWN,M(P0,T(0,.8,0),Sc(.3,.76,.3)),C.orange,0,.2);sph(P0,0,1.18,0,.3,.16,.3,C.orange,.2);box(P0,0,.78,.26,.36,.42,.06,[.75,.78,.82],0,.6);}
 const hy=en?1.12:1.22;sph(P0,0,hy,0,en?.36:.33,.2,en?.36:.33,en?[.22,.22,.26]:C.steel,.8);
 if(u.cmd){for(let i=0;i<5;i++)draw(CONE,M(P0,T(Math.sin(i*1.256)*.28,hy+.2,Math.cos(i*1.256)*.28),Sc(.06,.22,.06)),C.gold,0,.8);}
 const ez=en?.37:.26,ey=en?.88:1.02;for(const s of[-1,1]){slo(P0,s*.11,ey,ez,.07,.08,.04,C.white,.5);slo(P0,s*.11,ey-.01,ez+.03,.035,.042,.02,C.black,.8);if(en)box(P0,s*.11,ey+.1,ez,.12,.025,.02,C.black);}
 const p=u.swing>0?1-u.swing:1;const a=u.swing>0?lerp(2.6,.5,sstep(0,1,p*1.6)):1.1;const sh=[.3,.85,0];const hand=[.36,.85-Math.cos(a)*.38,Math.sin(a)*.38];caps(P0,sh,hand,.045,en?[.3,.25,.3]:C.orange2);
 const sa=a+1.2;const tip=[hand[0],hand[1]-Math.cos(sa)*(u.cmd?1:.75),hand[2]+Math.sin(sa)*(u.cmd?1:.75)];const[R_,Ln]=alignY(hand,tip);draw(BOX,M(P0,R_,Sc(u.cmd?.12:.05,Ln,.025)),en?[.55,.55,.6]:C.steel,0,.9);
 const S=M(P0,T(-.34,.74,.24),Ry(-.25));box(S,0,0,0,.44,.54,.06,en?[.35,.12,.4]:u.col||[.85,.15,.12],0,.2);box(S,0,0,-.01,.5,.6,.04,en?[.2,.2,.22]:C.gold,0,.6);
 curFlash=0;blob(u.x,y,u.z,.42*big);}
function birdModel(x,y,z,face,fl){const P0=M(T(x,y,z),Ry(face));slo(P0,0,0,0,.1,.08,.25,[.18,.16,.2],.2);for(const s of[-1,1])draw(BOX,M(P0,Rz(s*fl),T(s*.25,0,0),Sc(.45,.02,.16)),[.2,.18,.22]);}


/* ====================== LIGHT (LOD) MODELS ====================== */
function bar(P,a,b,r,col,spec){const[R_,Ln]=alignY(a,b);draw(CYL,M(P,R_,Sc(r,Ln,r)),col,0,spec);}
function horseLite(P0,o){const g=o.g||0,sp=o.sp||0,t=o.t||0;const gal=sp>.08;const bob=gal?Math.abs(Math.sin(g))*.1*Math.min(1,sp*1.4):0;const B=M(P0,T(0,bob,0));const col=o.col||C.horse,dk=C.horse2;
 for(const[x,z,ph]of[[.24,.6,0],[-.24,.6,.55],[.24,-.62,Math.PI],[-.24,-.62,Math.PI+.55]]){const a=gal?Math.sin(g+ph)*.75*Math.min(1,sp*1.3):0;bar(P0,[x,1.0+bob,z],[x,.06,z+Math.sin(a)*.42],.09,col,.2);}
 sph(B,0,1.17,0,.43,.46,1.0,col,.3);seg(B,[0,1.38,.78],[0,2.05,1.12],.2,col,.3);seg(B,[0,2.05,1.12],[0,1.9,1.72],.17,col,.3);slo(B,0,1.95,1.5,.21,.05,.05,C.black,.6);
 bar(B,[0,1.38,-1.0],[0,.75,-1.4-(gal?.3:0)],.08,dk);
 if(o.saddle){box(B,0,1.6,-.05,.92,.1,.78,o.blanket||C.red,0,.15);}return B;}
function riderLite(B,o){const P=M(B,T(0,1.2,-.08),Sc(.88,.88,.88));draw(CDOWN,M(P,T(0,.82,0),Sc(.3,.78,.3)),C.orange,0,.2);
 if(o.helmet)sph(P,0,1.25,0,.335,.24,.335,C.steel,.8);else sph(P,0,1.2,0,.3,.17,.3,C.orange,.2);
 slo(P,0,1.04,.22,.2,.08,.05,C.white,.4);
 if(o.shield)box(P,-.3,.74,.3,.46,.56,.06,o.shield,0,.2);
 const a=o.swing>0?lerp(2.7,.45,sstep(0,1,(1-o.swing)*1.6)):1.05;const hand=[.33,.88-Math.cos(a)*.4,Math.sin(a)*.4];const sa=a+1.2;bar(P,hand,[hand[0],hand[1]-Math.cos(sa)*.8,hand[2]+Math.sin(sa)*.8],.03,C.steel,.9);
 if(o.cape)box(P,0,.7,-.34,.5,.7,.04,o.cape,0,.1);}
function figureLite(P0,n){const k=n.kind;const col=k==='potato'?C.potato:k==='tomato'?C.tomato:k==='onion'?C.onion:k==='zuc'?C.zuc:k==='mush'?C.stem:k==='carrot'?C.orange:C.cuke;
 const sw=n.moving?Math.sin(n.walk):0;for(const s of[-1,1])bar(P0,[s*.11,.4,0],[s*.12,.05,Math.sin(s*sw)*.14],.06,[.3,.22,.16]);
 if(k==='carrot')draw(CDOWN,M(P0,T(0,.82,0),Sc(.3,.78,.3)),col,0,.2);else if(k==='mush'){cyl(P0,0,.62,0,.25,.62,col);sph(P0,0,1.03,0,.55,.33,.55,n.cap||C.red,.4);}else sph(P0,0,.75,0,.4,.44,.4,col,.3);
 slo(P0,0,.92,.27,.2,.08,.05,C.white,.4);if(n.hat)cyl(P0,0,1.22,0,.4,.06,n.hat);if(n.scarf)cyl(P0,0,.6,0,.34,.08,n.scarf);if(n.load)loadModel(M(P0,T(0,.95,-.4)),n.load);}

/* ====================== ENTITIES ====================== */
const NPCDEF=[
 {v:'jaz',name:'أبو بطاطا',kind:'potato',hat:[.45,.2,.15],work:'field'},
 {v:'jaz',name:'أم بطاطا',kind:'potato',female:true,scarf:[.9,.4,.6],work:'stall'},
 {v:'jaz',name:'سمير',kind:'carrot',hat:[.25,.4,.75],work:'wood'},
 {v:'jaz',name:'ليلى',kind:'carrot',female:true,scarf:[.95,.85,.3],work:'well'},
 {v:'jaz',name:'بندورة الزغير',kind:'tomato',scale:.7,work:'square'},
 {v:'jaz',name:'أبو جميل',kind:'carrot',hat:[.4,.3,.2],work:'orchard'},
 {v:'jaz',name:'أم سليم',kind:'onion',female:true,scarf:[.3,.6,.85],work:'field'},
 {v:'mush',name:'الحكيم',kind:'mush',cap:[.5,.3,.18],beard:true,work:'square'},
 {v:'mush',name:'فطّوم',kind:'mush',cap:[.85,.16,.12],female:true,work:'lamps'},
 {v:'mush',name:'أبو حجر',kind:'mush',cap:[.6,.28,.6],work:'stones'},
 {v:'mush',name:'فطر الزغير',kind:'mush',cap:[.9,.45,.12],scale:.7,work:'square'},
 {v:'mush',name:'أم فطر',kind:'mush',cap:[.82,.4,.5],female:true,work:'lamps'},
 {v:'zuc',name:'أبو كوسا',kind:'zuc',hat:C.straw,work:'pen'},
 {v:'zuc',name:'أم كوسا',kind:'zuc',female:true,scarf:[.85,.3,.3],work:'hay'},
 {v:'zuc',name:'كوسا الزغيرة',kind:'zuc',female:true,scale:.7,scarf:[.95,.6,.8],work:'square'},
 {v:'zuc',name:'الراعي',kind:'zuc',hat:[.5,.35,.2],work:'pen'}];
const LINES={jaz:['صباح الخير يا جزور! ☀️','الله يعطيك العافية 💪','نوّرت الضيعة يا بطل','انتبه بالليل… الضباع بتطلع من الغابة 🐺','عنّا حطب كتير، بس الصخر ناقصنا'],
 mush:['شو جايبك لعنّا يا غريب؟','الصخر عنّا كتير… بس الحطب ناقصنا 🪵','ما منحب الغربا كتير…','الحكيم بيعرف كل أسرار الوادي'],
 zuc:['أهلا وسهلا! بدّك حليب معزة؟ 🥛','بدّنا صخر لنعمّر بيوتنا 🪨','ديير بالك عالمعزات 🐐','السوق بضيعة جزور حلو كتير'],
 trav:['رايح عالسوق 🛒','الطريق طويلة يا خيّي…','نهارك سعيد! 👋']};
const VBY={jaz:V0,mush:V1,zuc:V2};
function workArea(n){const bw=typeof buildingWork==='function'?buildingWork(n):null;if(bw)return bw;const v=VBY[n.v];switch(n.work){
 case'field':return{x:(FIELD.x0+FIELD.x1)/2,z:(FIELD.z0+FIELD.z1)/2,r:4};case'stall':return{x:V0.x-5.2,z:V0.z+6.2,r:.8};case'wood':return{x:V0.x+4.5,z:V0.z-3.4,r:1.4};
 case'well':return{x:V0.x+3.6,z:V0.z+5.5,r:1.4};case'orchard':return{x:39,z:3,r:4.5};case'lamps':return{x:v.x,z:v.z,r:5.5,ring:true};
 case'stones':return{x:V1.x+4.5,z:V1.z-3.8,r:1.6};case'pen':return{x:PEN.x,z:PEN.z,r:3,pen:true};case'hay':return{x:V2.x+4,z:V2.z+3.2,r:1.6};
 default:return{x:v.x,z:v.z,r:5,ring:true};}}
function randIn(a){if(a.ring){const ang=Math.random()*6.28,d=rnd(2,a.r);return{x:a.x+Math.sin(ang)*d,z:a.z+Math.cos(ang)*d};}const ang=Math.random()*6.28,d=Math.random()*a.r;return{x:a.x+Math.sin(ang)*d,z:a.z+Math.cos(ang)*d};}
const inPen=(x,z)=>Math.abs(x-PEN.x)<PEN.hx&&Math.abs(z-PEN.z)<PEN.hz;
const PENGATE_OUT={x:PEN.x,z:PEN.z+PEN.hz+1.6},PENGATE_IN={x:PEN.x,z:PEN.z+PEN.hz-1.4};
function route(v,from,to){const pts=[];const fi=Math.hypot(from.x-v.x,from.z-v.z)<v.fence-.5,ti=Math.hypot(to.x-v.x,to.z-v.z)<v.fence-.5;
 if(inPen(from.x,from.z)&&!inPen(to.x,to.z)){pts.push(PENGATE_IN,PENGATE_OUT);}
 if(fi!==ti){const out=fi?to:from;const ao=Math.atan2(out.x-v.x,out.z-v.z);let best=null,bd=9;for(const a of roadAngles(v)){const d=Math.abs(((a-ao+Math.PI*3)%(Math.PI*2))-Math.PI);if(d<bd){bd=d;best=a;}}
  const gi={x:v.x+Math.sin(best)*(v.fence-3),z:v.z+Math.cos(best)*(v.fence-3)},go={x:v.x+Math.sin(best)*(v.fence+3),z:v.z+Math.cos(best)*(v.fence+3)};if(fi)pts.push(gi,go);else pts.push(go,gi);}
 if(inPen(to.x,to.z)&&!inPen(from.x,from.z))pts.push(PENGATE_OUT,PENGATE_IN);
 pts.push({x:to.x,z:to.z});return pts;}
let NPCS=[],TRAV=[],GOATS=[],BIRDS=[],EYES=[],FLIES=[];
function makeEntities(){
 NPCS=[];const used={jaz:0,mush:0,zuc:0};
 for(const d of NPCDEF){const v=VBY[d.v];const h=v.houses[used[d.v]++%v.houses.length];
  NPCS.push(Object.assign({},d,{x:h.door.x,z:h.door.z,face:0,walk:Math.random()*6,moving:false,inside:false,home:h.door,path:[],mode:'',wait:0,off:rnd(-.025,.025),say:'',sayT:0,cool:rnd(0,6),stuck:0,det:0,detA:0,sc:d.scale||.9}));}
 TRAV=[];const tdefs=[
  {name:'أبو صخر التاجر',kind:'mush',cap:[.55,.3,.18],v:V1,road:0,dest:{x:V0.x-6.4,z:V0.z+6.8},out:'stone',back:'wood',dep:.3,ret:.5},
  {name:'أم معزة',kind:'zuc',female:true,scarf:[.7,.5,.85],v:V2,road:1,dest:{x:V0.x-3.8,z:V0.z+8.5},out:'wool',back:null,dep:.32,ret:.54,goat:true},
  {name:'حجّار المقلع',kind:'mush',cap:[.7,.2,.15],v:V1,road:5,dest:{x:QUARRY.x+1.5,z:QUARRY.z+5},out:null,back:'stone',dep:.27,ret:.66}];
 for(const d of tdefs){const r=ROADS[d.road];let pts=r.map(p=>({x:p[0],z:p[1]}));if(!(pts[0].x===d.v.x&&pts[0].z===d.v.z))pts.reverse();
  const h=d.v.houses[Math.floor(Math.random()*d.v.houses.length)];const nx=pts[1].x-pts[0].x,nz=pts[1].z-pts[0].z,nl=Math.hypot(nx,nz);pts[0]={x:d.v.x+nx/nl*3.5,z:d.v.z+nz/nl*3.5};
  const last=pts[pts.length-1];if(VIL.some(v=>v.x===last.x&&v.z===last.z))pts.pop();pts.push(d.dest);pts.unshift({x:h.door.x,z:h.door.z});
  TRAV.push(Object.assign({},d,{path:pts,x:h.door.x,z:h.door.z,face:0,walk:0,moving:false,inside:true,state:'home',i:0,say:'',sayT:0,cool:0,sc:.9,gx:h.door.x,gz:h.door.z,gw:0}));}
 GOATS=[];for(let i=0;i<6;i++)GOATS.push({x:PEN.x+rnd(-3,3),z:PEN.z+rnd(-2,2),face:rnd(0,6),walk:0,moving:false,tx:PEN.x,tz:PEN.z,wait:rnd(0,3),graze:0,col:i%3===2?[.55,.4,.3]:i%3===1?[.85,.8,.72]:C.goat});
 BIRDS=[];for(const c of[[V0.x,V0.z],[FOREST.x,FOREST.z],[V2.x,V2.z],[-20,-50]])for(let i=0;i<4;i++)BIRDS.push({cx:c[0],cz:c[1],r:rnd(9,18),a:rnd(0,6),sp:rnd(.25,.4)*(i%2?1:-1),y:rnd(13,18),ph:rnd(0,6)});
 EYES=[];RNG=mulberry(77);for(let k=0;k<200&&EYES.length<14;k++){const a=rr(0,6.28),d=rr(14,FOREST.r-2);const x=FOREST.x+Math.sin(a)*d,z=FOREST.z+Math.cos(a)*d;if(roadDist(x,z)<4||!free(x,z,.8))continue;EYES.push({x,z,y:H(x,z)+.75,face:rr(0,6.28),bl:rr(0,5)});}
 FLIES=[];for(const v of[V0,V2])for(let i=0;i<12;i++)FLIES.push({cx:v.x+rnd(-12,12),cz:v.z+rnd(-12,12),a:rnd(0,6),r:rnd(.5,2),sp:rnd(.4,1),y:rnd(.6,2),ph:rnd(0,6)});}
