(function(){
'use strict';
const D=window.PDW, C=D.copy, PLATES=D.plates;
const BASE=document.documentElement.dataset.base||'', PAGE=document.documentElement.dataset.page;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
const realm=id=>C.realms.find(r=>r.id===id);
const sec=id=>C.sections.find(s=>s.id===id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const portrait=()=>matchMedia('(max-aspect-ratio: 1/1)').matches;
const VW=()=>innerWidth*Math.min(devicePixelRatio||1,1.5);
const AV=D.avail||{};
function artSet(a,tall,sm){const b=BASE+'art/'+a;
  if(tall&&!sm){return innerWidth>=800?{src:`${b}-tall.webp`,srcset:`${b}-t540.webp 540w, ${b}-tall.webp 810w`,sizes:'100vw'}:{src:`${b}-t540.webp`,srcset:`${b}-t540.webp 540w`,sizes:'100vw'}}
  if(sm)return{src:`${b}-w720.webp`,srcset:`${b}-w720.webp 720w`,sizes:'100vw'};
  return{src:`${b}-w1280.webp`,srcset:`${b}-w720.webp 720w, ${b}-w1280.webp 1280w`,sizes:'100vw'}}
const artSrc=(a,tall)=>artSet(a,tall||portrait()).src;
const ALT=Object.assign({},D.alt||{},{'atlas-base':(AV.plateAlt||{})['atlas-base']||''});
const NAME={oz:'Oz',miskatonic:'Miskatonic Shore',wonderland:'Wonderland',baker_street:'Baker Street',carpathians:'Carpathian March',nautilus:'Nautilus Reach',wells:'Latter Day of Science',olympus:'Olympus',barsoom:'Barsoom',nights:'Thousand and One Nights',neverland:'Neverland',seeonee:'Seeonee',camelot:'Camelot',hispaniola:'The Hispaniola’s Sea',river_heights:'River Heights',flyleaf:'The Flyleaf'};

/* ---------- copy fill ---------- */
$$('[data-copy]').forEach(el=>{const k=el.dataset.copy.split('.');let v;
  if(k[0]==='sections'){const s=sec(k[1]);v=k[2]==='headline'?s.headline:s.body}
  else if(k[0]==='footer')v=C.footer.body;
  else{v=C;for(const p of k)v=v&&v[p]}
  if(v!=null)el.textContent=v});

/* ---------- art images ---------- */
function fillArt(){$$('img[data-art]').forEach(im=>{
  const apply=()=>{const a=im.dataset.art,sm=!!im.dataset.sz,set=artSet(a,im.dataset.tall||(!sm&&portrait()),sm),key=set.srcset+set.sizes;
    if(im.dataset.k!==key){im.dataset.k=key;im.sizes=set.sizes;im.srcset=set.srcset;im.src=set.src}if(!im.alt&&ALT[a]&&!im.hasAttribute('data-deco'))im.alt=ALT[a]};
  const eager=im.getAttribute('fetchpriority')==='high'||im.hasAttribute('data-eager');
  if(!eager&&im.getAttribute('loading')==='lazy'){
    if(im.dataset.armed){apply();return}if(im._io)return;
    im._io=new IntersectionObserver(es=>{if(es[0].isIntersecting){im.dataset.armed=1;apply();im._io.disconnect()}},{rootMargin:'480px 0px'});
    im._io.observe(im);
  }else apply()})}
fillArt();

/* ---------- header, menu ---------- */
const bar=$('#bar'),menu=$('#menu'),mBtn=$('#menuBtn');
function setMenu(open){if(open){menu.hidden=false;requestAnimationFrame(()=>menu.classList.add('open'));document.body.classList.add('menu-open');mBtn.setAttribute('aria-expanded','true');$('.mb-l',mBtn).textContent='Close';setTimeout(()=>{const a=$('a',menu);a&&a.focus()},60)}
  else{menu.classList.remove('open');document.body.classList.remove('menu-open');mBtn.setAttribute('aria-expanded','false');$('.mb-l',mBtn).textContent='Menu';setTimeout(()=>{if(!menu.classList.contains('open'))menu.hidden=true},reduce?0:520)}}
mBtn.addEventListener('click',()=>setMenu(mBtn.getAttribute('aria-expanded')!=='true'));
menu.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[mBtn,...$$('a',menu)],i=f.indexOf(document.activeElement);
  if(e.shiftKey&&i<=1){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();mBtn.focus()}});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mBtn.getAttribute('aria-expanded')==='true'){setMenu(false);mBtn.focus()}closeSheet()}});
addEventListener('pageshow',()=>{if(menu.classList.contains('open'))setMenu(false)});

/* ---------- sheet ---------- */
const sheet=$('#sheet'),shBody=$('#shBody');let shFrom=null;
function openSheet(id){const r=realm(id);shFrom=document.activeElement;shBody.innerHTML=`<h4>${esc(r.name)}</h4><p class="hd">${esc(r.headline)}</p><p>${esc(r.body)}</p><dl><div><dt>Who walks here</dt><dd>${esc(r.npcs)}</dd></div><div><dt>Free, and why</dt><dd>${esc(r.basis)}</dd></div><div><dt>Not free, and not used</dt><dd>${esc(r.caution)}</dd></div></dl>`;sheet.hidden=false;document.body.style.overflow='hidden';$('#shX').focus()}
function closeSheet(){if(sheet.hidden)return;sheet.hidden=true;document.body.style.overflow='';shFrom&&shFrom.focus&&shFrom.focus()}
$('#shX').onclick=closeSheet;sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});

/* ---------- grain ---------- */
const gr=$('#grain'),gx=gr.getContext('2d');let gw=0,gh=0,gImg;
function grainSize(){gw=gr.width=Math.ceil(innerWidth/3);gh=gr.height=Math.ceil(innerHeight/3);gImg=gx.createImageData(gw,gh)}
function grainFrame(){const d=gImg.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}gx.putImageData(gImg,0,0)}
grainSize();

/* ---------- fx helpers ---------- */
const DPR=Math.min(devicePixelRatio||1,1.5);
function fitCanvas(cv){const r=cv.getBoundingClientRect(),w=Math.max(2,Math.round(r.width)),h=Math.max(2,Math.round(r.height));
  // the 2D weather drops resolution, never particles, when the frame budget is tight
  const q=window.PDWQ?Math.max(.62,window.PDWQ.q):1,dp=Math.max(.75,DPR*q);
  cv.width=Math.round(w*dp);cv.height=Math.round(h*dp);const c=cv.getContext('2d');c.setTransform(dp,0,0,dp,0,0);return{c,W:w,H:h}}
let qT=0;addEventListener('pdw:qual',()=>{clearTimeout(qT);qT=setTimeout(()=>{try{rebuildFx();buildAmbs()}catch(_){}},400)});
function layer(cv,defs){const {c,W,H}=fitCanvas(cv);return{cv,c,W,H,list:defs.map(([k,o])=>PDWFX.make(k,W,H,typeof o==='function'?o(W,H):o)).filter(Boolean)}}
function runLayer(L,dt,t){L.c.clearRect(0,0,L.W,L.H);for(const f of L.list)f.draw(L.c,dt,t)}
function vis(el){if(!el)return false;const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}
let mx=0,my=0,tmx=0,tmy=0;addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5},{passive:true});

/* bat sprites (art/sprites/) and the moon they cross */
const BATS=[];
{const load=(names,done)=>{const ims=[];let left=names.length;names.forEach((nm,i)=>{const im=new Image();im.onload=()=>{ims[i]=im;if(!--left)done(ims.filter(Boolean))};im.onerror=()=>{if(!--left)done(ims.filter(Boolean))};im.src=BASE+'art/sprites/'+nm});};
  const warm=(AV.warm&&AV.warm.length>=2)?AV.warm:null;
  let booted=false;
  const bootBats=()=>{if(booted)return;booted=true;if(false&&warm)load(warm,ims=>{if(ims.length>=2){BATS.push(...ims);rebuildFx()}});
    else load(['bat-1.webp','bat-2.webp','bat-3.webp'],ims=>{if(ims.length>=2){BATS.push(...ims);rebuildFx()}})};
  window.PDWbootBats=bootBats;
  if(document.querySelector('[data-fx="dracula"],[data-band="dracula"]')) bootBats()}
const moonCache={};
function findMoon(img){const k=img.currentSrc||img.src;if(moonCache[k]!==undefined)return moonCache[k];if(!img.naturalWidth)return null;
  try{const w=160,h=Math.round(160*img.naturalHeight/img.naturalWidth),cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.drawImage(img,0,0,w,h);
    const d=c.getImageData(0,0,w,Math.round(h*.5)).data;let best=0,bx=0,by=0;
    for(let y=2;y<h*.5-2;y++)for(let x=2;x<w-2;x++){let s=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const o=((y+a)*w+(x+b))*4;s+=d[o]+d[o+1]+d[o+2]}if(s>best){best=s;bx=x;by=y}}
    let r=0;const o0=(by*w+bx)*4,lum=(d[o0]+d[o0+1]+d[o0+2])/3;for(let x=bx;x<w;x++){const o=(by*w+x)*4;if((d[o]+d[o+1]+d[o+2])/3<lum*.75)break;r++}
    return moonCache[k]=best/75>200?{u:bx/w,v:by/h,ru:Math.max(2,r)/w}:null}catch(e){return moonCache[k]=null}}
function coverPt(img,u,v,W,H){const iw=img.naturalWidth,ih=img.naturalHeight,s=Math.max(W/iw,H/ih),dw=iw*s,dh=ih*s;return{x:(W-dw)/2+u*dw,y:(H-dh)/2+v*dh,s:dw}}
function moonFn(img,box){return()=>{const m=findMoon(img);if(!m)return null;const r=box.getBoundingClientRect(),p=coverPt(img,m.u,m.v,r.width,r.height);return{x:p.x,y:p.y,r:m.ru*p.s}}}

/* weather per plate (natural motion only) */
const FX={
 oz:[['dust',{n:80,c:'255,226,150',vx:12,vy:-4}],['petals',{n:26,c:'170,40,30'}],['fog',{n:5,c:'255,236,190',a:.08,y:[.55,.85]}],['flies',{n:14,c:'210,255,200',y:[.3,.75]}]],
 wonderland:[['cards',{n:15}],['clocks',{n:6}],['grin',{}],['dust',{n:40,c:'235,225,255',vy:-6}],['fog',{n:4,c:'190,185,215',a:.08,y:[.65,1]}]],
 sherlock:[['fog',{n:12,c:'226,200,140',a:.17,y:[.25,1],speed:1.2}],['rain',{n:170,a:.17,c:'220,215,200',angle:.08,len:20,speed:1.05}],['dust',{n:30,c:'255,220,150',vy:-3,s:[1,2]}]],
 lovecraft:[['rain',{n:120,a:.16,c:'180,205,195',angle:.3,len:24,speed:1.1}],['fog',{n:9,c:'150,190,170',a:.15,y:[.45,1],speed:1.5}],['lightning',{every:7,a:.34,c:'200,235,215',x:[.05,.45],bolt:.6}]],
 dracula:[['rain',{n:220,a:.22,c:'200,205,220',angle:.3,len:28,speed:1.25}],['fog',{n:8,c:'165,160,175',a:.14,y:[.45,1],speed:1.4}],['bats',{n:3}],['batstream',{key:'dracula',from:[.7,.1],fromM:[.72,.07],n:18}],['snow',{n:34,vx:-80,vy:14,c:'226,232,242',s:[.6,1.6]}],['leaves',{n:10,c:'rgba(40,36,34,.7)',vx:60}],['lightning',{every:8,a:.32,c:'255,240,235',x:[.1,.6],bolt:.6}]],
 verne:[['shaft',{a:.12}],['snow',{n:140}],['bubbles',{n:40}]],
 olympus:[['fog',{n:10,c:'255,250,240',a:.15,y:[.3,1],speed:1.3}],['birds',{n:5,y:[.12,.35]}],['dust',{n:50,c:'255,236,190',vy:-5}],['lightning',{every:9,a:.14,c:'255,236,200',x:[.02,.3],bolt:.55}]],
 camelot:[['fog',{n:9,c:'245,240,222',a:.15,y:[.45,.9],speed:.8}],['fog',{n:6,c:'238,234,220',a:.13,y:[.06,.36],speed:1.15}],['dust',{n:44,c:'255,236,190',vy:-3}],['birds',{n:3,y:[.12,.3],zb:.12}],['flies',{n:10,c:'255,240,190',y:[.55,.95]}]],
 'treasure-island':[['glints',{box:[0,.6,1,.95],n:70}],['gulls',{c:[.5,.24],cM:[.45,.2],n:10}],['rain',{n:110,a:.13,c:'205,210,212',angle:.32,len:30,speed:1.15,x:[0,.55]}],['fog',{n:5,c:'240,240,235',a:.1,y:[.55,.8],speed:2}],['dust',{n:24,c:'255,225,160',vy:-3}]],
 neverland:[['flies',{n:36,c:'255,228,150',y:[.45,.95]}],['shooting',{every:6}],['fog',{n:6,c:'200,205,230',a:.1,y:[.55,1],speed:1}],['dust',{n:36,c:'235,235,255',vy:-4}]],
 'hero-stitched-world':[['fog',{n:6,c:'220,205,175',a:.1,y:[.5,1],speed:.8}],['pages',{n:22}],['embers',{n:34,vy:-18,vx:9}],['dust',{n:60,c:'255,230,180',vy:-4,vx:12}]]
};
function fxDefs(art,img,box){return(FX[art]||[]).map(([k,o])=>{o=Object.assign({key:art},o);return k==='bats'?[k,Object.assign({},o,{imgs:BATS,moon:img?moonFn(img,box):null,every:[25,40]})]:[k,o]})}
const WAVE={};

/* ---------- generic bands (every page opens on a painted plate) ---------- */
const bands=$$('.band,.hero').map(b=>{const art=b.dataset.band||'hero-stitched-world',img=$('img',b),cv=$('canvas.fx',b),box=$('.band-art,.hero-art',b);
  return{b,art,img,cv,box,L:null}});
function buildBands(){bands.forEach(o=>{o.L=o.cv?layer(o.cv,fxDefs(o.art,o.img,o.b)):null})}

/* ambient lower-section canvases */
const AMB={journeys:[['fog',{n:5,c:'150,175,180',a:.07,y:[.1,1],speed:.6}],['dust',{n:26,c:'200,220,220',vy:-3,s:[.6,1.6]}]],
 seams:[['fog',{n:5,c:'190,180,160',a:.06,y:[.2,1],speed:.5}]],cast:[['fog',{n:6,c:'200,180,140',a:.07,y:[.3,1],speed:.7}],['dust',{n:22,c:'255,220,160',vy:-3,s:[.6,1.4]}]],
 ledger:[['dust',{n:30,c:'255,214,150',vy:-5,vx:3,s:[.6,1.5]}]],forge:[['embers',{n:20,vy:-14,vx:3}],['fog',{n:4,c:'200,180,150',a:.05,y:[.4,1]}]],
 idea:[['fog',{n:6,c:'200,180,140',a:.08,y:[.2,1],speed:.6}],['pages',{n:16}],['dust',{n:30,c:'255,226,170',vy:-4,s:[.6,1.6]}]],road:[['fog',{n:4,c:'190,180,160',a:.05,y:[.2,1],speed:.5}]],atlas:[['dust',{n:18,c:'255,226,170',vy:-3,s:[.6,1.4]}]],
 unlock:[['embers',{n:34,vy:-10,vx:4}],['fog',{n:4,c:'210,195,165',a:.06,y:[.6,1]}]]};
const ambs=[];
Object.keys(AMB).forEach(k=>{const host=$('section.'+k);if(!host)return;let cv=host.id==='unlock'?null:$('canvas.amb',host);
  if(k==='unlock')cv=$('#unlockFx');if(!cv){cv=document.createElement('canvas');cv.className='amb';cv.setAttribute('aria-hidden','true');host.prepend(cv)}ambs.push({host,cv,defs:AMB[k],L:null})});
function buildAmbs(){ambs.forEach(a=>{a.L=layer(a.cv,a.defs)})}

/* parallax figures */
let pins=[];

const TICKS=[],rebuilders=[];
/* ---------- reveal on scroll ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
function watch(root){$$('[data-r]',root).forEach(el=>io.observe(el))}
// a jump (keys, rail, a fast fling) can carry a block past the viewport between observer ticks: anything already above the fold is shown
{let rq=0;const sweep=()=>{rq=0;$$('[data-r]:not(.in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight*.94&&(r.width||r.height)){el.classList.add('in');io.unobserve(el)}})};
 addEventListener('scroll',()=>{if(!rq)rq=setTimeout(sweep,180)},{passive:true});addEventListener('load',()=>setTimeout(sweep,600))}

/* ========== HOME ========== */
if(PAGE==='home'){
  $('#turn').innerHTML=['Between 1485 and 1930, the world wrote its great places down.','Then the law, term by term, <em>set them free.</em>','A company can remake them. We would rather <em>open them.</em>','So the books are stitched into one earth you can walk, and the engine is unlocked, so you can forge your own.'].map(t=>`<p>${t}</p>`).join('');
  $('#trio').innerHTML=[['I','Walk','Live inside the books. The people are themselves, and they remember you.'],['II','Cross','Carry an errand out of one book and into another, through gates that rhyme.'],['III','Forge','Keep a house. Then raise a country of your own from the same free clay, with a curator at your elbow.']].map(([n,h,p])=>`<div data-r><b>${n}</b><h3>${h}</h3><p>${p}</p></div>`).join('');
  const DOORS=[['worlds/','I','The worlds','Ten painted lands, crossed by scroll: cyclone, rabbit-hole, fog, night coach, and the second star.','oz'],
   ['atlas/','II','Atlas and seams','Fifteen lands sewn to one margin, and the gates where one story-law gives way to another.','camelot'],
   ['people/','III','The people','Holmes, the Hatter, the Count, Nemo: in their own words, and with long memories.','sherlock'],
   ['journeys/','IV','Journeys','Errands that begin in one book and cannot end there.','verne'],
   ['forge/','V','The forge','A house to keep, a workshop, and a curator that tells you what is truly free.','olympus'],
   ['unlock/','VI','Unlock Day','Every 1 January, more of the library opens. The next door is counted below.','neverland'],
   ['ledger/','VII','The ledger','What is free, why, and what we leave alone.','lovecraft']];
  $('#doors').innerHTML=DOORS.map(([h,n,t,p,a])=>`<li data-r><a href="${h}"><div class="d-art"><img data-art="${a}" data-sz="sm" data-deco loading="lazy" alt=""></div><span class="d-n">${n}</span><span class="d-t">${t}</span><span class="d-p">${p}</span></a></li>`).join('');
  fillArt();
  const tIo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('lit')}),{rootMargin:'-38% 0px -38% 0px'});$$('#turn p').forEach(p=>tIo.observe(p));
}

/* ========== CLOCK (home + unlock) ========== */
if($('[data-c]')){const target=new Date(2027,0,1,0,0,0).getTime();
  const tick=()=>{const ms=Math.max(0,target-Date.now()),s=Math.floor(ms/1000);const v={d:Math.floor(s/86400),h:String(Math.floor(s%86400/3600)).padStart(2,'0'),m:String(Math.floor(s%3600/60)).padStart(2,'0'),s:String(s%60).padStart(2,'0')};$$('[data-c]').forEach(e=>e.textContent=v[e.dataset.c])};tick();setInterval(tick,1000)}

/* ========== WORLDS: the pinned journey ========== */
let J=null;
if(PAGE==='worlds'){
  const TRANS=['','ink','ink','arch','ink','ink','arch','ink','ink','ink'];
  const N=PLATES.length,stage=$('#stage'),track=$('#journey'),scenesEl=$('#scenes'),platesEl=$('#plates'),railEl=$('#rail'),veilCv=$('#veil'),hint=$('#hint');
  const scenes=[],plates=[];let SW=innerWidth,SH=innerHeight,UNIT=SH*1.7;
  const SHORT={oz:'Oz',miskatonic:'Miskatonic',wonderland:'Wonderland',baker_street:'Baker Street',carpathians:'Carpathians',nautilus:'Nautilus',olympus:'Olympus',camelot:'Camelot',hispaniola:'Hispaniola',neverland:'Neverland'};
  PLATES.forEach((p,i)=>{const r=realm(p.realm);
    const s=document.createElement('div');s.className='scene';const misk=p.art==='lovecraft';{const FY={sherlock:20,wonderland:12,camelot:12,'treasure-island':8,neverland:10,oz:4,dracula:4,olympus:6,verne:6,lovecraft:31}[p.art];if(FY){s.dataset.fy=FY;s.style.setProperty('--fy',FY)}}if(misk)s.classList.add('misk');s.innerHTML=`<div class="a">${misk?'<div class="tilt">':''}<img alt="${esc(ALT[p.art]||'')}" decoding="async">${misk?'</div>':''}</div><canvas aria-hidden="true"></canvas>`;scenesEl.appendChild(s);
    const w=WAVE[p.art];if(w){const wv=document.createElement('div');wv.className='wv';wv.setAttribute('aria-hidden','true');wv.innerHTML='<img alt="">';const m=`linear-gradient(180deg,transparent ${w.from*100-4}%,#000 ${w.from*100+9}%)`;wv.style.webkitMaskImage=wv.style.maskImage=m;($('.tilt',s)||$('.a',s)).appendChild(wv)}
    scenes.push({el:s,art:$('.a',s),img:$('.a img',s),wv:$('.wv',s),cv:$('canvas',s),loaded:false,L:null,r:i===0?1:0,wave:w,key:p.art});
    const el=document.createElement('article');el.className='plate plate-'+p.art;el.setAttribute('aria-label',`Plate ${p.numeral}: ${r.name}`);
    el.innerHTML=`<div class="t"><div class="num" aria-hidden="true">Plate ${p.numeral}</div><h2>${esc(r.name)}</h2><p class="hd">${esc(r.headline)}</p><p class="bd">${esc(r.body)}</p><p class="who"><b>Who walks here</b>${esc(r.npcs)}</p><button class="btn" data-sheet="${r.id}">What is free, and what is not</button></div>
    <div class="q"><blockquote>${esc(p.quote)}</blockquote><cite><b>${esc(p.who)}</b>${esc(p.work)}, ${esc(p.where)}. <a href="https://www.gutenberg.org/ebooks/${p.pg}" target="_blank" rel="noopener">Read the text</a></cite></div>`;
    platesEl.appendChild(el);plates.push(el);
    const li=document.createElement('li');li.innerHTML=`<button data-go="${i}" aria-label="Go to ${esc(r.name)}"><span>${esc(SHORT[r.id]||r.name)}</span><i></i></button>`;railEl.appendChild(li)});
  const applyArt=(im,a)=>{const set=artSet(a,portrait());im.sizes=set.sizes;im.srcset=set.srcset;im.src=set.src};
  const loadScene=i=>{const s=scenes[i];if(!s||s.loaded)return;s.loaded=true;applyArt(s.img,PLATES[i].art);if(s.wv)applyArt(s.wv.firstChild,PLATES[i].art)};
  const veil={};
  function size(){SW=innerWidth;SH=innerHeight;UNIT=SH*1.7;track.style.height=((N-1)*UNIT+SH+UNIT*.85)+'px';scenes.forEach(s=>s.L=null);
    const vc=fitCanvas(veilCv);Object.assign(veil,{c:vc.c,W:vc.W,H:vc.H,sprite:PDWFX.fogSprite('206,196,176')});
    if(!veil.p)veil.p=[...Array(9)].map(()=>({x:Math.random(),y:Math.random(),s:.8+Math.random()*.9,v:(.012+Math.random()*.02)*(Math.random()<.5?1:-1)}));
    scenes.forEach((s,i)=>{if(s.loaded){applyArt(s.img,PLATES[i].art);if(s.wv)applyArt(s.wv.firstChild,PLATES[i].art)}})}
  const ensureFx=i=>{const s=scenes[i];if(!s.L&&FX[s.key])s.L=layer(s.cv,fxDefs(s.key,s.img,stage))};
  let archE=-1,batsAsked=false;const J0={tgt:null,shown:0};
  function archPath(e){const cx=SW/2,hw=lerp(Math.min(SW,SH)*.11,Math.max(SW*.56,SH*.4),e),ys=lerp(SH*.6,-SH*.08,e),b=SH+4;return{cx,hw,ys,d:`M${cx-hw} ${b}L${cx-hw} ${ys}A${hw} ${hw} 0 0 1 ${cx+hw} ${ys}L${cx+hw} ${b}Z`}}
  function applyReveal(i,r,type){const s=scenes[i].el,LV=scenes[i].live;
    if(type==='ink'){if(LV&&LV.gl&&i>0){s.style.webkitMaskImage=s.style.maskImage='none';s.style.clipPath='none';
        if(r<=0){s.style.visibility='hidden';LV.reveal=0;return}s.style.visibility='visible';LV.reveal=r>=1?1:ease(r);return}type='iris'}
    if(LV)LV.reveal=1;
    if(r>=1||i===0){s.style.webkitMaskImage=s.style.maskImage='none';s.style.clipPath='none';s.style.visibility='visible';return}
    if(r<=0){s.style.visibility='hidden';return}
    s.style.visibility='visible';const e=ease(r);
    if(type==='iris'){const R=e*Math.hypot(SW,SH)*.72,f=Math.max(SW,SH)*.16;s.style.webkitMaskImage=s.style.maskImage=`radial-gradient(circle at 50% 58%,#000 ${Math.max(0,R-f)}px,transparent ${R}px)`;s.style.clipPath='none'}
    else if(type==='mistH'||type==='mistV'){const x=lerp(-34,100,e),dir=type==='mistH'?(i%4===2?'to right':'to left'):'to top';s.style.webkitMaskImage=s.style.maskImage=`linear-gradient(${dir},#000 ${x}%,transparent ${x+34}%)`;s.style.clipPath='none'}
    else if(type==='arch'){s.style.webkitMaskImage=s.style.maskImage='none';s.style.clipPath=`path('${archPath(e).d}')`;archE=e}}
  const hsh=(k)=>{const v=Math.sin(k*91.7+13.1)*43758.5;return v-Math.floor(v)};
  function stoneBlock(c,pts,k){
    c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();
    const t=hsh(k),v=58+t*14;c.fillStyle=`rgb(${v+8},${v+2},${v-8})`;c.fill();
    const x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
    const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(235,220,190,.14)');g.addColorStop(.6,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=g;c.fill();
    c.strokeStyle='rgba(14,11,8,.9)';c.lineWidth=1.6;c.stroke()}
  function drawMasonry(c,e){
    const {cx,hw,ys}=archPath(e),t=Math.max(26,hw*.16),n=Math.max(9,Math.round(hw/30))|1,fade=1-clamp((e-.86)/.14);if(fade<=0)return;
    c.save();c.globalAlpha=fade;c.lineJoin='round';
    // a soft shadow the stone throws onto both worlds
    c.save();c.shadowColor='rgba(0,0,0,.85)';c.shadowBlur=40;c.fillStyle='#1c1813';c.beginPath();c.arc(cx,ys,hw+t,Math.PI,0);c.lineTo(cx+hw+t*1.15,SH+10);c.lineTo(cx+hw,SH+10);c.lineTo(cx+hw,ys);c.arc(cx,ys,hw,0,Math.PI,true);c.lineTo(cx-hw,SH+10);c.lineTo(cx-hw-t*1.15,SH+10);c.closePath();c.fill();c.restore();
    for(let k=0;k<n;k++){const a0=Math.PI+k*Math.PI/n,a1=Math.PI+(k+1)*Math.PI/n,ro=hw+t*(k===(n>>1)?1.22:1);
      stoneBlock(c,[[cx+Math.cos(a0)*hw,ys+Math.sin(a0)*hw],[cx+Math.cos(a0)*ro,ys+Math.sin(a0)*ro],[cx+Math.cos((a0+a1)/2)*ro*1.004,ys+Math.sin((a0+a1)/2)*ro*1.004],[cx+Math.cos(a1)*ro,ys+Math.sin(a1)*ro],[cx+Math.cos(a1)*hw,ys+Math.sin(a1)*hw]],k)}
    let y=ys,row=0;while(y<SH+10){const bh=t*.78;for(const d of[-1,1]){const w=t*1.15,x0=d<0?cx-hw-w:cx+hw;stoneBlock(c,[[x0,y],[x0+w,y],[x0+w,y+bh],[x0,y+bh]],row*2+(d>0?1:0)+100)}y+=bh;row++}
    // the inner reveal of the arch: a dark lip so the opening has depth
    c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=10;c.beginPath();c.moveTo(cx-hw+5,SH+10);c.lineTo(cx-hw+5,ys);c.arc(cx,ys,hw-5,Math.PI,0);c.lineTo(cx+hw-5,SH+10);c.stroke();
    c.restore()}
  platesEl.addEventListener('click',e=>{const b=e.target.closest('[data-sheet]');if(b)openSheet(b.dataset.sheet)});
  const go=i=>scrollTo({top:track.offsetTop+(i+.12)*UNIT,behavior:reduce?'auto':'smooth'});
  railEl.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)});
  let activeNow=0;
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();go(Math.min(N-1,activeNow+1))}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();go(Math.max(0,activeNow-1))}});
  function update(t,dt,force){const top=track.getBoundingClientRect().top;if(!(top<SH&&top+track.offsetHeight>0)&&!force)return;
    const p=clamp(-top/UNIT,0,N-1+.85+SH/UNIT),near=Math.round(p);if(!batsAsked&&window.PDWbootBats&&(scenes.findIndex(s=>s.key==='dracula')+1||99)-2.4<p){batsAsked=true;window.PDWbootBats()}for(let k=0;k<=(p>0.35?2:1);k++)loadScene(clamp(near+k,0,N-1));
    let trans=0;archE=-1;const FLD=!!(window.PDWC&&PDWC.flood&&!reduce);
    if(FLD){const tg=clamp(Math.floor(p+.62),0,N-1);for(const k of [tg,tg+1,tg-1])if(plates[k]&&!plates[k].dataset.near)plates[k].dataset.near=1;if(J0.tgt==null){J0.tgt=J0.shown=tg}else if(tg!==J0.tgt){J0.tgt=tg;const P0=PLATES[tg];
      PDWC.flood({mode:PDWC.MOBILE?1:(tg>J0.shown?1:1),title:realm(P0.realm).name,kicker:'Plate '+P0.numeral,hand:PDWC.HAND[P0.art],onCover:()=>{J0.shown=J0.tgt}})}}
    for(let i=0;i<N;i++){const s=scenes[i],r=i===0?1:FLD?(i<=J0.shown?1:0):clamp((p-(i-.6))/.6);s.r=r;applyReveal(i,r,FLD?'iris':TRANS[i]);
      const next=i<N-1?scenes[i+1].r:0,covered=next>=1,act=r>0&&!covered;if(s.live)s.live.active=FLD?(i===J0.shown||i===J0.tgt||(i===J0.tgt+1&&p>i-.9)):((p>i-1.05)&&!covered);
      const kx=reduce?0:-mx*16,ky=reduce?0:-my*10,par=(p-i)*-18,settle=1+(1-ease(r))*.09,push=1+ease(next)*.05;
      if(act||force){s.art.style.transform=`translate3d(${kx}px,${ky+par}px,0) scale(${(settle*push).toFixed(4)})`;s.art.style.filter=next>0?`brightness(${(1-.5*ease(next)).toFixed(3)})`:'none'}
      if(s.wv&&act&&!reduce){const w=s.wave;s.wv.style.transform=`translate3d(${Math.sin(t*.0009)*w.amp}px,${Math.sin(t*.0013)*w.amp*.5}px,0) scale(1.012)`}
      if(act&&!reduce){ensureFx(i);if(s.L)runLayer(s.L,dt,t)}else if(s.L&&!act)s.L.c.clearRect(0,0,s.L.W,s.L.H);
      if(i>0&&r>0&&r<1)trans=Math.sin(Math.PI*r);
      const pl=plates[i],tin=FLD?(i===J0.shown?1:0):i===0?1:clamp((p-(i-.12))/.3),tout=FLD?0:i===N-1?0:clamp((p-(i+.58))/.3),a=Math.min(ease(tin),1-ease(tout));
      pl.style.opacity=a.toFixed(3);pl.style.transform=`translate3d(0,${((1-a)*(tout>0?-26:30)+(reduce?0:clamp(p-i,-1,1.5)*-22)).toFixed(1)}px,0)`;pl.classList.toggle('on',a>.6&&(!FLD||!PDWC.fst||PDWC.fst()!=='rise'&&PDWC.fst()!=='hold'));pl.style.visibility=a<=.001?'hidden':'visible';pl.inert=a<.5}
    const cur=clamp(Math.round(p-.15),0,N-1);if(cur!==activeNow||force){if(cur!==activeNow&&window.PDWC&&!PDWC.flood)PDWC.sfx('page');activeNow=cur;if(window.PDWC&&top<SH*.5)PDWC.sound(PLATES[cur].art);$$('button',railEl).forEach((b,i)=>{b.classList.toggle('on',i===cur);i===cur?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')})}
    hint.style.opacity=p<.12?1:0;
    if(veil.c){const c=veil.c;c.clearRect(0,0,veil.W,veil.H);
      if(trans>.01&&!reduce){for(const q of veil.p){q.x+=q.v*dt;if(q.x>1.3)q.x=-.4;if(q.x<-.5)q.x=1.3;const w=veil.W*q.s*1.1;c.globalAlpha=trans*.5;c.drawImage(veil.sprite,q.x*veil.W-w*.2,q.y*veil.H-w*.25,w,w*.5)}c.globalAlpha=1}
      if(archE>=0)drawMasonry(c,archE)}}
  size();loadScene(0);loadScene(1);
  J={size,update,track,go,UNIT:()=>UNIT};
  window.__pdw={scrollToPlate:i=>scrollTo(0,track.offsetTop+(i+.35)*UNIT),UNIT:()=>UNIT,track,scenes};
}

/* ========== ATLAS ========== */
let MAP=null;
if(PAGE==='atlas'){
  const MW=1280,MH=720;
  const LAND=[['oz',170,205,'#7f9a52'],['wonderland',335,120,'#a0607e'],['baker_street',505,150,'#8a7d5e'],['miskatonic',695,120,'#4f7363'],['carpathians',905,175,'#8a4a40'],['nautilus',1050,330,'#3f7590'],['hispaniola',960,525,'#4d8a92'],['neverland',785,610,'#5f9a6c'],['olympus',565,615,'#c09a3e'],['camelot',365,595,'#6e8f3e'],['seeonee',165,505,'#7c8f2c'],['barsoom',105,350,'#b8653a'],['wells',315,365,'#8f8048'],['nights',810,380,'#c08a2a'],['river_heights',570,455,'#b88a5a'],['flyleaf',600,300,'#e6dbbd']];
  const mapCv=$('#mapCv'),mapHi=$('#mapHi'),mapFx=$('#mapFx'),labelsEl=$('#mapLabels'),card=$('#mapCard');
  let idmap=null,cent=[],ready=false,hoverId=-1,selId=15,seaPts=[],base=null;
  const vnoise=(x,y,s)=>{const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)};
  const fbm=(x,y,s)=>vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+3)*.3+vnoise(x*4.3,y*4.3,s+7)*.15;
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  function chamfer(src,isB){const d=new Float32Array(MW*MH);for(let i=0;i<d.length;i++)d[i]=isB(i)?0:1e4;
    for(let y=1;y<MH;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;d[i]=Math.min(d[i],d[i-1]+1,d[i-MW]+1,d[i-MW-1]+1.41,d[i-MW+1]+1.41)}
    for(let y=MH-2;y>=0;y--)for(let x=MW-2;x>0;x--){const i=y*MW+x;d[i]=Math.min(d[i],d[i+1]+1,d[i+MW]+1,d[i+MW+1]+1.41,d[i+MW-1]+1.41)}return d}
  let regions=null;
  function draw(){if(!base||!regions)return;const ctx=mapCv.getContext('2d');
    const rc=document.createElement('canvas');rc.width=MW;rc.height=MH;const rx=rc.getContext('2d');rx.drawImage(regions,0,0,MW,MH);const rd=rx.getImageData(0,0,MW,MH).data;
    idmap=new Uint8Array(MW*MH);const acc=LAND.map(()=>[0,0,0]);
    for(let i=0;i<MW*MH;i++){const v=rd[i*4];idmap[i]=v<16?v:255;if(v<16){acc[v][0]+=i%MW;acc[v][1]+=(i/MW)|0;acc[v][2]++}}
    cent=acc.map(a=>[a[0]/Math.max(1,a[2]),a[1]/Math.max(1,a[2])]);
    const isSeam=i=>{const id=idmap[i];if(id===255)return false;const r=idmap[i+1],b=idmap[i+MW];return(r!==id&&r!==255)||(b!==id&&b!==255)};
    const isCoast=i=>{const id=idmap[i];return(id===255)!==(idmap[i+1]===255)||(id===255)!==(idmap[i+MW]===255)};
    const ok=i=>i%MW<MW-1&&i<MW*(MH-1);
    const dB=chamfer(idmap,i=>ok(i)&&(isSeam(i)||isCoast(i))),dL=chamfer(idmap,i=>idmap[i]!==255);
    ctx.drawImage(base,0,0,MW,MH);
    // hand-colouring: a wash laid along each border, fading inland, as on an old county map
    const img=ctx.createImageData(MW,MH),d=img.data,cols=LAND.map(l=>hex(l[3]));
    for(let i=0;i<MW*MH;i++){const id=idmap[i],o=i*4;if(id===255){d[o]=d[o+1]=d[o+2]=255;d[o+3]=255;
        const dl=dL[i],x=i%MW,y=(i/MW)|0;if(dl>22&&dl<70&&x>70&&x<MW-70&&y>60&&y<MH-60&&!(x<360&&y>330)&&x%29===0&&y%19===0)seaPts.push([x,y]);continue}
      const c=cols[id],x=i%MW,y=(i/MW)|0,k=id===15?.1:clamp(1-dB[i]/30)*.55+.12+(fbm(x/14,y/14,id)-.5)*.1;
      d[o]=lerp(255,c[0],k);d[o+1]=lerp(255,c[1],k);d[o+2]=lerp(255,c[2],k);d[o+3]=255}
    const off=document.createElement('canvas');off.width=MW;off.height=MH;off.getContext('2d').putImageData(img,0,0);
    ctx.globalCompositeOperation='multiply';ctx.drawImage(off,0,0);ctx.globalCompositeOperation='source-over';
    // the borders are sewn: running thread plus cross-stitches
    const grid=new Map();ctx.lineCap='round';
    ctx.fillStyle='rgba(92,52,22,.75)';for(let i=0;i<MW*MH;i++){if(ok(i)&&isSeam(i)){const x=i%MW,y=(i/MW)|0;if(((x>>1)+(y>>1))%5<3)ctx.fillRect(x,y,1.3,1.3)}}
    ctx.strokeStyle='rgba(78,40,14,.9)';ctx.lineWidth=1.6;
    for(let i=0;i<MW*MH;i++){if(!(ok(i)&&isSeam(i)))continue;const x=i%MW,y=(i/MW)|0,gx=(x/15)|0,gy=(y/15)|0;let fine=true;
      for(let a=-1;a<=1&&fine;a++)for(let b=-1;b<=1;b++){const q=grid.get((gx+a)+','+(gy+b));if(q&&Math.hypot(q[0]-x,q[1]-y)<15){fine=false;break}}
      if(!fine)continue;grid.set(gx+','+gy,[x,y]);ctx.beginPath();ctx.moveTo(x-3.5,y-3.5);ctx.lineTo(x+3.5,y+3.5);ctx.moveTo(x+3.5,y-3.5);ctx.lineTo(x-3.5,y+3.5);ctx.stroke()}
    // title in the cartouche
    ctx.save();ctx.textAlign='center';ctx.fillStyle='rgba(52,36,18,.86)';ctx.font='600 17px Cinzel,serif';ctx.fillText('THE',195,470);ctx.font='600 25px Cinzel,serif';ctx.fillText('STITCHED',195,500);ctx.fillText('WORLD',195,530);
    ctx.font='italic 16px Cormorant,serif';ctx.fillText('fifteen lands',195,556);ctx.restore();
    const NUDGE={nights:[22,30],miskatonic:[14,-6],carpathians:[-16,-14],nautilus:[-6,8],wells:[-8,0],river_heights:[0,6]};
    labelsEl.innerHTML=LAND.map((l,i)=>{const n=NUDGE[l[0]]||[0,0];return`<button class="lab${i===15?' hub':''}${i===15||PLATES.some(p=>p.realm===l[0])?'':' un'}" data-i="${i}" style="left:${(cent[i][0]+n[0])/MW*100}%;top:${(cent[i][1]+n[1])/MH*100}%">${NAME[l[0]]}</button>`}).join('');
    ready=true;show(15);hi();const pan=$('#mapPan');if(pan&&pan.scrollWidth>pan.clientWidth)pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)*.4}
  function hi(){const c=mapHi.getContext('2d'),img=c.createImageData(MW,MH),d=img.data;
    const mark=(id,a,edge)=>{const col=hex(LAND[id][3]);for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(idmap[i]!==id)continue;const o=i*4;
      const e=idmap[i+1]!==id||idmap[i-1]!==id||idmap[i+MW]!==id||idmap[i-MW]!==id;
      if(e&&edge){d[o]=48;d[o+1]=26;d[o+2]=8;d[o+3]=255}else if(d[o+3]<a*255){d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=a*255}}};
    if(hoverId>=0&&hoverId!==selId&&hoverId!==255)mark(hoverId,.16,false);if(selId>=0)mark(selId,.3,true);c.putImageData(img,0,0);
    $$('.lab',labelsEl).forEach(b=>b.classList.toggle('on',+b.dataset.i===selId));$$('#mapIndex button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===selId))}
  function show(i){const id=LAND[i][0];
    if(id==='flyleaf'){const s=sec('flyleaf');card.innerHTML=`<p class="mn-k">The hub</p><h3>${esc(s.headline)}</h3><p class="hd">The margin that learned to hold weight</p><p>${esc(s.body)}</p><p class="tap">Touch any land on the atlas.</p>`;return}
    const r=realm(id),pl=PLATES.find(p=>p.realm===id);
    card.innerHTML=`<p class="mn-k">${pl?'Plate '+pl.numeral+' · painted':'Mapped, not yet painted'}</p><h3>${esc(r.name)}</h3><p class="hd">${esc(r.headline)}</p><p>${esc(r.body)}</p><dl><dt>Who walks here</dt><dd>${esc(r.npcs)}</dd><dt>Free, and why</dt><dd>${esc(r.basis)}</dd><dt>Not free, and not used</dt><dd>${esc(r.caution)}</dd></dl>${pl?`<a class="link" href="../worlds/#plate-${pl.numeral}">See the plate <span aria-hidden="true">→</span></a>`:''}`}
  const idAt=e=>{const r=mapCv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*MW),y=Math.floor((e.clientY-r.top)/r.height*MH);if(x<0||y<0||x>=MW||y>=MH)return 255;return idmap[y*MW+x]};
  const pick=i=>{selId=i;show(i);hi()};
  $('#map').addEventListener('pointermove',e=>{if(!ready)return;const id=idAt(e);if(id!==hoverId){hoverId=id;hi();$('#map').style.cursor=id===255?'default':'pointer'}});
  $('#map').addEventListener('pointerleave',()=>{hoverId=-1;if(ready)hi()});
  $('#map').addEventListener('click',e=>{if(!ready)return;const b=e.target.closest('.lab');if(b)return pick(+b.dataset.i);const id=idAt(e);if(id!==255)pick(id)});
  $('#mapIndex').innerHTML=LAND.map((l,i)=>`<li><button data-i="${i}" aria-pressed="false">${NAME[l[0]]}${i===15||PLATES.some(p=>p.realm===l[0])?'':' <em>unpainted</em>'}</button></li>`).join('');
  $('#mapIndex').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&ready){pick(+b.dataset.i);$('#map').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}});
  // ink ships sailing the margin of the sea
  const fx=mapFx.getContext('2d');let ships=[];
  function shipInit(){const pts=seaPts.length?seaPts:[[60,60],[1140,60],[1140,660],[60,660]];ships=[...Array(4)].map((_,k)=>{const a=pts[(Math.random()*pts.length)|0];return{x:a[0],y:a[1],h:Math.random()*Math.PI*2,v:6+Math.random()*5,s:.8+Math.random()*.5,wake:[]}})}
  function shipDraw(dt,t){if(!ready)return;fx.clearRect(0,0,MW,MH);for(const s of ships){
      const ahead=(a)=>{const nx=Math.round(s.x+Math.cos(a)*26),ny=Math.round(s.y+Math.sin(a)*26);return nx>8&&ny>8&&nx<MW-8&&ny<MH-8&&idmap[ny*MW+nx]===255};
      if(!ahead(s.h)){for(let k=1;k<12;k++){if(ahead(s.h+k*.3)){s.h+=k*.3;break}if(ahead(s.h-k*.3)){s.h-=k*.3;break}}}
      s.h+=Math.sin(t*.0003+s.x)*.002;s.x+=Math.cos(s.h)*s.v*dt;s.y+=Math.sin(s.h)*s.v*dt;s.wake.push([s.x,s.y]);if(s.wake.length>70)s.wake.shift();
      fx.strokeStyle='rgba(60,46,28,.35)';fx.lineWidth=1;fx.setLineDash([2,4]);fx.beginPath();s.wake.forEach((p,i)=>i?fx.lineTo(p[0],p[1]):fx.moveTo(p[0],p[1]));fx.stroke();fx.setLineDash([]);
      fx.save();fx.translate(s.x,s.y+Math.sin(t*.002+s.v)*.8);fx.scale(s.s*(Math.cos(s.h)<0?-1:1),s.s);fx.fillStyle='rgba(48,36,20,.9)';fx.strokeStyle='rgba(48,36,20,.9)';fx.lineWidth=1.1;
      fx.beginPath();fx.moveTo(-12,0);fx.quadraticCurveTo(0,7,13,0);fx.lineTo(9,4);fx.lineTo(-9,4);fx.closePath();fx.fill();
      fx.beginPath();fx.moveTo(-2,0);fx.lineTo(-2,-22);fx.moveTo(5,0);fx.lineTo(5,-16);fx.stroke();
      fx.fillStyle='rgba(236,224,196,.95)';fx.beginPath();fx.moveTo(-1,-21);fx.quadraticCurveTo(6,-14,-1,-5);fx.closePath();fx.fill();fx.stroke();fx.beginPath();fx.moveTo(6,-15);fx.quadraticCurveTo(11,-10,6,-4);fx.closePath();fx.fill();fx.stroke();fx.restore()}}
  let want=false;const tryDraw=()=>{if(want&&base&&regions&&!ready){draw();shipInit()}};
  const im=new Image();im.onload=()=>{base=im;tryDraw()};const rg=new Image();rg.onload=()=>{regions=rg;tryDraw()};
  const mIo=new IntersectionObserver(es=>{if(es[0].isIntersecting){want=true;im.src=BASE+'art/atlas-base-w1280.webp';rg.src=BASE+'art/atlas-regions.png';mIo.disconnect()}},{rootMargin:'240px'});mIo.observe($('#map'));
  MAP={shipDraw,el:$('#map')};
  // seams text and gate list
  const sb=sec('seams').body;const cut=sb.indexOf('. A gate');
  $('#seamsText').innerHTML=`<h3>The seam</h3><p>${esc(cut>0?sb.slice(0,cut+1):sb)}</p>${cut>0?`<h3>The gate</h3><p>${esc(sb.slice(cut+2))}</p>`:''}<h3>The threshold</h3><p>${esc(sec('translation').body)}</p><h3>The Flyleaf</h3><p>${esc(sec('flyleaf').body)}</p>`;
  const OPENS=[['Oz','a cyclone','Baum, chapter I, “The Cyclone”'],['Wonderland','a fall, or a looking-glass','Carroll, “Down the Rabbit-Hole” and “Looking-Glass House”'],['Baker Street','a cab through the fog','the fog is Doyle’s, and it never lifts for long'],['Miskatonic','a coast road that runs out of sea','Lovecraft’s New England, before the century is counted'],['Carpathians','the night coach','Stoker, chapter I: “the dead travel fast”'],['Nautilus','the hull, where the door is water','Verne’s ship is the one vehicle that is also a country'],['Olympus','a long road home, never short','Homer, the Odyssey'],['Camelot','a lake, a mist, a hand','Malory, book I'],['Hispaniola','a map and a tide','Stevenson’s chart, X marks and all'],['Neverland','the second star to the right','Barrie, chapter III']];
  $('#crossList').innerHTML=OPENS.map(([a,b,c])=>`<div class="cross-row" data-r><b>${a}</b><span>${b}<em>${c}</em></span></div>`).join('');
}

/* ========== PEOPLE: cast with engraved busts ========== */
if(PAGE==='people'){
  const SAY=[['The Cheshire Cat','“We’re all mad here.”','Lewis Carroll, Alice’s Adventures in Wonderland, chapter VI, “Pig and Pepper”','cheshire-cat','wonderland',
     ['It remembers which fork you took, and does not say whether it was the wrong one.','It fades from the tail first, and comes back from the smile.','It will answer anything, once, and mean it exactly.']],
   ['The Hatter','“Why is a raven like a writing-desk?”','Lewis Carroll, Alice’s Adventures in Wonderland, chapter VII, “A Mad Tea-Party”','mad-hatter','wonderland',
     ['It is always tea-time, so he keeps your seat warm and moves the cups along.','He remembers every riddle you failed to answer, and forgives you for it.','He still owes ten and sixpence, and will not say for what.']],
   ['Sherlock Holmes','“You see, but you do not observe.”','Arthur Conan Doyle, “A Scandal in Bohemia,” The Adventures of Sherlock Holmes','sherlock-holmes','sherlock',
     ['He knows where you have been by the mud on your left boot.','He keeps a note of what you did not mention.','He will trust you with a case, and never with a guess.']],
   ['Count Dracula','“I am Dracula; and I bid you welcome, Mr. Harker, to my house.”','Bram Stoker, Dracula, chapter II','count-dracula','dracula',
     ['He remembers the hour you arrived, and that you were made welcome.','He asks after your journey, and listens to the answer twice.','His house keeps your name in a room you were not shown.']],
   ['Captain Nemo','“The sea is everything.”','Jules Verne, Twenty Thousand Leagues under the Sea, part I, chapter X','captain-nemo','verne',
     ['He remembers the depth at which you first looked out through the glass.','He does not ask where you come from, only where you will not go.','The ship keeps your berth, and the sea keeps the rest.']],
   ['Peter','“Second to the right, and then straight on till morning.”','J. M. Barrie, Peter and Wendy, chapter III','peter','neverland',
     ['He remembers your name for exactly as long as you are in the room.','He has not forgotten you; he has only gone on to being someone else.','He will take you second to the right, and not look back to see if you follow.']]];
  const bust=$('#bust'),spWho=$('#spWho'),spLine=$('#spLine'),spSrc=$('#spSrc'),spTabs=$('#spTabs'),spMem=$('#spMem');
  const CA=D.castAlt||{},cart=!!AV.cartouche;
  if(cart)bust.classList.add('framed');
  bust.innerHTML=SAY.map((s,i)=>`<div class="b" data-i="${i}"><img alt="${esc(CA[s[3]]||'An engraved bust of '+s[0]+'.')}" data-k="${s[3]}" data-f="${s[4]}" decoding="async"></div>`).join('')+(cart?`<img class="frame" alt="" aria-hidden="true" src="${BASE}art/cartouche.webp">`:'');
  const loadBust=i=>{const im=$$('img',bust)[i%SAY.length];if(!im||im.getAttribute('src'))return;const k=im.dataset.k;im.onerror=()=>{im.onerror=null;im.src=artSrc(im.dataset.f,true);im.parentNode.classList.add('fallback')};
    im.srcset=`${BASE}art/cast/${k}-paper-w560.webp 560w, ${BASE}art/cast/${k}-paper.webp 864w`;im.sizes='(min-width:900px) 560px, 80vw';im.src=`${BASE}art/cast/${k}-paper-w560.webp`};
  spTabs.innerHTML=SAY.map((s,i)=>`<button role="tab" aria-selected="false" data-i="${i}">${esc(s[0])}</button>`).join('');
  let sayI=0,sayTimer=null,sayVis=false;
  function say(i){clearTimeout(sayTimer);sayI=i;const [w,l,s,,,mem]=SAY[i];spWho.textContent=w;spSrc.textContent=s;loadBust(i);loadBust(i+1);
    spMem.innerHTML=mem.map(m=>`<li>${esc(m)}</li>`).join('');spMem.classList.remove('on');
    $$('button',spTabs).forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i)});
    $$('.b',bust).forEach((b,k)=>b.classList.toggle('on',k===i));
    const done=()=>{spMem.classList.add('on');sayTimer=setTimeout(()=>say((sayI+1)%SAY.length),reduce?9000:7600)};
    if(reduce){spLine.textContent=l;done();return}let typed=0;spLine.textContent='';
    (function step(){typed++;spLine.textContent=l.slice(0,typed);if(typed<l.length)sayTimer=setTimeout(step,38+Math.random()*30);else sayTimer=setTimeout(done,500)})()}
  spTabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)say(+b.dataset.i)});
  new IntersectionObserver(es=>{if(es[0].isIntersecting&&!sayVis){sayVis=true;say(0)}}).observe($('#speaker'));
  const ROOMS=[['wonderland','The Cheshire Cat and the Hatter','wonderland'],['baker_street','Sherlock Holmes','sherlock'],['carpathians','Count Dracula','dracula'],['nautilus','Captain Nemo','verne'],['neverland','Peter','neverland'],['oz','Dorothy','oz']];
  $('#roomList').innerHTML=ROOMS.map(([id,who,art],i)=>{const r=realm(id);return`<article class="room ${i%2?'r':'l'}" data-r><div class="room-art"><img data-art="${art}" data-sz="sm" data-deco loading="lazy" alt=""></div><div class="room-t wrap"><p class="kicker">${esc(who)}</p><h3>${esc(r.name)}</h3><p>${esc(r.headline)}</p><a class="link" href="../worlds/#plate-${(PLATES.findIndex(p=>p.realm===id)>=0?['I','II','III','IV','V','VI','VII','VIII','IX','X'][PLATES.findIndex(p=>p.realm===id)]:'I')}">See the plate <span aria-hidden="true">→</span></a></div></article>`}).join('');
  fillArt();
}

/* ========== JOURNEYS ========== */
if(PAGE==='journeys'){
  const ROUTES={tide_table:['River Heights','Miskatonic Shore'],silver_shoe:['Baker Street','Oz'],wine_dark:['Nautilus Reach','Olympus'],grammar:['Camelot','Wonderland'],lychgate:['Carpathian March','Neverland']};
  const STRIP={tide_table:['lovecraft'],silver_shoe:['sherlock','oz'],wine_dark:['verne','olympus'],grammar:['camelot','wonderland'],lychgate:['dracula','neverland']};
  const SN={lovecraft:'Miskatonic Shore',sherlock:'Baker Street',oz:'Oz',verne:'Nautilus Reach',olympus:'Olympus',camelot:'Camelot',wonderland:'Wonderland',dracula:'Carpathian March',neverland:'Neverland'};
  $('#routes').innerHTML=C.journeys.filter(j=>STRIP[j.id]).map((j,n)=>{const r=ROUTES[j.id],a=STRIP[j.id];
    const fig=a.length===2?`<figure class="strip"><div class="l"><img loading="lazy" decoding="async" alt="${esc(ALT[a[0]]||'')}" data-sz="sm" data-art="${a[0]}"></div><div class="r"><img loading="lazy" decoding="async" alt="${esc(ALT[a[1]]||'')}" data-sz="sm" data-art="${a[1]}"></div><i class="thread"></i><span class="nm a">${SN[a[0]]}</span><span class="nm b">${SN[a[1]]}</span></figure>`
      :`<figure class="strip one"><div class="l"><img loading="lazy" decoding="async" alt="${esc(ALT[a[0]]||'')}" data-sz="sm" data-art="${a[0]}"></div><span class="nm b">${SN[a[0]]}, where the River Heights trail ends</span></figure>`;
    return`<li data-r>${fig}<div class="rt"><span class="rn">${['I','II','III','IV','V'][n]}</span><h2>${esc(j.headline)}</h2><div class="path"><span>${r[0]}</span><i></i><span>${r[1]}</span></div></div><p>${esc(j.body)}</p></li>`}).join('');
  fillArt();$$('.routes li').forEach(el=>io.observe(el));
}

/* ========== FORGE ========== */
if(PAGE==='forge'){
  const PA=AV.plateAlt||{};
  const mask=`url(${BASE}art/ink-wipe.png)`;
  /* one engine for the three plates: ink draws on, the lit half follows the scroll, each plate has its own small weather */
  const slim=()=>innerWidth<800;
  function plateScene(id,nm,cfg){
    const el=$('#'+id);if(!el)return;const key=id==='hearth'?'hearth':id;if(!AV[key]){el.hidden=true;return}el.hidden=false;
    const art=$('#'+id+'Art'),pan=$('#'+id+'Pan'),im=$('#'+id+'Img'),dimL=$('#'+id+'DimL')||$('#dimL'),dimR=$('#'+id+'DimR')||$('#dimR'),hn=$$('.hn',pan),rule=$$('.fs-rule rect,.fs-rule line',pan);
    im.style.webkitMaskImage=im.style.maskImage=mask;im.style.webkitMaskSize=im.style.maskSize='250% 100%';im.style.webkitMaskRepeat=im.style.maskRepeat='no-repeat';
    let ink=reduce?1:0,started=reduce,t0=0,L=null,armed=false;
    const setInk=k=>{const e=1-Math.pow(1-k,2.2);im.style.webkitMaskPosition=im.style.maskPosition=`${(1-e)*100}% 0`;rule.forEach(r=>r.style.strokeDashoffset=String(1-clamp(k*2.2)));hn.forEach((h,i)=>h.classList.toggle('on',k>.55+i*.1))};
    setInk(ink);
    const arm=()=>{if(armed)return;armed=true;
      im.srcset=`${BASE}art/${nm}-w1280.webp 1280w`;im.sizes='100vw';im.src=BASE+'art/'+nm+'-w1280.webp';if(id!=='hearth')im.loading='lazy';if(PA[nm])im.alt=PA[nm];
      const build=()=>{L=layer($('#'+id+'Fx'),cfg.fx||[]);cfg.init&&cfg.init(L)};
      rebuilders.push(build);build()};
    if(id==='hearth')arm();
    else{const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){arm();o.disconnect()}},{rootMargin:'700px 0px'});o.observe(el)}
    TICKS.push((dt,now)=>{if(!armed)return;const r=art.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      if(!started&&r.top<innerHeight*.7){started=true;t0=now}
      if(started&&ink<1){ink=clamp((now-t0)/4600);setInk(ink)}
      const narrow=slim()||reduce;
      pan.style.transform=(narrow||reduce)?'none':`translate3d(${-(pan.offsetWidth-art.clientWidth)*clamp(((innerHeight*.9-r.top)/(r.height+innerHeight*.5))*1.25)}px,0,0)`;
      dimL.style.opacity=0;dimR.style.opacity=0;
      if(L){if(!reduce){runLayer(L,dt,now);cfg.draw&&cfg.draw(L,dt,now,ink)}}
      cfg.frame&&cfg.frame(dt,now,ink)})}
  const glow=$('#hearthGlow');let sparks=[];
  plateScene('hearth','hearth-plate',{
    fx:[['smoke',{x:.30,y:.16,n:15,a:.3,c:'92,80,66'}],['smoke',{x:.302,y:.168,n:6,a:.18,c:'60,52,44'}]],
    init:()=>{sparks=[...Array(14)].map(()=>({x:.75+(Math.random()-.5)*.04,y:.70,v:.02+Math.random()*.04,ph:Math.random()*6.28,l:Math.random()}))},
    frame:(dt,now,ink)=>{const f=.62+.2*Math.sin(now*.011)+.12*Math.sin(now*.027+1.3)+.06*Math.sin(now*.061);glow.style.opacity=(ink>.5?clamp(f)*clamp((ink-.5)*3):0).toFixed(3);glow.style.transform=`translate(-50%,-50%) scale(${(.96+f*.07).toFixed(3)})`},
    draw:(L,dt,now)=>{const c=L.c;c.save();for(const q of sparks){q.l+=dt*.4;q.y-=q.v*dt;q.x+=Math.sin(now*.002+q.ph)*.0006;if(q.l>1){q.l=0;q.y=.70;q.x=.75+(Math.random()-.5)*.04}c.globalAlpha=Math.sin(Math.PI*q.l)*glow.style.opacity*.85;c.fillStyle='#d9742a';c.fillRect(q.x*L.W,q.y*L.H,1.8,1.8)}c.restore();c.globalAlpha=1}});
  /* workshop: window light with dust turning in it, and an occasional spark off the lathe head */
  let motes=[],bursts=[],nextSpark=2;
  plateScene('workshop','workshop-plate',{
    init:()=>{motes=[...Array(34)].map(()=>({u:Math.random(),v:Math.random(),s:.5+Math.random()*1.4,ph:Math.random()*6.28}));bursts=[];nextSpark=1.5},
    draw:(L,dt,now,ink)=>{if(ink<.7)return;const c=L.c,W=L.W,H=L.H,k=clamp((ink-.7)*3),fl=.85+.15*Math.sin(now*.0007);
      /* window 22-32 x, 22-42 y; light falls down and into the room toward the lathe */
      const P=[[.18,.22],[.27,.22],[.42,.62],[.20,.58]];c.save();c.globalAlpha=.34*k*fl;const g=c.createLinearGradient(.22*W,.28*H,.34*W,.58*H);g.addColorStop(0,'rgba(255,214,140,.95)');g.addColorStop(1,'rgba(255,214,140,0)');c.fillStyle=g;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0]*W,p[1]*H):c.moveTo(p[0]*W,p[1]*H));c.closePath();c.fill();c.restore();
      for(const m of motes){m.u+=(Math.sin(now*.0004+m.ph)*.004)*dt+dt*.002;m.v+=(Math.cos(now*.0005+m.ph)*.004+.003)*dt;if(m.v>1){m.v=0;m.u=Math.random()}
        const t=m.v,x=lerp(.20,.36,t)+m.u*lerp(.04,.14,t),y=lerp(.24,.60,t);c.globalAlpha=.6*k*Math.sin(Math.PI*clamp(t))*(.5+.5*Math.sin(now*.002+m.ph));c.fillStyle='#fff0c8';c.beginPath();c.arc(x*W,y*H,m.s,0,6.28);c.fill()}
      nextSpark-=dt;if(nextSpark<=0){nextSpark=3+Math.random()*4;for(let i=0;i<9;i++)bursts.push({x:.36,y:.44,vx:(Math.random()-.2)*.12,vy:-(.05+Math.random()*.12),l:0,m:.5+Math.random()*.5})}
      for(let i=bursts.length-1;i>=0;i--){const q=bursts[i];q.l+=dt;q.vy+=.35*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.l>q.m){bursts.splice(i,1);continue}c.globalAlpha=1-q.l/q.m;c.fillStyle='#e0802e';c.fillRect(q.x*W,q.y*H,2,2)}c.globalAlpha=1}});
  /* gate: ivy leaves let go and drift down; a pen-dot walks the leaf's arc on the plan */
  let leaves=[];
  const mkLeaf=(first)=>{return{x:.08+Math.random()*.20,y:first?.18+Math.random()*.28:.18+Math.random()*.10,v:.018+Math.random()*.02,ph:Math.random()*6.28,r:Math.random()*6.28,vr:(Math.random()-.5)*1.4,s:5+Math.random()*4}};
  plateScene('gate','gate-plate',{
    init:()=>{leaves=[...Array(9)].map(()=>mkLeaf(true))},
    draw:(L,dt,now,ink)=>{if(ink<.7)return;const c=L.c,W=L.W,H=L.H,k=clamp((ink-.7)*3);
      for(const q of leaves){q.y+=q.v*dt;q.x+=Math.sin(now*.0009+q.ph)*.012*dt;q.r+=q.vr*dt;if(q.y>.93){Object.assign(q,mkLeaf(false))}
        c.save();c.translate(q.x*W,q.y*H);c.rotate(q.r);c.scale(1,.55+.45*Math.abs(Math.sin(now*.002+q.ph)));c.globalAlpha=.8*k*clamp((.93-q.y)*10);c.fillStyle='#4a4a28';c.strokeStyle='#26261a';c.lineWidth=.8;
        c.beginPath();c.moveTo(-q.s,0);c.quadraticCurveTo(0,-q.s*.8,q.s,0);c.quadraticCurveTo(0,q.s*.8,-q.s,0);c.fill();c.beginPath();c.moveTo(-q.s,0);c.lineTo(q.s,0);c.stroke();c.restore()}
      /* dashed quarter-circle: hinge 48.6%,47.8%, along the inked arc to 72%,69.5% */
      const a=(now*.00028)%(Math.PI/2),Hx=.486,Hy=.478,rx=.234,ry=.217;
      const pt=ang=>({x:Hx+rx*(1-Math.cos(ang)),y:Hy+ry*Math.sin(ang)});
      c.save();c.fillStyle='#2a1a0c';for(let i=0;i<7;i++){const b=Math.max(0,a-i*.06),p=pt(b);c.globalAlpha=k*.95*Math.pow(.7,i);c.beginPath();c.arc(p.x*W,p.y*H,3.6-i*.4,0,6.28);c.fill()}c.restore();c.globalAlpha=1}});
  const CON=[['you','I want a lighthouse on a seam, where the lamp keeps Neverland’s time.'],
   ['cur','A lighthouse is plain masonry; it belongs to nobody. Neverland’s clock is another matter. Barrie gave it to a crocodile, so I can set your lamp ticking on that rule and cite the passage when you want it. Which seam should it stand on?','Sources: Barrie, Peter and Wendy, 1911.'],
   ['you','Between the Hispaniola’s coast and the Miskatonic Shore.'],
   ['cur','Two weathers meet there: a schooner’s sea, and a sea that will not keep its geometry. I have kept the keeper’s tools to what Stevenson and Lovecraft actually describe, and left out any later franchise look. Shall I place the lamp, and write the plaque with its source?','Sources: Stevenson, 1883; Lovecraft, 1928. Nothing here is a protected design.']];
  const con=$('#console');let conVis=false;
  function runCon(){con.innerHTML='<svg class="brace" viewBox="0 0 30 400" preserveAspectRatio="none" aria-hidden="true"><path d="M26 2C8 2 18 90 6 120C-2 150 12 190 4 200C12 210 -2 250 6 280C18 310 8 398 26 398" pathLength="1"/></svg><p class="mn-h">In the margin, in the Curator’s hand</p>';con.classList.remove('drawn');requestAnimationFrame(()=>con.classList.add('drawn'));let i=0;
    (function next(){if(i>=CON.length){setTimeout(()=>{if(conVis)runCon()},11000);return}
    const [k,t,sm]=CON[i++];const d=document.createElement('p');d.className='m '+k;const who=document.createElement('b');who.textContent=k==='you'?'you asked':'the Curator';const sp=document.createElement('span');d.append(who,sp);con.appendChild(d);
    const fin=()=>{if(sm){const s=document.createElement('small');s.textContent=sm;d.appendChild(s)}};
    if(reduce){sp.textContent=t;fin();return next()}d.classList.add('caret');let n=0;(function ty(){n+=k==='you'?2:2;sp.textContent=t.slice(0,n);if(n<t.length)setTimeout(ty,k==='you'?30:38);else{d.classList.remove('caret');fin();setTimeout(next,k==='you'?900:1500)}})()})()}
  new IntersectionObserver(es=>{conVis=es[0].isIntersecting;if(conVis&&!con.dataset.run){con.dataset.run=1;runCon()}}).observe(con);
}

/* ========== UNLOCK ========== */
if(PAGE==='unlock'){
  const items=C.public_domain_day_2027.items;
  $('#opens').innerHTML=items.map(i=>`<li data-r><b>${esc(i.title)}</b><em>${esc(i.credit)}</em><span>${esc(i.note)}</span></li>`).join('');
  $('#phases').innerHTML=C.roadmap.map(p=>`<li data-r><h3>${esc(p.headline)}</h3><p>${esc(p.body)}</p></li>`).join('');
  const RA=['camelot','sherlock','verne','olympus','neverland'];
  $('#roadArt').innerHTML=RA.map((a,i)=>`<img alt="" data-art="${a}" data-sz="sm" data-deco loading="lazy"${i===0?' class="on"':''}>`).join('');fillArt();
  const ph=[...$('#phases').children];
  const phIo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=ph.indexOf(e.target);$$('#roadArt img').forEach((m,k)=>m.classList.toggle('on',k===i));ph.forEach((l,k)=>l.classList.toggle('cur',k===i))}}),{rootMargin:'-42% 0px -42% 0px'});ph.forEach(l=>phIo.observe(l));
  /* a dial whose lamp keeps the seconds */
  const tk=$('#ticks');let h='';for(let i=0;i<60;i++){const a=i*Math.PI/30,r0=i%5?238:226,r1=252;h+=`<line class="tk${i%5?'':' mj'}" x1="${(Math.cos(a)*r0).toFixed(1)}" y1="${(Math.sin(a)*r0).toFixed(1)}" x2="${(Math.cos(a)*r1).toFixed(1)}" y2="${(Math.sin(a)*r1).toFixed(1)}"/>`}tk.innerHTML=h;
  const tks=$$('.tk',tk),lamp=$('#lampDot'),candle=$('#candle'),dial=$('#dial');
  TICKS.push((dt,now)=>{if(!vis(dial))return;const d=new Date(),sec=d.getSeconds()+d.getMilliseconds()/1000,ang=sec/60*Math.PI*2-Math.PI/2,fl=.85+.1*Math.sin(now*.013)+.05*Math.sin(now*.031);
    lamp.setAttribute('cx',Math.cos(ang)*245);lamp.setAttribute('cy',Math.sin(ang)*245);lamp.setAttribute('opacity',fl.toFixed(2));
    tks.forEach((e,i)=>{const a=i/60*Math.PI*2-Math.PI/2;let da=Math.abs(a-ang);da=Math.min(da,Math.PI*2-da);e.style.opacity=(.22+.78*Math.max(0,1-da/.75)).toFixed(2)});
    candle.style.transform=`translate(calc(-50% + ${(Math.cos(ang)*34).toFixed(1)}px),calc(-50% + ${(Math.sin(ang)*22).toFixed(1)}px))`;candle.style.opacity=(.8+.2*Math.sin(now*.009)).toFixed(2)});
  /* an engraved calendar whose leaves are torn away, day by day, until the morning */
  const MON=['January','February','March','April','May','June','July','August','September','October','November','December'],WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const END=new Date(2027,0,1,12),stack=$('#leafStack');
  const day0=()=>{const d=new Date();d.setHours(12,0,0,0);return d};
  const leaf=(d)=>{const left=Math.round((END-d)/864e5),fin=left<=0;return`<div class="leaf${fin?' fin':''}"><div class="lf-top"><span>${MON[d.getMonth()]}</span><span>${d.getFullYear()}</span></div><div class="lf-day">${d.getDate()}</div><div class="lf-wd">${WD[d.getDay()]}</div><div class="lf-foot">${fin?'Public Domain Day':(left===1?'one day remains':left+' days remain')}</div></div>`};
  let cur=day0(),busy=false,timer=null,torn=0,lv=false;
  const mk=d=>{const w=document.createElement('div');w.className='lf-slot';w.innerHTML=leaf(d);w._d=new Date(d);return w};
  const nextD=d=>{const n=new Date(d);n.setDate(n.getDate()+1);return n};
  const fill=()=>{stack.innerHTML='';let d=new Date(cur);const ws=[];for(let k=0;k<3;k++){ws.push(mk(d));d=nextD(d)}ws.reverse().forEach(w=>stack.appendChild(w));layout()};
  const layout=()=>{[...stack.children].forEach((w,i,a)=>{const k=a.length-1-i;w.style.zIndex=10-k;w.style.setProperty('--k',k)})};
  function tear(){const top=stack.lastElementChild;if(!top)return;top.classList.add('tear');torn++;const nd=nextD(top._d);
    setTimeout(()=>{top.remove();cur=new Date(nd);const n=new Date(cur);n.setDate(n.getDate()+2);if(n<=END||true){const w=mk(n);stack.insertBefore(w,stack.firstChild)}layout()},1000)}
  function loop(){clearTimeout(timer);if(!lv)return;const left=Math.round((END-cur)/864e5);
    if(left<=0){timer=setTimeout(()=>{cur=day0();torn=0;fill();timer=setTimeout(loop,3200)},12000);return}
    tear();timer=setTimeout(loop,left>24||torn<3?4200:Math.max(520,Math.min(4200,left>8?680:1400)))}
  fill();
  new IntersectionObserver(es=>{lv=es[0].isIntersecting;if(lv&&!timer&&!reduce){timer=setTimeout(loop,2600)}if(!lv){clearTimeout(timer);timer=null}}).observe($('#leafWrap'));
  /* the 1931 title pages, drifting past like pages laid on a table */
  const U=AV.unlock||[];
  if(U.length){const nrm=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,'');
    const figs=U.map((u,i)=>{const key=nrm(u.file.replace(/\.webp$/,'')),it=items.find(t=>{const n=nrm(t.title);return n.includes(key)||key.includes(n)||key.includes(nrm(t.title.replace(/^The /,'')))});
      const title=u.title||(it?it.title:(u.file.replace(/\.webp$/,'').replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase())));
      const base=BASE+'art/unlock/'+u.file;const au=u.author||(it&&it.credit)||'';return`<figure class="tp" style="--rot:${(((i*37)%7)-3)*.55}deg;--dy:${((i*53)%5-2)*14}px"><img src="${base.replace('.webp','-w560.webp')}" srcset="${base.replace('.webp','-w560.webp')} 560w, ${base} 1000w" sizes="(min-width:900px) 420px, 70vw" loading="lazy" decoding="async" alt="${esc(u.alt||('Title page of '+title+', 1931'))}"><figcaption><b>${esc(title)}</b>${au?'<em>'+esc(au)+', 1931</em>':''}</figcaption></figure>`});
    const boot=()=>{if(boot.done)return;boot.done=true;
      const trk=$('#tTrack');trk.innerHTML=figs.join('')+figs.join('').replace(/loading="lazy"/g,'loading="lazy" aria-hidden="true"').replace(/alt="[^"]*"/g,'alt=""');
      let x=0,hov=false;trk.addEventListener('pointerenter',()=>hov=true);trk.addEventListener('pointerleave',()=>hov=false);
      const all=$$('.tp',trk);all.forEach(f=>{f.dataset.dy=parseFloat(f.style.getPropertyValue('--dy'));f.dataset.rot=parseFloat(f.style.getPropertyValue('--rot'))});
      TICKS.push((dt)=>{if(!vis($('#titles')))return;const half=trk.scrollWidth/2;if(!reduce&&!hov)x=(x+dt*26)%half;trk.style.transform=`translate3d(${-x}px,0,0)`;
        const cx=innerWidth/2;all.forEach(f=>{const r=f.getBoundingClientRect();if(r.right<-50||r.left>innerWidth+50)return;const c=((r.left+r.width/2)-cx)/innerWidth;f.style.setProperty('--dy',((+f.dataset.dy||0)+Math.sin(c*3.2)*22).toFixed(1)+'px');f.style.setProperty('--rot',((+f.dataset.rot||0)+c*2.2).toFixed(2)+'deg')})})};
    const titlesEl=$('#titles');
    const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();boot()}},{rootMargin:'600px 0px'});
    if(titlesEl)o.observe(titlesEl)}
}

/* ========== LEDGER ========== */

function firstSentence(raw){
  const t=String(raw||'').replace(/\s+/g,' ').trim();
  if(!t)return '';
  const title=/\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Rev|Hon|St|Sr|Jr|vs|etc|vol|ch|no|pp|viz|cf|approx|ed|eds|trans|fig|dept|est)\.$/i;
  for(let i=0;i<t.length;i++){
    const ch=t[i];
    if(ch!=='.'&&ch!=='!'&&ch!=='?')continue;
    const rest=t.slice(i+1);
    if(!rest)return t;
    if(!/^\s/.test(rest))continue;
    const next=rest.trimStart()[0];
    if(!next||!/[A-Z“"‘']/.test(next))continue;
    const before=t.slice(0,i);
    if(/(?:^|[\s("'“‘])[A-Z]$/.test(before))continue;
    if(/\b[A-Z]\.[A-Z]$/.test(before))continue;
    if(title.test(before+'.'))continue;
    if(i+1<20)continue;
    return t.slice(0,i+1);
  }
  return t;
}
if(PAGE==='ledger'){
  const RN=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
  const rows=C.realms.map((r,i)=>{const pi=PLATES.findIndex(p=>p.realm===r.id),art=pi>=0?PLATES[pi].art:'atlas-base';
    return{r,pi,art,html:`<div class="row" data-r data-want="${art}" data-i="${i}"><h3><span class="nm">${esc(r.name)}</span><i class="lead"></i><span class="pl">${pi>=0?'Plate '+RN[pi]:'mapped, not yet painted'}</span></h3><p class="rh">${esc(r.headline)}</p><div class="cols"><p><b>Free, and why</b>${esc(r.basis)}</p><p><b>Not free, and not used</b>${esc(r.caution)}</p></div></div>`}});
  $('#rows').innerHTML=rows.map(x=>x.html).join('');
  const plate=$('#bookPlate'),folio=$('#bookFolio'),nm=$('#bookName'),hd=$('#bookHead'),ink=$('#bookInk'),flip=$('#bookFlip');
  let cur=-1,writeTimer=null;
  const fillBook=(i,turn)=>{
    const x=rows[i];if(!x)return;
    const set=artSet(x.art,false,true);
    if(turn&&!reduce&&cur>=0){flip.innerHTML=$('#bookEntry').innerHTML;flip.classList.remove('turning');void flip.offsetWidth;flip.classList.add('turning');flip.addEventListener('animationend',()=>{flip.classList.remove('turning');flip.innerHTML=''},{once:true})}
    plate.sizes=set.sizes;plate.srcset=set.srcset;plate.src=set.src;plate.alt=ALT[x.art]||'';
    folio.textContent=x.pi>=0?'Plate '+RN[x.pi]+' · '+x.r.name:x.r.name+', mapped';
    nm.textContent=x.r.name;hd.textContent=x.r.headline;
    const text=firstSentence(x.r.basis||'');clearTimeout(writeTimer);
    if(reduce){ink.innerHTML=esc(text)+'<span class="rule"></span>';ink.classList.add('done');cur=i;return}
    ink.classList.remove('done');ink.textContent='';
    let n=0;(function ty(){n+=2;ink.textContent=text.slice(0,n);if(n<text.length)writeTimer=setTimeout(ty,16+Math.random()*22);else{ink.innerHTML=esc(text)+'<span class="rule"></span>';requestAnimationFrame(()=>ink.classList.add('done'))}})();
    cur=i};
  fillBook(0,false);
  {const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=+e.target.dataset.i;if(i!==cur)fillBook(i,true)}}),{rootMargin:'-40% 0px -45% 0px'});$$('#rows .row').forEach(r=>o.observe(r))}
  $('#sources').innerHTML=`<h3>Where this was checked</h3><ul>
<li><a href="https://campuspress.yale.edu/copyrightconversations/2026/01/">Yale Library, Public Domain Day 2026</a>: 1930 works free from 1 January 2026, including the first four Nancy Drew novels.</li>
<li><a href="https://www.latimes.com/business/story/2025-12-30/cartoons-in-public-domain-blondie-dagwood-copyright-what-to-know">Los Angeles Times, 30 December 2025</a>: what the 1930 entries do and do not free.</li>
<li><a href="https://lovecraftfolio.com/data/rights-log.csv">The Lovecraft Folio rights log</a>: first-publication dates and US status for Lovecraft’s stories.</li>
<li><a href="https://publicreel.org/film/9138">Public Reel, Dracula (1931)</a> and <a href="https://commonscut.beehiiv.com/p/issue-no-1-dracula-and-frankenstein-are-coming-jan-1-here-s-exactly-what-you-can-and-can-t-use">Commons Cut</a>: the 1931 films open on 1 January 2027.</li>
<li><a href="https://www.series-books.com/nancydrew/drewlist.html">Series Books, Nancy Drew titles and dates</a>: books 5 and 6 are 1931.</li>
<li><a href="https://jmbarrie.co.uk/copyright">J. M. Barrie, copyright note</a>: the Great Ormond Street Hospital right in the United Kingdom.</li>
<li><a href="https://jv.gilead.org.il/pg/20000/">Verne, Twenty Thousand Leagues, Mercier translation of 1872</a>.</li>
<li>Quoted passages: <a href="https://www.gutenberg.org/ebooks/55">Oz</a>, <a href="https://www.gutenberg.org/ebooks/11">Alice</a>, <a href="https://www.gutenberg.org/ebooks/2350">His Last Bow</a>, <a href="https://www.gutenberg.org/ebooks/68283">The Call of Cthulhu</a>, <a href="https://www.gutenberg.org/ebooks/345">Dracula</a>, <a href="https://www.gutenberg.org/ebooks/164">Twenty Thousand Leagues</a>, <a href="https://www.gutenberg.org/ebooks/1727">the Odyssey</a>, <a href="https://www.gutenberg.org/ebooks/1251">Le Morte d’Arthur</a>, <a href="https://www.gutenberg.org/ebooks/120">Treasure Island</a>, <a href="https://www.gutenberg.org/ebooks/16">Peter and Wendy</a>.</li></ul>`;
}

pins=$$('.pin img,.room-art img,.road-art,.strip img');
watch(document);
/* ---------- layout + loop ---------- */
function rebuildFx(){buildBands();if(J)J.size()}
function layoutAll(){grainSize();fillArt();buildBands();buildAmbs();rebuilders.forEach(f=>f());if(J){J.size();J.update(performance.now(),0,true)}}
let last=performance.now(),gAcc=0,rzT=null,lastW=innerWidth;
addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(Math.abs(innerWidth-lastW)<2&&J){J.size();return}lastW=innerWidth;layoutAll()},200)});
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;const sy=scrollY;bar.classList.toggle('solid',sy>40);
  if(!reduce){gAcc+=dt;if(gAcc>.085){gAcc=0;grainFrame()}
    for(const o of bands){if(!vis(o.b))continue;if(o.L)runLayer(o.L,dt,now);const r=o.b.getBoundingClientRect();o.box.style.transform=`translate3d(${(-mx*18).toFixed(1)}px,${(-my*10-r.top*.32).toFixed(1)}px,0) scale(1.06)`;
      const cp=$('.band-copy,.hero-copy',o.b);if(cp)cp.style.transform=`translate3d(0,${(-r.top*.12).toFixed(1)}px,0)`;cp&&(cp.style.opacity=clamp(1+r.top/(r.height*.75)).toFixed(3))}
    for(const a of ambs)if(a.L&&vis(a.host)){runLayer(a.L,dt,now);if(a.px&&a.img){const r=a.host.getBoundingClientRect();a.img.style.transform=`translate3d(${(-mx*14).toFixed(1)}px,${(-r.top*.14).toFixed(1)}px,0) scale(1.06)`}}
    for(const el of pins){if(!vis(el))continue;const r=el.getBoundingClientRect(),c=(r.top+r.height/2-innerHeight/2)/innerHeight;el.style.transform=`translate3d(0,${(c*-36).toFixed(1)}px,0) scale(1.08)`}
    if(MAP&&vis(MAP.el))MAP.shipDraw(dt,now)}
  if(!reduce||true)for(const f of TICKS)f(dt,now);
  if(J)J.update(now,dt,false);
  const phases=$('#phases');if(phases){const pr=phases.getBoundingClientRect();phases.style.setProperty('--p',clamp((innerHeight*.75-pr.top)/pr.height).toFixed(3))}
  requestAnimationFrame(frame)}
buildBands();buildAmbs();if(J){J.update(performance.now(),0,true);if(/^#plate-/.test(location.hash)){const n=['I','II','III','IV','V','VI','VII','VIII','IX','X'].indexOf(location.hash.slice(7));if(n>=0)setTimeout(()=>scrollTo(0,J.track.offsetTop+(n+.12)*J.UNIT()),60)}}
if(reduce)$$('[data-r]').forEach(e=>e.classList.add('in'));
requestAnimationFrame(frame);
})();
