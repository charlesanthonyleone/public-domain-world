(function(){
'use strict';
const D=window.PDW, C=D.copy, PLATES=D.plates;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
const realm=id=>C.realms.find(r=>r.id===id);
const sec=id=>C.sections.find(s=>s.id===id);
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const portrait=()=>matchMedia('(max-aspect-ratio: 1/1)').matches;
const artSrc=a=>`art/${a}-${portrait()?'tall':'wide'}.webp`;

/* ---------- text fill ---------- */
$('#heroHl').textContent=C.hero.headline;
$('#heroBody').textContent=C.hero.body;
$('#pitchHl').textContent=C.pitch.headline;
$('#pitchBody').textContent=C.pitch.body;
$('#ideaImg').src=artSrc('hero-stitched-world');
$('#atlasBody').textContent=sec('atlas').body+' '+sec('realms_intro').body;
$('#castHl').textContent=sec('companions').headline;
$('#castBody').textContent=sec('companions').body;
$('#jrHl').textContent=sec('journeys_intro').headline;
$('#jrBody').textContent=sec('journeys_intro').body;
$('#forgeHl').textContent=sec('forging').headline;
$('#curHl').textContent=sec('curator').headline;
$('#curBody').textContent=sec('curator').body;
$('#pdHl').textContent=C.public_domain_day_2027.headline;
$('#rdHl').textContent=sec('roadmap').headline;
$('#rdBody').textContent=sec('roadmap').body;
$('#lgHl').textContent=C.legal.headline;
$('#lgBody').textContent=C.legal.body;
$('#footBody').textContent=C.footer.body;
$('#seamsHl').textContent=sec('seams').headline;
$('.atlas .big').textContent='Fourteen lands, a town, and the margin between them.';

$('#turn').innerHTML=[
 'Between 1485 and 1930, the world wrote its great places down.',
 'Then the law, term by term, <em>set them free.</em>',
 'A company can remake them. We would rather <em>open them.</em>',
 'So the books are stitched into one earth you can walk, and the engine is unlocked, so you can forge your own.'
].map(t=>`<p>${t}</p>`).join('');
$('#trio').innerHTML=[
 ['I','Walk','Live inside the books. The people are themselves, and they remember you.'],
 ['II','Cross','Carry an errand out of one book and into another, through gates that rhyme.'],
 ['III','Forge','Keep a house. Then raise a country of your own from the same free clay, with a curator at your elbow.']
].map(([n,h,p])=>`<div data-r><b>${n}</b><h3>${h}</h3><p>${p}</p></div>`).join('');

$('#seamsText').innerHTML=`<h3>The seam</h3><p>${esc(sec('seams').body.split('. A gate')[0])}.</p>
<h3>The gate</h3><p>A gate${esc(sec('seams').body.split('. A gate')[1].replace(/^/,''))}</p>
<h3>The threshold</h3><p>${esc(sec('translation').body)}</p>
<h3>The Flyleaf</h3><p>${esc(sec('flyleaf').body)}</p>`;
const OPENS=[
 ['Oz','a cyclone','Baum, ch. I, “The Cyclone”'],
 ['Wonderland','a fall, or a looking-glass','Carroll, “Down the Rabbit-Hole” and “Looking-Glass House”'],
 ['Baker Street','a cab through the fog','the fog is Doyle’s, and it never lifts for long'],
 ['Miskatonic','a coast road that runs out of sea','Lovecraft’s New England, before the century is counted'],
 ['Carpathians','the night coach','Stoker, ch. I: “the dead travel fast”'],
 ['Nautilus','the hull; the door is water','Verne’s ship is the one vehicle that is also a country'],
 ['Olympus','a long road home, never short','Homer, the Odyssey'],
 ['Camelot','a lake, a mist, a hand','Malory, book I'],
 ['Hispaniola','a map and a tide','Stevenson’s chart, X marks and all'],
 ['Neverland','the second star to the right','Barrie, ch. III']
];
$('#crossList').innerHTML=OPENS.map(([a,b,c])=>`<div class="cross-row" data-r><b>${a}</b><span>${b}<em>${c}</em></span></div>`).join('');

/* journeys list */
const ROUTES={tide_table:['River Heights','Miskatonic Shore'],silver_shoe:['Baker Street','Oz'],wine_dark:['Nautilus Reach','Olympus'],grammar:['Camelot','Wonderland'],lychgate:['Carpathian March','Neverland'],night:['Barsoom','Thousand and One Nights']};
$('#routes').innerHTML=C.journeys.map(j=>{const r=ROUTES[j.id]||['',''];return`<li data-r><div><h3>${esc(j.headline)}</h3><div class="path"><span>${r[0]}</span><i></i><span>${r[1]}</span></div></div><p>${esc(j.body)}</p></li>`}).join('').replace(/<li data-r>/g,'<li data-r><span></span>').replace(/<span><\/span>/g,'');
/* grid needs 3 cells: marker is ::before, so fine */

/* forge text */
$('#forgeText').innerHTML=`<p>${esc(sec('housing').body)}</p><p>${esc(sec('forging').body)}</p>`;
$('#toolsBlock').innerHTML=`<h3 data-r>${esc(sec('tools').headline)}</h3><p data-r>${esc(sec('tools').body)}</p>`;
$('#commBlock').innerHTML=`<h3 data-r>${esc(sec('community').headline)}</h3><p data-r>${esc(sec('community').body)}</p>`;

/* public domain day */
$('#pdBodyTop').textContent=sec('public_domain_day').body;
$('#pdFine').textContent=C.public_domain_day_2027.body;
$('#opens').innerHTML=C.public_domain_day_2027.items.map(i=>`<li data-r><b>${esc(i.title)}</b><em>${esc(i.credit)}</em><span>${esc(i.note)}</span></li>`).join('');
$('#phases').innerHTML=C.roadmap.map(p=>`<li data-r><h3>${esc(p.headline)}</h3><p>${esc(p.body)}</p></li>`).join('');
$('#rows').innerHTML=C.realms.map(r=>`<div class="row" data-r><h3>${esc(r.name)}<small>${esc(r.headline)}</small></h3><p><b>Free, and why</b>${esc(r.basis)}</p><p><b>Not free, and not used</b>${esc(r.caution)}</p></div>`).join('');
$('#sources').innerHTML=`<h3>Where this was checked</h3><ul>
<li><a href="https://campuspress.yale.edu/copyrightconversations/2026/01/">Yale Library, Public Domain Day 2026</a>: 1930 works free from 1 January 2026, including the first four Nancy Drew novels.</li>
<li><a href="https://www.latimes.com/business/story/2025-12-30/cartoons-in-public-domain-blondie-dagwood-copyright-what-to-know">Los Angeles Times, 30 December 2025</a>: what the 1930 entries do and do not free.</li>
<li><a href="https://lovecraftfolio.com/data/rights-log.csv">The Lovecraft Folio rights log</a>: first-publication dates and US status for Lovecraft’s stories.</li>
<li><a href="https://publicreel.org/film/9138">Public Reel, Dracula (1931)</a> and <a href="https://commonscut.beehiiv.com/p/issue-no-1-dracula-and-frankenstein-are-coming-jan-1-here-s-exactly-what-you-can-and-can-t-use">Commons Cut</a>: the 1931 films open on 1 January 2027.</li>
<li><a href="https://www.series-books.com/nancydrew/drewlist.html">Series Books, Nancy Drew titles and dates</a>: books 5 and 6 are 1931.</li>
<li><a href="https://jmbarrie.co.uk/copyright">J. M. Barrie, copyright note</a>: the Great Ormond Street Hospital right in the United Kingdom.</li>
<li><a href="https://jv.gilead.org.il/pg/20000/">Verne, Twenty Thousand Leagues, Mercier translation of 1872</a>.</li>
<li>Quoted passages: <a href="https://www.gutenberg.org/ebooks/55">Oz</a>, <a href="https://www.gutenberg.org/ebooks/11">Alice</a>, <a href="https://www.gutenberg.org/ebooks/2350">His Last Bow</a>, <a href="https://www.gutenberg.org/ebooks/68283">The Call of Cthulhu</a>, <a href="https://www.gutenberg.org/ebooks/345">Dracula</a>, <a href="https://www.gutenberg.org/ebooks/164">Twenty Thousand Leagues</a>, <a href="https://www.gutenberg.org/ebooks/1727">the Odyssey</a>, <a href="https://www.gutenberg.org/ebooks/1251">Le Morte d’Arthur</a>, <a href="https://www.gutenberg.org/ebooks/120">Treasure Island</a>, <a href="https://www.gutenberg.org/ebooks/16">Peter and Wendy</a>.</li></ul>`;

$$('.bgimg').forEach(b=>{$('img',b).src=artSrc(b.dataset.bg)});
const STRIP={tide_table:['lovecraft'],silver_shoe:['sherlock','oz'],wine_dark:['verne','olympus'],grammar:['camelot','wonderland'],lychgate:['dracula','neverland'],night:[]};
const SNAME={lovecraft:'Miskatonic Shore',sherlock:'Baker Street',oz:'Oz',verne:'Nautilus Reach',olympus:'Olympus',camelot:'Camelot',wonderland:'Wonderland',dracula:'Carpathian March',neverland:'Neverland'};
$$('#routes li').forEach((li,i)=>{const k=C.journeys[i].id,a=STRIP[k]||[];const f=document.createElement('figure');
  if(a.length===2){f.className='strip';f.innerHTML=`<div class="l"><img loading="lazy" alt="" src="${artSrc(a[0])}"></div><div class="r"><img loading="lazy" alt="" src="${artSrc(a[1])}"></div><i class="thread"></i><span class="nm a">${SNAME[a[0]]}</span><span class="nm b">${SNAME[a[1]]}</span>`}
  else if(a.length===1){f.className='strip one';f.innerHTML=`<div class="l" style="-webkit-mask-image:none;mask-image:none"><img loading="lazy" alt="" src="${artSrc(a[0])}"></div><span class="nm b">${SNAME[a[0]]}, where River Heights’ trail ends</span>`}
  else{f.className='strip empty';f.textContent='Barsoom and the Nights have no plate yet.'}
  li.insertBefore(f,li.firstChild)});
const RA=['camelot','sherlock','verne','olympus','neverland'];
$('#roadArt').innerHTML=RA.map((a,i)=>`<img alt="" loading="lazy" src="${artSrc(a)}"${i===0?' class="on"':''}>`).join('');
const phIo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=[...$('#phases').children].indexOf(e.target);$$('#roadArt img').forEach((m,k)=>m.classList.toggle('on',k===i));[...$('#phases').children].forEach((l,k)=>l.classList.toggle('cur',k===i))}}),{rootMargin:'-42% 0px -42% 0px'});
[...$('#phases').children].forEach(l=>phIo.observe(l));

/* ---------- reveal on scroll ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-r]').forEach(el=>io.observe(el));
$$('.blueprint').forEach(el=>io.observe(el));
$$('.routes li').forEach(el=>io.observe(el));
const turnIo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('lit')}),{rootMargin:'-38% 0px -38% 0px'});
$$('#turn p').forEach(p=>turnIo.observe(p));

/* header */
const bar=$('#bar');

/* ---------- grain ---------- */
const gr=$('#grain'),gx=gr.getContext('2d');let gw=0,gh=0,gImg;
function grainSize(){gw=gr.width=Math.ceil(innerWidth/3);gh=gr.height=Math.ceil(innerHeight/3);gImg=gx.createImageData(gw,gh)}
function grainFrame(){const d=gImg.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}gx.putImageData(gImg,0,0)}
grainSize();

/* ---------- generic fx canvas helper ---------- */
const DPR=Math.min(devicePixelRatio||1,1.5);
function fitCanvas(cv){const r=cv.getBoundingClientRect(),w=Math.max(2,Math.round(r.width)),h=Math.max(2,Math.round(r.height));
  cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);const c=cv.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);return{c,W:w,H:h}}
function layer(cv,defs){const {c,W,H}=fitCanvas(cv);return{cv,c,W,H,list:defs.map(([k,o])=>PDWFX.make(k,W,H,o)).filter(Boolean),defs}}
function runLayer(L,dt,t){L.c.clearRect(0,0,L.W,L.H);for(const f of L.list)f.draw(L.c,dt,t)}

/* ---------- hero ---------- */
const heroEl=$('#hero'),heroArt=$('.hero-art',heroEl);
let heroL=null;
function buildHero(){heroL=layer($('#heroFx'),[['fog',{n:5,c:'220,205,175',a:.09,y:[.5,1],speed:.8}],['pages',{n:20}],['dust',{n:46,c:'255,230,180',vy:-4,vx:12}]])}

/* ---------- journey ---------- */
const FX={
 oz:[['rays',{a:.07,angle:.5,ox:.05}],['dust',{n:70,c:'255,226,150',vx:12,vy:-4}],['petals',{n:16,c:'170,40,30'}],['fog',{n:5,c:'255,236,190',a:.09,y:[.5,.8]}]],
 wonderland:[['rays',{a:.05,c:'200,215,255',angle:.3}],['flies',{n:26,c:'255,230,150'}],['dust',{n:46,c:'235,225,255',vy:-6}],['fog',{n:5,c:'190,185,215',a:.1,y:[.6,1]}]],
 sherlock:[['fog',{n:10,c:'226,200,140',a:.16,y:[.3,1],speed:1.2}],['rain',{n:90,a:.14,c:'220,215,200',angle:.08,len:18}],['dust',{n:30,c:'255,220,150',vy:-3,s:[1,2]}]],
 lovecraft:[['rain',{n:170,a:.2,c:'180,205,195',angle:.3,len:26,speed:1.1}],['fog',{n:7,c:'150,190,170',a:.12,y:[.35,.9],speed:1.4}],['lightning',{every:8,a:.32,c:'200,235,215',x:[.1,.8]}]],
 dracula:[['rain',{n:230,a:.24,c:'200,205,220',angle:.28,len:28,speed:1.2}],['fog',{n:7,c:'165,160,175',a:.13,y:[.45,1],speed:1.3}],['bats',{n:7}],['lightning',{every:9,a:.34,c:'255,240,235',x:[.2,.9]}]],
 verne:[['shaft',{a:.1}],['snow',{n:110}],['bubbles',{n:34}]],
 olympus:[['fog',{n:9,c:'255,250,240',a:.14,y:[.35,1],speed:1.3}],['rays',{a:.08,angle:.4,ox:.4}],['birds',{n:4,y:[.12,.35]}],['lightning',{every:15,a:.12,c:'255,236,200',x:[.05,.4],bolt:.2}]],
 camelot:[['fog',{n:8,c:'245,240,222',a:.15,y:[.5,.95],speed:.8}],['rays',{a:.08,angle:.5,ox:.1}],['dust',{n:44,c:'255,236,190',vy:-3}],['birds',{n:3,y:[.12,.3]}]],
 'treasure-island':[['glints',{box:[0,.52,.65,.95],n:50}],['rays',{a:.06,angle:.55,ox:.05}],['birds',{n:6,y:[.12,.4],c:'rgba(255,250,240,.85)'}],['dust',{n:30,c:'255,225,160',vy:-3}]],
 neverland:[['flies',{n:30,c:'255,228,150',y:[.5,.95]}],['fog',{n:6,c:'200,205,230',a:.1,y:[.55,1],speed:1}],['dust',{n:36,c:'235,235,255',vy:-4}]]
};
const WAVE={lovecraft:{from:.56,amp:5},'treasure-island':{from:.6,amp:4},camelot:{from:.64,amp:3},neverland:{from:.62,amp:4}};
const TRANS=['','iris','mistH','arch','mistV','iris','mistH','arch','mistV','iris'];
const N=PLATES.length;
const stage=$('#stage'),track=$('#journey'),scenesEl=$('#scenes'),platesEl=$('#plates'),railEl=$('#rail'),lip=$('#archLip'),veilCv=$('#veil'),hint=$('#hint');
const scenes=[],plates=[];
let SW=innerWidth,SH=innerHeight,UNIT=SH*1.75;

PLATES.forEach((p,i)=>{
  const r=realm(p.realm);
  const s=document.createElement('div');s.className='scene';s.dataset.i=i;
  s.innerHTML=`<div class="a"><img alt="" decoding="async"></div><canvas aria-hidden="true"></canvas>`;
  scenesEl.appendChild(s);
  const w=WAVE[p.art];
  if(w){const wv=document.createElement('div');wv.className='wv';wv.innerHTML='<img alt="">';const wi=wv.firstChild;wi.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
    const m=`linear-gradient(180deg,transparent ${w.from*100-4}%,#000 ${w.from*100+9}%)`;wv.style.webkitMaskImage=wv.style.maskImage=m;$('.a',s).appendChild(wv)}
  scenes.push({el:s,art:$('.a',s),img:$('.a>img',s),wv:$('.wv',s),cv:$('canvas',s),loaded:false,L:null,r:i===0?1:0,wave:w,fx:FX[p.art]||[]});
  const el=document.createElement('article');el.className='plate';
  el.innerHTML=`<div class="t"><div class="num" aria-hidden="true">Plate ${p.numeral}</div><h3>${esc(r.name)}</h3><p class="hd">${esc(r.headline)}</p><p class="bd">${esc(r.body)}</p><p class="who"><b>Who walks here</b>${esc(r.npcs)}</p><button class="btn" data-sheet="${i}">What is free, and what is not</button></div>
  <div class="q"><blockquote>${esc(p.quote)}</blockquote><cite><b>${esc(p.who)}</b>${esc(p.work)}, ${esc(p.where)}. <a href="https://www.gutenberg.org/ebooks/${p.pg}" target="_blank" rel="noopener">Read the text</a></cite></div>`;
  platesEl.appendChild(el);plates.push(el);
  const li=document.createElement('li');li.innerHTML=`<button data-go="${i}" aria-label="Go to ${esc(r.name)}"><span>${esc(shortName(r))}</span><i></i></button>`;railEl.appendChild(li);
});
function shortName(r){return({oz:'Oz',miskatonic:'Miskatonic',wonderland:'Wonderland',baker_street:'Baker Street',carpathians:'Carpathians',nautilus:'Nautilus',olympus:'Olympus',camelot:'Camelot',hispaniola:'Hispaniola',neverland:'Neverland'})[r.id]||r.name}

function loadScene(i){const s=scenes[i];if(!s||s.loaded)return;s.loaded=true;const src=artSrc(PLATES[i].art);s.img.src=src;if(s.wv)s.wv.firstChild.src=src}
function sizeJourney(){
  SW=innerWidth;SH=innerHeight;UNIT=SH*1.7;
  track.style.height=((N-1)*UNIT+SH+UNIT*.85)+'px';
  scenes.forEach(s=>{const was=s.L;s.L=null;});
  const vc=fitCanvas(veilCv);veil.c=vc.c;veil.W=vc.W;veil.H=vc.H;veil.sprite=PDWFX.fogSprite('206,196,176');
  if(!veil.p)veil.p=[...Array(9)].map(()=>({x:Math.random(),y:Math.random(),s:.8+Math.random()*.9,v:(.012+Math.random()*.02)*(Math.random()<.5?1:-1)}));
}
const veil={};
function ensureFx(i){const s=scenes[i];if(!s.L&&s.fx.length){s.L=layer(s.cv,s.fx)}}
function applyReveal(i,r,type){
  const s=scenes[i].el;
  if(r>=1||i===0){s.style.webkitMaskImage=s.style.maskImage='none';s.style.clipPath='none';s.style.visibility='visible';return}
  if(r<=0){s.style.visibility='hidden';return}
  s.style.visibility='visible';const e=ease(r);
  if(type==='iris'){const R=e*Math.hypot(SW,SH)*.72,f=Math.max(SW,SH)*.16,m=`radial-gradient(circle at 50% 58%,#000 ${Math.max(0,R-f)}px,transparent ${R}px)`;s.style.webkitMaskImage=s.style.maskImage=m;s.style.clipPath='none'}
  else if(type==='mistH'||type==='mistV'){const x=lerp(-34,100,e),dir=type==='mistH'?(i%4===2?'to right':'to left'):'to top',m=`linear-gradient(${dir},#000 ${x}%,transparent ${x+34}%)`;s.style.webkitMaskImage=s.style.maskImage=m;s.style.clipPath='none'}
  else if(type==='arch'){const inset=lerp(42,0,e),top=lerp(20,0,e),rad=lerp(SW*.08,0,e);s.style.webkitMaskImage=s.style.maskImage='none';
    s.style.clipPath=`inset(${top}% ${inset}% 0 ${inset}% round ${rad}px ${rad}px 0 0)`;
    lip.style.opacity=e<.97?1:0;lip.style.left=inset+'%';lip.style.right=inset+'%';lip.style.top=top+'%';lip.style.bottom='0';lip.style.borderRadius=`${rad}px ${rad}px 0 0`}
}
const sheet=$('#sheet'),shBody=$('#shBody');
function openSheet(i){const r=realm(PLATES[i].realm);shBody.innerHTML=`<h4>${esc(r.name)}</h4><p class="hd">${esc(r.headline)}</p><p>${esc(r.body)}</p><dl><div><dt>Who walks here</dt><dd>${esc(r.npcs)}</dd></div><div><dt>Free, and why</dt><dd>${esc(r.basis)}</dd></div><div><dt>Not free, and not used</dt><dd>${esc(r.caution)}</dd></div></dl>`;sheet.hidden=false;document.body.style.overflow='hidden'}
function closeSheet(){sheet.hidden=true;document.body.style.overflow=''}
$('#shX').onclick=closeSheet;sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
platesEl.addEventListener('click',e=>{const b=e.target.closest('[data-sheet]');if(b)openSheet(+b.dataset.sheet)});
railEl.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;const i=+b.dataset.go;scrollTo({top:track.offsetTop+(i+.12)*UNIT,behavior:'smooth'})});

/* mouse parallax */
let mx=0,my=0,tmx=0,tmy=0;addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5},{passive:true});

let lastP=-9,activeNow=-1;
function updateJourney(t,dt,force){
  const top=track.getBoundingClientRect().top;
  const inView=top<SH&&top+track.offsetHeight>0;
  if(!inView&&!force){return}
  const p=clamp(-top/UNIT,0,N-1+.85+SH/UNIT);
  // preload neighbours
  const near=Math.round(p);for(let k=-0;k<=2;k++)loadScene(clamp(near+k,0,N-1));
  let trans=0,transIdx=-1;
  for(let i=0;i<N;i++){
    const s=scenes[i];
    let r=i===0?1:clamp((p-(i-.6))/.6);
    s.r=r;
    applyReveal(i,r,TRANS[i]);
    const covered=i<N-1&&scenes[i+1].r>=1;
    const act=r>0&&!covered;
    // art transforms
    const next=i<N-1?scenes[i+1].r:0;
    const par=(p-i)*-18;
    const kx=reduce?0:-mx*16,ky=reduce?0:-my*10;
    const settle=1+ (1-ease(r))*.09;
    const push=1+ease(next)*.05;
    s.art.style.transform=`translate3d(${kx}px,${ky+par}px,0) scale(${(settle*push).toFixed(4)})`;
    s.art.style.filter=next>0?`brightness(${(1-.5*ease(next)).toFixed(3)})`:'none';
    if(s.wv&&act&&!reduce){const w=s.wave;s.wv.style.transform=`translate3d(${Math.sin(t*.0009)*w.amp}px,${Math.sin(t*.0013)*w.amp*.5}px,0) scale(1.012)`}
    if(act&&!reduce){ensureFx(i);if(s.L)runLayer(s.L,dt,t)}
    else if(s.L&&!act){s.L.c.clearRect(0,0,s.L.W,s.L.H)}
    if(i>0&&r>0&&r<1){trans=Math.sin(Math.PI*r);transIdx=i}
    if(!(i>0&&TRANS[i]==='arch'&&r>0&&r<1)&&TRANS[i]==='arch')if(r<=0||r>=1)lip.style.opacity=0;
    // plate text
    const pl=plates[i];
    const tin=i===0?clamp((p+.0)/.01):clamp((p-(i-.12))/.3);
    const tout=i===N-1?0:clamp((p-(i+.58))/.3);
    const a=Math.min(ease(tin),1-ease(tout));
    pl.style.opacity=a.toFixed(3);pl.style.transform=`translate3d(0,${((1-a)*(tout>0?-26:30)).toFixed(1)}px,0)`;
    pl.classList.toggle('on',a>.6);
    pl.style.visibility=a<=.001?'hidden':'visible';
  }
  // rail
  const cur=clamp(Math.round(p-.15),0,N-1);
  if(cur!==activeNow){activeNow=cur;$$('button',railEl).forEach((b,i)=>b.classList.toggle('on',i===cur))}
  hint.style.opacity=p<.12?1:0;
  // veil of weather over transitions
  if(veil.c&&!reduce){const c=veil.c;c.clearRect(0,0,veil.W,veil.H);if(trans>.01){for(const q of veil.p){q.x+=q.v*dt;if(q.x>1.3)q.x=-.4;if(q.x<-.5)q.x=1.3;const w=veil.W*q.s*1.1;c.globalAlpha=trans*.5;c.drawImage(veil.sprite,q.x*veil.W-w*.2,q.y*veil.H-w*.25,w,w*.5)}c.globalAlpha=1}}
}

/* ---------- map ---------- */
const MW=1200,MH=720;
const LAND=[
 ['oz',170,205,0,'#9fba7c'],['wonderland',335,120,0,'#bc95ab'],['baker_street',505,150,0,'#a8a08c'],['miskatonic',695,120,0,'#6f8878'],
 ['carpathians',905,175,0,'#8d6c6c'],['nautilus',1050,330,0,'#6f98a8'],['hispaniola',960,525,0,'#7fa4aa'],['neverland',785,610,0,'#82a88e'],
 ['olympus',565,615,0,'#cdb67c'],['camelot',365,595,0,'#92a96f'],['seeonee',165,505,0,'#8fa461'],['barsoom',105,350,0,'#c58c66'],
 ['wells',315,365,0,'#ab9f75'],['nights',810,380,0,'#caa35f'],['river_heights',570,455,28,'#c8ad87'],['flyleaf',600,300,0,'#e6dbbd']
];
const mapCv=$('#mapCv'),mapHi=$('#mapHi'),labelsEl=$('#mapLabels'),card=$('#mapCard');
let idmap=null,cent=[],mapReady=false,hoverId=-1,selId=15;
function vnoise(x,y,s){ // value noise via sin hash
  const h=(a,b)=>{const v=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
  const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v);
}
function fbm(x,y,s){return vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+3)*.3+vnoise(x*4.3,y*4.3,s+7)*.15}
function hex(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function drawMap(){
  const ctx=mapCv.getContext('2d'),img=ctx.createImageData(MW,MH),d=img.data;
  idmap=new Uint8Array(MW*MH);
  const cols=LAND.map(l=>hex(l[4]));
  const sx=new Float32Array(16),sy=new Float32Array(16),sw=new Float32Array(16);LAND.forEach((l,i)=>{sx[i]=l[1];sy[i]=l[2];sw[i]=l[3]});
  const acc=LAND.map(()=>[0,0,0]);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const wx=x+(fbm(x/90,y/90,1)-.5)*70,wy=y+(fbm(x/90,y/90,2)-.5)*70;
    const dx=(x-600)/585,dy=(y-365)/345,coast=dx*dx+dy*dy+(fbm(x/70,y/70,9)-.5)*.5;
    const o=(y*MW+x)*4;
    if(coast>1){idmap[y*MW+x]=255;continue}
    let best=0,bd=1e9;
    for(let k=0;k<16;k++){const ddx=wx-sx[k],ddy=wy-sy[k],dd=Math.sqrt(ddx*ddx+ddy*ddy)+sw[k]*0-sw[k]*-1.0*0+ (k===14?40:0)-(k===15?10:0);if(dd<bd){bd=dd;best=k}}
    idmap[y*MW+x]=best;acc[best][0]+=x;acc[best][1]+=y;acc[best][2]++;
  }
  cent=acc.map(a=>[a[0]/Math.max(1,a[2]),a[1]/Math.max(1,a[2])]);
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    const id=idmap[y*MW+x],o=(y*MW+x)*4;
    const paper=.9+fbm(x/3,y/3,5)*.2+(fbm(x/30,y/30,11)-.5)*.14;
    if(id===255){const w=Math.sin((y+Math.sin(x/40)*6)/7)*.5+.5;const b=.9+(fbm(x/60,y/60,4)-.5)*.14;d[o]=(206+w*6)*b*paper;d[o+1]=(206+w*6)*b*paper;d[o+2]=(176+w*4)*b*paper;d[o+3]=255;continue}
    const c=cols[id];
    // shade toward edges of region (cheap: use noise-based mottling)
    const m=.86+fbm(x/22,y/22,id+20)*.28;
    d[o]=c[0]*m*paper;d[o+1]=c[1]*m*paper;d[o+2]=c[2]*m*paper;d[o+3]=255;
  }
  // borders and coast
  const bord=[];
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){
    const id=idmap[y*MW+x],r=idmap[y*MW+x+1],b=idmap[(y+1)*MW+x];
    const coastE=(id===255)!==(r===255)||(id===255)!==(b===255);
    const seam=!coastE&&id!==255&&(id!==r||id!==b);
    const o=(y*MW+x)*4;
    if(coastE){d[o]=58;d[o+1]=44;d[o+2]=24;d[o+3]=255;d[o-4]=58;d[o-3]=44;d[o-2]=24}
    else if(seam){bord.push(x,y);if(((x>>1)+(y>>1))%6<3){d[o]=64;d[o+1]=46;d[o+2]=22}}
  }
  ctx.putImageData(img,0,0);
  // cross stitches along seams
  const grid=new Map();ctx.strokeStyle='rgba(58,40,18,.8)';ctx.lineWidth=1.6;ctx.lineCap='round';
  for(let i=0;i<bord.length;i+=2){const x=bord[i],y=bord[i+1],gx=(x/15)|0,gy=(y/15)|0;let ok=true;
    for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1;b++){const q=grid.get((gx+a)+','+(gy+b));if(q&&Math.hypot(q[0]-x,q[1]-y)<15){ok=false;break}}
    if(!ok)continue;grid.set(gx+','+gy,[x,y]);ctx.beginPath();ctx.moveTo(x-4,y-4);ctx.lineTo(x+4,y+4);ctx.moveTo(x+4,y-4);ctx.lineTo(x-4,y+4);ctx.stroke()}
  // compass rose
  const cx=1090,cy=640;ctx.save();ctx.translate(cx,cy);ctx.strokeStyle='rgba(50,36,16,.85)';ctx.fillStyle='rgba(50,36,16,.85)';ctx.lineWidth=1.2;
  for(let k=0;k<8;k++){ctx.save();ctx.rotate(k*Math.PI/4);const L=k%2?24:44;ctx.beginPath();ctx.moveTo(0,-L);ctx.lineTo(6,-6);ctx.lineTo(0,0);ctx.lineTo(-6,-6);ctx.closePath();k%2?ctx.stroke():ctx.fill();ctx.restore()}
  ctx.beginPath();ctx.arc(0,0,52,0,Math.PI*2);ctx.stroke();ctx.font='600 14px Cinzel,serif';ctx.textAlign='center';ctx.fillText('N',0,-60);ctx.restore();
  // labels
  labelsEl.innerHTML=LAND.map((l,i)=>{const r=l[0]==='flyleaf'?{id:'flyleaf',name:'The Flyleaf'}:realm(l[0]);const nm=l[0]==='flyleaf'?'The Flyleaf':MAPNAME[l[0]];return`<div class="lab${i>=14?' hub':''}" style="left:${cent[i][0]/MW*100}%;top:${cent[i][1]/MH*100}%">${nm}</div>`}).join('');
  mapReady=true;showCard(15);drawHi();
}
const MAPNAME={oz:'Oz',miskatonic:'Miskatonic Shore',wonderland:'Wonderland',baker_street:'Baker Street',carpathians:'Carpathian March',nautilus:'Nautilus Reach',wells:'Latter Day of Science',olympus:'Olympus',barsoom:'Barsoom',nights:'Thousand and One Nights',neverland:'Neverland',seeonee:'Seeonee',camelot:'Camelot',hispaniola:'The Hispaniola’s Sea',river_heights:'River Heights'};
function drawHi(){
  const c=mapHi.getContext('2d'),img=c.createImageData(MW,MH),d=img.data;
  const mark=(id,a,edge)=>{for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(idmap[i]!==id)continue;const o=i*4;
    const isEdge=idmap[i+1]!==id||idmap[i-1]!==id||idmap[i+MW]!==id||idmap[i-MW]!==id;
    if(isEdge&&edge){d[o]=40;d[o+1]=26;d[o+2]=10;d[o+3]=235}else if(d[o+3]<a*255){d[o]=255;d[o+1]=247;d[o+2]=222;d[o+3]=a*255}}};
  if(hoverId>=0&&hoverId!==selId&&hoverId!==255)mark(hoverId,.2,false);
  if(selId>=0)mark(selId,.3,true);
  c.putImageData(img,0,0);
}
function showCard(i){
  const id=LAND[i][0];
  if(id==='flyleaf'){const s=sec('flyleaf');card.innerHTML=`<h3>${esc(s.headline)}</h3><p class="hd">The margin that learned to hold weight</p><p>${esc(s.body)}</p><p class="tap">Touch any land on the atlas.</p>`;return}
  const r=realm(id);card.innerHTML=`<h3>${esc(r.name)}</h3><p class="hd">${esc(r.headline)}</p><p>${esc(r.body)}</p><dl><dt>Who walks here</dt><dd>${esc(r.npcs)}</dd><dt>Free, and why</dt><dd>${esc(r.basis)}</dd><dt>Not free, and not used</dt><dd>${esc(r.caution)}</dd></dl>`;
}
function mapIdAt(e){const r=mapCv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*MW),y=Math.floor((e.clientY-r.top)/r.height*MH);if(x<0||y<0||x>=MW||y>=MH)return 255;return idmap[y*MW+x]}
$('#map').addEventListener('pointermove',e=>{if(!mapReady)return;const id=mapIdAt(e);if(id!==hoverId){hoverId=id;drawHi()}});
$('#map').addEventListener('pointerleave',()=>{hoverId=-1;if(mapReady)drawHi()});
$('#map').addEventListener('click',e=>{if(!mapReady)return;const id=mapIdAt(e);if(id!==255){selId=id;showCard(id);drawHi()}});
const mapIo=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!mapReady){setTimeout(drawMap,30);mapIo.disconnect()}},{rootMargin:'400px'});mapIo.observe($('#map'));

/* ---------- cast speaker ---------- */
const SAY=[
 ['The Cheshire Cat','“We’re all mad here.”','Lewis Carroll, Alice’s Adventures in Wonderland, chapter VI, “Pig and Pepper”'],
 ['The Hatter','“Why is a raven like a writing-desk?”','Lewis Carroll, Alice’s Adventures in Wonderland, chapter VII, “A Mad Tea-Party”'],
 ['Sherlock Holmes','“You see, but you do not observe.”','Arthur Conan Doyle, “A Scandal in Bohemia,” The Adventures of Sherlock Holmes'],
 ['Count Dracula','“I am Dracula; and I bid you welcome, Mr. Harker, to my house.”','Bram Stoker, Dracula, chapter II'],
 ['Captain Nemo','“The sea is everything.”','Jules Verne, Twenty Thousand Leagues under the Sea, part I, chapter X'],
 ['Peter','“Second to the right, and then straight on till morning.”','J. M. Barrie, Peter and Wendy, chapter III']
];
let sayI=0,sayTimer=null,sayVis=false,typed=0;
const spWho=$('#spWho'),spLine=$('#spLine'),spSrc=$('#spSrc'),spTabs=$('#spTabs');
spTabs.innerHTML=SAY.map((s,i)=>`<button role="tab" data-i="${i}">${esc(s[0])}</button>`).join('');
function say(i){clearTimeout(sayTimer);sayI=i;const [w,l,s]=SAY[i];spWho.textContent=w;spSrc.textContent=s;$$('button',spTabs).forEach((b,k)=>b.classList.toggle('on',k===i));
  if(reduce){spLine.textContent=l;return}typed=0;spLine.textContent='';(function step(){typed++;spLine.textContent=l.slice(0,typed);if(typed<l.length)sayTimer=setTimeout(step,34+Math.random()*30);else sayTimer=setTimeout(()=>say((sayI+1)%SAY.length),5200)})()}
spTabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)say(+b.dataset.i)});
new IntersectionObserver(es=>{if(es[0].isIntersecting&&!sayVis){sayVis=true;say(0)}}).observe($('#speaker'));

/* ---------- curator console ---------- */
const CON=[
 ['you','I want a lighthouse on a seam, where the lamp keeps Neverland’s time.'],
 ['cur','A lighthouse is plain masonry; it belongs to nobody. Neverland’s clock is another matter. Barrie gave it to a crocodile, so I can set your lamp ticking on that rule and cite the passage when you want it. Which seam should it stand on?','Sources: Barrie, Peter and Wendy, 1911.'],
 ['you','Between the Hispaniola’s coast and the Miskatonic Shore.'],
 ['cur','Two weathers meet there: a schooner’s sea, and a sea that will not keep its geometry. I have kept the keeper’s tools to what Stevenson and Lovecraft actually describe, and left out any later franchise look. Shall I place the lamp, and write the plaque with its source?','Sources: Stevenson, 1883; Lovecraft, 1928. Nothing here is a protected design.']
];
const con=$('#console');let conVis=false;
function runCon(){con.innerHTML='';let i=0;(function next(){if(i>=CON.length){setTimeout(()=>{if(conVis)runCon()},9000);return}
  const [k,t,sm]=CON[i++];const d=document.createElement('div');d.className='t '+k;const sp=document.createElement('span');d.appendChild(sp);con.appendChild(d);
  if(reduce){sp.textContent=t;if(sm){const s=document.createElement('small');s.textContent=sm;d.appendChild(s)}return next()}
  d.classList.add('caret');let n=0;(function ty(){n+=k==='you'?2:3;sp.textContent=t.slice(0,n);if(n<t.length)setTimeout(ty,24);else{d.classList.remove('caret');if(sm){const s=document.createElement('small');s.textContent=sm;d.appendChild(s)}setTimeout(next,k==='you'?900:1400)}})()})()}
new IntersectionObserver(es=>{if(es[0].isIntersecting&&!conVis){conVis=true;runCon()}}).observe(con);

/* ---------- unlock clock ---------- */
const target=new Date(2027,0,1,0,0,0).getTime();
function tick(){let ms=Math.max(0,target-Date.now());const s=Math.floor(ms/1000),dd=Math.floor(s/86400),hh=Math.floor(s%86400/3600),mm=Math.floor(s%3600/60),ss=s%60;
  $('#cD').textContent=dd;$('#cH').textContent=String(hh).padStart(2,'0');$('#cM').textContent=String(mm).padStart(2,'0');$('#cS').textContent=String(ss).padStart(2,'0')}
tick();setInterval(tick,1000);
$('#clockNote').textContent='Counting to midnight, 1 January 2027, on your own clock.';

/* ---------- unlock fx + roadmap thread + idea parallax ---------- */
let unlockL=null;function buildUnlock(){unlockL=layer($('#unlockFx'),[['embers',{n:34,vy:-10,vx:4}],['fog',{n:4,c:'210,195,165',a:.06,y:[.6,1]}]])}
const ideaImg=$('#ideaImg'),phases=$('#phases'),unlockEl=$('#unlock');

/* ---------- main loop ---------- */
function layoutAll(){grainSize();sizeJourney();buildHero();buildUnlock();scenes.forEach(s=>{if(s.loaded){const src=artSrc(PLATES[scenes.indexOf(s)].art);s.img.src=src;if(s.wv)s.wv.firstChild.src=src}});ideaImg.src=artSrc('hero-stitched-world');
  updateJourney(performance.now(),0,true)}
let last=performance.now(),gAcc=0,rzT=null;
addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(layoutAll,200)});
function vis(el){const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
  const sy=scrollY;bar.classList.toggle('solid',sy>40);
  if(!reduce){
    gAcc+=dt;if(gAcc>.085){gAcc=0;grainFrame()}
    if(vis(heroEl)&&heroL){runLayer(heroL,dt,now);heroArt.style.transform=`translate3d(${-mx*18}px,${-my*10+sy*.18}px,0)`}
    if(vis(unlockEl)&&unlockL)runLayer(unlockL,dt,now);
  }
  if(vis($('.idea')))ideaImg.style.transform=`translate3d(0,${(($('.idea').getBoundingClientRect().top)*-.08).toFixed(1)}px,0)`;
  updateJourney(now,dt,false);
  const pr=phases.getBoundingClientRect();phases.style.setProperty('--p',clamp((innerHeight*.75-pr.top)/pr.height).toFixed(3));
  requestAnimationFrame(frame);
}
sizeJourney();buildHero();buildUnlock();loadScene(0);loadScene(1);updateJourney(performance.now(),0,true);
if(reduce){$$('[data-r]').forEach(e=>e.classList.add('in'))}
requestAnimationFrame(frame);
window.__pdw={scrollToPlate:i=>scrollTo(0,track.offsetTop+(i+.35)*UNIT),UNIT:()=>UNIT,track};
})();
