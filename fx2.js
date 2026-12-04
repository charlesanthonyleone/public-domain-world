/* r11 extra living things for the plates: falling cards and turning clocks (Wonderland),
   shooting stars (Neverland), drifting ink motes. Drawn as engraved objects, not glow. */
(function(){
if(!window.PDWFX)return;
const R=Math.random,TAU=Math.PI*2,base=PDWFX.make,X={};
PDWFX.make=(k,W,H,o)=>X[k]?X[k](W,H,o||{}):base(k,W,H,o);
const INK='#1f1912',RED='#93281f',PAPER='#eee5cf';
const cache={};
function card(face,suit,rank){const k=face+suit+rank;if(cache[k])return cache[k];
  const s=document.createElement('canvas');s.width=120;s.height=168;const x=s.getContext('2d');
  const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
  rr(3,3,114,162,11);x.fillStyle=PAPER;x.fill();x.lineWidth=2.2;x.strokeStyle=INK;x.stroke();
  x.save();rr(3,3,114,162,11);x.clip();
  if(face){const red=suit==='♥'||suit==='♦';x.fillStyle=red?RED:INK;
    x.font='600 26px Cinzel, Georgia, serif';x.textAlign='center';x.textBaseline='middle';
    x.fillText(rank,20,24);x.font='22px Georgia, serif';x.fillText(suit,20,48);
    x.save();x.translate(100,144);x.rotate(Math.PI);x.font='600 26px Cinzel, Georgia, serif';x.fillText(rank,0,0);x.font='22px Georgia, serif';x.fillText(suit,0,24);x.restore();
    x.font='70px Georgia, serif';x.fillText(suit,60,88);
    // a few engraver's hatch strokes under the pip
    x.strokeStyle='rgba(31,25,18,.35)';x.lineWidth=.7;for(let i=0;i<9;i++){x.beginPath();x.moveTo(38+i*5,124);x.lineTo(46+i*5,116);x.stroke()}
  }else{x.strokeStyle='rgba(147,40,31,.75)';x.lineWidth=1;
    for(let i=-170;i<170;i+=7){x.beginPath();x.moveTo(i,0);x.lineTo(i+168,168);x.stroke();x.beginPath();x.moveTo(i+168,0);x.lineTo(i,168);x.stroke()}
    x.fillStyle=PAPER;x.fillRect(46,70,28,28);x.strokeStyle=INK;x.lineWidth=1.4;x.strokeRect(46,70,28,28);x.strokeRect(12,12,96,144)}
  x.restore();rr(3,3,114,162,11);x.lineWidth=2.2;x.strokeStyle=INK;x.stroke();return cache[k]=s}
const SUITS=['♥','♠','♦','♣'],RANKS=['A','K','Q','J','10','7','3','2'];
X.cards=(W,H,o)=>{const n=Math.round((o.n||16)*Math.min(1.2,W/1300+.35));
  const mk=(init)=>{const z=.35+R()*.75,sz=Math.min(W,H)*(.045+.07*z);
    return{x:R()*W,y:init?R()*H:-sz*2,z,sz,vy:(26+R()*40)*z,sw:20+R()*50,ph:R()*TAU,rot:R()*TAU,vr:(R()-.5)*.9,fl:R()*TAU,vf:(.7+R()*1.6)*(R()<.5?-1:1),
      f:card(1,SUITS[(R()*4)|0],RANKS[(R()*RANKS.length)|0]),b:card(0,'','')}};
  const p=[...Array(n)].map(()=>mk(1)).sort((a,b)=>a.z-b.z);
  return{draw(c,dt,t){for(let i=0;i<p.length;i++){const q=p[i];q.y+=q.vy*dt;q.rot+=q.vr*dt;q.fl+=q.vf*dt;
      const x=q.x+Math.sin(t*.0007+q.ph)*q.sw;if(q.y>H+q.sz*2){Object.assign(q,mk(0))}
      const cf=Math.cos(q.fl),img=cf>=0?q.f:q.b,w=q.sz,h=q.sz*1.4;
      c.save();c.globalAlpha=(.45+.5*q.z)*(o.a||1);c.translate(x,q.y);c.rotate(q.rot);c.transform(cf,Math.sin(q.fl)*.18,0,1,0,0);
      c.drawImage(img,-w/2,-h/2,w,h);
      // the far side of a turning card darkens like paper turned from the lamp
      if(Math.abs(cf)<.5){c.globalAlpha=(1-Math.abs(cf)*2)*.35;c.fillStyle='#000';c.fillRect(-w/2,-h/2,w,h)}
      c.restore()}c.globalAlpha=1}}};
function watch(c,R0,t,q){c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.scale(1,Math.max(.25,Math.abs(Math.cos(q.tilt))));
  c.lineCap='round';
  c.beginPath();c.arc(0,-R0*1.18,R0*.16,0,TAU);c.lineWidth=R0*.06;c.strokeStyle='#6b5228';c.stroke();
  c.fillStyle='#7a5d2c';c.fillRect(-R0*.09,-R0*1.08,R0*.18,R0*.14);
  c.beginPath();c.arc(0,0,R0,0,TAU);c.fillStyle='#8a6a34';c.fill();
  c.beginPath();c.arc(0,0,R0*.86,0,TAU);c.fillStyle=PAPER;c.fill();c.lineWidth=Math.max(1,R0*.04);c.strokeStyle=INK;c.stroke();
  c.beginPath();c.arc(0,0,R0,0,TAU);c.lineWidth=Math.max(1,R0*.035);c.stroke();
  // hatching on the brass rim
  c.strokeStyle='rgba(31,25,18,.45)';c.lineWidth=.8;for(let a=0;a<TAU;a+=.22){c.beginPath();c.moveTo(Math.cos(a)*R0*.88,Math.sin(a)*R0*.88);c.lineTo(Math.cos(a+.08)*R0*.98,Math.sin(a+.08)*R0*.98);c.stroke()}
  c.strokeStyle=INK;for(let i=0;i<12;i++){const a=i*TAU/12,l=i%3?.08:.15;c.lineWidth=i%3?1:1.8;c.beginPath();c.moveTo(Math.cos(a)*R0*(.8-l),Math.sin(a)*R0*(.8-l));c.lineTo(Math.cos(a)*R0*.8,Math.sin(a)*R0*.8);c.stroke()}
  if(R0>26){c.fillStyle=INK;c.font=`${Math.round(R0*.17)}px Georgia, serif`;c.textAlign='center';c.textBaseline='middle';['XII','III','VI','IX'].forEach((s,i)=>{const a=i*Math.PI/2-Math.PI/2;c.fillText(s,Math.cos(a)*R0*.55,Math.sin(a)*R0*.55)})}
  const hm=q.h0+t*q.vh,mm=q.m0+t*q.vm;
  c.lineWidth=Math.max(1.5,R0*.06);c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(hm)*R0*.42,-Math.cos(hm)*R0*.42);c.stroke();
  c.lineWidth=Math.max(1,R0*.035);c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(mm)*R0*.66,-Math.cos(mm)*R0*.66);c.stroke();
  c.strokeStyle=RED;c.lineWidth=1;const sm=q.s0+t*q.vs;c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(sm)*R0*.72,-Math.cos(sm)*R0*.72);c.stroke();
  c.beginPath();c.arc(0,0,R0*.05,0,TAU);c.fillStyle=INK;c.fill();c.restore()}
X.clocks=(W,H,o)=>{const n=o.n||5;
  const mk=(init)=>{const z=.4+R()*.7,up=R()<.3;return{x:R()*W,y:init?R()*H:(up?H+90:-90),z,R0:Math.min(W,H)*(.028+.05*z),vy:(up?-1:1)*(10+R()*16)*z,vx:(R()-.5)*14,rot:(R()-.5)*.6,vr:(R()-.5)*.25,tilt:R()*TAU,vt:(R()-.5)*.6,
    h0:R()*TAU,m0:R()*TAU,s0:R()*TAU,vh:(R()<.5?-1:1)*(.05+R()*.08),vm:(R()<.5?-1:1)*(.4+R()*.9),vs:(R()<.4?-1:1)*(2+R()*3)}};
  const p=[...Array(n)].map(()=>mk(1));
  return{draw(c,dt,t){const ts=t/1000;for(const q of p){q.y+=q.vy*dt;q.x+=q.vx*dt+Math.sin(ts*.4+q.h0)*.3;q.rot+=q.vr*dt;q.tilt+=q.vt*dt;
      if(q.y>H+120||q.y<-140)Object.assign(q,mk(0));c.globalAlpha=(.55+.4*q.z)*(o.a||1);watch(c,q.R0,ts,q)}c.globalAlpha=1}}};
X.shooting=(W,H,o)=>{let next=2+R()*(o.every||7),s=null;
  return{draw(c,dt){next-=dt;if(next<=0&&!s){next=(o.every||7)*(.6+R());s={x:W*(.3+R()*.6),y:H*(.03+R()*.22),vx:-(380+R()*260),vy:90+R()*80,l:0}}
    if(s){s.l+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const k=Math.sin(Math.min(1,s.l/.9)*Math.PI);
      const g=c.createLinearGradient(s.x,s.y,s.x-s.vx*.18,s.y-s.vy*.18);g.addColorStop(0,`rgba(255,248,225,${.9*k})`);g.addColorStop(1,'rgba(255,248,225,0)');
      c.strokeStyle=g;c.lineWidth=1.6;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-s.vx*.18,s.y-s.vy*.18);c.stroke();if(s.l>.9)s=null}}}};
X.leaves=(W,H,o)=>{const n=Math.round((o.n||14)*Math.min(1.2,W/1300+.4));
  const mk=i=>({x:R()*W,y:i?R()*H:-20,z:.4+R()*.7,vy:20+R()*30,vx:(o.vx||30)*(.5+R()),ph:R()*TAU,r:R()*TAU,vr:(R()-.5)*3});
  const p=[...Array(n)].map(()=>mk(1));
  return{draw(c,dt,t){c.fillStyle=o.c||'rgba(60,45,28,.75)';for(const q of p){q.y+=q.vy*q.z*dt;q.x+=(q.vx+Math.sin(t*.001+q.ph)*30)*q.z*dt;q.r+=q.vr*dt;
      if(q.y>H+20||q.x>W+30)Object.assign(q,mk(0)),q.x=R()*W*.8;const s=(4+6*q.z);
      c.save();c.translate(q.x,q.y);c.rotate(q.r);c.scale(1,Math.cos(t*.003+q.ph));c.beginPath();c.ellipse(0,0,s,s*.45,0,0,TAU);c.fill();c.restore()}}}};
})();
