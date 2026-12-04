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
/* a small thing at depth z goes behind anything nearer in the painting (the plate's own depth map) */
const occ=(o,x,y,z)=>{if(!o.key||!window.PDWOCC)return 1;const d=window.PDWOCC(o.key,x,y);if(d<0)return 1;const k=Math.min(1,Math.max(0,(d-z+.015)/.06));return 1-k*k*(3-2*k)};

const E={};
E.fog=(W,H,o)=>{
  const n=Math.round((o.n||6)*Math.min(1.4,W/1200+.3)),sp=fogSprite(o.c||'230,225,210'),y0=(o.y?o.y[0]:.5)*H,y1=(o.y?o.y[1]:.95)*H;
  const p=[...Array(n)].map(()=>({x:R()*W*1.4-W*.2,y:y0+R()*(y1-y0),w:W*(.45+R()*.6),v:(8+R()*16)*(o.dir||1)*(o.speed||1),a:(o.a||.12)*(.6+R()*.8),ph:R()*TAU}));
  return{draw(c,dt,t){for(const q of p){q.x+=q.v*dt;if(q.v>0&&q.x>W*1.2)q.x=-q.w;if(q.v<0&&q.x<-q.w)q.x=W*1.2;
    c.globalAlpha=q.a*(.75+.25*Math.sin(t*.0004+q.ph));c.drawImage(sp,q.x,q.y-q.w*.25,q.w,q.w*.5);}c.globalAlpha=1;}};
};
E.dust=(W,H,o)=>{
  const n=Math.round((o.n||60)*scale(W,H)),sp=dotSprite(o.c||'255,230,170');
  const zr=o.z||[.25,1.25];const p=[...Array(n)].map(()=>{const z=zr[0]+R()*(zr[1]-zr[0]);return{x:R()*W,y:R()*H,r:(o.s?o.s[0]+R()*(o.s[1]-o.s[0]):1+R()*2.2)*(W>900?1:.8)*(.65+.6*z),vx:(o.vx||8)*(.4+R())*(.6+.6*z),vy:(o.vy||-5)*(.4+R())*(.6+.6*z),ph:R()*TAU,a:.25+R()*.6,z}});
  return{draw(c,dt,t){for(const q of p){q.x+=(q.vx+Math.sin(t*.0006+q.ph)*6)*dt;q.y+=(q.vy+Math.cos(t*.0005+q.ph)*4)*dt;
    if(q.x>W+10)q.x=-10;if(q.x<-10)q.x=W+10;if(q.y<-10)q.y=H+10;if(q.y>H+10)q.y=-10;
    const oc=occ(o,q.x,q.y,q.z);if(oc<.02)continue;c.globalAlpha=q.a*oc*(.55+.45*Math.sin(t*.002+q.ph));const d=q.r*5;c.drawImage(sp,q.x-d/2,q.y-d/2,d,d);}c.globalAlpha=1;}};
};
E.embers=(W,H,o)=>E.dust(W,H,Object.assign({c:'255,160,70',n:50,vy:-26,vx:10,s:[.8,2.2]},o));
E.snow=(W,H,o)=>E.dust(W,H,Object.assign({c:'200,235,235',n:90,vy:6,vx:-3,s:[.6,1.8]},o));
E.flies=(W,H,o)=>{
  const n=Math.round((o.n||26)*scale(W,H)),sp=dotSprite(o.c||'255,225,140');
  const p=[...Array(n)].map(()=>({x:R()*W,y:H*(o.y?o.y[0]+R()*(o.y[1]-o.y[0]):.4+R()*.55),ph:R()*TAU,sp:.2+R()*.5,r:6+R()*6,z:.2+R()*.6}));
  return{draw(c,dt,t){for(const q of p){q.x+=Math.sin(t*.0004*q.sp+q.ph)*14*dt;q.y+=Math.cos(t*.0005*q.sp+q.ph*2)*9*dt;
    const b=Math.max(0,Math.sin(t*.0013*q.sp+q.ph*3))*occ(o,q.x,q.y,q.z);if(b<.01)continue;c.globalAlpha=b*.9;c.drawImage(sp,q.x-q.r,q.y-q.r,q.r*2,q.r*2);}c.globalAlpha=1;}};
};
E.rain=(W,H,o)=>{
  const n=Math.round((o.n||140)*scale(W,H)),ang=o.angle||.22,len=o.len||22,al=o.a||.2;
  const X0=(o.x?o.x[0]:0)*W-100,XW=(o.x?o.x[1]-o.x[0]:1)*W+200;const p=[...Array(n)].map(()=>({x:X0+R()*XW,y:R()*H,v:(700+R()*500)*(o.speed||1),l:len*(.6+R()*.8),a:al*(.4+R()*.7)}));
  return{draw(c,dt){c.lineWidth=1;c.strokeStyle=`rgba(${o.c||'200,215,225'},${al})`;
    for(const q of p){q.y+=q.v*dt;q.x+=q.v*dt*ang;if(q.y>H){q.y=-30;q.x=X0+R()*XW;}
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
    const sx=Math.cos(q.flip),cu=Math.sin(q.flip*.7+q.ph)*.45,w=q.w,h=q.h;c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.scale(sx,1);
    // a leaf of paper with a real curl: one corner lifts and shades as it turns
    c.globalAlpha=.6*Math.min(1,q.z);c.beginPath();c.moveTo(-w/2,-h/2);c.quadraticCurveTo(0,-h/2-cu*h*.25,w/2,-h/2+cu*h*.12);
    c.quadraticCurveTo(w/2+cu*w*.3,0,w/2-cu*w*.2,h/2);c.quadraticCurveTo(0,h/2+cu*h*.15,-w/2,h/2);c.quadraticCurveTo(-w/2-cu*w*.1,0,-w/2,-h/2);c.closePath();
    const g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,sx>0?'#efe4c8':'#c9b994');g.addColorStop(1,sx>0?'#cdbd98':'#e6d9b8');c.fillStyle=g;c.fill();
    c.globalAlpha=.3*Math.min(1,q.z);c.strokeStyle='#4a3b22';c.lineWidth=.6;for(let i=0;i<4;i++){const y=-h/2+h*.22+i*(h/5.5);c.beginPath();c.moveTo(-w/2+3,y);c.quadraticCurveTo(0,y-cu*2,w/2-4,y+cu*2);c.stroke()}
    c.restore();}c.globalAlpha=1;}};
};
/* Bats: a few large hand-drawn sprites (art/sprites/ when present, else an engraved silhouette drawn here),
   varied depth, motion-blur ghosts along the flight path, and one bat timed to cross the moon. */
function batFrames(){
  if(sprites.batF)return sprites.batF;const out=[];
  for(let k=0;k<6;k++){const f=Math.sin(k/6*TAU);const s=document.createElement('canvas');s.width=240;s.height=150;const x=s.getContext('2d');
    x.translate(120,70);x.fillStyle='#0b0908';const up=f*42,tip=-8-f*48;
    for(const d of[-1,1]){x.save();x.scale(d,1);x.beginPath();x.moveTo(6,-4);
      x.bezierCurveTo(30,-20-up*.6,62,-28-up,108,tip);           // leading edge to wing tip
      x.quadraticCurveTo(96,tip+20,90,tip+34);                   // scallop 1
      x.quadraticCurveTo(76,tip*.5+22,66,tip*.4+34);             // scallop 2
      x.quadraticCurveTo(52,tip*.25+22,40,tip*.15+30);           // scallop 3
      x.quadraticCurveTo(26,16,10,16);x.closePath();x.fill();
      x.strokeStyle='rgba(11,9,8,.9)';x.lineWidth=1.4;x.beginPath();x.moveTo(30,-14-up*.5);x.lineTo(90,tip+34);x.moveTo(30,-14-up*.5);x.lineTo(66,tip*.4+34);x.stroke();x.restore()}
    x.beginPath();x.ellipse(0,4,9,15,0,0,TAU);x.fill();x.beginPath();x.ellipse(0,-12,7,7,0,0,TAU);x.fill();
    x.beginPath();x.moveTo(-6,-15);x.lineTo(-4,-25);x.lineTo(-1,-16);x.moveTo(6,-15);x.lineTo(4,-25);x.lineTo(1,-16);x.fill();
    out.push(s)}
  return sprites.batF=out;
}
E.bats=(W,H,o)=>{
  const imgs=(o.imgs||[]).filter(i=>i&&i.naturalWidth);
  const frames=imgs.length>=2?imgs:batFrames(),isImg=imgs.length>=2;
  const big=W>900?1:.62,n=o.n||4;
  const mk=(moon)=>{const z=moon?1.25:.35+R()*.85,dir=R()<.5?1:-1;
    return{z,dir,x:dir>0?-120-R()*W*.5:W+120+R()*W*.5,y:H*(.08+R()*.4),v:(70+R()*60)*(.5+z),ph:R()*TAU,fl:(4.6+R()*2)/(.6+z*.5),wob:R()*TAU,wing:(o.size||150)*big*z}};
  const p=[...Array(n)].map(()=>mk());let moonT=o.first!=null?o.first:5+R()*6,mb=null,M=null;
  // wing-beat by frame: the sprites are engraved poses, played up-and-down, never squashed
  const tri=u=>1-Math.abs(2*u-1);
  function pick(q,t){const u=(((t*.001*q.fl+q.ph)/TAU)%1+1)%1,k=frames.length;return frames[Math.min(k-1,Math.floor(tri(u)*(k-1)+.5))]}
  function drawBat(c,q,t,alpha,moon){const fr=pick(q,t),w=q.wing,k=isImg?w/Math.max(380,fr.naturalWidth):1,fw=isImg?fr.naturalWidth*k:w,fh=isImg?fr.naturalHeight*k:w*.62;
    let near=0;if(M){const d=Math.hypot(q.x-M.x,q.y-M.y);near=Math.max(0,1-d/((M.r||40)*4.5))}
    c.save();c.translate(q.x,q.y);c.rotate(Math.sin(t*.0011+q.wob)*.12*q.dir);c.scale(q.dir,1);
    if(moon||near>.05){c.globalAlpha=.28*Math.max(near,moon?.6:0);c.shadowColor='rgba(6,6,10,1)';c.shadowBlur=34;c.shadowOffsetY=fh*.55;c.shadowOffsetX=-q.dir*fw*.1;c.drawImage(fr,-fw/2,-fh/2,fw,fh);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;c.shadowOffsetX=0}
    for(let g=3;g>=0;g--){const off=-g*q.v*.012,ga=g?alpha*(.16/g):alpha;c.globalAlpha=ga;
      if(g===0&&near>.05){c.shadowColor='rgba(255,236,200,.85)';c.shadowBlur=26*near}
      c.drawImage(fr,off-fw/2,-fh/2,fw,fh);c.shadowBlur=0;c.shadowColor='transparent'}
    c.restore()}
  return{draw(c,dt,t){M=o.moon&&o.moon();
    for(const q of p){q.x+=q.dir*q.v*dt;q.y+=Math.sin(t*.0012+q.wob)*24*q.z*dt;if((q.dir>0&&q.x>W+200)||(q.dir<0&&q.x<-200))Object.assign(q,mk());drawBat(c,q,t,.35+.55*Math.min(1,q.z))}
    moonT-=dt;
    if(moonT<=0&&!mb&&M){mb=mk(true);const dir=M.x>W/2?-1:1;mb.dir=dir;const span=Math.max(W*.6,600);mb.x0=M.x-dir*span*.55;mb.x1=M.x+dir*span*.55;mb.ty=0;mb.dur=3.2;mb.yM=M.y+(M.r||40)*.1;mb.wing=Math.max(110,Math.min(300,(M.r||40)*3.6));moonT=(o.every?o.every[0]:25)+R()*((o.every?o.every[1]:40)-(o.every?o.every[0]:25))}
    if(mb){mb.ty+=dt/mb.dur;const k=mb.ty;mb.x=mb.x0+(mb.x1-mb.x0)*k;mb.y=mb.yM+Math.pow(k-.5,2)*-200;mb.v=Math.abs(mb.x1-mb.x0)/mb.dur;mb.fl=4;drawBat(c,mb,t,.97,true);if(k>=1)mb=null}
    c.globalAlpha=1}};
};
/* smoke from a drawn chimney: grey-brown wash puffs that rise, widen and thin, leaning with a slow wind */
E.smoke=(W,H,o)=>{
  const sp=fogSprite(o.c||'96,84,70'),ox=(o.x||.3)*W,oy=(o.y||.16)*H,n=o.n||16,p=[];let acc=0;
  const spawn=()=>({x:ox+(R()-.5)*W*.008,y:oy,s:W*(.018+R()*.012),v:(22+R()*16)*(H/700),a:0,life:0,max:7+R()*4,dx:(8+R()*10)*(W/1200),ph:R()*TAU});
  for(let i=0;i<n;i++){const q=spawn();q.life=R()*q.max;q.y-=q.life*q.v;q.x+=q.life*q.dx;q.s*=1+q.life*.22;p.push(q)}
  return{draw(c,dt,t){for(const q of p){q.life+=dt;q.y-=q.v*dt;q.x+=(q.dx+Math.sin(t*.0007+q.ph)*7)*dt;q.s+=W*.0036*dt;
    if(q.life>q.max){Object.assign(q,spawn());}
    const k=q.life/q.max,a=(o.a||.2)*Math.sin(Math.PI*Math.min(1,k*1.15))*(1-k*.4);
    c.globalAlpha=Math.max(0,a);c.drawImage(sp,q.x-q.s,q.y-q.s*.5,q.s*2,q.s)}c.globalAlpha=1}};
};
E.birds=(W,H,o)=>{
  const n=o.n||5,p=[...Array(n)].map(()=>nb());
  function nb(){const dir=o.dir||(R()<.5?1:-1);return{x:dir>0?-40-R()*W*.5:W+40+R()*W*.5,y:H*(o.y?o.y[0]+R()*(o.y[1]-o.y[0]):.15+R()*.3),dir,s:(W>900?1:.7)*(6+R()*8),v:30+R()*34,ph:R()*TAU,fl:3+R()*2,z:o.zb||.2}}
  return{draw(c,dt,t){c.strokeStyle=o.c||'rgba(20,16,12,.7)';c.lineWidth=1.6;c.lineCap='round';
    for(const q of p){q.x+=q.dir*q.v*dt;q.y+=Math.sin(t*.0006+q.ph)*8*dt;if((q.dir>0&&q.x>W+60)||(q.dir<0&&q.x<-60))Object.assign(q,nb());
      const oc=occ(o,q.x,q.y,q.z);if(oc<.05)continue;c.globalAlpha=oc;const f=Math.sin(t*.001*q.fl*3+q.ph),s=q.s;c.beginPath();c.moveTo(q.x-s,q.y-s*.45*f-s*.1);c.quadraticCurveTo(q.x-s*.4,q.y-s*.5-s*.4*f,q.x,q.y);c.quadraticCurveTo(q.x+s*.4,q.y-s*.5-s*.4*f,q.x+s,q.y-s*.45*f-s*.1);c.stroke();}c.globalAlpha=1}};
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

window.PDWFX={make(kind,W,H,o){return E[kind]?E[kind](W,H,o||{}):null},fogSprite,batFrames,occ};
})();
