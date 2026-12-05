/* r11 extra living things for the plates: falling cards and turning clocks (Wonderland),
   shooting stars (Neverland), drifting ink motes. Drawn as engraved objects, not glow. */
(function(){
if(!window.PDWFX)return;
const R=Math.random,TAU=Math.PI*2,base=PDWFX.make,X={};
PDWFX.make=(k,W,H,o)=>X[k]?X[k](W,H,o||{}):base(k,W,H,o);
const INK='#1f1912',RED='#93281f',PAPER='#eee5cf';
const cache={};
function hatchIn(x,draw,w,h,ang,gap,col,lw){const s=document.createElement('canvas');s.width=w;s.height=h;const y=s.getContext('2d');draw(y);y.globalCompositeOperation='source-in';
  y.strokeStyle=col;y.lineWidth=lw;y.save();y.translate(w/2,h/2);y.rotate(ang);for(let i=-w;i<w;i+=gap){y.beginPath();y.moveTo(i,-h);y.lineTo(i,h);y.stroke()}y.restore();x.drawImage(s,0,0)}
function card(face,suit,rank){const k=face+suit+rank;if(cache[k])return cache[k];
  const W=132,H=184,s=document.createElement('canvas');s.width=W;s.height=H;const x=s.getContext('2d');
  const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
  // foxed rag paper, matte
  rr(4,4,W-8,H-8,9);const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#efe6cd');g.addColorStop(1,'#d9cba9');x.fillStyle=g;x.fill();
  x.save();rr(4,4,W-8,H-8,9);x.clip();
  for(let i=0;i<7;i++){x.fillStyle=`rgba(150,110,60,${.04+R()*.05})`;x.beginPath();x.arc(R()*W,R()*H,2+R()*9,0,TAU);x.fill()}
  const red=suit==='♥'||suit==='♦',ink=red?'#8a2a1c':INK;
  if(face){x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';
    x.font='600 25px Cinzel, Georgia, serif';x.fillText(rank,21,25);x.font='20px Georgia, serif';x.fillText(suit,21,47);
    x.save();x.translate(W-21,H-25);x.rotate(Math.PI);x.font='600 25px Cinzel, Georgia, serif';x.fillText(rank,0,0);x.font='20px Georgia, serif';x.fillText(suit,0,22);x.restore();
    // the pip: an engraver's outline filled with hatching, not a flat glyph
    const pip=y=>{y.font='86px Georgia, serif';y.textAlign='center';y.textBaseline='middle';y.fillStyle='#000';y.fillText(suit,W/2,H/2+4)};
    hatchIn(x,pip,W,H,-.6,2.6,ink,1.1);x.font='86px Georgia, serif';x.lineWidth=1.3;x.strokeStyle=ink;x.strokeText(suit,W/2,H/2+4);
    // engraved double rule and shade along one edge
    x.strokeStyle='rgba(31,25,18,.55)';x.lineWidth=.8;rr(12,12,W-24,H-24,5);x.stroke();
    x.strokeStyle='rgba(31,25,18,.22)';x.lineWidth=.6;for(let i=0;i<20;i++){x.beginPath();x.moveTo(6,10+i*8.5);x.lineTo(14,16+i*8.5);x.stroke()}}
  else{ // back: an ink lattice with an oval device, as a wood-engraver would cut it
    x.strokeStyle='rgba(31,25,18,.62)';x.lineWidth=.8;for(let i=-H;i<W+H;i+=7){x.beginPath();x.moveTo(i,0);x.lineTo(i-H*.7,H);x.stroke();x.beginPath();x.moveTo(i-H*.7,0);x.lineTo(i,H);x.stroke()}
    x.fillStyle='#e6dabd';x.beginPath();x.ellipse(W/2,H/2,26,36,0,0,TAU);x.fill();x.strokeStyle=INK;x.lineWidth=1.4;x.stroke();x.beginPath();x.ellipse(W/2,H/2,20,30,0,0,TAU);x.lineWidth=.7;x.stroke();
    x.font='italic 22px Georgia, serif';x.fillStyle=INK;x.textAlign='center';x.textBaseline='middle';x.fillText('W',W/2,H/2+1);
    x.lineWidth=1.2;x.strokeRect(11,11,W-22,H-22)}
  x.restore();rr(4,4,W-8,H-8,9);x.lineWidth=1.8;x.strokeStyle=INK;x.stroke();return cache[k]=s}
const SUITS=['♥','♠','♦','♣'],RANKS=['A','K','Q','J','10','7','3','2'];
// Wonderland's gusts: logic gives way in bursts, shared by the cards and the clocks
const GU={g:0,next:2,dir:1,lt:-1,fl:null};
function gust(ts,dt){if(ts===GU.lt)return GU;GU.lt=ts;GU.g*=Math.exp(-dt*1.6);if(ts>GU.next){GU.g=.7+R()*.5;GU.dir=R()<.5?-1:1;GU.next=ts+1.6+R()*4.6;GU.fl=R()<.55?{k:0}:null}return GU}
/* a card turning in real 3D: rotate its corners, project them with perspective, and paint the face in two triangles */
function rot3(v,a,ang){const c=Math.cos(ang),s=Math.sin(ang),d=a[0]*v[0]+a[1]*v[1]+a[2]*v[2];
  return[v[0]*c+(a[1]*v[2]-a[2]*v[1])*s+a[0]*d*(1-c),v[1]*c+(a[2]*v[0]-a[0]*v[2])*s+a[1]*d*(1-c),v[2]*c+(a[0]*v[1]-a[1]*v[0])*s+a[2]*d*(1-c)]}
function tri(c,img,s0,s1,s2,d0,d1,d2){const den=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);if(Math.abs(den)<1e-6)return;
  const a=((d1[0]-d0[0])*(s2[1]-s0[1])-(d2[0]-d0[0])*(s1[1]-s0[1]))/den,b=((d1[1]-d0[1])*(s2[1]-s0[1])-(d2[1]-d0[1])*(s1[1]-s0[1]))/den,
   cc=((d2[0]-d0[0])*(s1[0]-s0[0])-(d1[0]-d0[0])*(s2[0]-s0[0]))/den,dd=((d2[1]-d0[1])*(s1[0]-s0[0])-(d1[1]-d0[1])*(s2[0]-s0[0]))/den;
  const e=d0[0]-a*s0[0]-cc*s0[1],f=d0[1]-b*s0[0]-dd*s0[1];
  const mx=(d0[0]+d1[0]+d2[0])/3,my=(d0[1]+d1[1]+d2[1])/3,g=p=>[p[0]+(p[0]-mx)*.03,p[1]+(p[1]-my)*.03];
  c.save();c.beginPath();const q0=g(d0),q1=g(d1),q2=g(d2);c.moveTo(q0[0],q0[1]);c.lineTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);c.closePath();c.clip();
  c.transform(a,b,cc,dd,e,f);c.drawImage(img,0,0);c.restore()}
function card3(c,F,B,x,y,w,h,ax,ang,al){const f=Math.max(600,w*9),P=[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]].map(v=>{const r=rot3(v,ax,ang),k=f/(f+r[2]);return[x+r[0]*k,y+r[1]*k]});
  const n=rot3([0,0,1],ax,ang),front=n[2]<=0,img=front?F:B,iw=img.width,ih=img.height;
  // the face goes to the far side when the card turns away; a mirrored back keeps the pack's back right way round
  // card stock has a body: the edge of the board shows as the card turns, darker on the side away from the lamp
  {const th=Math.max(1.2,w*.045),k0=f/(f+(rot3([0,0,0],ax,ang)[2]||0)),sg=front?-1:1,ox=sg*n[0]*th*k0,oy=sg*n[1]*th*k0;
   if(Math.hypot(ox,oy)>.4){c.globalAlpha=al;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];const ex=b[0]-a[0],ey=b[1]-a[1];
     const sh=.55+.45*Math.max(0,(-ey*.6+ex*.3)/(Math.hypot(ex,ey)||1));c.fillStyle=`rgb(${(150+70*sh)|0},${(138+64*sh)|0},${(110+52*sh)|0})`;
     c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b[0]+ox,b[1]+oy);c.lineTo(a[0]+ox,a[1]+oy);c.closePath();c.fill();c.strokeStyle='rgba(40,30,18,.55)';c.lineWidth=.6;c.stroke()}}}
  const Q=front?P:[P[1],P[0],P[3],P[2]];c.globalAlpha=al;
  tri(c,img,[0,0],[iw,0],[0,ih],Q[0],Q[1],Q[3]);tri(c,img,[iw,0],[iw,ih],[0,ih],Q[1],Q[2],Q[3]);
  // light falls off as the card turns edge-on, and its lit side catches the lamp
  const lit=Math.abs(n[2]);c.globalAlpha=al*(1-lit)*.55;c.fillStyle='#0b0907';c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<4;i++)c.lineTo(P[i][0],P[i][1]);c.closePath();c.fill();
  const sh=Math.max(0,-n[1]*.6+n[0]*.3)*lit;if(sh>.05){c.globalAlpha=al*sh*.25;c.fillStyle='#fff6dc';c.fill()}
  // a gloss streak slides across the face as it turns under the lamp
  const gp=(.5+.5*Math.sin(ang*1.7+ax[0]*3))*1.4-.2;if(lit>.25){const g=c.createLinearGradient(P[0][0],P[0][1],P[2][0],P[2][1]);const a0=Math.max(0,gp-.12),a1=Math.min(1,gp+.12);
   if(a1>a0){g.addColorStop(0,'rgba(255,248,226,0)');g.addColorStop(a0,'rgba(255,248,226,0)');g.addColorStop(Math.min(1,Math.max(0,gp)),'rgba(255,248,226,.5)');g.addColorStop(a1,'rgba(255,248,226,0)');g.addColorStop(1,'rgba(255,248,226,0)');
    c.globalAlpha=al*lit*.6;c.fillStyle=g;c.fill()}}
  c.strokeStyle='rgba(50,38,22,.6)';c.lineWidth=.7;c.globalAlpha=al;c.stroke();c.globalAlpha=1}
X.cards=(W,H,o)=>{const n=Math.round((o.n||16)*Math.min(1.2,W/1300+.35));
  const mk=(init)=>{const z=.35+R()*.75,sz=Math.min(W,H)*(.045+.07*z);
    const ax=[R()-.5,R()-.5,(R()-.5)*.6],al=Math.hypot(...ax)||1;
    return{x:R()*W,y:init?R()*H:-sz*2,z,sz,vy:(26+R()*40)*z,sw:20+R()*50,ph:R()*TAU,ax:ax.map(v=>v/al),ang:R()*TAU,va:(.9+R()*1.8)*(R()<.5?-1:1),
      f:card(1,SUITS[(R()*4)|0],RANKS[(R()*RANKS.length)|0]),b:card(0,'','')}};
  const p=[...Array(n)].map(()=>mk(1)).sort((a,b)=>a.z-b.z);
  const fc={f:card(1,SUITS[(R()*4)|0],RANKS[(R()*RANKS.length)|0]),b:card(0,'','')};
  return{draw(c,dt,t){const G=gust(t/1000,dt),g=G.g;for(let i=0;i<p.length;i++){const q=p[i];
      // in a gust the pack is thrown: faster fall, a shove sideways, wild spin and flips
      q.y+=q.vy*dt*(1+g*3.2)-(g>.4?Math.sin(q.ph+t*.004)*g*90*dt:0);q.x+=G.dir*g*W*(.25+.5*q.z)*dt;q.ang+=q.va*dt*(1+g*5);if(g>.3){const k=g*dt*1.5;q.ax=[q.ax[0]+(R()-.5)*k,q.ax[1]+(R()-.5)*k,q.ax[2]+(R()-.5)*k*.5];const l=Math.hypot(...q.ax)||1;q.ax=q.ax.map(v=>v/l)}
      if(q.x>W+q.sz*2)q.x-=W+q.sz*4;if(q.x<-q.sz*2)q.x+=W+q.sz*4;
      const x=q.x+Math.sin(t*.0007+q.ph)*q.sw;if(q.y>H+q.sz*2){Object.assign(q,mk(0))}
      const w=q.sz,h=q.sz*1.4;card3(c,q.f,q.b,x,q.y,w,h,q.ax,q.ang,(.5+.45*q.z)*(o.a||1))}
    // now and then one card flicks right past the lens
    if(G.fl){const F=G.fl;F.k+=dt/.75;if(F.k>=1)G.fl=null;else{if(F.k-dt/.75<=0){F.y=H*(.2+R()*.6);F.r=(R()-.5)*1.2;F.sz=Math.min(W,H)*(.32+R()*.18)}
      const x=G.dir>0?lerpx(-F.sz,W+F.sz,F.k):lerpx(W+F.sz,-F.sz,F.k),w=F.sz,h=F.sz*1.4;F.ax=F.ax||[.3,1,.25];
      card3(c,fc.f,fc.b,x,F.y+Math.sin(F.k*3)*H*.05,w,h,F.ax,F.r+F.k*7*G.dir,.88*Math.sin(Math.PI*F.k)*(o.a||1))}}
    c.globalAlpha=1}}};
const lerpx=(a,b,k)=>a+(b-a)*k;
function watch(c,R0,t,q){c.save();c.translate(q.x,q.y);
  // the chain swings from the bow like a pendulum
  const sw=Math.sin(t*1.3+q.h0)*(.5+GU.g*.9)+Math.sin(t*4.1+q.m0)*GU.g*.35;c.strokeStyle='rgba(31,25,18,.8)';c.lineWidth=Math.max(.8,R0*.03);
  let px=0,py=-R0*1.3;for(let i=0;i<7;i++){const a=-Math.PI/2+sw*(i/7)+Math.sin(t*1.1+i*.6+q.m0)*.08;const nx=px+Math.cos(a)*R0*.22,ny=py+Math.sin(a)*R0*.22;c.beginPath();c.ellipse((px+nx)/2,(py+ny)/2,R0*.12,R0*.05,a,0,TAU);c.stroke();px=nx;py=ny}
  c.rotate(q.rot+sw*.25);c.scale(1,Math.max(.3,Math.abs(Math.cos(q.tilt))));c.lineCap='round';
  c.beginPath();c.arc(0,-R0*1.18,R0*.16,0,TAU);c.lineWidth=R0*.05;c.strokeStyle=INK;c.stroke();
  c.fillStyle='#d8c9a6';c.fillRect(-R0*.09,-R0*1.08,R0*.18,R0*.14);c.strokeRect(-R0*.09,-R0*1.08,R0*.18,R0*.14);
  // case: paper tone with a ring of engraver's hatching, no gloss
  c.beginPath();c.arc(0,0,R0,0,TAU);c.fillStyle='#d9cba8';c.fill();
  c.save();c.beginPath();c.arc(0,0,R0,0,TAU);c.arc(0,0,R0*.86,0,TAU,true);c.clip();c.strokeStyle='rgba(31,25,18,.6)';c.lineWidth=.8;
  for(let i=-R0;i<R0;i+=2.4){c.beginPath();c.moveTo(i,-R0);c.lineTo(i+R0*.6,R0);c.stroke()}c.restore();
  c.beginPath();c.arc(0,0,R0*.86,0,TAU);c.fillStyle='#f0e7cf';c.fill();c.lineWidth=Math.max(1,R0*.035);c.strokeStyle=INK;c.stroke();
  c.beginPath();c.arc(0,0,R0,0,TAU);c.lineWidth=Math.max(1.2,R0*.04);c.stroke();
  c.save();c.beginPath();c.arc(0,0,R0*.86,0,TAU);c.clip();c.strokeStyle='rgba(31,25,18,.16)';c.lineWidth=.7;for(let i=0;i<10;i++){c.beginPath();c.moveTo(R0*.2+i*3,-R0);c.lineTo(R0*.2+i*3+R0*.5,R0);c.stroke()}c.restore();
  c.strokeStyle=INK;for(let i=0;i<12;i++){const a=i*TAU/12,l=i%3?.08:.15;c.lineWidth=i%3?.9:1.6;c.beginPath();c.moveTo(Math.cos(a)*R0*(.8-l),Math.sin(a)*R0*(.8-l));c.lineTo(Math.cos(a)*R0*.8,Math.sin(a)*R0*.8);c.stroke()}
  if(R0>24){c.fillStyle=INK;c.font=`${Math.round(R0*.17)}px Georgia, serif`;c.textAlign='center';c.textBaseline='middle';['XII','III','VI','IX'].forEach((s,i)=>{const a=i*Math.PI/2-Math.PI/2;c.fillText(s,Math.cos(a)*R0*.56,Math.sin(a)*R0*.56)})}
  // it ticks: the second hand jumps, the others creep, some run backwards
  const tt=q.tau==null?t:q.tau,hm=q.h0+tt*q.vh,mm=q.m0+tt*q.vm,sm=q.s0+Math.floor(tt*Math.abs(q.vs)*1.6)/9.55*Math.sign(q.vs);
  c.lineWidth=Math.max(1.4,R0*.055);c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(hm)*R0*.42,-Math.cos(hm)*R0*.42);c.stroke();
  c.lineWidth=Math.max(1,R0*.032);c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(mm)*R0*.66,-Math.cos(mm)*R0*.66);c.stroke();
  c.strokeStyle='#7a2a1c';c.lineWidth=.9;c.beginPath();c.moveTo(-Math.sin(sm)*R0*.12,Math.cos(sm)*R0*.12);c.lineTo(Math.sin(sm)*R0*.72,-Math.cos(sm)*R0*.72);c.stroke();
  c.beginPath();c.arc(0,0,R0*.05,0,TAU);c.fillStyle=INK;c.fill();c.restore()}
X.clocks=(W,H,o)=>{const n=o.n||5;
  const mk=(init)=>{const z=.4+R()*.7,up=R()<.3;return{x:R()*W,y:init?R()*H:(up?H+90:-90),z,R0:Math.min(W,H)*(.028+.05*z),vy:(up?-1:1)*(10+R()*16)*z,vx:(R()-.5)*14,rot:(R()-.5)*.6,vr:(R()-.5)*.25,tilt:R()*TAU,vt:(R()-.5)*.6,
    h0:R()*TAU,m0:R()*TAU,s0:R()*TAU,vh:(R()<.5?-1:1)*(.05+R()*.08),vm:(R()<.5?-1:1)*(.4+R()*.9),vs:(R()<.4?-1:1)*(2+R()*3)}};
  const p=[...Array(n)].map(()=>mk(1));
  return{draw(c,dt,t){const ts=t/1000;const G=gust(ts,dt);for(const q of p){
      // each watch keeps its own mad time: it races, stalls, stutters back and forth, then pretends to be sensible
      if(q.tau==null){q.tau=ts;q.rate=1;q.rn=ts+1+R()*3}
      if(ts>q.rn||(G.g>.9&&R()<.05)){const r=R();q.mode=r<.3?'race':r<.5?'stall':r<.75?'stutter':r<.85?'back':'calm';q.rn=ts+.8+R()*2.6}
      const md=q.mode||'calm';q.rate=md==='race'?7+R()*3:md==='stall'?0:md==='stutter'?(Math.sin(ts*26+q.h0)>0?9:-6):md==='back'?-3:1;q.tau+=dt*q.rate;
      q.y+=q.vy*dt*(1+G.g*1.5);q.x+=G.dir*G.g*60*dt;q.rot+=G.g*q.vr*dt*4;q.x+=q.vx*dt+Math.sin(ts*.4+q.h0)*.3;q.rot+=q.vr*dt;q.tilt+=q.vt*dt;
      if(q.y>H+120||q.y<-140)Object.assign(q,mk(0));c.globalAlpha=(.55+.4*q.z)*(o.a||1);watch(c,q.R0,ts,q)}c.globalAlpha=1}}};
X.grin=(W,H,o)=>{let st=0,ph=-4-R()*4,x=0,y=0,s=0;
  return{draw(c,dt){ph+=dt;if(ph<0)return;if(st===0){st=1;x=W*(.3+R()*.4);y=H*(.38+R()*.2);s=Math.min(W,H)*(.09+R()*.05)}
    const k=ph<3?ph/3:ph<7?1:ph<11?1-(ph-7)/4:0;if(ph>12){ph=-10-R()*12;st=0;return}
    c.save();c.globalAlpha=k*.62*(o.a||1);c.translate(x,y);c.lineCap='round';c.strokeStyle=INK;
    const up=t=>[-s+t*2*s,Math.sin(t*Math.PI)*s*.22],lo=t=>[-s*.92+t*1.84*s,Math.sin(t*Math.PI)*s*.62];
    c.beginPath();for(let i=0;i<=24;i++){const p=up(i/24);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}for(let i=24;i>=0;i--){const p=lo(i/24);c.lineTo(p[0],p[1])}c.closePath();
    c.fillStyle='rgba(20,16,12,.85)';c.fill();c.lineWidth=Math.max(1.2,s*.03);c.stroke();
    // teeth, then hatching down in the dark of the mouth
    c.fillStyle='#ece3cb';for(let i=1;i<14;i++){const a=up(i/14),w=s*.115,h=s*(.14+.1*Math.sin(i/14*Math.PI));c.beginPath();c.moveTo(a[0]-w/2,a[1]);c.lineTo(a[0]+w/2,a[1]);c.lineTo(a[0]+w*.35,a[1]+h);c.lineTo(a[0]-w*.35,a[1]+h);c.closePath();c.fill();c.lineWidth=.8;c.stroke()}
    for(let i=2;i<12;i++){const b=lo(i/13),w=s*.11,h=s*(.1+.06*Math.sin(i/13*Math.PI));c.beginPath();c.moveTo(b[0]-w/2,b[1]);c.lineTo(b[0]+w/2,b[1]);c.lineTo(b[0]+w*.35,b[1]-h);c.lineTo(b[0]-w*.35,b[1]-h);c.closePath();c.fill();c.lineWidth=.8;c.stroke()}
    c.lineWidth=.7;c.strokeStyle='rgba(31,25,18,.5)';for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(i*s*.14,-s*.28);c.lineTo(i*s*.14-s*.05,-s*.4);c.stroke()}
    c.restore()}}};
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

/* r14: bats pour off the battlements on each flash of lightning (Dracula, ch. 3: the Count's castle) */
X.batstream=(W,H,o)=>{const fr=PDWFX.batFrames(),M=W<760,src=M?(o.fromM||o.from):o.from,big=W>900?1:.7;let bats=[],fb=8+R()*6;
  const burst=()=>{const n=(o.n||16);for(let i=0;i<n;i++){const a=-Math.PI/2+(R()-.5)*2.2;const v=(90+R()*170)*big;
    bats.push({x:W*src[0]+(R()-.5)*W*.05,y:H*src[1]+(R()-.5)*H*.03,vx:Math.cos(a)*v+(o.drift||-40)*big,vy:Math.sin(a)*v*.6-30,z:.35+R()*.8,dz:(o.dz||.4)+R()*.12,ph:R()*TAU,fl:9+R()*6,l:0,d:-i*.06-R()*.25,wx:R()*TAU})}};
  const on=e=>{if(e.detail&&e.detail.key===o.key)burst()};addEventListener('pdw:flash',on);
  return{draw(c,dt,t){fb-=dt;if(fb<=0){fb=(o.every||14)*(.8+R()*.6);if(!document.documentElement.classList.contains('pdw-has-live'))burst()}
    for(const b of bats){b.d+=dt;if(b.d<0)continue;b.l+=dt;b.vy-=8*dt;b.vx+=Math.sin(t*.003+b.wx)*30*dt;b.x+=b.vx*dt*b.z;b.y+=b.vy*dt*b.z+Math.sin(b.l*7+b.ph)*12*dt;
      const k=Math.min(1,b.l/.3)*(b.l>4?Math.max(0,1-(b.l-4)/1.5):1);const f=fr[Math.floor((b.l*b.fl+b.ph)%fr.length)|0]||fr[0];const s=(16+22*b.z)*big;
      const oc=PDWFX.occ(o,b.x,b.y,b.dz);if(oc<.03)continue;c.globalAlpha=k*oc*(.55+.45*b.z);c.drawImage(f,b.x-s,b.y-s*.62,s*2,s*1.25)}
    c.globalAlpha=1;bats=bats.filter(b=>b.d<0||(b.l<5.6&&b.y>-60&&b.x>-80&&b.x<W+80))}}};
/* gulls wheeling over the island, engraved strokes (Treasure Island) */
X.gulls=(W,H,o)=>{const M=W<760,cc=M?(o.cM||o.c):o.c,n=Math.round((o.n||7)*(M?.7:1)),big=W>900?1:.7;
  const g=[...Array(n)].map(()=>({a:R()*TAU,w:(.18+R()*.25)*(R()<.5?1:-1),rx:W*(.06+R()*.16),ry:H*(.025+R()*.06),cx:W*cc[0]+(R()-.5)*W*.12,cy:H*cc[1]+(R()-.5)*H*.08,z:.45+R()*.6,ph:R()*TAU,fl:4+R()*2.5,dr:(R()-.5)*14}));
  return{draw(c,dt,t){c.lineCap='round';c.lineJoin='round';
    for(const q of g){q.a+=q.w*dt;q.cx+=q.dr*dt;if(q.cx<-W*.1)q.cx=W*1.05;if(q.cx>W*1.1)q.cx=-W*.05;
      const x=q.cx+Math.cos(q.a)*q.rx,y=q.cy+Math.sin(q.a)*q.ry,s=(7+9*q.z)*big,f=Math.sin(t*.001*q.fl*TAU/6+q.ph),gl=Math.cos(q.a*2)>.6;const up=gl?.15:f;
      const bank=Math.cos(q.a)*.35*Math.sign(q.w);
      const oc=PDWFX.occ(o,x,y,o.zg||.22);if(oc<.04)continue;c.save();c.globalAlpha=oc;c.translate(x,y);c.rotate(bank);c.strokeStyle=o.ink||'rgba(30,30,32,.82)';c.lineWidth=Math.max(1,1.6*q.z*big);
      c.beginPath();c.moveTo(-s,-up*s*.55);c.quadraticCurveTo(-s*.45,-s*.35-up*s*.25,0,0);c.quadraticCurveTo(s*.45,-s*.35-up*s*.25,s,-up*s*.55);c.stroke();
      c.fillStyle=o.belly||'rgba(245,244,238,.85)';c.beginPath();c.ellipse(0,s*.06,s*.18,s*.07,0,0,TAU);c.fill();c.restore()}}}};
})();
