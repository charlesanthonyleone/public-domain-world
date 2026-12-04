/* Natural-motion effects: fog, rain, dust, petals, bats, bubbles, glints, birds, lightning, rays.
   No neon, no glow edges: everything is weather, light and small living things. */
(function(){
const R=Math.random, TAU=Math.PI*2;
const sprites={};
function fogSprite(c){
  if(sprites[c])return sprites[c];
  const s=document.createElement('canvas');s.width=s.height=256;
  const x=s.getContext('2d');
  // lumpy cloud: a few overlapping soft blobs
  for(let i=0;i<9;i++){
    const cx=60+R()*136,cy=90+R()*76,r=50+R()*50;
    const g=x.createRadialGradient(cx,cy,0,cx,cy,r);
    g.addColorStop(0,`rgba(${c},.34)`);g.addColorStop(.55,`rgba(${c},.14)`);g.addColorStop(1,`rgba(${c},0)`);
    x.fillStyle=g;x.fillRect(0,0,256,256);
  }
  return sprites[c]=s;
}
function dotSprite(c){
  const k='d'+c;if(sprites[k])return sprites[k];
  const s=document.createElement('canvas');s.width=s.height=32;
  const x=s.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.35,`rgba(${c},.55)`);g.addColorStop(1,`rgba(${c},0)`);
  x.fillStyle=g;x.fillRect(0,0,32,32);return sprites[k]=s;
}
const scale=(W,H)=>Math.min(1,(W*H)/(1400*800)+.35);

const E={};
E.fog=(W,H,o)=>{
  const n=Math.round((o.n||6)*Math.min(1.4,W/1200+.3)),sp=fogSprite(o.c||'230,225,210'),y0=(o.y?o.y[0]:.5)*H,y1=(o.y?o.y[1]:.95)*H;
  const p=[...Array(n)].map(()=>({x:R()*W*1.4-W*.2,y:y0+R()*(y1-y0),w:W*(.45+R()*.6),v:(8+R()*16)*(o.dir||1)*(o.speed||1),a:(o.a||.12)*(.6+R()*.8),ph:R()*TAU}));
  return{draw(c,dt,t){for(const q of p){q.x+=q.v*dt;if(q.v>0&&q.x>W*1.2)q.x=-q.w;if(q.v<0&&q.x<-q.w)q.x=W*1.2;
    c.globalAlpha=q.a*(.75+.25*Math.sin(t*.0004+q.ph));c.drawImage(sp,q.x,q.y-q.w*.25,q.w,q.w*.5);}c.globalAlpha=1;}};
};
E.dust=(W,H,o)=>{
  const n=Math.round((o.n||60)*scale(W,H)),sp=dotSprite(o.c||'255,230,170');
  const p=[...Array(n)].map(()=>({x:R()*W,y:R()*H,r:(o.s?o.s[0]+R()*(o.s[1]-o.s[0]):1+R()*2.2)*(W>900?1:.8),vx:(o.vx||8)*(.4+R()),vy:(o.vy||-5)*(.4+R()),ph:R()*TAU,a:.25+R()*.6}));
  return{draw(c,dt,t){for(const q of p){q.x+=(q.vx+Math.sin(t*.0006+q.ph)*6)*dt;q.y+=(q.vy+Math.cos(t*.0005+q.ph)*4)*dt;
    if(q.x>W+10)q.x=-10;if(q.x<-10)q.x=W+10;if(q.y<-10)q.y=H+10;if(q.y>H+10)q.y=-10;
    c.globalAlpha=q.a*(.55+.45*Math.sin(t*.002+q.ph));const d=q.r*5;c.drawImage(sp,q.x-d/2,q.y-d/2,d,d);}c.globalAlpha=1;}};
};
E.embers=(W,H,o)=>E.dust(W,H,Object.assign({c:'255,160,70',n:50,vy:-26,vx:10,s:[.8,2.2]},o));
E.snow=(W,H,o)=>E.dust(W,H,Object.assign({c:'200,235,235',n:90,vy:6,vx:-3,s:[.6,1.8]},o));
E.flies=(W,H,o)=>{
  const n=Math.round((o.n||26)*scale(W,H)),sp=dotSprite(o.c||'255,225,140');
  const p=[...Array(n)].map(()=>({x:R()*W,y:H*(o.y?o.y[0]+R()*(o.y[1]-o.y[0]):.4+R()*.55),ph:R()*TAU,sp:.2+R()*.5,r:6+R()*6}));
  return{draw(c,dt,t){for(const q of p){q.x+=Math.sin(t*.0004*q.sp+q.ph)*14*dt;q.y+=Math.cos(t*.0005*q.sp+q.ph*2)*9*dt;
    const b=Math.max(0,Math.sin(t*.0013*q.sp+q.ph*3));c.globalAlpha=b*.9;c.drawImage(sp,q.x-q.r,q.y-q.r,q.r*2,q.r*2);}c.globalAlpha=1;}};
};
E.rain=(W,H,o)=>{
  const n=Math.round((o.n||140)*scale(W,H)),ang=o.angle||.22,len=o.len||22,al=o.a||.2;
  const p=[...Array(n)].map(()=>({x:R()*(W+200)-100,y:R()*H,v:(700+R()*500)*(o.speed||1),l:len*(.6+R()*.8),a:al*(.4+R()*.7)}));
  return{draw(c,dt){c.lineWidth=1;c.strokeStyle=`rgba(${o.c||'200,215,225'},${al})`;
    for(const q of p){q.y+=q.v*dt;q.x+=q.v*dt*ang;if(q.y>H){q.y=-30;q.x=R()*(W+200)-100;}
      c.globalAlpha=q.a/al;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x-q.l*ang,q.y-q.l);c.stroke();}c.globalAlpha=1;}};
};
E.petals=(W,H,o)=>{
  const n=Math.round((o.n||16)*scale(W,H));
  const p=[...Array(n)].map(()=>({x:R()*W,y:R()*H,r:3+R()*4,rot:R()*TAU,vr:(R()-.5)*2,vx:14+R()*18,vy:10+R()*14,ph:R()*TAU,c:o.c||'170,40,30'}));
  return{draw(c,dt,t){for(const q of p){q.x+=(q.vx+Math.sin(t*.001+q.ph)*14)*dt;q.y+=(q.vy+Math.cos(t*.0012+q.ph)*6)*dt;q.rot+=q.vr*dt;
    if(q.x>W+20)q.x=-20;if(q.y>H+20){q.y=-20;q.x=R()*W}
    c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.scale(1,.55+.45*Math.abs(Math.sin(q.rot*.7)));c.fillStyle=`rgba(${q.c},.7)`;
    c.beginPath();c.ellipse(0,0,q.r*1.5,q.r,0,0,TAU);c.fill();c.restore();}}};
};
E.pages=(W,H,o)=>{ // wind-blown leaves of paper: the books touching
  const n=Math.round((o.n||22)*scale(W,H));
  const p=[...Array(n)].map(()=>{const z=.35+R()*.9;return{x:R()*W,y:R()*H,z,w:16*z+4,h:22*z+5,rot:R()*TAU,vr:(R()-.5)*1.6,flip:R()*TAU,vf:.8+R()*1.6,vx:(36+R()*54)*z,vy:(-8+R()*22)*z,ph:R()*TAU}});
  return{draw(c,dt,t){for(const q of p){q.x+=(q.vx+Math.sin(t*.0007+q.ph)*18)*dt;q.y+=(q.vy+Math.sin(t*.0009+q.ph*2)*20)*dt;q.rot+=q.vr*dt;q.flip+=q.vf*dt;
    if(q.x>W+40){q.x=-40;q.y=R()*H}if(q.y>H+40)q.y=-30;if(q.y<-60)q.y=H+20;
    const sx=Math.cos(q.flip);c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.scale(sx,1);
    c.globalAlpha=.55*Math.min(1,q.z);c.fillStyle=sx>0?'#e8dcc0':'#cdbf9f';c.fillRect(-q.w/2,-q.h/2,q.w,q.h);
    c.globalAlpha=.25*Math.min(1,q.z);c.fillStyle='#4a3b22';for(let i=0;i<3;i++)c.fillRect(-q.w/2+3,-q.h/2+4+i*(q.h/4),q.w-6,1);
    c.restore();}c.globalAlpha=1;}};
};
E.bats=(W,H,o)=>{
  const n=o.n||6,p=[...Array(n)].map(()=>nb());
  function nb(){const dir=R()<.5?1:-1,s=(W>900?1:.7)*(5+R()*9);return{x:dir>0?-60-R()*W*.6:W+60+R()*W*.6,y:H*(.1+R()*.35),dir,s,v:(60+R()*80)*(s/9),ph:R()*TAU,fl:9+R()*5,wob:R()*TAU}}
  return{draw(c,dt,t){c.fillStyle='rgba(8,6,8,.82)';for(const q of p){q.x+=q.dir*q.v*dt;q.y+=Math.sin(t*.0012+q.wob)*20*dt;if((q.dir>0&&q.x>W+80)||(q.dir<0&&q.x<-80))Object.assign(q,nb());
    const f=Math.sin(t*.001*q.fl+q.ph);c.save();c.translate(q.x,q.y);c.scale(q.dir,1);const s=q.s;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-s*.6,-s*(.9+f*.9),-s*1.8,-s*(.1+f*.6));c.quadraticCurveTo(-s,s*.15,-s*.45,s*.1);
    c.quadraticCurveTo(-s*.2,s*.5,0,s*.2);c.quadraticCurveTo(s*.2,s*.5,s*.45,s*.1);c.quadraticCurveTo(s,s*.15,s*1.8,-s*(.1+f*.6));c.quadraticCurveTo(s*.6,-s*(.9+f*.9),0,0);c.fill();c.restore();}}};
};
E.birds=(W,H,o)=>{
  const n=o.n||5,p=[...Array(n)].map(()=>nb());
  function nb(){const dir=o.dir||(R()<.5?1:-1);return{x:dir>0?-40-R()*W*.5:W+40+R()*W*.5,y:H*(o.y?o.y[0]+R()*(o.y[1]-o.y[0]):.15+R()*.3),dir,s:(W>900?1:.7)*(6+R()*8),v:30+R()*34,ph:R()*TAU,fl:3+R()*2}}
  return{draw(c,dt,t){c.strokeStyle=o.c||'rgba(20,16,12,.7)';c.lineWidth=1.6;c.lineCap='round';
    for(const q of p){q.x+=q.dir*q.v*dt;q.y+=Math.sin(t*.0006+q.ph)*8*dt;if((q.dir>0&&q.x>W+60)||(q.dir<0&&q.x<-60))Object.assign(q,nb());
      const f=Math.sin(t*.001*q.fl*3+q.ph),s=q.s;c.beginPath();c.moveTo(q.x-s,q.y-s*.45*f-s*.1);c.quadraticCurveTo(q.x-s*.4,q.y-s*.5-s*.4*f,q.x,q.y);c.quadraticCurveTo(q.x+s*.4,q.y-s*.5-s*.4*f,q.x+s,q.y-s*.45*f-s*.1);c.stroke();}}};
};
E.bubbles=(W,H,o)=>{
  const n=Math.round((o.n||34)*scale(W,H)),p=[...Array(n)].map(()=>({x:R()*W,y:R()*H,r:1.5+R()*(W>900?6:4),v:20+R()*46,ph:R()*TAU}));
  return{draw(c,dt,t){c.lineWidth=1;for(const q of p){q.y-=q.v*dt*(.6+q.r/8);q.x+=Math.sin(t*.002+q.ph)*10*dt;if(q.y<-12){q.y=H+12;q.x=R()*W}
    c.strokeStyle='rgba(210,245,245,.55)';c.beginPath();c.arc(q.x,q.y,q.r,0,TAU);c.stroke();c.fillStyle='rgba(235,255,255,.5)';c.beginPath();c.arc(q.x-q.r*.35,q.y-q.r*.35,Math.max(.6,q.r*.22),0,TAU);c.fill();}}};
};
E.glints=(W,H,o)=>{
  const b=o.box||[0,.5,1,.95],n=Math.round((o.n||46)*scale(W,H)),p=[...Array(n)].map(()=>nw());
  function nw(){return{x:W*(b[0]+R()*(b[2]-b[0])),y:H*(b[1]+R()*(b[3]-b[1])),life:0,max:.7+R()*1.8,s:1.5+R()*(W>900?3.5:2.5),delay:R()*3}}
  return{draw(c,dt){c.lineCap='round';for(const q of p){if(q.delay>0){q.delay-=dt;continue}q.life+=dt;if(q.life>q.max){Object.assign(q,nw());continue}
    const k=Math.sin(Math.PI*q.life/q.max);c.strokeStyle=`rgba(${o.c||'255,238,200'},${k*.85})`;c.lineWidth=1.3;const s=q.s*(.5+k);
    c.beginPath();c.moveTo(q.x-s*2,q.y);c.lineTo(q.x+s*2,q.y);c.moveTo(q.x,q.y-s);c.lineTo(q.x,q.y+s);c.stroke();}}};
};
E.rays=(W,H,o)=>{
  const n=o.n||4,p=[...Array(n)].map((_,i)=>({x:W*(.1+i*(.8/n))+R()*60,w:W*(.06+R()*.12),ph:R()*TAU,sp:.0002+R()*.0003}));
  const ang=o.angle||.45;
  return{draw(c,dt,t){c.save();c.globalCompositeOperation='screen';c.translate(o.ox!=null?o.ox*W:W*.2,-H*.2);c.rotate(-ang);
    for(const q of p){const a=(o.a||.07)*(.5+.5*Math.sin(t*q.sp+q.ph)),g=c.createLinearGradient(q.x,0,q.x+q.w,0);
      g.addColorStop(0,`rgba(${o.c||'255,230,170'},0)`);g.addColorStop(.5,`rgba(${o.c||'255,230,170'},${a})`);g.addColorStop(1,`rgba(${o.c||'255,230,170'},0)`);
      c.fillStyle=g;c.fillRect(q.x,0,q.w,H*2);}c.restore();}};
};
E.shaft=(W,H,o)=>E.rays(W,H,Object.assign({c:'140,225,230',a:.09,angle:.12,ox:.1,n:5},o));
E.lightning=(W,H,o)=>{
  let nextT=2+R()*(o.every||8),f=0,bolt=null,bt=0;
  return{draw(c,dt,t){nextT-=dt;
    if(nextT<=0){nextT=(o.every||8)*(.6+R()*.9);f=1;if(R()<(o.bolt||.5)){bolt=mk();bt=1}}
    if(f>0){const a=(o.a||.35)*(f*f)*(.7+.3*Math.sin(t*.09));c.fillStyle=`rgba(${o.c||'220,230,255'},${a})`;c.fillRect(0,0,W,H);f-=dt*2.4;}
    if(bt>0&&bolt){c.strokeStyle=`rgba(${o.c||'235,240,255'},${bt*.9})`;c.lineWidth=1.8;c.beginPath();bolt.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();bt-=dt*3.5}}};
  function mk(){let x=W*(o.x?o.x[0]+R()*(o.x[1]-o.x[0]):.15+R()*.7),y=0,pts=[[x,y]];while(y<H*(.3+R()*.2)){x+=(R()-.5)*50;y+=14+R()*30;pts.push([x,y])}return pts}
};

window.PDWFX={make(kind,W,H,o){return E[kind]?E[kind](W,H,o||{}):null},fogSprite};
})();
