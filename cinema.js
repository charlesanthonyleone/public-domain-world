/* Public Domain World r11: the plates are alive.
   Every painted plate is lifted into WebGL with a depth map cut from the plate itself, so the
   foreground, middle distance and sky separate and move; then each world gets its own weather
   in the same engraved light: fog that rolls, water that heaves, gas that flickers, clouds that
   travel. Worlds open with ink blooming across the page. Sound is off until asked for. */
(function(){
'use strict';
const D=document,html=D.documentElement,BASE=html.dataset.base||'',PAGE=html.dataset.page;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer: coarse)').matches;
const small=()=>innerWidth<760;
const MOBILE=coarse||small();
const $=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const eo=t=>1-Math.pow(1-clamp(t),3),eio=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const now=()=>performance.now();
const lerp=(a,b,k)=>a+(b-a)*k,smoothstep=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
/* scroll velocity, springy: the camera leans into a fast thumb */
const SV={v:0,y:scrollY,t:now()};
addEventListener('scroll',()=>{const tn=now(),dy=scrollY-SV.y,dt=Math.max(8,tn-SV.t);SV.raw=clamp(dy/dt*.9,-1.6,1.6);SV.y=scrollY;SV.t=tn},{passive:true});
function svTick(){SV.raw=(SV.raw||0)*.86;SV.v+=(SV.raw-SV.v)*.12}
/* the road on the opening plate, as a mask whose green channel is distance along it */
const ROAD=[[.48,.905],[.506,.892],[.545,.869],[.575,.847],[.6015,.824],[.623,.799],[.606,.77],[.584,.751],[.569,.731],[.565,.716],[.573,.704],[.593,.693],[.61,.679],[.606,.662],[.612,.645],[.621,.63],[.625,.614],[.6215,.599],[.627,.581],[.63,.568]];
const ROADB=[[.623,.799],[.654,.803],[.684,.8125],[.714,.828]];
function roadTex(){const W=1024,H=576,c=D.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
  const run=(pts,f0,f1)=>{let L=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot((pts[i][0]-pts[i-1][0])*W,(pts[i][1]-pts[i-1][1])*H);seg.push(d);L+=d}
    let acc=0;for(let i=1;i<pts.length;i++){const g0=f0+(f1-f0)*acc/L;acc+=seg[i-1];const g1=f0+(f1-f0)*acc/L;
      for(const [w,a] of [[9,90],[4,255]]){const gr=x.createLinearGradient(pts[i-1][0]*W,pts[i-1][1]*H,pts[i][0]*W,pts[i][1]*H);
        gr.addColorStop(0,`rgb(${a},${Math.round(g0*255)},0)`);gr.addColorStop(1,`rgb(${a},${Math.round(g1*255)},0)`);x.strokeStyle=gr;x.lineWidth=w;x.beginPath();x.moveTo(pts[i-1][0]*W,pts[i-1][1]*H);x.lineTo(pts[i][0]*W,pts[i][1]*H);x.stroke()}}};
  x.globalCompositeOperation='lighten';run(ROAD,0,.86);run(ROADB,.6,.98);return c}

/* ---------------- world moods ----------------
   rects are [x0,y0,x1,y1] in plate coordinates (0..1, y down) of the 16:9 plate. */
const TALL={oz:[.5422,.3156],sherlock:[.5422,.3156],lovecraft:[.5016,.3156],dracula:[.4625,.3156],verne:[.2422,.3156],olympus:[.4813,.3156],camelot:[.3922,.3156],'treasure-island':[.4422,.3156],neverland:[.4625,.3156],'hero-stitched-world':[.3922,.3156],'atlas-base':[.2422,.3156]};
const WARM=[1,.78,.45];
const WORLD={
 'hero-stitched-world':{par:.032,grade:[1.03,1,.94,1.04],road:1,
   sky:{th:.11,w:.007,s:.035,sh:.2},fog:{c:[.88,.82,.7],d:.6,b:[.5,.82],far:.5,s:.02},
   water:[{r:[0,.5,.33,.88],a:.0028,f:46,s:1,h:.0012},{r:[.7,.62,1,.8],a:.0016,f:90,s:1.1,h:0}],
   bob:[{r:[.745,.645,.81,.715],a:.0022,rot:.012,s:.8,g:0}],
   lights:[{p:[.885,.43],r:.1,fl:.05,c:[1,.78,.48],i:.5,br:.25},
     {p:[.368,.392],r:.011,fl:.45,c:WARM,i:.8,ig:1},{p:[.584,.236],r:.013,fl:.2,c:[1,.95,.85],i:.7,ig:1},{p:[.645,.43],r:.012,fl:.4,c:WARM,i:.8,ig:1},
     {p:[.856,.492],r:.011,fl:.4,c:WARM,i:.9,ig:1},{p:[.772,.683],r:.009,fl:.5,c:WARM,i:.9,ig:1},{p:[.63,.552],r:.012,fl:.4,c:WARM,i:.8,ig:1},
     {p:[.105,.57],r:.01,fl:.5,c:WARM,i:.7,ig:1},{p:[.18,.618],r:.009,fl:.5,c:WARM,i:.7,ig:1},{p:[.262,.44],r:.01,fl:.4,c:[1,.9,.75],i:.6,ig:1},{p:[.44,.64],r:.01,fl:.5,c:WARM,i:.75,ig:1}],
   rays:{p:[.885,.43],s:.42,c:[1,.83,.58]}},
 oz:{par:.03,grade:[1.02,1.03,.95,1.06],
   sky:{th:.13,w:.004,s:.03,sh:.1},fog:{c:[1,.94,.78],d:.25,b:[.7,.9],far:.3,s:.018},
   sway:[{r:[0,.72,.32,1],a:.007,f:9,s:1.25,pv:1},{r:[.5,.7,1,1],a:.0065,f:10,s:1.1,pv:1},{r:[.28,.76,.55,.86],a:.0035,f:12,s:1.4,pv:1}],
   fx:{shim:1},cyc:{x:.15,a:.6},ozroad:1,pan:[0,.1],ttilt:[.42,.4,3.4,9,5,9],
   lights:[{p:[.695,.06],r:.006,fl:0,c:[1,.97,.85],i:.9,gp:6.3},{p:[.795,.07],r:.006,fl:0,c:[1,.97,.85],i:.9,gp:7.9},{p:[.605,.135],r:.006,fl:0,c:[1,.97,.85],i:.85,gp:5.4},{p:[.537,.215],r:.006,fl:0,c:[1,.97,.85],i:.85,gp:8.6},{p:[.866,.115],r:.006,fl:0,c:[1,.97,.85],i:.85,gp:6.9},{p:[.913,.285],r:.005,fl:0,c:[1,.97,.85],i:.8,gp:9.4},{p:[.49,.345],r:.005,fl:0,c:[1,.97,.85],i:.8,gp:7.3},{p:[.68,.42],r:.34,fl:0,c:[.55,1,.6],i:.16,br:.55}],rays:{p:[.12,-.08],s:.42,c:[.86,1,.62]},flash:{every:[16,26],p:[.15,.4],warm:0,kind:'far',a:.25}},
 wonderland:{par:.03,grade:[.98,.98,1.03,.95],
   fog:{c:[.9,.88,.96],d:.18,b:[.55,1],far:.7,s:.01},fx:{vert:.04},
   lights:[{p:[.24,.21],r:.035,fl:.25,c:[1,.84,.58],i:.6,br:.3},{p:[.355,.27],r:.024,fl:.25,c:[1,.84,.58],i:.55,br:.3},{p:[.497,.27],r:.03,fl:.25,c:[1,.84,.58],i:.6,br:.3},{p:[.61,.3],r:.024,fl:.25,c:[1,.84,.58],i:.55,br:.3},{p:[.735,.68],r:.035,fl:.05,c:[1,.96,.78],i:.45}],
   sway:[{r:[.855,0,1,.96],a:.007,f:4,s:.5,pv:-1}],
   art:[{r:[.19,0,.3,.29],pv:[.245,0]},{r:[.32,0,.39,.35],pv:[.355,0]},{r:[.44,0,.55,.35],pv:[.495,0]},{r:[.58,0,.64,.36],pv:[.61,0]},{r:[.65,0,.77,.33],pv:[.71,0]}],
   zm:{c:[.722,.7],r:.13},wsh:1},
 sherlock:{par:.034,grade:[1,.96,.86,.95],
   sky:{th:.1,w:.004,s:.025,sh:.1},fog:{c:[.86,.78,.56],d:.75,b:[.3,.95],far:1.1,s:.02},
   water:[{r:[.3,.69,1,1],a:.0016,f:95,s:1.6,h:0}],rr:1,puff:{p:[.553,.562],r:.075,per:3.6},mover:'cab',
   art:[{r:[.546,.448,.609,.592],pv:[.607,.515]},{r:[.705,.40,.905,.645],pv:[.80,.70]},{d:.078,c:[.786,.712]},{d:.095,c:[.874,.686]},{r:[.832,.385,.868,.47],pv:[.862,.41]},{r:[.711,.428,.734,.488],pv:[.722,.431]},{r:[.761,.422,.781,.478],pv:[.771,.425]}],
   lights:[{p:[.365,.235],r:.05,fl:.4,c:WARM,i:.75,br:.35,rf:.55,gy:.74},{p:[.405,.44],r:.026,fl:.4,c:WARM,i:.55,br:.3,rf:.4,gy:.62},{p:[.42,.505],r:.016,fl:.35,c:WARM,i:.5,br:.3,rf:.3,gy:.6},{p:[.722,.455],r:.022,fl:.55,c:WARM,i:.7,br:.2,rf:.45,gy:.78},{p:[.77,.447],r:.019,fl:.55,c:WARM,i:.65,br:.2,rf:.4,gy:.78}]},
 lovecraft:{par:.032,tz:.07,tallFog:.3,tallLift:[.56,.84,.55,1],grade:[.84,.94,.9,.85],
   sky:{th:.15,w:.011,s:.055,sh:.32},fog:{c:[.5,.6,.56],d:.7,b:[.6,.8],far:.5,s:.03},
   water:[{r:[0,.64,.44,.86],a:.0045,f:34,s:.75,h:.005},{r:[.25,.84,.6,1],a:.0018,f:70,s:.9,h:.0012}],
   bob:[{r:[.145,.585,.205,.665],a:.003,rot:.02,s:.9,g:0},{r:[.15,.83,.305,.9],a:.0012,rot:.008,s:.6,g:0}],smoke:{r:[.08,.42,.2,.62],a:.007},
   under:{r:[0,.66,.44,.86],a:1},door:{gap:[.625,.18,.705,.635],carve:[.54,.3,.615,.55]},
   lights:[{p:[.215,.175],r:.05,fl:.12,c:[.85,.95,.9],i:.4,br:.5}],flash:{every:[9,15],p:[.3,.2],warm:0,kind:'bolt',a:.55}},
 dracula:{par:.03,grade:[.86,.9,1.02,.85],
   sky:{th:.1,w:.013,s:.065,sh:.32},fog:{c:[.78,.8,.88],d:.7,b:[.48,.86],far:.6,s:.026},
   sway:[{r:[.68,.2,1,1],a:.0025,f:12,s:1.8,pv:1},{r:[.3,.72,.5,1],a:.002,f:12,s:1.6,pv:1}],
   art:[{r:[.84,.22,.93,.67],pv:[.885,.67],ramp:[.24,.66]},{r:[.69,.5,.775,.73],pv:[.73,.73],ramp:[.52,.72]},{r:[.93,.38,.995,.63],pv:[.96,.63],ramp:[.4,.62]},{r:[.39,.68,.465,.96],pv:[.425,.96],ramp:[.7,.95]},{r:[.765,.43,.83,.7],pv:[.8,.7],ramp:[.45,.69]}],
   moon:{c:[.69,.17],r:.24},
   lights:[{p:[.315,.2],r:.075,fl:.18,c:[.84,.9,1],i:.32,br:.4},{p:[0.5550,0.700],tp:[0.6920,0.315],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.5680,0.700],tp:[0.7010,0.315],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.6370,0.765],tp:[0.6270,0.37],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.6500,0.765],tp:[0.6360,0.37],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[.636,.186],r:.007,fl:.35,c:[1,.74,.38],i:.95},{p:[0.7065,0.648],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.7195,0.648],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.8770,0.600],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.8900,0.600],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.8050,0.705],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.8180,0.705],r:0.0084,fl:0,c:[1,.7,.2],eye:1,i:0},{p:[0.5615,0.712],tp:[0.6965,0.327],r:.03,fl:0,c:[1,.66,.3],i:0},{p:[0.6435,0.777],tp:[0.6315,0.382],r:.03,fl:0,c:[1,.66,.3],i:0},{p:[0.7135,0.66],r:.03,fl:0,c:[1,.66,.3],i:0},{p:[0.883,0.612],r:.03,fl:0,c:[1,.66,.3],i:0},{p:[0.8115,0.717],r:.03,fl:0,c:[1,.66,.3],i:0}],flash:{every:[8,14],p:[.62,.15],warm:0,kind:'bolt',a:.6}},
 verne:{par:.036,grade:[.88,1,1,.95],
   fog:{c:[.2,.34,.36],d:.5,b:[0,0],far:1,s:.01},fx:{caus:1},
   water:[{r:[.03,.03,.97,.15],a:.003,f:40,s:.8,h:0}],
   pm:{r:[.07,.19,.94,.72],c:[.5,.47],g:.4},prop:{p:[.884,.387],r:.036,tr:2.5},pan:[.058,0],tpan:[.14,.0],tz:.1,tdy:.12,
   lights:[{p:[.445,.52],r:.045,fl:.08,c:[1,.96,.82],i:.55,br:.3}],rays:{p:[.5,-.08],s:.45,c:[.66,.9,.88]}},
 olympus:{par:.034,grade:[1.05,1.01,.92,1.05],
   sky:{th:.5,w:.008,s:.03,sh:.16},fog:{c:[1,.97,.9],d:.42,b:[.6,1],far:.5,s:.026},
   water:[{r:[.1,.74,.38,.92],a:.002,f:80,s:1,h:0}],
   sway:[{r:[.39,.5,.418,.6],a:.0018,f:3,s:.5,pv:1},{r:[.433,.5,.46,.6],a:.0018,f:3,s:.43,pv:1},{r:[.645,.42,.69,.64],a:.0036,f:2.2,s:.62,pv:1},{r:[.66,.36,.698,.46],a:.0018,f:3,s:.9,pv:1}],
   gest:{pv:[.646,.33],r:.3,ca:2.28,hw:.44,sf:.26,rest:.2},
   art:[{r:[.628,.37,.71,.68],pv:[.665,.37],ramp:[.66,.4]}],
   lights:[{p:[.43,.12],r:.13,fl:.06,c:[1,.92,.72],i:.35,br:.3}],rays:{p:[.43,.1],s:.65,c:[1,.92,.74]},sweep:1,flash:{every:[9,14],p:[.602,.124],warm:1,kind:'bloom',a:.95}},
 camelot:{par:.032,grade:[1,.98,.92,1],
   sky:{th:.1,w:.005,s:.03,sh:.15},fog:{c:[.92,.9,.82],d:.6,b:[.3,.63],far:.55,s:.018},
   water:[{r:[0,.6,1,1],a:.0018,f:80,s:1,h:.0008}],ring:[.548,.805,.008],pm:{r:[.145,.56,.44,.905],c:[.29,.84],g:.42},ttilt:[.34,.4,3.4,9,5,9],art:[{r:[.515,.33,.578,.83],pv:[.546,.82],ramp:[.62,.82]},{r:[.755,.33,.86,.6],pv:[.805,.6],ramp:[.35,.59]},{r:[.86,.17,.985,.6],pv:[.92,.6],ramp:[.2,.59]},{r:[.42,.24,.505,.53],pv:[.46,.53],ramp:[.26,.52]},{r:[.6,.4,.7,.6],pv:[.65,.6],ramp:[.42,.59]}],
   sway:[{r:[0,.35,.17,1],a:.006,f:8,s:1.1,pv:1},{r:[.52,.33,.578,.8],a:.0022,f:1.5,s:.5,pv:1},{r:[.6,.17,.99,.6],a:.0014,f:20,s:2.2,pv:1}],
   lights:[{p:[.553,.39],r:.024,fl:.1,c:[1,1,.94],i:.7,gp:3.1}],rays:{p:[.2,-.05],s:.32,c:[1,.92,.7]}},
 'treasure-island':{par:.034,grade:[.98,1,1,1],pan:[.045,0],tpan:[0,-.05],
   sky:{th:.12,w:.006,s:.04,sh:.16},fog:{c:[.88,.89,.88],d:.32,b:[.4,.56],far:.3,s:.05},
   water:[{r:[0,.6,1,1],a:.0048,f:36,s:1.1,h:.005},{r:[0,.52,.69,.6],a:.0028,f:60,s:1.2,h:.002}],foam:[.3,.505,.69,.558],csh:[0,0,1,.56],
   pm:{r:[.685,.07,.975,.6],c:[.82,.6],g:.31},
   art:[{r:[.53,.25,.6,.47],pv:[.565,.47],ramp:[.27,.47]},{r:[.6,.26,.665,.47],pv:[.632,.47],ramp:[.28,.47]},{r:[.665,.28,.725,.46],pv:[.695,.46],ramp:[.3,.46]},{r:[.855,.2,1,.43],pv:[.93,.43],ramp:[.22,.43]},{r:[.16,.34,.5,.5],pv:[.33,.5],ramp:[.36,.5]}],
   sway:[{r:[.72,.17,.95,.5],a:.0016,f:26,s:3.1,pv:0},{r:[.53,.25,.73,.46],a:.0022,f:18,s:2.4,pv:1},{r:[.85,.2,1,.43],a:.002,f:16,s:2.2,pv:1}],
   lights:[{p:[.712,.535],r:.009,fl:.45,c:WARM,i:.75,rf:.4,gy:.6}]},
 neverland:{par:.032,grade:[.95,.95,1.02,1],dusk:.4,tpan:[0,.05],mover:'tink',moverZ:.33,
   sky:{th:.1,w:.004,s:.025,sh:.08},fog:{c:[.85,.85,.95],d:.22,b:[.6,1],far:.25,s:.015},fx:{stars:1},
   water:[{r:[.6,.37,1,.62],a:.0022,f:120,s:1.2,h:.0008},{r:[.3,.52,.87,.73],a:.002,f:100,s:1,h:.0005},{r:[.52,.8,.72,1],a:.002,f:60,s:2,h:0}],
   pm:{r:[.725,.34,.845,.6],c:[.775,.6],g:.23},smoke:{r:[.24,.17,.4,.48],a:.009},wake:1,
   art:[{r:[0,.14,.31,.62],pv:[.17,.62],ramp:[.18,.6]},{r:[.31,.2,.47,.56],pv:[.39,.56],ramp:[.22,.55]},{r:[.47,.27,.56,.5],pv:[.515,.5],ramp:[.28,.5]}],
   sway:[{r:[0,.15,.55,.6],a:.0016,f:14,s:1.6,pv:1}],
   lights:[{p:[.242,.085],r:.035,fl:.45,c:[.86,.93,1],i:.9},{p:[.8,.57],r:.015,fl:.5,c:WARM,i:.95,rf:.6,gy:.6},{p:[.735,.575],r:.013,fl:.5,c:WARM,i:.9,rf:.6,gy:.6}]},
 'atlas-base':{par:.022,grade:[1.02,1,.95,1],fog:{c:[.25,.2,.14],d:.25,b:[0,1],far:.2,s:.012}},
 paper:{par:.028,grade:[1,1,1,1]},
 portrait:{par:.05,grade:[1.02,1,.96,1],lights:[{p:[.12,.08],r:.35,fl:.3,c:[1,.82,.55],i:.22,br:.4}]}
};
TALL.wonderland=[.46,.3156];TALL.lovecraft=[.28,.3156];TALL['treasure-island']=[.655,.3156];TALL.verne=[.635,.3156];TALL.sherlock=[.645,.3156];TALL.neverland=[.56,.3156];TALL.oz=[.40,.3156];TALL.camelot=[.33,.3156];
/* ---------------- beats: one gesture per region, on its own clock ---------------- */
const envl=(e,a,h,r)=>e<0?0:e<a?smoothstep(0,a,e):e<a+h?1:e<a+h+r?1-smoothstep(a+h,a+h+r,e):0;
function ev(S,k,t,lo,hi){const s=S[k]||(S[k]={n:t+lo*.35+Math.random()*(hi-lo)*.5,t0:-99,c:0});if(t>s.n){s.t0=t;s.c++;s.n=t+lo+Math.random()*(hi-lo)}return t-s.t0}
// a spring: follow-through. Things that are pushed overshoot and settle, a beat behind what pushed them
function spr(S,k,target,dt,K,C){const o=S[k]||(S[k]={x:target,v:0});const h=Math.min(dt,.05);o.v+=(K*(target-o.x)-C*o.v)*h;o.x+=o.v*h;return o.x}
// trees bend from the trunk in the wind, each on its own spring
function trees(S,t,dt,g,list){return list.map((a,i)=>{const tr=spr(S,'tr'+i,g*a*(1+.4*Math.sin(t*(.9+i*.23)+i*1.7))+.3*a*Math.sin(t*(1.3+i*.31)+i),dt,3.6+i*.7,1.25);
  const cn=spr(S,'cn'+i,tr,dt,5.2+i*.8,.95);return[tr,10+(cn-tr)*1.7+.12*a*g*Math.sin(t*(3.1+i*.7)+i*2.3)]})}
const BEATS={
 // a hansom at the kerb in the cold: the horse tosses its head hard, the cab lurches and settles on its springs, the wheels turn, the driver cracks the whip, the lamps swing
 sherlock(t,dt,S){const eh=ev(S,'h',t,3,5.5),toss=envl(eh,.18,.16,1.1)+.42*Math.exp(-eh*2)*Math.sin(eh*11)*(eh<2.4?1:0);
  const er=ev(S,'r',t,5,9);if(S.rc!==S.r.c){S.rc=S.r.c;S.wb=(S.wb||0)+(S.wn||0);S.wn=Math.PI/2*(.7+Math.random()*.6)}const roll=(S.wb||0)+(S.wn||0)*smoothstep(0,1.6,er);
  const rock=.045*Math.exp(-er*1.5)*Math.sin(er*6.4)*(er>0?1:0)+.006*Math.sin(t*.9);
  const ew=ev(S,'w',t,5.5,10),crack=envl(ew,.28,.18,.9),arm=.85*crack+.2*Math.exp(-Math.max(0,ew-.46)*5)*Math.sin(Math.max(0,ew-.46)*22)*(ew>.46?1:0)+.07*Math.sin(t*1.6)+.04*Math.sin(t*.7);
  const sw=Math.sin(t*1.85)*.17+rock*5;
  return{art:[[-.4*toss+.03*Math.sin(t*1.3),-.006*toss],[rock,0],[roll*1.22,0],[roll,0],[-arm,0],[sw,0],[Math.sin(t*1.85+.6)*.17+rock*5,0]]}},
 // moonlight breaks over the castle; a window in the keep goes out; wolves howl and their eyes open in the trees, pair by pair
 dracula(t,dt,S,L){const em=ev(S,'m',t,11,19),k=envl(em,2.6,4.5,3.4);
  const ew=ev(S,'win',t,13,22);let wi=.95;if(S.win.c>0){if(ew<.9)wi=.95*((Math.sin(ew*60)>0)?1:.15);else if(ew<10)wi=0;else wi=.95*smoothstep(10,11,ew)}
  if(!S.howl)S.howl={n:t+2.2,t0:-99,c:0};
  // a fresh arrival is greeted by a howl a couple of seconds in, unless the pack has only just called
  if(L.arr!=null&&S.arr0!==L.arr){S.arr0=L.arr;if(t-S.howl.t0>11&&S.howl.n>L.arr+2.2)S.howl.n=L.arr+2.2}
  const eh=ev(S,'howl',t,10,17);if(S.howl.c!==S.hc){S.hc=S.howl.c;if(L.visible&&S.howl.c>0)sfx('howl')}
  const Lo={0:{i:.3+.55*k},5:{i:wi}};const P=[[1,2],[3,4],[6,7],[8,9],[10,11]],ord=S.ord||(S.ord=[2,0,3,4,1]);
  ord.forEach((j,n)=>{const t0=.6+n*.55,t1=9.5+n*.45;let o=S.howl.c>0?smoothstep(t0,t0+.25,eh)*(1-smoothstep(t1,t1+.5,eh)):0;
   const bk=S['bk'+j]||(S['bk'+j]={n:t+1+Math.random()*3});if(t>bk.n){bk.t0=t;bk.n=t+1.6+Math.random()*2.6}if(bk.t0!=null&&t-bk.t0<.15)o*=.05;
   o+=.5*envl(eh-.6-n*.5-9,.3,1.6,.6)*(j===ord[0]?1:0);
   Lo[P[j][0]]={i:2.6*o};Lo[P[j][1]]={i:2.6*o};Lo[12+j]={i:.5*o}});
  const g=.55+1.3*envl(ev(S,'g',t,6,11),1.2,2.2,2.6);
  return{moon:k,L:Lo,gust:g,art:trees(S,t,dt,g,[.075,.06,.065,.05,.055])}},
 // the hall breathes: five lamps swing on their chains, each on its own spring, a gust sets them going together; their light swings with them
 wonderland(t,dt,S,L){const g=envl(ev(S,'g',t,7,12),.8,1.6,3.5);const ia=L.ia||1.78,PV=[[.245,0],[.355,0],[.495,0],[.61,0],[.71,0]],LP=[[.24,.21],[.355,.27],[.497,.27],[.61,.3]];
  const an=PV.map((v,i)=>spr(S,'lp'+i,.05*g*(i%2?1:-1)*(1+.2*i)+.028*Math.sin(t*(.83+i*.11)+i*1.9),dt,2.6+i*.35,.35));
  const Lo={};LP.forEach((q,i)=>{const pv=PV[i],a=an[i],qx=(q[0]-pv[0])*ia,qy=q[1]-pv[1];Lo[i]={p:[pv[0]+(qx*Math.cos(a)-qy*Math.sin(a))/ia,pv[1]+qx*Math.sin(a)+qy*Math.cos(a)],i:.6+.25*Math.sin(t*(2.1+i)+i)*.3+.15*g}});
  Lo[4]={p:[.735+.03*an[4],.68],i:.45+.1*Math.sin(t*.7)};
  const sh=(bx,by,l,k)=>[bx+(bx-l[0])*k,by+(by-l[1])*k*.18];const T=sh(.31,.905,[(Lo[0].p[0]+Lo[2].p[0])/2,.24],.35),Dr=sh(.705,.845,Lo[3].p,.32);
  return{art:an.map(a=>[a,0]),L:Lo,wsh:[T[0],T[1],Dr[0],Dr[1],Lo[0].p[0],Lo[1].p[0],Lo[2].p[0],Lo[3].p[0]]}},
 // the hand in white samite lifts Excalibur, the blade catches a long glint, then sinks; rings spread; the wood answers the wind
 camelot(t,dt,S){const el=ev(S,'l',t,13,19),up=smoothstep(0,3,el)*(1-smoothstep(6.2,9.5,el));const dy=.032*up-.006*envl(el-9.5,.6,.6,1.2);
  const gl=envl(el-2.6,.35,1.1,1.6);const sink=envl(el-6.4,.8,2.4,3);const g=.5+.6*Math.pow(Math.max(0,Math.sin(t*.21)),3);
  const bd=.0055*Math.sin(t*.62)+.0025*Math.sin(t*1.41+.7)+.004*sink*Math.sin(t*2.3),br=.016*Math.sin(t*.62+1.1)+.006*Math.sin(t*1.7)+.012*sink*Math.sin(t*2.3+.5);
  return{pm:[0,-bd,br,0],art:[[.004*Math.sin(t*.8)*up,dy],...trees(S,t,dt,g,[.05,.056,.044,.04])],L:{0:{p:[.553,.39-dy],i:.35+2.3*gl,r:.024+.03*gl}},ring:.008+.022*sink,gust:g}},
 // the schooner pitches at anchor and her rigging swings; a squall goes through the palms
 'treasure-island'(t,dt,S,L){const eg=ev(S,'g',t,7,12),g=.35+1.5*envl(eg,1.4,2.6,3.2);
  S.sw=(S.sw||0)+dt*(.55+.16*Math.sin(t*.083)+.08*Math.sin(t*.031));S.sw2=(S.sw2||0)+dt*(1.31+.3*Math.sin(t*.11+1));const sA=.75+.35*Math.sin(t*.047+.4);
  const heel=envl(eg,.7,2.2,4.6),kick=spr(S,'kick',.03*heel,dt,eg<.9?14:2.2,eg<.9?3:1.1);
  // weight in the water: a gust presses her down, she rises late, and the press throws foam along the waterline
  const sink=spr(S,'sink',.0065*heel,dt,eg<1.2?9:1.6,eg<1.2?2.4:.95),hv=sA*(.0055*Math.sin(S.sw+1.3)+.0022*Math.sin(S.sw2*.8));
  const rot=sA*(.024*Math.sin(S.sw)+.009*Math.sin(S.sw2+.4))+kick,dy=hv-sink-.0015*heel;
  const pres=Math.max(0,Math.sin(S.sw+.9))*sA*.55+Math.min(1,Math.abs(S.kick&&S.kick.v||0)*28)+heel*.7;
  const ia=L.ia||1.78,cx=.82,cy=.6,lp=(x,y)=>{const qx=(x-cx)*ia,qy=y-cy,a=rot;return[cx+(qx*Math.cos(a)-qy*Math.sin(a))/ia,cy+qx*Math.sin(a)+qy*Math.cos(a)+dy]};
  return{gust:g,pm:[0,-dy,rot,0],wash:[.835,.596,.11,Math.min(1.4,pres)],L:{0:{p:lp(.712,.535)}},art:trees(S,t,dt,g,[.045,.05,.04,.03,.012])}},
 // the Jolly Roger rolls at anchor, her lanterns swing; the crocodile crosses the lagoon; Tink leaves dust; the old trees creak
 neverland(t,dt,S,L){const an=Math.sin(t*.75)*.035+.008*Math.sin(t*1.9),cx=.775,cy=.6,ia=L.ia||1.78;const rot=(x,y)=>{const qx=(x-cx)*ia,qy=y-cy,a=an;return[cx+(qx*Math.cos(a)-qy*Math.sin(a))/ia,cy+qx*Math.sin(a)+qy*Math.cos(a)]};
  const l1=rot(.8,.57),l2=rot(.735,.575);l1[0]+=.003*Math.sin(t*2.2);l2[0]+=.003*Math.sin(t*2.2+.8);l1[1]+=.0015*Math.abs(Math.sin(t*2.2));l2[1]+=.0015*Math.abs(Math.sin(t*2.2+.8));
  if(!S.c)S.c={n:t+3,t0:-99,c:0};if(L.arr!=null&&S.arr0!==L.arr){S.arr0=L.arr;if(t-S.c.t0>16&&S.c.n>L.arr+3.5)S.c.n=L.arr+3.5}
  const ec=ev(S,'c',t,15,24);let wake=[0,0,1,0];if(S.c.c>0&&ec<15){const k=ec/15;wake=[.335+.29*k,.645+.008*Math.sin(k*5),1,envl(ec,1.5,11.5,2)];
    if(wake[3]>.3&&L.visible){S.tick=(S.tick||0)-dt;if(S.tick<=0){S.tick=.55;sfx('tick')}}}
  S.tr=S.tr||[];S.tt=(S.tt||0)-dt;if(L.tk&&S.tt<=0){S.tt=.09;S.tr.unshift([L.tk.x+(Math.random()-.5)*.004,L.tk.y+.004+Math.random()*.004,1]);S.tr.length=Math.min(6,S.tr.length)}
  for(const q of S.tr){q[2]=Math.max(0,q[2]-dt*1.6);q[1]+=dt*.006}const g=.6+.9*Math.pow(Math.max(0,Math.sin(t*.17)),2);
  return{L:{1:{p:l1},2:{p:l2}},wake,tk:S.tr,pm:[0,0,an,0],gust:g,art:trees(S,t,dt,g,[.034,.04,.046])}},
 // the Nautilus rides the deep: she rises and settles, noses down a little, turns, and her screw turns
 verne(t,dt,S){const ph=t*.41+.4*Math.sin(t*.07),dy=.007*Math.sin(ph)+.0025*Math.sin(t*1.13+.6),rot=spr(S,'pt',.046*Math.cos(ph)+.01*Math.sin(t*.29+1),dt,2.2,1.1)+.004*Math.sin(t*.9),yaw=.04*Math.sin(t*.16+.3)+.012*Math.sin(t*.37);S.pa=(S.pa||0)+dt*(4.2+1.2*Math.sin(t*.3));
  return{pm:[.007*Math.sin(t*.16+.3)+.002*Math.sin(ph),-dy,rot,yaw],prop:S.pa}},
 // Zeus lifts the bolt; the cloak on his arm follows a beat late and swings back
 olympus(t,dt,S,L){const k=L.gk||0,kv=spr(S,'kk',k,dt,30,8);return{art:[[spr(S,'cl',-.065*Math.min(kv,1.2)+.02*Math.sin(t*.9)+.008*Math.sin(t*2.3),dt,4.2,.9),.004*kv]]}}
};
/* depth planes per plate (layers.py): the four cuts between sky, far, mid, near and foreground, at the quietest depths */
const LAYERS={"oz":{"w":[0.06,0.14,0.24,0.35],"t":[0.06,0.15,0.24,0.37]},"wonderland":{"w":[0.3,0.42,0.64,0.79],"t":[0.34,0.42,0.64,0.79]},"sherlock":{"w":[0.06,0.37,0.53,0.7],"t":[0.06,0.21,0.42,0.53]},"lovecraft":{"w":[0.06,0.14,0.24,0.49],"t":[0.06,0.14,0.22,0.44]},"dracula":{"w":[0.06,0.15,0.26,0.42],"t":[0.06,0.24,0.44,0.64]},"verne":{"w":[0.09,0.24,0.53,0.73],"t":[0.06,0.14,0.37,0.61]},"olympus":{"w":[0.24,0.39,0.55,0.75],"t":[0.06,0.18,0.44,0.7]},"camelot":{"w":[0.06,0.15,0.31,0.66],"t":[0.06,0.14,0.22,0.64]},"treasure-island":{"w":[0.06,0.14,0.31,0.66],"t":[0.06,0.17,0.37,0.66]},"neverland":{"w":[0.06,0.17,0.37,0.66],"t":[0.06,0.14,0.28,0.61]},"hero-stitched-world":{"w":[0.06,0.14,0.22,0.44],"t":[0.06,0.14,0.28,0.61]}};const MOBILE_NOLAY=false;
const HAND={oz:'gold',wonderland:'pen',sherlock:'press',lovecraft:'chisel',dracula:'moon',verne:'brass',olympus:'inscr',camelot:'illum','treasure-island':'rope',neverland:'fairy','hero-stitched-world':'quill','atlas-base':'burin'};

function resolve(key,tall){const r0=resolve0(key,tall),ly=LAYERS[key];if(ly&&ly[tall?'t':'w']&&!MOBILE_NOLAY&&!r0.nolay)return Object.assign({},r0,{lay:ly[tall?'t':'w']});return r0}
function resolve0(key,tall){const src=WORLD[key]||WORLD.paper,m=tall&&TALL[key];
  if(!tall)return src;if(!m)return Object.assign({},src,{pm:null,prop:null,ozroad:null,lights:null,sway:null,bob:null,water:null,smoke:null,under:null,ring:null,cyc:null,rays:null,door:null,puff:null,foam:null,road:null,mover:null,gest:null,zm:null,art:null,moon:null,wake:null,csh:null,lift:null});
  const X=x=>(x-m[0])/m[1],R=r=>[X(r[0]),r[1],X(r[2]),r[3]];
  const o=JSON.parse(JSON.stringify(src));
  ['water','sway','bob'].forEach(k=>{if(o[k])o[k]=o[k].filter(v=>!v.w).map(v=>Object.assign(v,{r:R(v.r)}))});
  if(o.lights)o.lights=o.lights.filter(v=>!v.w).map(v=>{const pp=v.tp||v.p;return Object.assign(v,{p:[X(pp[0]),pp[1]],r:v.r/m[1]*(v.eye?.6:1)})});
  if(o.smoke)o.smoke.r=R(o.smoke.r);if(o.under)o.under.r=R(o.under.r);if(o.ring)o.ring=[X(o.ring[0]),o.ring[1],o.ring[2]];
  if(o.cyc)o.cyc.x=X(o.cyc.x);if(o.rays)o.rays.p=[X(o.rays.p[0]),o.rays.p[1]];
  if(o.door){o.door.gap=R(o.door.gap);o.door.carve=R(o.door.carve)}if(o.puff)o.puff.p=[X(o.puff.p[0]),o.puff.p[1]];if(o.foam)o.foam=R(o.foam);if(o.flash)o.flash.p=[X(o.flash.p[0]),o.flash.p[1]];if(o.gest)o.gest.pv=[X(o.gest.pv[0]),o.gest.pv[1]];if(o.zm)o.zm.c=[X(o.zm.c[0]),o.zm.c[1]];o.tallMap=m;if(o.tallFog&&o.fog)o.fog.d=o.tallFog;if(o.tallLift)o.lift=o.tallLift;
  if(o.art)o.art=o.art.map(a=>a.d?Object.assign(a,{c:[X(a.c[0]),a.c[1]]}):Object.assign(a,{r:R(a.r),pv:[X(a.pv[0]),a.pv[1]]}));if(o.moon)o.moon.c=[X(o.moon.c[0]),o.moon.c[1]];if(o.csh)o.csh=R(o.csh);if(o.pm)o.pm={r:R(o.pm.r),c:[X(o.pm.c[0]),o.pm.c[1]],g:o.pm.g};if(o.prop)o.prop={p:[X(o.prop.p[0]),o.prop.p[1]],r:o.prop.r*(o.prop.tr||1)};if(o.pan)delete o.pan;
  return o}

/* ---------------- shader ---------------- */
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
function FS(c){const n=a=>a?a.length:0,f=c.fx||{};
 const def=[['NW',n(c.water)],['NS',n(c.sway)],['NB',n(c.bob)],['NL',n(c.lights)],['RAYS',c.rays?1:0],['FOG',c.fog?1:0],['SKY',c.sky?1:0],
  ['STARS',f.stars?1:0],['SHIM',f.shim?1:0],['VERT',f.vert?1:0],['CAUS',f.caus?1:0],['CYC',c.cyc?1:0],['UNDER',c.under?1:0],['SMOKE',c.smoke?1:0],['RING',c.ring?1:0],['DUSK',c.dusk?1:0],['DOOR',c.door?1:0],['ROAD',c.road?1:0],['PUFF',c.puff?1:0],['RR',c.rr?1:0],['FOAM',c.foam?1:0],['GEST',c.gest?1:0],['ZM',c.zm?1:0],['NA',n(c.art)],['MOON',c.moon?1:0],['WAKE',c.wake?1:0],['CSH',c.csh?1:0],['LIFT',c.lift?1:0],['TKT',c.mover==='tink'?1:0],['OCT',MOBILE?3:4],['LAY',c.lay?1:0],['PM',c.pm&&c.lay?1:0],['PROP',c.prop?1:0],['OZR',c.ozroad?1:0],['WSH',c.wsh?1:0]];
 return `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
${def.map(([k,v])=>`#define ${k} ${v}`).join('\n')}
varying vec2 v;uniform sampler2D uI,uD;uniform vec2 uRes;
uniform vec4 uA,uB,uC,uE;
#if NW>0
uniform vec4 uW[NW],uWP[NW];
#endif
#if NS>0
uniform vec4 uS[NS],uSP[NS];
#endif
#if NB>0
uniform vec4 uBo[NB],uBP[NB];
#endif
#if NL>0
uniform vec4 uL[NL],uLC[NL];
#endif
uniform vec4 uRy,uRyC,uF,uFP,uSk,uFx,uU,uRg,uG,uSm,uFl,uT0,uT1,uTs,uM,uMC,uDr,uDq,uRd,uPf,uFo,uGs,uGa,uZm,uZc;
#if NL>0
uniform vec4 uLR[NL];
#endif
#if NA>0
uniform vec4 uAr[NA],uAp[NA],uAq[NA];
#endif
uniform vec4 uMo,uWk,uCs,uLi,uDl,uMz,uPr,uPm,uPc,uPp,uHw;
#if LAY
uniform vec4 uLt;uniform sampler2D uBk;
#endif
#if TKT
uniform vec4 uTk[6];
#endif
#if OZR
uniform vec4 uOz;
#endif
#if WSH
uniform vec4 uWs0,uWs1;
#endif
#if ROAD
uniform sampler2D uR;uniform vec4 uSt,uIg[6];
#endif
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float rm(vec2 p,vec4 r){const float e=.022;return smoothstep(r.x-e,r.x+e,p.x)*smoothstep(r.z+e,r.z-e,p.x)*smoothstep(r.y-e,r.y+e,p.y)*smoothstep(r.w+e,r.w-e,p.y);}
#if LAY
float lzlo(int k){return k==0?-1.:k==1?uLt.x:k==2?uLt.y:k==3?uLt.z:uLt.w;}
float lzhi(int k){return k==0?uLt.x:k==1?uLt.y:k==2?uLt.z:k==3?uLt.w:2.;}
#endif
void main(){
 float t=uA.x,zoom=uA.y,par=uA.z,rev=uA.w,mono=uB.x,ptrA=uB.y,ia=uB.w;
 vec2 uv=v;float ca=uRes.x/uRes.y;vec2 p=uv;
 if(ca>ia)p.y=(uv.y-.5)*ia/ca+.5;else p.x=(uv.x-.5)*ca/ia+.5;
 p=(p-.5)/zoom+.5+uE.zw;float tk=smoothstep(.04,.2,uE.w);float oob=max(smoothstep(mix(.975,.8,tk),mix(1.035,1.,tk),p.y),max(smoothstep(.997,1.015,p.x),smoothstep(.003,-.015,p.x)));
#if VERT
 {float d0=texture2D(uD,p).r;p=(p-vec2(.5,.44))*(1.+uFx.z*sin(t*.29)*(1.-d0))+vec2(.5,.44);}
#endif
 vec2 off=uC.xy*par;float d;
#if LAY
 // five cut-out planes, front to back: each plane is found where its own depth puts it (so ground stays whole inside a plane),
 // the nearest plane that covers this point wins, and what a plane uncovers comes from the backfill painted behind it
 vec2 pf=p,pb=p,pk=p;float Lf=0.,Lb=0.,acc=0.,lzf=.5,lzb=.5;bool gotk=false;vec2 vp=vec2(.5,.46);
 for(int i=0;i<5;i++){int k=4-i;float lo=lzlo(k),hi=lzhi(k),zc=clamp((max(lo,0.)+min(hi,1.))*.5,0.,1.);
  vec2 q=vp+(p-vp)/(1.+uDl.x*zc)+off*(zc-.5);float dq=clamp(texture2D(uD,q).r,max(lo,0.),min(hi,1.));
  q=vp+(p-vp)/(1.+uDl.x*dq)+off*(dq-.5);float dk=texture2D(uD,q).r;
  const float e=.014;float m=smoothstep(lo-e,lo+e,dk)*(1.-smoothstep(hi-e,hi+e,dk));
#if PM
  {float wm=rm(p,uPr);if(wm>.001){vec2 cc=uPc.xy;vec2 r0=(q-cc)*vec2(ia,1.);float an=-uPm.z*wm;r0=vec2(r0.x*cos(an)-r0.y*sin(an),r0.x*sin(an)+r0.y*cos(an));
   vec2 qm=cc+vec2(r0.x/ia/(1.+uPc.z*wm),r0.y)-uPm.xy*wm;vec2 dl=vec2(.0045,.0075);
   // the painted outline runs a few pixels past the depth edge: take the cut-out a little generously so no ghost of it stays behind
   float dm=max(max(texture2D(uD,qm).r,max(texture2D(uD,qm+vec2(dl.x,0.)).r,texture2D(uD,qm-vec2(dl.x,0.)).r)),max(texture2D(uD,qm+vec2(0.,dl.y)).r,texture2D(uD,qm-vec2(0.,dl.y)).r));
   float dv=max(max(dk,max(texture2D(uD,q+vec2(dl.x,0.)).r,texture2D(uD,q-vec2(dl.x,0.)).r)),max(texture2D(uD,q+vec2(0.,dl.y)).r,texture2D(uD,q-vec2(0.,dl.y)).r));
   if(dm>uPm.w){q=qm;dk=max(texture2D(uD,qm).r,uPm.w+.01);m=smoothstep(lo-e,lo+e,dk)*(1.-smoothstep(hi-e,hi+e,dk));}else if(dv>uPm.w){dk=9.;m=0.;}}}
#endif
  if(!gotk&&dk>hi+e*.5){pk=q;gotk=true;}
  float a=m*(1.-acc);if(a>Lf){Lb=Lf;pb=pf;lzb=lzf;Lf=a;pf=q;lzf=zc;}else if(a>Lb){Lb=a;pb=q;lzb=zc;}acc+=a;}
 if(!gotk)pk=pf;float Lr=max(0.,1.-Lf-Lb);p=pf;d=texture2D(uD,p).r;float lz=(Lf*lzf+Lb*lzb+Lr*lzb)/max(Lf+Lb+Lr,1e-3);vec2 p0=p;
#else
 d=texture2D(uD,p).r;vec2 p1=p+off*(d-.5);d=texture2D(uD,p1).r;p=p+off*(d-.5);float lz=d;
#endif
#if NS>0
 for(int i=0;i<NS;i++){vec4 r=uS[i],s=uSP[i];float w=rm(p,r);float k=s.w>.5?clamp((r.w-p.y)/(r.w-r.y),0.,1.):(s.w<-.5?clamp((p.y-r.y)/(r.w-r.y),0.,1.):1.);
  p.x+=w*k*s.x*(1.+uZm.z)*(sin(t*s.z*(1.+uZm.z*.6)+p.y*s.y+p.x*3.)+.5*sin(t*s.z*1.73+p.x*s.y*.7+1.3));}
#endif
#if NB>0
 for(int i=0;i<NB;i++){vec4 r=uBo[i],s=uBP[i];float ph=t*s.z+float(i)*1.7;float w=rm(p,r);if(s.w>0.)w*=smoothstep(s.w-.08,s.w+.04,d);
  vec2 c=vec2((r.x+r.z)*.5,r.w);vec2 q=p-c;float an=sin(ph)*s.y;vec2 qa=vec2(q.x*ia,q.y);qa=vec2(qa.x*cos(an)-qa.y*sin(an),qa.x*sin(an)+qa.y*cos(an));
  p=mix(p,c+vec2(qa.x/ia,qa.y)+vec2(0.,cos(ph*1.1)*s.x),w);}
#endif
 float wat=0.,rgw=0.;
#if GEST
 {vec2 q=(p-uGs.xy)*vec2(ia,1.);float rr=length(q);float an=atan(-q.y,q.x);
  float m=(1.-smoothstep(uGa.y,uGa.y+uGa.z,abs(an-uGa.x)))*(1.-smoothstep(uGs.w*.8,uGs.w,rr));
  float a=uGs.z*m,cs=cos(a),sn=sin(a);vec2 u2=vec2(q.x,-q.y);u2=vec2(u2.x*cs-u2.y*sn,u2.x*sn+u2.y*cs);p=uGs.xy+vec2(u2.x/ia,-u2.y);}
#endif
#if NA>0
 for(int i=0;i<NA;i++){vec4 r=uAr[i],s=uAp[i],g=uAq[i];float m;
  if(r.z<0.){vec2 qq=(p-r.xy)*vec2(ia,1.);m=1.-smoothstep(-r.z*.84,-r.z,length(qq));}
  else{const float e=.012;m=smoothstep(r.x-e,r.x+e,p.x)*smoothstep(r.z+e,r.z-e,p.x)*smoothstep(r.y-e,r.y+e,p.y)*smoothstep(r.w+e,r.w-e,p.y);}
  if(g.y!=g.x)m*=smoothstep(g.y,g.x,p.y);
  // trees send their canopy lag offset by 10 in w: the crown turns further than the trunk, so the top visibly trails and overshoots
  if(m>0.){float yw=s.w,lg=0.;if(yw>5.){lg=yw-10.;yw=0.;}vec2 q=(p-s.xy)*vec2(ia,1.);float a=-(s.z*m+lg*m*m);float cs=cos(a),sn=sin(a);q=vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs);p=s.xy+vec2(q.x/ia,q.y);p.y+=yw*m;}}
#endif
#if ZM
 {vec2 vp=vec2(.5,.4);p=vp+(p-vp)*vec2(1.-uZm.y*.35,1.+uZm.y);
  vec2 q=(p-uZc.xy)*vec2(ia,1.);float m=exp(-dot(q,q)/(uZc.z*uZc.z*.35));p=uZc.xy+(p-uZc.xy)/mix(1.,uZm.x,m);}
#endif
#if NW>0
 for(int i=0;i<NW;i++){vec4 r=uW[i],s=uWP[i];float w=rm(p,r);if(w>0.){wat=max(wat,w);
  float pr=mix(.45,1.4,clamp((p.y-r.y)/(r.w-r.y),0.,1.));
  vec2 nn=vec2(vn(vec2(p.x*s.y*.25,p.y*s.y+t*s.z))-.5,vn(vec2(p.x*s.y*.5+t*s.z*.6,p.y*s.y*1.3))-.5);
  p+=w*pr*s.x*(nn*2.+vec2(0.,sin(p.y*s.y*1.5-t*s.z*2.)*.5));
  p.y+=w*pr*s.w*(sin(p.x*5.+t*.55)+.6*sin(p.x*11.-t*.9));}}
#endif
#if RING
 {vec2 q=(p-uRg.xy)*vec2(ia,ia*3.2);float r=length(q)+1e-4;float wv=sin(r*55.-t*2.2)*exp(-r*2.2)*smoothstep(0.,.04,r);p+=(q/r)*vec2(1./ia,1./(ia*3.2))*wv*uRg.z;rgw=wv;}
#endif
#if WAKE
 if(uWk.w>0.){vec2 q=(p-uWk.xy)*vec2(ia,1.);float dx=-q.x*uWk.z,dy=q.y*3.4;float bh=smoothstep(0.,.006,dx)*exp(-dx*6.);
  float arm=abs(dy)-dx*.38;float rip=bh*sin(dx*300.-t*7.)*exp(-arm*arm*2600.)*uWk.w;p.y+=rip*.0016;p.x+=rip*.0008;}
#endif
#if SMOKE
 {float w=rm(p,uSm);p+=w*uFx.w*vec2(vn(vec2(p.x*14.,p.y*9.+t*.55))-.5,vn(vec2(p.x*9.+3.,p.y*14.+t*.75))-.5);}
#endif
 #if DOOR
 {float w=rm(p,uDq);float cr=.5+.5*sin(t*.05);p+=w*.004*cr*vec2(sin(t*.23+p.y*38.),cos(t*.19+p.x*31.));}
#endif
#if RR
 if(wat>0.){vec2 g=p*vec2(46.*ia,46.);vec2 cl=floor(g);float rn=h21(cl);float ph=fract(t*.55+rn*7.);vec2 q=fract(g)-.5-(vec2(h21(cl+5.),h21(cl+9.))-.5)*.4;float r=length(q);
  float ring=sin((r-ph*.5)*60.)*exp(-pow((r-ph*.5)*10.,2.))*(1.-ph);p+=wat*(q/(r+1e-3))*ring*.0012*step(.45,rn);}
#endif
 d=texture2D(uD,p).r;
 float sky=0.;
#if SKY
 sky=smoothstep(uSk.x,uSk.x*.25,d);
 if(sky>0.){vec2 sp=p*vec2(2.,3.);float n1=fbm(sp+vec2(t*uSk.z,0.));float n2=fbm(sp*1.3+vec2(-t*uSk.z*.6,t*uSk.z*.2)+5.);p+=sky*uSk.y*vec2(n1-.5,n2-.5);}
#endif
 p=clamp(p,.001,.999);
#if LAY
 vec2 dp=p-p0;vec3 c=texture2D(uI,p).rgb*Lf;if(Lb>.004)c+=texture2D(uI,clamp(pb+dp,.001,.999)).rgb*Lb;if(Lr>.004)c+=texture2D(uBk,clamp(pk+dp,.001,.999)).rgb*Lr;c/=max(Lf+Lb+Lr,1e-3);
#else
 vec3 c=texture2D(uI,p).rgb;
#endif
 float lum=dot(c,vec3(.299,.587,.114));c*=1.+rgw*.22;
#if SKY
 if(sky>0.){float cs=fbm(p*vec2(3.,5.)+vec2(t*uSk.z*1.6,0.));c*=1.-sky*uSk.w*(cs-.45)*2.;}
#endif
 if(wat>0.){float g=vn(vec2(p.x*230.,p.y*60.+t*1.2))*vn(vec2(p.x*90.-t*.7,p.y*150.));c+=wat*smoothstep(.55,.92,g)*smoothstep(.3,.8,lum)*.32;}
#if SHIM
 {vec2 px=vec2(1./900.,1./506.);
  float lx=dot(texture2D(uI,p+vec2(px.x,0.)).rgb-texture2D(uI,p-vec2(px.x,0.)).rgb,vec3(.333));
  float ly=dot(texture2D(uI,p+vec2(0.,px.y)).rgb-texture2D(uI,p-vec2(0.,px.y)).rgb,vec3(.333));
  float edge=smoothstep(.03,.14,length(vec2(lx,ly)));
  float gold=smoothstep(.04,.18,c.r-c.b)*smoothstep(.3,.62,lum);
  float green=smoothstep(.0,.08,c.g-max(c.r*.92,c.b));
  float sw=fract((p.x*ia*.5-p.y*.42)*.55-t*.032);float band=exp(-pow((sw-.5)*6.5,2.));
  c+=vec3(1.,.86,.52)*gold*band*.2*(.5+.5*edge);
  c=mix(c,c*vec3(.95,1.07,.97),green*(.1+.12*band));
  vec2 g=p*vec2(120.*ia/1.78,68.);vec2 cl=floor(g);float rn=h21(cl);vec2 fq=fract(g)-.5-(vec2(h21(cl+3.),h21(cl+7.))-.5)*.5;
  float tw=pow(max(0.,sin(t*(.5+rn*1.1)+rn*40.)),5.);
  float gl=smoothstep(.36,0.,length(fq));gl*=gl;
  gl*=step(.62,rn)*tw*(.3+.7*band)*max(gold,green*.7)*(.35+.65*edge);
  c+=gl*vec3(1.,.9,.6)*1.1;}
#endif
#if STARS
 {vec2 g=p*vec2(170.,96.);vec2 cl=floor(g);float rn=h21(cl);vec2 fq=fract(g)-.5-(vec2(h21(cl+3.),h21(cl+7.))-.5)*.6;
  float st=smoothstep(.1,0.,length(fq))*step(.94,rn)*(.45+.55*sin(t*(1.3+rn*3.)+rn*20.));c+=st*(1.-d)*smoothstep(.45,.0,p.y)*vec3(1.,.97,.9)*.9;}
#endif
 vec3 eyeC=vec3(0.);
#if PROP
 {vec2 q=(p-uPp.xy)*vec2(ia,1.);float R=uPp.z;
  // the screw disc is edge-on to us: a narrow ellipse; three blades sweep round it
  vec2 e=vec2(q.x/(R*.34),q.y/R);float rr=length(e);float disc=1.-smoothstep(.92,1.05,rr);
  float bl=0.,fr=0.,rim=0.;for(int i=0;i<3;i++){float a=uPp.w+float(i)*2.0944;vec2 tip=vec2(cos(a)*.34,sin(a));float cf=cos(a);
   vec2 dv=vec2(e.x*.34,e.y);float h=clamp(dot(dv,tip)/dot(tip,tip),0.,1.);float dd=length(dv-tip*h);float wdt=mix(.05,.16,sin(h*3.1416))*(.75+.25*abs(cf));
   float b=(1.-smoothstep(wdt*.75,wdt,dd))*step(.08,h);bl=max(bl,b);fr=max(fr,b*step(0.,cf));rim=max(rim,b*smoothstep(wdt*.3,wdt*.7,dd)*(.45+.55*max(cf,0.))*h);}
  float hub=1.-smoothstep(.12,.2,length(vec2(e.x*.34,e.y)));
  vec3 ink=vec3(.06,.08,.08);c=mix(c,ink+c*.25,clamp(bl*.85+hub*.9,0.,1.));c+=fr*vec3(.1,.13,.12)*smoothstep(.2,.9,rr);
  c=mix(c,c*vec3(.8,.9,.9),disc*.2*(1.-bl));
  // sea light catches the bronze edge of each blade as it turns, so the screw reads against dark water
  c+=rim*vec3(.5,.62,.52)*1.5+bl*vec3(.04,.07,.06);
  // a trail of bubbles streams back from the screw
  float u=(p.x-uPp.x)*ia/(R*9.);if(u>0.&&u<1.){float sp=.25+u*1.4;float v=(p.y-uPp.y+u*R*1.6)/(R*sp);
   vec2 g=vec2(u*26.-t*2.6,v*3.);vec2 cl=floor(g);float rn=h21(cl);vec2 f=fract(g)-.5-(vec2(h21(cl+3.),h21(cl+7.))-.5)*.5;float br=.12+.2*h21(cl+11.);
   float ring=exp(-pow((length(f*vec2(1.,1.3))-br)*24.,2.))*step(.45,rn)*smoothstep(1.4,.4,abs(v))*(1.-u)*smoothstep(0.,.06,u);
   c+=ring*vec3(.65,.85,.82)*.55;}}
#endif
#if WSH
 {// the hall answers its lamps: shadows under the glass table and the little door slide as the lamps swing, and lamplight runs along the polished wainscot
  vec2 q=(p-uWs0.xy)*vec2(ia,1.);float st=exp(-pow(q.x/.2,2.)-pow(q.y/.028,2.));
  vec2 q2=(p-uWs0.zw)*vec2(ia,1.);float sd=exp(-pow(q2.x/.1,2.)-pow(q2.y/.02,2.));
  c*=1.-.42*st-.36*sd;
  float wy=smoothstep(.4,.46,p.y)*(1.-smoothstep(.58,.64,p.y))*(1.-smoothstep(.38,.43,p.x)*smoothstep(.6,.55,p.x));
  float gw=0.;for(int i=0;i<4;i++){float lx=i==0?uWs1.x:i==1?uWs1.y:i==2?uWs1.z:uWs1.w;gw+=exp(-pow((p.x-lx)*ia*4.2,2.));}
  c+=wy*gw*vec3(1.,.86,.62)*.11*(.4+.6*smoothstep(.35,.85,lum));}
#endif
#if OZR
 {// the brick road runs with light toward the gate; the city breathes green
  float wx=uOz.x+p.x*uOz.y;float s=clamp((1.-p.y)/.2,0.,1.);float xl=mix(.04,.5,s),xr=mix(.48,.665,s);float rd=smoothstep(xl-.01,xl+.03,wx)*smoothstep(xr+.01,xr-.03,wx)*smoothstep(.79,.815,p.y);
  float yel=smoothstep(.02,.12,c.r-c.b)*smoothstep(.25,.6,lum)*smoothstep(.82,.98,c.r/max(c.g,.01));
  // light pulses run up the bricks to the gate
  float pu=pow(.5+.5*sin(s*11.-t*1.6),6.)+.55*pow(.5+.5*sin(s*27.-t*2.9+1.),10.);
  float lane=1.-abs((wx-mix(xl,xr,.5))/max(xr-xl,.01))*1.6;lane=clamp(lane,0.,1.);
  c+=rd*yel*pu*vec3(1.,.82,.4)*.22;
  // the road keeps its own yellow above the text shade, warming toward the gate, so it reads in the full plate
  eyeC+=rd*yel*(c*vec3(1.1,.97,.58)*(.85+.3*s)+pu*lane*vec3(1.,.8,.36)*(.25+.3*s));
  eyeC+=rd*smoothstep(.75,1.,s)*vec3(.5,.42,.16)*(.35+.65*pow(.5+.5*sin(s*11.-t*1.6),6.))*.35;
  // the city lives: an emerald shimmer travels across its towers, window glints come and go, the walls pulse
  float gr=smoothstep(.0,.07,c.g-max(c.r*.95,c.b))*step(p.y,.82);float br=.5+.5*sin(t*.62)*sin(t*.23+.7);
  float band=exp(-pow((p.x*ia*.55+p.y*.35)-mod(t*.11,2.6)+.3,2.)*22.);
  vec2 cell=floor(vec2(p.x*ia,p.y)*vec2(70.,70.));float hh=h21(cell);vec2 fc=fract(vec2(p.x*ia,p.y)*70.)-.5;
  float gl=step(.93,hh)*pow(max(0.,sin(t*(.6+hh*1.3)+hh*60.)),24.)*exp(-dot(fc,fc)*18.);
  c+=gr*vec3(.1,.28,.13)*(.25+.75*br)*.55+gr*band*vec3(.14,.42,.2)*.55;
  c+=smoothstep(.55,.85,wx)*step(p.y,.78)*smoothstep(.2,.5,gr)*gl*vec3(1.,.9,.55)*.8;}
#endif
#if CYC
 {float cx=uFx.y+sin(p.y*7.+t*.4)*.012+sin(t*.13)*.01;float y0=.3,y1=.8;float yy=clamp((y1-p.y)/(y1-y0),0.,1.);float w=mix(.006,.055,pow(yy,1.5));float dx=(p.x-cx)/w;
  float ins=smoothstep(1.,.5,abs(dx))*smoothstep(y0-.03,y0+.08,p.y)*smoothstep(y1+.01,y1-.03,p.y);
  float bands=.5+.5*sin(dx*3.+p.y*90.-t*4.);float hat=.5+.5*sin((p.x*ia+p.y)*700.);
  float dk=ins*(.35+.45*bands)*(.6+.4*hat)*smoothstep(.2,.06,d);c=mix(c,c*vec3(.52,.5,.43),dk*uFx.x);}
#endif
#if UNDER
 {float w=rm(p,uU)*wat;float s=fbm(p*vec2(3.,9.)+vec2(t*.025,sin(t*.07)*.3));float s2=fbm(p*vec2(7.,4.)-vec2(t*.04,0.)+11.);
  float sh=smoothstep(.55,.7,s)*smoothstep(.42,.62,s2);c*=1.-w*sh*.5;}
#endif
#if CAUS
 {vec2 q=p*vec2(9.,6.);float a=vn(q+vec2(t*.3,t*.2))+vn(q*1.7-vec2(t*.25,-t*.15));float cs=pow(1.-abs(a-1.),8.);c+=cs*.24*smoothstep(.12,.6,lum)*vec3(.7,1.,.95);}
#endif
#if RAYS
 {vec2 dir=p-uRy.xy;float acc=0.;vec2 s=p;for(int i=0;i<12;i++){s-=dir*(1./14.);float l=dot(texture2D(uI,clamp(s,0.,1.)).rgb,vec3(.333));acc+=smoothstep(.6,.95,l)*(1.-float(i)/14.);}
  acc/=8.;float fl=.75+.25*sin(t*.4)+.1*sin(t*1.3);c+=uRyC.rgb*acc*uRy.z*fl*(1.-d*.6);}
#endif
#if MOON
 {vec2 q=(p-uMo.yz)*vec2(ia,1.);float m=exp(-dot(q,q)/(uMo.w*uMo.w));float hi=smoothstep(.1,.5,lum);
  c=mix(c,c*vec3(1.22,1.32,1.55)+vec3(.04,.05,.075),uMo.x*m*hi*.9);c*=1.-.3*(1.-uMo.x)*m*(1.-hi*.5);
  c+=vec3(.55,.62,.75)*uMo.x*.08*(1.-d)*smoothstep(.45,.0,p.y);}
#endif
#if CSH
 {float w=rm(p,uCs);float s=fbm(p*vec2(2.2,3.6)+vec2(-t*.035,t*.006));c*=1.-w*smoothstep(.48,.66,s)*.34*(.4+.6*(1.-d));}
#endif
#if LIFT
 {float b=smoothstep(uLi.x-.05,uLi.x+.05,p.y)*smoothstep(uLi.y+.05,uLi.y-.05,p.y);c+=b*uLi.z*smoothstep(.12,.7,lum)*(c+.05);
  float gl=pow(vn(vec2(p.x*260.+t*.6,p.y*70.-t*.3)),10.)*smoothstep(.3,.7,lum);c+=b*uLi.w*gl*vec3(.75,.9,.85)*1.4;}
#endif
#if WAKE
 if(uWk.w>0.){vec2 q=(p-uWk.xy)*vec2(ia,1.);float dx=-q.x*uWk.z,dy=q.y*1.6;float W=uWk.w;
  float bh=smoothstep(0.,.004,dx)*exp(-dx*3.6);float arm=abs(dy)-dx*.34;
  // three ruled lines on each arm, the engraver's way of drawing a wake
  float ln=0.,fm=0.;for(int i=0;i<3;i++){float o=float(i)*.0062+.001;float a=arm+o;ln+=exp(-a*a*3.3e5)*(1.-float(i)*.25);fm+=exp(-pow(arm+o-.0031,2.)*6.e5);}
  float chev=smoothstep(.55,1.,sin(dx*420.-t*6.+abs(dy)*300.))*exp(-arm*arm*4.e4)*step(arm,.0);
  c*=1.-clamp(ln*.8+chev*.3,0.,.85)*bh*W;c=mix(c,vec3(.93,.94,.9),clamp(fm*.95,0.,.9)*bh*W);
  // a low back breaks the water: a row of scutes behind the head, inked, with light on their tops
  float bk=smoothstep(.002,.006,dx)*smoothstep(.05,.032,dx);float sc=smoothstep(.35,.85,sin(dx*700.));float rid=exp(-dy*dy*1.2e5);
  c=mix(c,vec3(.07,.08,.06),bk*rid*(.55+.4*sc)*W);c+=bk*exp(-pow(dy+.0022,2.)*1.5e5)*sc*vec3(.5,.52,.45)*W*.6;
  float hd=exp(-(q.x*q.x*3000.+dy*dy*9000.));c=mix(c,vec3(.08,.09,.07),hd*W*.85);
  vec2 e1=q-vec2(-uWk.z*.005,-.004);c+=exp(-dot(e1,e1)*2.5e5)*W*vec3(1.,.9,.5)*.9;}
#endif
#if FOG
 {vec2 fq=uv*vec2(1.6*max(ca,1.),3.2);float s=uFP.w;vec2 o1=off*9.;
  float band=smoothstep(uFP.x-.12,uFP.x+.1,p.y)*smoothstep(uFP.y+.12,uFP.y-.05,p.y);
  float wf=smoothstep(.5,.15,lz),wm=smoothstep(.8,.45,lz);
  float ff=fbm(fq*.8+o1*.25+vec2(t*s*.55,0.))*.75+vn(fq*1.5+vec2(-t*s*.7,t*.003)+7.)*.5-.3;
  float fm=fbm(fq*1.25+o1*.8+vec2(t*s*1.25,t*s*.1)+3.)*.75+vn(fq*2.3+vec2(-t*s*1.6,t*.004)+11.)*.5-.3;
  float fn=fbm(fq*2.+o1*2.+vec2(t*s*2.6,-t*s*.25)+9.)-.42;
  float dens=uF.w*(band+uFP.z*(1.-d)*.8)*(wf*ff*.75+wm*fm*.6)+uF.w*band*max(fn,0.)*.55;
  c=mix(c,uF.rgb,clamp(dens,0.,.82));}
#endif
#if DOOR
 {float cv=smoothstep(.32,.68,vn(vec2(t*.09,1.7))*.7+vn(vec2(t*.23,4.1))*.3);
  c*=.78+.32*cv;
  float gap=rm(p,uDr);float pu=.5+.5*sin(t*.55)*sin(t*.23+1.);
  c=mix(c,c*vec3(.5,.72,.6)+vec3(.015,.05,.03)*pu,gap*.85);
  vec2 o=vec2((uDr.x+uDr.z)*.5,uDr.w-.04);vec2 q=(p-o)*vec2(ia,1.);
  float sp=length(q*vec2(.5,2.6));
  float fl=fbm(vec2(atan(q.x,.04-q.y)*2.4,sp*6.5-t*.45))*.8+fbm(p*vec2(9.,15.)+vec2(-t*.06,t*.035))*.5;
  float src=gap*smoothstep(uDr.y+.1,uDr.w,p.y);
  float spread=exp(-sp*sp*4.)*smoothstep(uDr.y+.15,uDr.w-.05,p.y)*smoothstep(uDr.w+.32,uDr.w,p.y);
  float fd=clamp((src*.8+spread)*(fl-.33)*1.9,0.,.82);
  c=mix(c,vec3(.6,.68,.64)*(.72+.38*cv),fd);
  c+=vec3(.06,.15,.1)*pu*fd*.7;}
#endif
#if FOAM
 {float w=rm(p,uFo);float ph=fract(t*.085-p.x*.42);float run=smoothstep(0.,.42,ph)*(1.-smoothstep(.42,1.,ph));
  float y=mix(uFo.w,uFo.y,run);float crest=exp(-pow((p.y-y)*85.,2.))*smoothstep(.0,.15,run);
  float sheet=smoothstep(y-.004,y+.012,p.y)*smoothstep(uFo.w,y,p.y)*(ph<.42?1.:1.-smoothstep(.42,.95,ph));
  float n=fbm(vec2(p.x*46.-t*.25,p.y*110.+t*.4));float lace=smoothstep(.42,.72,n);
  float brk=smoothstep(.3,.62,fbm(vec2(p.x*24.-t*.6,t*.15)));c=mix(c,vec3(.95,.945,.91),w*clamp(crest*brk*.6+sheet*lace*.5,0.,.75));}
 if(uHw.w>0.){float dx=(p.x-uHw.x)/uHw.z;float sp=1.-smoothstep(.75,1.15,abs(dx));float dyw=p.y-uHw.y;
  // the hull presses the sea: a broken white line hugs the waterline, and a lace of displaced water spreads below it
  float line=exp(-pow((dyw-.002)*260.,2.))*step(0.,dyw);float nn=fbm(vec2(p.x*70.-t*.7,p.y*160.+t*.5));
  float lace2=smoothstep(.45,.75,nn)*smoothstep(.0,.006,dyw)*(1.-smoothstep(.006,.03+.012*uHw.w,dyw));
  float k=clamp(uHw.w,0.,1.4);c=mix(c,vec3(.94,.94,.9),sp*clamp(line*(.15+.45*k)*smoothstep(.45,.75,nn+.1)+lace2*.5*k,0.,.7));
  c*=1.-sp*.18*k*smoothstep(.0,.004,dyw)*(1.-smoothstep(.004,.02,dyw));}
#endif
#if PUFF
 {float ph=fract(t/uPf.w);float k=smoothstep(0.,.25,ph)*(1.-smoothstep(.3,1.,ph));vec2 q=(p-uPf.xy-vec2(-.03*ph,-.035*ph))*vec2(ia,1.);
  float n=fbm(q*28.+vec2(0.,-t*.6));float m=exp(-dot(q,q)/(uPf.z*uPf.z*(1.+ph*3.)))*smoothstep(.35,.75,n);c=mix(c,vec3(.93,.9,.84),m*k*.55);}
#endif
#if NL>0
 for(int i=0;i<NL;i++){vec4 L=uL[i],C=uLC[i],X=uLR[i];vec2 q=(p-L.xy)*vec2(1.,1./ia);float r=length(q)/L.z;
  float fl=1.-L.w*(.55+.45*sin(t*9.+float(i)*7.))*vn(vec2(t*5.,float(i)*3.));fl*=1.-X.y*(.5-.5*sin(t*.7+float(i)*1.3));
  float hl=exp(-r*r*1.2)*.9+exp(-r*1.6)*.28;
  if(X.z>0.){float g=pow(max(0.,sin(t*6.2832/X.z)),48.);vec2 a=abs(q)/L.z;hl=hl*.25+g*(exp(-r*r*.6)*1.4+exp(-a.x*9.)*exp(-a.y*.9)*1.2+exp(-a.y*9.)*exp(-a.x*.9)*1.2);}
  // tiny lights (eyes) get a hard bright core so they read as a pair of points, not a smudge
  if(X.w<-.5){vec2 a=q/L.z;hl=hl*.16+exp(-(a.x*a.x*7.+a.y*a.y*15.))*2.6+exp(-dot(a,a)*2.2)*.25;}
  if(X.z<0.){float on=smoothstep(.55,.75,sin(t*6.2832/(-X.z)+float(i)*.3));float bl=step(.04,fract(t*.31+float(i)*.5));hl*=on*bl*1.6;}
  vec3 Lc=C.rgb*hl*C.w*fl;
  if(X.x>0.){float dx=(p.x-L.x)*ia/(L.z*.55);float bel=p.y-X.w;float rf=exp(-dx*dx)*smoothstep(-.01,.02,bel)*exp(-max(bel,0.)*3.)*(.55+.45*vn(vec2(p.y*90.-t*2.,float(i)*4.)));
   Lc+=C.rgb*rf*X.x*C.w*fl*max(wat,.25);}
  if(X.w<-.5)eyeC+=Lc;else c=1.-(1.-c)*(1.-clamp(Lc,0.,1.));}
#endif
 if(uM.w>0.){vec2 q=(p-uM.xy)*vec2(ia,1.);float r=length(q)/uM.z;float hl=exp(-r*r*1.4)+exp(-r*1.8)*.3;if(uMz.x>0.)hl*=1.-smoothstep(uMz.x-.02,uMz.x+.06,d);
  if(uMC.w>.5){vec2 q2=q-vec2(uM.z*2.2,0.);float r2=length(q2)/uM.z;hl+=exp(-r2*r2*1.4)+exp(-r2*1.8)*.3;}
  if(uMC.w<0.){float wy=-uMC.w;vec2 q3=(p-vec2(uM.x,2.*wy-uM.y))*vec2(ia,.45);float r3=length(q3)/uM.z;hl+=(exp(-r3*r3*1.6)*.55+exp(-r3*2.)*.2)*step(wy,p.y)*(.7+.3*sin(p.y*400.-t*5.));}
  vec3 Lc=uMC.rgb*hl*uM.w;c=1.-(1.-c)*(1.-clamp(Lc,0.,1.));}
#if TKT
 for(int i=0;i<6;i++){vec4 k=uTk[i];if(k.z>0.){vec2 q=(p-k.xy)*vec2(ia,1.);float r=length(q);float tw=.5+.5*sin(t*23.+float(i)*2.1);c+=vec3(1.,.93,.6)*k.z*tw*(exp(-r*r*2.6e5)*.9+exp(-r*900.)*.15);}}
#endif
#if ROAD
 {vec2 rp=vec2(uRd.z+p.x*uRd.w,p.y);vec4 rr=texture2D(uR,rp);float on=step(rr.g,uRd.x)*rr.r;float head=exp(-pow((rr.g-uRd.x)*18.,2.))*rr.r*step(uRd.x,1.02);
  vec3 Lc=vec3(1.,.78,.42)*(on*.5+head*1.7)*uRd.y;c=1.-(1.-c)*(1.-clamp(Lc,0.,1.));}
 // the first strike: a burin-cut glory of rays and a shock ring thrown across the map, then each world catches with its own small ring
 if(uSt.w>0.){float e=uSt.z;vec2 q=(p-uSt.xy)*vec2(ia,1.);float r=length(q);float rf=.03+e*.62;float fd=exp(-e*.85);
  float ring=exp(-pow((r-rf)*34.,2.))*fd;float an=atan(q.y,q.x);float ry=pow(.5+.5*sin(an*150.+6.*h21(vec2(floor(an*26.),3.))),12.)*smoothstep(rf+.02,rf*.25,r)*exp(-r*2.2)*exp(-e*1.9);
  float hat=.6+.4*sin((q.x+q.y)*900.);c*=1.-.45*exp(-pow((r-rf+.016)*80.,2.))*fd*uSt.w;
  vec3 Ls=vec3(1.,.86,.56)*(ring*1.15*hat+ry*.75+exp(-r*r*60.)*exp(-e*4.)*.9)*uSt.w;c=1.-(1.-c)*(1.-clamp(Ls,0.,1.));}
 for(int i=0;i<6;i++){vec4 k=uIg[i];if(k.w>0.){float r=length((p-k.xy)*vec2(ia,1.));float rf=.006+k.z*.16;float g=exp(-pow((r-rf)*110.,2.))*exp(-k.z*2.6)+exp(-r*r*9e3)*exp(-k.z*5.)*.8;
  c=1.-(1.-c)*(1.-clamp(vec3(1.,.8,.46)*g*k.w,0.,1.));}}
#endif
 if(uFl.x>0.){vec2 q=(p-uFl.yz)*vec2(ia,1.);float fall=exp(-dot(q,q)*1.3);vec3 fc=mix(vec3(.82,.88,1.),vec3(1.,.8,.48),uFl.w);
  c+=fc*uFl.x*(.22+.78*fall)*(.3+lum)*(1.-d*.5);
  c+=fc*uFl.x*uFl.w*.55*smoothstep(.42,.9,lum)*(1.-d*.4);}
 if(ptrA>0.){vec2 q=(uv-uE.xy)*vec2(ca,1.);c*=1.+ptrA*.2*exp(-dot(q,q)*5.);}
#if DUSK
 c*=1.-uB.z*smoothstep(.6,0.,p.y);
#endif
 c*=uG.rgb;c=mix(vec3(dot(c,vec3(.333))),c,uG.w);
 if(uTs.x+uTs.y>0.){vec2 e=uTs.zw,ar=vec2(ca,1.);
  vec2 q0=max(abs(uv-(uT0.xy+uT0.zw)*.5)-abs(uT0.zw-uT0.xy)*.5,0.)/e;vec2 q1=max(abs(uv-(uT1.xy+uT1.zw)*.5)-abs(uT1.zw-uT1.xy)*.5,0.)/e;
  float m0=exp(-1.6*dot(q0,q0)),m1=exp(-1.6*dot(q1,q1));
  float sc=max(m0*uTs.x,m1*uTs.y);float tone=smoothstep(.1,.72,dot(c,vec3(.299,.587,.114)));
  c*=1.-sc*(.28+.72*tone)*(1.-.2*d);c=mix(c,vec3(dot(c,vec3(.333))),sc*.18);}
 c=mix(c,vec3(.047,.043,.039),oob);
 // eyes in the dark sit on top of the grade and the text shade: points of light the eye finds at once
 c=1.-(1.-c)*(1.-clamp(eyeC,0.,1.));
 if(mono>0.){float l=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(l)*vec3(1.06,.97,.82),mono);}
 if(rev<1.){vec2 q=(uv-uC.zw)*vec2(ca,1.);float dist=length(q)/max(ca,1.);
  // on a tall phone frame the bloom fills the screen: a calmer edge, a lighter rim, and the map already ghosting through the page, so it reads as ink soaking in, never a burnt hole
  float tl=smoothstep(1.1,.7,ca);
  float n=fbm(uv*vec2(ca,1.)*2.4+uC.zw*17.)-.5;float n2=fbm(uv*vec2(ca,1.)*11.+3.)-.5;
  float e=rev*mix(1.75,2.1,tl)-.12-dist+n*mix(.46,.24,tl)+n2*mix(.1,.045,tl);float a=smoothstep(0.,mix(.022,.05,tl),e);
  float fr=smoothstep(-.004,.02,e)-smoothstep(.03,.15,e);vec3 ink=vec3(.035,.03,.024);
  float early=1.-smoothstep(.3,.85,rev);vec3 lift=1.-(1.-c)*.5;c=mix(c,lift,early*mix(.25,.6,tl));
  c=mix(c,ink,fr*mix(.9,.5,tl));float halo=smoothstep(-.07,0.,e)*(1.-a)*mix(.85,.4,tl);float A=max(a,halo);
  vec3 col=mix(ink,c,a);float gh=smoothstep(-.6,-.04,e)*mix(.1,.3,tl)*smoothstep(0.,.12,rev);
  vec3 gc=mix(vec3(dot(lift,vec3(.333)))*vec3(1.04,.96,.8),lift,.4);float A2=max(A,gh);col=(col*A+gc*max(0.,A2-A))/max(A2,1e-3);
  gl_FragColor=vec4(col*A2,A2);return;}
 gl_FragColor=vec4(c,1.);
}`}
function sh(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('pdw shader',gl.getShaderInfoLog(s));return null}return s}
const loadImg=src=>new Promise((res,rej)=>{const im=new Image();im.decoding='async';im.onload=()=>res(im);im.onerror=rej;im.src=src});
function depthFor(src,key,tall){const f=src.split('?')[0].split('/').pop();
  if(/\/cast\//.test(src)){const k=f.replace(/-w\d+\.webp$/,'').replace(/\.webp$/,'');return BASE+'art/depth/cast-'+k+'-d.webp'}
  if(/\/unlock\//.test(src)){const k=f.replace(/-w\d+\.webp$/,'').replace(/\.webp$/,'');return BASE+'art/depth/unlock-'+k+'-d.webp'}
  if(/plate/.test(key))return BASE+'art/depth/'+key+'-wd.webp';
  return BASE+'art/depth/'+key+(tall?'-td':'-wd')+'.webp'}
function keyFor(img){if(img.dataset.art)return img.dataset.art;const f=(img.currentSrc||img.src||'').split('/').pop()||'';
  const m=f.match(/^([a-z\-]+?)-(w1280|w720|wide|t540|tall)\.webp/);return m?m[1]:f.replace(/(-w\d+)?\.webp$/,'')}

/* ---------------- pointer ---------------- */
const P={tx:0,ty:0,x:0,y:0,cx:-1,cy:-1};
addEventListener('pointermove',e=>{P.tx=e.clientX/innerWidth-.5;P.ty=e.clientY/innerHeight-.5;P.cx=e.clientX;P.cy=e.clientY},{passive:true});
let tiltOn=false,g0=null,b0=null;
function tilt(){if(tiltOn)return;tiltOn=true;addEventListener('deviceorientation',e=>{if(e.gamma==null)return;if(g0==null){g0=e.gamma;b0=e.beta}
  g0+=(e.gamma-g0)*.004;b0+=(e.beta-b0)*.004;P.tx=clamp((e.gamma-g0)/28,-.5,.5);P.ty=clamp((e.beta-b0)/28,-.5,.5)},{passive:true})}
function askTilt(){if(!coarse||tiltOn||!('DeviceOrientationEvent' in window))return;const DOE=DeviceOrientationEvent;
  if(typeof DOE.requestPermission==='function'){try{DOE.requestPermission().then(s=>{if(s==='granted')tilt()}).catch(()=>{})}catch(e){}}else tilt()}
if(coarse&&'DeviceOrientationEvent' in window&&typeof DeviceOrientationEvent.requestPermission!=='function')tilt();
if(coarse)D.addEventListener('touchend',function f(e){if(e.target.closest('a,button,input,select,textarea'))return;D.removeEventListener('touchend',f);askTilt()},{passive:true});

/* ---------------- the living plate ---------------- */
const LIVES=[];const CAP=MOBILE?3:7;
const vio=new IntersectionObserver(es=>es.forEach(e=>{const l=e.target.__live;if(l)l.visible=e.isIntersecting}),{rootMargin:'160px 0px'});
class Live{
 constructor(img,o){this.img=img;this.o=o||{};this.kind=this.o.kind||'band';this.key=this.o.key||keyFor(img);this.reveal=this.o.reveal==null?1:this.o.reveal;
  this.idx=this.o.idx||0;this.inkO=this.o.inkO||[.5,.55];this.mono=0;this.zx=0;this.active=true;this.visible=false;this.hover=false;this.gl=null;this.t0=now()-Math.random()*20000;this.lastWant=now();
  this.host=this.o.host||img.parentElement;this.host.__live=this;vio.observe(this.host);LIVES.push(this);
  img.addEventListener('load',()=>{if(this.gl&&(img.currentSrc||img.src)!==this.src){this.swap=true}})}
 want(){if(this.failed||!this.visible)return false;if(this.o.cond&&!this.o.cond())return false;if(this.kind==='hover')return this.hover;if(this.kind==='scene')return this.active;return true}
 create(){if(this.gl||this.busy||this.failed)return;const img=this.img,src=img.currentSrc||img.src;if(!src||!img.complete||!img.naturalWidth)return;
  this.busy=true;const cv=D.createElement('canvas');cv.className='live'+(/scene|band|hero/.test(this.kind)?' now':'');cv.setAttribute('aria-hidden','true');
  const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
  if(!gl){this.busy=false;this.failed=true;return}
  const tall=/-t540|-tall/.test(src),cfg=resolve(this.key,tall&&!/\/(cast|unlock)\//.test(src));this.cfg=cfg;this.src=src;
  Promise.all([loadImg(src),loadImg(depthFor(src,this.key,tall)).catch(()=>null)]).then(([im,dm])=>{
   this.busy=false;if(this.dead){lose(gl);return}
   const vs=sh(gl,gl.VERTEX_SHADER,VS),fs=sh(gl,gl.FRAGMENT_SHADER,FS(cfg));if(!vs||!fs){this.failed=true;lose(gl);return}
   const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(pr));this.failed=true;lose(gl);return}
   gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
   const tex=(u,image,unit)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.uniform1i(gl.getUniformLocation(pr,u),unit);return t};
   this.tI=tex('uI',im,0);
   if(!dm){const c=D.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,2,2);dm=c}
   this.tD=tex('uD',dm,1);this.ia=im.naturalWidth/im.naturalHeight;
   try{const w=192,h=Math.max(2,Math.round(192*(dm.height||dm.naturalHeight)/(dm.width||dm.naturalWidth))),k=D.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(dm,0,0,w,h);this.dz={w,h,d:x.getImageData(0,0,w,h).data}}catch(_){this.dz=null}
   const U=n=>gl.getUniformLocation(pr,n);this.u={};['uRes','uA','uB','uC','uE','uRy','uRyC','uF','uFP','uSk','uFx','uU','uRg','uG','uFl','uT0','uT1','uTs','uM','uMC','uRd','uLC','uL','uGs','uGa','uZm','uZc','uMo','uWk','uCs','uLi','uAr','uAp','uAq','uTk','uPf','uDl','uMz','uLt','uPr','uPm','uPc','uPp','uSt','uIg','uOz','uHw','uWs0','uWs1'].forEach(n=>this.u[n]=U(n));
   if(cfg.road){this.tR=tex('uR',roadTex(),2)}
   if(cfg.lay){const c1=D.createElement('canvas');c1.width=c1.height=2;this.tB=tex('uBk',c1,3);loadImg(BASE+'art/depth/'+this.key+(tall?'-tb':'-wb')+'.webp').then(bm=>{if(!this.gl)return;gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.tB);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bm)}).catch(()=>{this.tBfail=1})}
   this.static(gl,pr,cfg);
   cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.drop();this.failed=false;this.retry=now()+3000});
   this.gl=gl;this.cv=cv;this.pr=pr;
   this.img.insertAdjacentElement('afterend',cv);this.place();
   this.readyAt=now();this.frame(now(),0);
   requestAnimationFrame(()=>{if(this.gl){this.host.classList.add('live-on');this.img.classList.add('live-img');cv.classList.add('on');html.classList.add('pdw-has-live')}});
   this.o.onReady&&this.o.onReady(this);
  }).catch(()=>{this.busy=false;this.failed=true;lose(gl)})}
 static(gl,pr,c){const u4=(n,a)=>{const l=gl.getUniformLocation(pr,n);if(l)gl.uniform4fv(l,new Float32Array(a))};
  const arr=(nm,list,f)=>{if(!list||!list.length)return;const a=[];list.forEach(x=>a.push(...f(x)));u4(nm,a)};
  arr('uW',c.water,w=>w.r);arr('uWP',c.water,w=>[w.a,w.f,w.s,w.h||0]);
  arr('uS',c.sway,w=>w.r);arr('uSP',c.sway,w=>[w.a,w.f,w.s,w.pv||0]);
  arr('uBo',c.bob,w=>w.r);arr('uBP',c.bob,w=>[w.a,w.rot,w.s,w.g||0]);
  arr('uL',c.lights,w=>[w.p[0],w.p[1],w.r,w.fl]);arr('uLC',c.lights,w=>[...w.c,w.ig?0:w.i]);arr('uLR',c.lights,w=>[w.rf||0,w.br||0,w.gp||0,w.eye?-1:(w.gy||0)]);
  if(c.door){u4('uDr',c.door.gap);u4('uDq',c.door.carve)}if(c.puff)u4('uPf',[c.puff.p[0],c.puff.p[1],c.puff.r,c.puff.per]);if(c.foam)u4('uFo',c.foam);
  this.lc=c.lights?c.lights.map(w=>[...w.c,w.ig?0:w.i]):null;
  if(c.rays){u4('uRy',[c.rays.p[0],c.rays.p[1],c.rays.s,0]);u4('uRyC',[...c.rays.c,1])}
  if(c.fog){u4('uF',[...c.fog.c,c.fog.d]);u4('uFP',[c.fog.b[0],c.fog.b[1],c.fog.far,c.fog.s])}
  if(c.sky)u4('uSk',[c.sky.th,c.sky.w,c.sky.s,c.sky.sh]);
  const f=c.fx||{};u4('uFx',[c.cyc?c.cyc.a:0,c.cyc?c.cyc.x:0,f.vert||0,c.smoke?c.smoke.a:0]);u4('uSm',c.smoke?c.smoke.r:[0,0,0,0]);
  u4('uU',c.under?c.under.r:[0,0,0,0]);u4('uRg',c.ring?[c.ring[0],c.ring[1],c.ring[2],0]:[0,0,0,0]);
  u4('uG',c.grade||[1,1,1,1]);
  if(c.art){arr('uAr',c.art,a=>a.d?[a.c[0],a.c[1],-a.d,0]:a.r);arr('uAq',c.art,a=>a.ramp?[a.ramp[0],a.ramp[1],0,0]:[0,0,0,0]);arr('uAp',c.art,a=>a.d?[a.c[0],a.c[1],0,0]:[a.pv[0],a.pv[1],0,0])}
  if(c.lay)u4('uLt',c.lay);if(c.pm){u4('uPr',c.pm.r);u4('uPc',[c.pm.c[0],c.pm.c[1],0,0]);u4('uPm',[0,0,0,c.pm.g])}if(c.prop)u4('uPp',[c.prop.p[0],c.prop.p[1],c.prop.r,0]);u4('uMz',[c.moverZ||0,0,0,0]);
  u4('uCs',c.csh||[0,0,0,0]);u4('uLi',c.lift||[0,0,0,0]);u4('uMo',c.moon?[0,c.moon.c[0],c.moon.c[1],c.moon.r]:[0,0,0,0]);u4('uWk',[0,0,1,0])}
 place(){const im=this.img,cv=this.cv;if(!cv)return;const w=im.offsetWidth,h=im.offsetHeight;
  cv.style.left=im.offsetLeft+'px';cv.style.top=im.offsetTop+'px';cv.style.width=w+'px';cv.style.height=h+'px';
  const s=Math.min(devicePixelRatio||1,MOBILE?1.3:1.25)*(this.kind==='hover'?.9:1)*QUAL.q;const W=Math.max(2,Math.round(w*s)),H=Math.max(2,Math.round(h*s));
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;this.gl.viewport(0,0,W,H)}this.W=W;this.H=H;this.cw=w}
 frame(tn,dt){const gl=this.gl;if(!gl)return;if(this.swap){this.swap=false;const src=this.img.currentSrc||this.img.src;this.src=src;
   loadImg(src).then(im=>{if(!this.gl)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tI);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);this.ia=im.naturalWidth/im.naturalHeight});
   loadImg(depthFor(src,this.key,false)).then(dm=>{if(!this.gl)return;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.tD);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,dm)}).catch(()=>{})}
  if(this.img.offsetWidth!==this.cw)this.place();
  const t=(tn-this.t0)/1000,c=this.cfg,u=this.u;
  if(this.cv.style.transform!==this.img.style.transform)this.cv.style.transform=this.img.style.transform;
  let cx,cy,zoom,pan=[0,0],ptrA=0,lp=[.5,.5];
  const r=this.host.getBoundingClientRect();
  if(this.kind==='hover'||this.kind==='portrait'){const hx=P.cx<0?.5:clamp((P.cx-r.left)/r.width),hy=P.cy<0?.5:clamp((P.cy-r.top)/r.height);
    this.hx=(this.hx==null?.5:this.hx)+(hx-(this.hx==null?.5:this.hx))*.08;this.hy=(this.hy==null?.5:this.hy)+(hy-(this.hy==null?.5:this.hy))*.08;
    cx=(this.hx-.5)*1.4+Math.sin(t*.4)*.12;cy=(this.hy-.5)*1.1+Math.cos(t*.33)*.08;zoom=1.07+Math.sin(t*1.3)*.004;lp=[this.hx,this.hy];ptrA=this.kind==='hover'?1:.6}
  else{const A=MOBILE?1.25:.55;
    cx=-P.x*(MOBILE?1.6:1.25)+A*(Math.sin(t*.19)*.75+Math.sin(t*.071)*.45+Math.sin(t*.023)*.3);cy=-P.y*(MOBILE?1.3:.9)+A*(Math.cos(t*.15)*.5+Math.cos(t*.053)*.35);
    // scroll is a camera move: near things slide past faster than far ones
    let sp=0;if(this.kind==='scene'){const J=window.__pdw;if(J&&J.track){const pr=-J.track.getBoundingClientRect().top/J.UNIT();sp=clamp(pr-this.idx,-1.2,1.2)}}
    else{sp=clamp(((r.top+r.height/2)/innerHeight-.5)*1.4,-1.4,1.4)}
    cy+=sp*(MOBILE?2.2:1.3)+SV.v*(MOBILE?1.4:.8);cx+=sp*(MOBILE?.35:.2);
    const push=.5-.5*Math.cos(t*2*Math.PI/46);zoom=1.055+.045*push+this.zx+(MOBILE?.02:0);
    // the strike throws the camera back a little and it rocks to rest
    if(this.strikeT!=null){const se=(now()-this.strikeT)/1000;if(se<3){const k=Math.exp(-se*2.4);zoom-=.045*k*Math.cos(se*6.5);cx+=.9*k*Math.sin(se*31)*Math.exp(-se*3);cy+=.6*k*Math.cos(se*27)*Math.exp(-se*3)}}
    if(this.kind==='band'){const pr=clamp(-r.top/Math.max(1,r.height));zoom+=pr*.09;pan=[0,pr*.025]}
    // tall crops can carry their own framing: a little less zoom for air, a small pan toward the subject
    if(c.tallMap&&this.kind==='scene'&&(c.tz||c.tpan)){zoom+=c.tz||0;if(c.tpan){const ca=r.width/Math.max(1,r.height),ia=this.ia||.5625,sx=Math.max(0,.5-.5*(ca<ia?ca/ia:1)/zoom)-.004,sy=Math.max(0,.5-.5*(ca>ia?ia/ca:1)/zoom)-.004;pan=[clamp(c.tpan[0],-sx,sx),clamp(c.tpan[1],-sy,sy)]}}
    if(c.tallMap&&c.tdy&&this.kind==='scene')pan=[pan[0],pan[1]+c.tdy];
    // a tall crop can tilt down after arrival to find what sits below the fold (the road to Oz), hold, and drift back up
    if(c.tallMap&&c.ttilt&&this.kind==='scene'&&!reduce&&this.arr!=null){const T=c.ttilt,P=T[2]+T[3]+T[4]+T[5],e=t-this.arr-T[1];let k=0;if(e>0){const f=e%P;k=f<T[2]?eio(f/T[2]):f<T[2]+T[3]?1:f<T[2]+T[3]+T[4]?1-eio((f-T[2]-T[3])/T[4]):0}pan=[pan[0],pan[1]+T[0]*k]}
    if(c.pan&&!c.tallMap&&this.kind==='scene'){const ca=r.width/Math.max(1,r.height),ia=this.ia||1.78,sx=Math.max(0,.5-.5*(ca<ia?ca/ia:1)/zoom)-.004,sy=Math.max(0,.5-.5*(ca>ia?ia/ca:1)/zoom)-.004;pan=[clamp(c.pan[0],-sx,sx),clamp(c.pan[1],-sy,sy)]}
    if(P.cx>=0&&!MOBILE){lp=[clamp((P.cx-r.left)/r.width,-1,2),clamp((P.cy-r.top)/r.height,-1,2)];ptrA=.55}}
  this.extras(t,tn,dt,r);
  gl.uniform2f(u.uRes,this.W,this.H);
  gl.uniform4f(u.uA,t,zoom,(c.par||.03)*(MOBILE?1.35:1)*(c.lay?1.3:1),reduce?1:this.reveal);this.zoomNow=zoom;this.panNow=pan;
  gl.uniform4f(u.uB,this.mono,ptrA,c.dusk||0,this.ia);
  gl.uniform4f(u.uC,reduce?0:cx,reduce?0:cy,this.inkO[0],this.inkO[1]);
  gl.uniform4f(u.uE,lp[0],lp[1],pan[0],pan[1]);
  // a slow dolly push as each plate arrives: near planes swell past far ones
  if(c.lay){const on=this.kind==='scene'?(this.active&&this.reveal>.5):this.visible;if(on&&!this.wasOn)this.arr=t;this.wasOn=on;
    const ea=this.arr==null?1:clamp((t-this.arr)/7);const dl=reduce?0:(.075*(1-eo(ea))+.022*(.5-.5*Math.cos(t*2*Math.PI/38)));gl.uniform4f(u.uDl,dl,0,0,0)}
  gl.drawArrays(gl.TRIANGLES,0,3)}
 extras(t,tn,dt,r){const gl=this.gl,u=this.u,c=this.cfg;
  // where the words sit over this plate: feathered scrims follow them
  const sc=this.o.scrim?this.o.scrim():null;
  if(sc&&sc.length){const R=(el)=>{const b=el.getBoundingClientRect();return[(b.left-r.left)/r.width,(b.top-r.top)/r.height,(b.right-r.left)/r.width,(b.bottom-r.top)/r.height]};
    const a=sc[0]?R(sc[0].el):[0,0,0,0],b=sc[1]?R(sc[1].el):[0,0,0,0];
    gl.uniform4f(u.uT0,...a);gl.uniform4f(u.uT1,...b);gl.uniform4f(u.uTs,sc[0]?sc[0].a:0,sc[1]?sc[1].a:0,(MOBILE?120:230)/Math.max(1,r.width),(MOBILE?110:170)/Math.max(1,r.height))}
  else gl.uniform4f(u.uTs,0,0,.05,.05);
  // a light that travels: cab lamps behind the fog, Tinker Bell over the lagoon
  let M=[0,0,.01,0],MC=[1,.8,.5,0];
  if(c.mover==='cab'){const per=26,k=((t+this.idx*3)%per)/per;const x=lerp(.98,.47,k),y=lerp(.47,.43,k);const a=Math.sin(Math.PI*clamp(k*1.15))*.75;M=[x,y,.006,a];MC=[1,.82,.5,1]}
  else if(c.mover==='tink'){this.tk=this.tk||{x:.4,y:.5};const tx=.58-.2*Math.sin(t*.37)-.07*Math.sin(t*1.3)-.03*Math.sin(t*3.1),ty=.5+.05*Math.sin(t*.53+1)+.025*Math.cos(t*1.7)+.012*Math.sin(t*4.3);
    let gx=tx,gy=ty;if(P.cx>=0&&!MOBILE){const px=(P.cx-r.left)/r.width,py=(P.cy-r.top)/r.height;if(px>0&&px<1&&py>0&&py<1){gx=lerp(tx,px,.6);gy=lerp(ty,py,.6)}}
    this.tk.x+=(gx-this.tk.x)*.035;this.tk.y+=(gy-this.tk.y)*.035;M=[this.tk.x,this.tk.y,.008,.85+.25*Math.sin(t*9)*Math.sin(t*3.1)];MC=[1,.93,.62,-.6]}
  gl.uniform4f(u.uM,...M);gl.uniform4f(u.uMC,...MC);
  // lightning and the gold bloom of Olympus
  let fl=[0,.5,.2,0];const F=c.flash;
  if(F&&!reduce){if(this.nf==null)this.nf=t+3+Math.random()*4;
    if(t>this.nf){this.f0=t;this.nf=t+F.every[0]+Math.random()*(F.every[1]-F.every[0])}
    if(this.f0!=null){const e=t-this.f0;let k=0;
      if(F.kind==='bloom')k=e<.18?Math.sin(e/.18*Math.PI/2)*1.35:e<.55?lerp(1.35,.75,(e-.18)/.37):e<6?Math.exp(-(e-.55)*.55)*.75:0;
      else if(F.kind==='far')k=e<1.2?(Math.exp(-e*5)+.6*Math.exp(-Math.abs(e-.35)*14))*.6:0;
      else k=e<1.4?(Math.exp(-e*7)+.7*Math.exp(-Math.abs(e-.22)*20)+.4*Math.exp(-Math.abs(e-.5)*16)):0;
      fl=[k*(F.a||.5),F.p[0],F.p[1],F.kind==='bloom'?clamp(e/.6):(F.warm||0)];if(e>(F.kind==='bloom'?6.2:4.2))this.f0=null;
      if(e<.05&&!this.fs){this.fs=1;try{dispatchEvent(new CustomEvent('pdw:flash',{detail:{key:this.key,kind:F.kind}}))}catch(_){}this.visible&&sfx(F.kind==='bloom'?'bloom':'thunder')}if(e>.5)this.fs=0}}
  if(this.strikeT!=null){const e=(now()-this.strikeT)/1000;if(e<2.2){const k=e<.05?e/.05*1.25:1.25*Math.exp(-(e-.05)*3)+.25*Math.exp(-Math.abs(e-.32)*18);const sp=this.strikeP||[.5,.5],m=c.tallMap;fl=[k*.6,m?(sp[0]-m[0])/m[1]:sp[0],sp[1],1]}}
  gl.uniform4f(u.uFl,...fl);
  // Zeus lifts the bolt before it fires, then lets the arm settle
  if(c.gest){const G=c.gest;let k=0;if(!reduce){const nf=this.nf==null?1e9:this.nf;k=smoothstep(nf-1.9,nf-.15,t);if(this.f0!=null)k=Math.max(k,1-smoothstep(this.f0+1.4,this.f0+4.6,t))}
    this.gk=k;const br=Math.sin(t*1.1)*.012;gl.uniform4f(u.uGs,G.pv[0],G.pv[1],-(G.rest*(1-k))+br,G.r);gl.uniform4f(u.uGa,G.ca,G.hw,G.sf,0)}
  // Wonderland will not hold still: the door breathes, the hall stretches, the lamps lurch
  if(c.zm){const Z=c.zm;this.wz=this.wz||{s:1,ts:1,h:0,th:0,ch:0,next:t+2};const w=this.wz;
    if(!reduce&&t>w.next){const r=Math.random();if(r<.45){w.ts=Math.random()<.5?.62+Math.random()*.15:1.28+Math.random()*.2}else if(r<.7){w.th=(Math.random()<.5?-1:1)*(.05+Math.random()*.05)}else{w.ts=1;w.th=0}w.ch=1;w.next=t+1.2+Math.random()*3.8}
    w.ch*=Math.exp(-dt*.8);if(Math.random()<dt*.15)w.th=0;
    w.s+=(w.ts-w.s)*Math.min(1,dt*2.2);w.h+=(w.th-w.h)*Math.min(1,dt*3);
    gl.uniform4f(u.uZm,w.s,w.h,w.ch*1.3,0);gl.uniform4f(u.uZc,Z.c[0],Z.c[1],Z.r,0)}
  // each world's own beat: articulated regions, lights that change, a moon, a wake
  const B=BEATS[this.key];if(B&&!reduce&&this.kind!=='hover'){this.bs=this.bs||{};const o=B(t,dt,this.bs,this)||{};const m=c.tallMap,mx=x=>m?(x-m[0])/m[1]:x;
    if(o.art&&c.art){const a=[];c.art.forEach((A,i)=>{const v=o.art[i]||[0,0];a.push(A.d?A.c[0]:A.pv[0],A.d?A.c[1]:A.pv[1],v[0],v[1])});gl.uniform4fv(u.uAp,new Float32Array(a))}
    if(o.L&&c.lights){const P=[],Q=[];c.lights.forEach((w,i)=>{const v=o.L[i]||{};const pp=v.p?[mx(v.p[0]),v.p[1]]:w.p;P.push(pp[0],pp[1],v.r!=null?(m?v.r/m[1]:v.r):w.r,w.fl);Q.push(w.c[0],w.c[1],w.c[2],v.i!=null?v.i:w.i)});gl.uniform4fv(u.uL,new Float32Array(P));gl.uniform4fv(u.uLC,new Float32Array(Q))}
    if(o.moon&&c.moon)gl.uniform4f(u.uMo,o.moon,c.moon.c[0],c.moon.c[1],c.moon.r);
    if(o.wash&&c.foam)gl.uniform4f(u.uHw,mx(o.wash[0]),o.wash[1],m?o.wash[2]/m[1]:o.wash[2],o.wash[3]);
    if(o.wsh&&c.wsh){const w=o.wsh;gl.uniform4f(u.uWs0,mx(w[0]),w[1],mx(w[2]),w[3]);gl.uniform4f(u.uWs1,mx(w[4]),mx(w[5]),mx(w[6]),mx(w[7]))}
    if(o.wake)gl.uniform4f(u.uWk,mx(o.wake[0]),o.wake[1],o.wake[2],o.wake[3]);
    if(o.pm&&c.pm){gl.uniform4f(u.uPm,o.pm[0],o.pm[1],o.pm[2],c.pm.g);gl.uniform4f(u.uPc,c.pm.c[0],c.pm.c[1],o.pm[3]||0,0)}
    // the screw rides with the hull: carry its point through the same rigid move the hull gets
    if(o.prop!=null&&c.prop){let px=c.prop.p[0],py=c.prop.p[1];if(o.pm&&c.pm){const ia=this.ia||1.78,cc=c.pm.c,yw=o.pm[3]||0,rt=o.pm[2];const ux=(px+o.pm[0]-cc[0])*ia*(1+yw),uy=py+o.pm[1]-cc[1];const cs=Math.cos(rt),sn=Math.sin(rt);const dx=ux*cs-uy*sn,dy=ux*sn+uy*cs;px=cc[0]+dx/ia;py=cc[1]+dy}
      gl.uniform4f(u.uPp,px,py,c.prop.r,o.prop)}
    if(o.ring&&c.ring)gl.uniform4f(u.uRg,c.ring[0],c.ring[1],o.ring,0);
    if(o.gust!=null&&!c.zm)gl.uniform4f(u.uZm,1,0,o.gust,0);
    if(o.tk&&c.mover==='tink'){const a=[];for(let i=0;i<6;i++){const k=o.tk[i]||[0,0,0];a.push(k[0],k[1],k[2],0)}gl.uniform4fv(u.uTk,new Float32Array(a))}}
  // the road draws itself and the ten worlds light, one by one
  if(c.ozroad){const m=c.tallMap;gl.uniform4f(u.uOz,m?m[0]:0,m?m[1]:1,0,0)}
  if(c.road){const m=c.tallMap;const rd=this.road==null?1.1:this.road;gl.uniform4f(u.uRd,rd,this.roadA==null?.45:this.roadA,m?m[0]:0,m?m[1]:1);
    const se=this.strikeT==null?99:(now()-this.strikeT)/1000,sp=this.strikeP||[.5,.5],sx=m?(sp[0]-m[0])/m[1]:sp[0];gl.uniform4f(u.uSt,sx,sp[1],se,se<3.6?1:0);
    const ig=[];let n=0;if(this.ign!=null&&c.lights)c.lights.forEach((w,i)=>{if(!w.ig||n>=6)return;const e=(this.ign-(i-1)*.22)/1.6;ig.push(w.p[0],w.p[1],Math.max(0,e),e>0&&e<2.2?1:0);n++});while(n<6){ig.push(0,0,0,0);n++}
    gl.uniform4fv(u.uIg,new Float32Array(ig))}
  if(this.lc&&this.ign!=null){const a=[];this.lc.forEach((v,i)=>{const w=c.lights[i];let k=1;if(w.ig){const e=this.ign-(i-1)*.22;k=e<0?0:e<.18?(e/.18)*4.6:e<.7?lerp(4.6,1.5,(e-.18)/.52):1.5}a.push(v[0],v[1],v[2],(w.ig?w.i:v[3])*k)});gl.uniform4fv(u.uLC,new Float32Array(a))}}
 drop(){if(!this.gl&&!this.cv)return;const gl=this.gl;this.gl=null;this.host.classList.remove('live-on');this.img.classList.remove('live-img');if(this.cv){const cv=this.cv;cv.classList.remove('on');setTimeout(()=>cv.remove(),600)}this.cv=null;if(gl)lose(gl)}
}
function lose(gl){try{const e=gl.getExtension('WEBGL_lose_context');e&&e.loseContext()}catch(e){}}

/* pool: only the plates in view are alive; the rest go back to paper */
let poolT=0;
function pool(tn){if(tn-poolT<350)return;poolT=tn;
  const want=LIVES.filter(l=>{const w=l.want();if(w)l.lastWant=tn;return w});
  const pri=l=>(l.kind==='scene'||l.kind==='hero'?3:l.kind==='band'?2.5:l.kind==='portrait'||l.kind==='pin'?2:1);
  want.sort((a,b)=>pri(b)-pri(a));
  const keep=new Set(want.slice(0,CAP));
  LIVES.forEach(l=>{if(l.gl&&!keep.has(l)&&tn-l.lastWant>(l.kind==='hover'?700:1600))l.drop()});
  let alive=LIVES.filter(l=>l.gl||l.busy).length;
  for(const l of keep){if(alive>=CAP)break;if(!l.gl&&!l.busy&&!(l.retry>tn)){l.create();if(l.busy)alive++}}}

/* ---------------- ink reveal timing for bands ---------------- */
function autoInk(l,delay,dur){l.reveal=0;l.o.onReady=()=>{l.inkStart=now()+delay;l.inkDur=dur}}

/* ---------------- titles: letters arrive in ink ---------------- */
function split(el){if(!el||el.dataset.split)return;const txt=el.textContent;if(!txt.trim())return;el.dataset.split=1;let i=0;
  el.setAttribute('aria-label',txt.trim().replace(/\s+/g,' '));
  const words=s=>s.split(/(\s+)/).map(w=>!w?'':/^\s+$/.test(w)?' ':`<span class="w" aria-hidden="true">${[...w].map(ch=>`<span class="ch" data-g="${ch.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}" style="--i:${i++};--r:${Math.random().toFixed(2)}">${ch.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>`).join('')}</span>`).join('');
  el.innerHTML=[...el.childNodes].map(n=>n.nodeName==='BR'?'<br>':words(n.textContent)).join('');
  el.style.setProperty('--n',i);el.classList.add('split')}

/* ---------------- sound: generated, off until asked ---------------- */
const S={ctx:null,on:false,master:null,layers:{},scene:null,noise:null,timers:[]};
function A(){return S.ctx}
function noiseBuf(){const c=A(),b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=w*.6+last*3}return b}
function nsrc(){const s=A().createBufferSource();s.buffer=S.noise;s.loop=true;s.loopStart=Math.random()*2;s.start(0,Math.random()*2);return s}
function filt(type,f,q){const b=A().createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;return b}
function gain(v){const g=A().createGain();g.gain.value=v;return g}
function lfo(target,rate,depth,base){const o=A().createOscillator();o.frequency.value=rate;const g=gain(depth);o.connect(g);g.connect(target);if(base!=null)target.value=base;o.start();return o}
function chain(...n){for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]}
function every(min,max,fn){let alive=true;const go=()=>{if(!alive)return;fn();setTimeout(go,(min+Math.random()*(max-min))*1000)};setTimeout(go,(min*.3+Math.random()*min)*1000);return()=>{alive=false}}
function blip(out,{type='noise',f=1000,q=4,dur=.1,v=.3,f2=null,ft='bandpass',at=.004}={}){const c=A(),t=c.currentTime,g=gain(0);
  let s;if(type==='noise'){s=c.createBufferSource();s.buffer=S.noise;s.start(t,Math.random()*2,dur+.1)}else{s=c.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+dur);s.start(t);s.stop(t+dur+.1)}
  const fl=filt(ft,f,q);s.connect(fl);fl.connect(g);g.connect(out);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
const L={
 wind(o,v=.32,f=520){const n=nsrc(),b=filt('bandpass',f,.7),g=gain(v);chain(n,b,g,o);lfo(b.frequency,.06,f*.45);lfo(g.gain,.11,v*.5);return[n]},
 gale(o){return L.wind(o,.55,760)},
 high(o){return L.wind(o,.12,1700)},
 rain(o){const n=nsrc(),h=filt('highpass',900),l=filt('lowpass',7000),g=gain(.2);chain(n,h,l,g,o);
   const st=every(.03,.12,()=>blip(o,{f:2500+Math.random()*3000,q:6,dur:.03,v:.05+Math.random()*.06}));return[n,{stop:st}]},
 sea(o,v=.42,f=420,r=.12){const n=nsrc(),l=filt('lowpass',f),g=gain(v);chain(n,l,g,o);lfo(g.gain,r,v*.75);
   const n2=nsrc(),h=filt('highpass',2500),g2=gain(.02);chain(n2,h,g2,o);lfo(g2.gain,r,.02);return[n,n2]},
 calm(o){return L.sea(o,.18,380,.09)},
 surf(o){return L.sea(o,.5,650,.085)},
 lake(o){const n=nsrc(),l=filt('lowpass',800),g=gain(.05);chain(n,l,g,o);const st=every(1.2,3,()=>blip(o,{f:300+Math.random()*200,q:1.5,dur:.35,v:.12,ft:'lowpass'}));return[n,{stop:st}]},
 thunder(o,far){const st=every(far?14:9,far?28:20,()=>{const c=A(),t=c.currentTime,s=c.createBufferSource();s.buffer=S.noise;s.start(t,0,5);
   const l=filt('lowpass',far?110:170,.7),g=gain(0);chain(s,l,g,o);const v=far?.5:.95;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.08);g.gain.linearRampToValueAtTime(v*.6,t+.6);g.gain.exponentialRampToValueAtTime(.001,t+4.5);
   if(!far)blip(o,{f:1800,q:.5,dur:.25,v:.18,ft:'highpass'})});return[{stop:st}]},
 farthunder(o){return L.thunder(o,1)},
 dread(o){const a=A().createOscillator(),b=A().createOscillator();a.type=b.type='sawtooth';a.frequency.value=36.7;b.frequency.value=38.2;
   const l=filt('lowpass',150,.8),g=gain(.13);a.connect(l);b.connect(l);chain(l,g,o);a.start();b.start();lfo(g.gain,.05,.06);return[a,b]},
 pad(o,notes=[110,164.8,220,277.2],v=.05,type='triangle'){const g=gain(0),l=filt('lowpass',1300,.5);chain(l,g,o);g.gain.linearRampToValueAtTime(1,A().currentTime+3);
   return notes.map((f,i)=>{const s=A().createOscillator();s.type=type;s.frequency.value=f;s.detune.value=(Math.random()-.5)*8;const gg=gain(v);chain(s,gg,l);lfo(gg.gain,.04+i*.013,v*.6);s.start();return s})},
 bright(o){return L.pad(o,[146.8,220,370,440],.035,'sine')},
 eerie(o){const out=[];[[880,.018],[886,.018],[1320.5,.01]].forEach(([f,v])=>{const s=A().createOscillator();s.frequency.value=f;const g=gain(v);chain(s,g,o);lfo(g.gain,.07,v);s.start();out.push(s)});return out},
 clock(o,slow){let k=0;const st=every(slow?1.6:1,slow?1.6:1.02,()=>{k++;if(!slow&&Math.random()<.06)return;blip(o,{type:'square',f:k%2?2300:1700,q:12,dur:.035,v:.16})});return[{stop:st}]},
 slowclock(o){return L.clock(o,1)},
 street(o){const n=nsrc(),h=filt('highpass',5200),g=gain(.022);chain(n,h,g,o);const n2=nsrc(),b=filt('bandpass',280,.6),g2=gain(.04);chain(n2,b,g2,o);return[n,n2]},
 hooves(o){const st=every(7,15,()=>{const k=6+(Math.random()*6|0),p=A().createStereoPanner?A().createStereoPanner():null,g=gain(1);if(p){p.pan.value=-.8;p.pan.linearRampToValueAtTime(.8,A().currentTime+k*.26);chain(g,p,o)}else g.connect(o);
   for(let i=0;i<k;i++)setTimeout(()=>blip(g,{f:850+Math.random()*200,q:3,dur:.07,v:.14*(1-Math.abs(i-k/2)/k)}),i*260+(i%2)*90)});return[{stop:st}]},
 under(o){const n=nsrc(),l=filt('lowpass',190),g=gain(.42);chain(n,l,g,o);const s=A().createOscillator();s.frequency.value=48;const g2=gain(.08);chain(s,g2,o);lfo(g2.gain,.08,.05);s.start();return[n,s]},
 bubbles(o){const st=every(.4,2.2,()=>blip(o,{type:'sine',f:280+Math.random()*200,f2:900+Math.random()*500,q:1,dur:.09,v:.07,ft:'lowpass'}));return[{stop:st}]},
 fire(o){const n=nsrc(),l=filt('lowpass',560),g=gain(.2);chain(n,l,g,o);lfo(g.gain,.3,.06);const st=every(.04,.3,()=>blip(o,{f:2500+Math.random()*2500,q:3,dur:.02,v:.05+Math.random()*.1}));return[n,{stop:st}]},
 room(o){const n=nsrc(),b=filt('bandpass',220,.5),g=gain(.05);chain(n,b,g,o);return[n]},
 bells(o,low){const st=every(low?9:6,low?16:12,()=>{const f=(low?196:392)*[1,1.5,1.335,2][Math.random()*4|0];[1,2.76,5.4].forEach((m,i)=>blip(o,{type:'sine',f:f*m,q:1,dur:3.2/(i+1),v:(low?.05:.035)/(i+1),ft:'lowpass',at:.004}))});return[{stop:st}]},
 lowbells(o){return L.bells(o,1)},
 gas(o){const n=nsrc(),b=filt('bandpass',3600,.9),g=gain(.018);chain(n,b,g,o);lfo(g.gain,.21,.008);return[n]},
 gulls(o){const st=every(6,14,()=>{const k=2+(Math.random()*3|0);for(let i=0;i<k;i++)setTimeout(()=>blip(o,{type:'sine',f:1500+Math.random()*300,f2:900,q:1,dur:.28,v:.03,ft:'lowpass'}),i*330)});return[{stop:st}]},
 wolves(o){const st=every(16,30,()=>blip(o,{type:'sine',f:420,f2:560,q:.7,dur:2.6,v:.04,ft:'lowpass',at:.6}));return[{stop:st}]},
 creak(o){const st=every(3,6,()=>blip(o,{type:'sawtooth',f:180+Math.random()*60,f2:120,q:8,dur:.5,v:.02,at:.12}));return[{stop:st}]},
 night(o){const st=every(.7,1.4,()=>{for(let i=0;i<3;i++)setTimeout(()=>blip(o,{type:'sine',f:4400,q:8,dur:.025,v:.018}),i*45)});return[{stop:st}]}
};
const SCENE={home:['wind','pad','lowbells'],'hero-stitched-world':['wind','pad','lowbells'],oz:['wind','bright','bells'],wonderland:['clock','eerie','room'],sherlock:['rain','street','hooves','gas','lowbells'],
 lovecraft:['surf','dread','thunder','high'],dracula:['gale','rain','thunder','wolves'],verne:['under','bubbles','creak'],olympus:['pad','high','farthunder','bells'],camelot:['lake','wind','pad','lowbells'],
 'treasure-island':['surf','wind','gulls','creak'],neverland:['calm','night','bright','creak'],forge:['fire','wind'],people:['room','fire','slowclock'],journeys:['under','bubbles'],atlas:['lake','wind'],unlock:['bright','night'],ledger:['room','slowclock'],worlds:['surf','wind']};
function sceneSet(key){const want=SCENE[key]||SCENE[PAGE]||['wind'];S.scene=key;if(!S.on||!S.ctx)return;
  const c=A(),t=c.currentTime;
  Object.keys(S.layers).forEach(k=>{if(!want.includes(k)){const ly=S.layers[k];delete S.layers[k];ly.g.gain.cancelScheduledValues(t);ly.g.gain.setValueAtTime(ly.g.gain.value,t);ly.g.gain.linearRampToValueAtTime(0,t+1.8);
    setTimeout(()=>{ly.nodes.forEach(n=>{try{n.stop?n.stop():0}catch(e){}});ly.g.disconnect()},2200)}});
  want.forEach(k=>{if(S.layers[k]||!L[k])return;const g=gain(0);g.connect(S.master);const nodes=L[k](g)||[];g.gain.linearRampToValueAtTime(1,t+2.2);S.layers[k]={g,nodes}})}
function soundOn(){if(!S.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;S.ctx=new C();S.noise=noiseBuf();
  const comp=S.ctx.createDynamicsCompressor();S.master=gain(0);S.master.connect(comp);comp.connect(S.ctx.destination)}
  S.ctx.resume();S.on=true;S.master.gain.cancelScheduledValues(A().currentTime);S.master.gain.linearRampToValueAtTime(.85,A().currentTime+1.2);sceneSet(S.scene||PAGE);ui()}
function soundOff(){S.on=false;if(S.ctx){const t=A().currentTime;S.master.gain.cancelScheduledValues(t);S.master.gain.setValueAtTime(S.master.gain.value,t);S.master.gain.linearRampToValueAtTime(0,t+.6);
  setTimeout(()=>{if(!S.on){Object.keys(S.layers).forEach(k=>{S.layers[k].nodes.forEach(n=>{try{n.stop?n.stop():0}catch(e){}});S.layers[k].g.disconnect()});S.layers={};S.ctx.suspend()}},800)}ui()}
function sfx(kind){if(!S.on||!S.ctx)return;const o=S.master;if(kind==='page'){blip(o,{f:2600,q:.7,dur:.42,v:.22,at:.08});blip(o,{f:900,q:.6,dur:.3,v:.12,at:.05})}
  if(kind==='flood'){blip(o,{type:'sine',f:90,f2:40,q:.5,dur:1.4,v:.32,ft:'lowpass',at:.15});blip(o,{f:600,q:.5,dur:1.1,v:.12,ft:'lowpass',at:.25})}
  if(kind==='recede'){blip(o,{f:1800,q:.4,dur:.9,v:.06,ft:'highpass',at:.3})}
  if(kind==='bloom'){blip(o,{type:'sine',f:55,f2:42,q:.5,dur:3,v:.3,ft:'lowpass',at:.5});[392,494,587].forEach((f,i)=>blip(o,{type:'sine',f,q:1,dur:3.5,v:.03,ft:'lowpass',at:.8+i*.2}))}
  if(kind==='howl'){blip(o,{type:'sine',f:330,f2:540,q:.5,dur:2.8,v:.05,ft:'lowpass',at:.7});blip(o,{type:'sine',f:300,f2:470,q:.5,dur:2.4,v:.03,ft:'lowpass',at:.9})}
  if(kind==='tick'){blip(o,{f:3200,q:4,dur:.05,v:.05,ft:'bandpass',at:.002})}
  if(kind==='thunder'){blip(o,{f:150,q:.7,dur:2.4,v:.5,ft:'lowpass',at:.05})}
  if(kind==='ink'){blip(o,{type:'sine',f:70,f2:38,q:.5,dur:2.4,v:.4,ft:'lowpass',at:.3});blip(o,{f:400,q:.4,dur:2,v:.18,ft:'lowpass',at:.6})}}
let sndBtn=null;
function ui(){if(!sndBtn)return;sndBtn.setAttribute('aria-pressed',S.on?'true':'false');sndBtn.classList.toggle('on',S.on);$('.snd-l',sndBtn).textContent=S.on?'Sound on':'Sound'}
function mountSound(){const bar=$('#bar');if(!bar)return;sndBtn=D.createElement('button');sndBtn.className='snd';sndBtn.type='button';sndBtn.setAttribute('aria-pressed','false');
  sndBtn.setAttribute('aria-label','Ambient sound, generated for each world. Off by default.');
  sndBtn.innerHTML='<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M2 7h5l6-5v16l-6-5H2z" fill="none" stroke="currentColor" stroke-width="1.3"/><path class="w1" d="M17 6c2 2 2 6 0 8" fill="none" stroke="currentColor" stroke-width="1.3"/><path class="w2" d="M20.5 3c4 4 4 10 0 14" fill="none" stroke="currentColor" stroke-width="1.3"/><path class="x" d="M18 7l6 6M24 7l-6 6" stroke="currentColor" stroke-width="1.3"/></svg><span class="snd-l">Sound</span>';
  const mb=$('#menuBtn',bar);bar.insertBefore(sndBtn,mb);
  sndBtn.addEventListener('click',()=>{askTilt();if(S.on){soundOff();try{localStorage.setItem('pdw-sound','0')}catch(e){}}else{soundOn();try{localStorage.setItem('pdw-sound','1')}catch(e){}}});
  let pref='0';try{pref=localStorage.getItem('pdw-sound')||'0'}catch(e){}
  if(pref==='1'){const arm=()=>{removeEventListener('pointerdown',arm);removeEventListener('keydown',arm);if(!S.on)soundOn()};addEventListener('pointerdown',arm);addEventListener('keydown',arm)}}

/* ---------------- attach life ---------------- */
function boot(){
  mountSound();
  if(reduce){html.classList.remove('pdw-boot','pdw-intro');return}
  // bands and hero
  const hero=$('#hero');
  $$('.band').forEach((b,i)=>{const img=$('.band-art img',b);if(!img)return;const cp=$('.band-copy',b);const l=new Live(img,{kind:'band',key:b.dataset.band,inkO:[.28+Math.random()*.2,.62],scrim:cp?()=>[{el:cp,a:MOBILE?.55:.45}]:null});autoInk(l,60,1900);split($('.band-h',b));
    setTimeout(()=>$('.band-h',b)&&$('.band-h',b).classList.add('lit'),450)});
  if(hero){const img=$('.hero-art img',hero);const hc=$('.hero-copy',hero);const l=new Live(img,{kind:'hero',key:'hero-stitched-world',inkO:[.66,.5],scrim:hc?()=>[{el:hc,a:MOBILE?.5:.38}]:null});l.reveal=0;intro(l)}
  // the worlds journey: one living plate per scene, ink between worlds
  const J=window.__pdw;
  if(J&&J.scenes){J.scenes.forEach((s,i)=>{const pl=$$('#plates .plate')[i],pt=pl&&$('.t',pl),pq=pl&&$('.q',pl),SA={oz:.58,sherlock:.52,lovecraft:.4,neverland:.5,camelot:.5,olympus:.5,'treasure-island':.5}[s.key]||.42;
      const l=new Live(s.img,{kind:'scene',idx:i,key:s.key,host:s.el,scrim:pl?()=>{const o=+(pl.style.opacity||0);return o>.01?[{el:pt,a:SA*o*(MOBILE?1.15:1)},{el:pq,a:SA*.8*o}]:null}:null,inkO:[[.5,.55],[.18,.7],[.82,.35],[.5,.2],[.25,.3],[.75,.75],[.5,.85],[.15,.45],[.85,.6],[.5,.5]][i%10]});l.active=i===0;s.live=l});
    $$('.plate h2').forEach(split)}
  // pins (sticky figures): alive while in view
  $$('.pin img').forEach(img=>new Live(img,{kind:'pin',host:img.closest('.pin')}));
  // portraits stir; doors, rooms, journeys and title pages wake on hover
  const bust=$('#bust');if(bust){const hook=()=>$$('.b img',bust).forEach(im=>{if(!im.__l&&im.getAttribute('src')){im.__l=new Live(im,{kind:'portrait',key:'portrait',host:im.parentElement,cond:()=>im.parentElement.classList.contains('on')})}});hook();new MutationObserver(hook).observe(bust,{subtree:true,childList:true,attributes:true,attributeFilter:['src','class']})}
  if(!coarse){
    const hov=(sel,hostSel,key)=>{D.addEventListener('pointerover',e=>{const h=e.target.closest(hostSel);if(!h)return;const im=$(sel,h);if(!im)return;
      if(!im.__l)im.__l=new Live(im,{kind:'hover',host:h,key:key||undefined});im.__l.hover=true;im.__l.visible=true;
      if(!h.__lv){h.__lv=1;h.addEventListener('pointerleave',()=>{im.__l&&(im.__l.hover=false)})}})};
    hov('.d-art img','.door-list a');hov('.room-art img','.room');hov('img','.strip .l');hov('img','.strip .r');hov('img','.tp','paper');}
  // failsafe: if a plate cannot come alive, show the paper one
  setTimeout(()=>html.classList.remove('pdw-boot'),2600);
  requestAnimationFrame(loop)}

/* ---------------- home: through the book ---------------- */
function intro(l){const tome=$('#tome'),h=$('#hero');const first=html.classList.contains('pdw-intro');
  const title=$('.hero .hl');if(title)split(title);const titleIn=()=>{requestAnimationFrame(()=>title&&title.classList.add('lit'))};
  try{sessionStorage.setItem('pdw-intro','1')}catch(e){}
  if(!first){if(tome)tome.remove();autoInk(l,80,2000);{const oR=l.o.onReady;l.o.onReady=()=>{oR&&oR();setTimeout(()=>{l.strikeT=now();l.strikeP=l.inkO},120)}}l.mono=0;setTimeout(titleIn,500);l.ign=0;l.road=0;l.roadA=.9;const T1=now();(function rd(){const e=(now()-T1)/1000;l.road=clamp((e-.9)/2.4)*1.06;l.ign=Math.max(0,e-1.4)*1.6;l.roadA=lerp(1,.6,clamp((e-3.6)/2));if(e<7)requestAnimationFrame(rd)})();return}
  let speed=1,T0=now(),done=false;const at=ms=>T0+ms/speed;
  l.zx=.2;l.mono=1;l.reveal=0;l.ign=0;l.road=0;l.roadA=.95;
  const bkt=tome&&$('.bk-t',tome);if(bkt)setTimeout(()=>{const C2=window.PDWC;if(C2&&C2.draw&&C2.draw(bkt,'quill'))bkt.classList.add('lit','vis')},0);
  const steps=[[120,()=>tome&&tome.classList.add('open')],[900,()=>{tome&&tome.classList.add('turn');sfx('page')}],[1250,()=>{l.inkStart=now();l.inkDur=2500/speed;sfx('ink')}],[2950,()=>{l.strikeT=now();l.strikeP=l.inkO;sfx('thunder')}],
    [2050,()=>tome&&tome.classList.add('fade')],[2500,titleIn],[3300,()=>html.classList.add('pdw-intro-done')],[4300,finish]];
  let si=0;
  function finish(){if(done)return;done=true;const T2=now(),r0=l.road||0,g0=l.ign||0;(function rd(){const e=(now()-T2)/1000;l.road=Math.min(1.06,r0+e*.45);l.ign=g0+e*1.6;l.roadA=lerp(1,.6,clamp((e-2.5)/2));if(e<6)requestAnimationFrame(rd)})();html.classList.remove('pdw-intro');html.classList.add('pdw-intro-done');tome&&tome.remove();l.reveal=1;l.inkStart=null}
  const skip=()=>{if(done)return;speed=6;T0=now()-(now()-T0)*1;};
  tome&&tome.addEventListener('click',()=>{askTilt();skip()});addEventListener('keydown',skip,{once:true});addEventListener('wheel',skip,{once:true,passive:true});
  const tick=()=>{if(done)return;const tn=now();while(si<steps.length&&tn>=T0+steps[si][0]/speed){steps[si][1]();si++}
    const e=(tn-T0)*speed;l.mono=1-eio((e-1700)/2000);l.zx=.2*(1-eo(e/4300));l.road=clamp((e-2700)/2600)*1.06;l.ign=Math.max(0,(e-3200)/1000)*1.6;if(si<steps.length)requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
  setTimeout(()=>{if(!l.gl){/* no WebGL: let the paper plate show */l.reveal=1;html.classList.remove('pdw-boot')}},2600)}

/* ---------------- loop ---------------- */
/* frame budget: if the device can't hold ~40fps the plates render at a lower resolution (never less motion) */
const QUAL={q:1,ema:16,t0:0};
let last=now(),hidden=false;D.addEventListener('visibilitychange',()=>{hidden=D.hidden});
function loop(tn){requestAnimationFrame(loop);const rawdt=tn-last,dt=Math.min(.05,rawdt/1000);last=tn;if(hidden)return;svTick();
  if(rawdt<250){QUAL.ema+=(rawdt-QUAL.ema)*.05;if(tn-QUAL.t0>2000){QUAL.t0=tn;const q0=QUAL.q;if(QUAL.ema>25&&QUAL.q>.62)QUAL.q=Math.max(.62,QUAL.q-.12);else if(QUAL.ema<15&&QUAL.q<1)QUAL.q=Math.min(1,QUAL.q+.06);if(q0!==QUAL.q){for(const l of LIVES)if(l.gl)l.place();try{dispatchEvent(new CustomEvent('pdw:qual',{detail:QUAL.q}))}catch(_){}}}}
  P.x+=(P.tx-P.x)*.045;P.y+=(P.ty-P.y)*.045;pool(tn);
  for(const l of LIVES){if(!l.gl)continue;
    if(l.inkStart){const k=(tn-l.inkStart)/l.inkDur;if(k>=0){l.reveal=eio(k);if(k>=1)l.inkStart=null}}
    if(!l.visible&&l.reveal>=1)continue;if(l.kind==='scene'&&!l.active)continue;l.frame(tn,dt)}}

/* ---------------- hooks for the journey ---------------- */
/* depth at a point on screen, for the 2D weather: bats, gulls and fireflies pass behind nearer things */
function occAt(key,x,y){const l=LIVES.find(v=>v.key===key&&v.gl&&v.dz&&(v.kind!=='scene'||v.active));if(!l)return -1;const tn=now();
  if(!l.rcT||tn-l.rcT>250){l.rc=l.cv.getBoundingClientRect();l.rcT=tn}const rc=l.rc;if(!rc.width)return -1;
  const ca=rc.width/rc.height,ia=l.ia||1.78;let px=(x-rc.left)/rc.width,py=(y-rc.top)/rc.height;if(ca>ia)py=(py-.5)*ia/ca+.5;else px=(px-.5)*ca/ia+.5;
  const z=l.zoomNow||1,pn=l.panNow||[0,0];px=(px-.5)/z+.5+pn[0];py=(py-.5)/z+.5+pn[1];if(px<0||px>1||py<0||py>1)return -1;
  const Z=l.dz,i=(Math.min(Z.h-1,Math.floor(py*Z.h))*Z.w+Math.min(Z.w-1,Math.floor(px*Z.w)))*4;return Z.d[i]/255}
window.PDWOCC=occAt;
window.PDWQ=QUAL;window.PDWC={sound:sceneSet,sfx,split,Live,HAND,MOBILE,reduce,askTilt,ready:i=>{const J=window.__pdw;const s=J&&J.scenes&&J.scenes[i];return !!(s&&s.live&&s.live.gl)}};
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
