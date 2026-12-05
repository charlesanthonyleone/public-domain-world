/* r12: the ink flood between pages and worlds, hand-made title hands, words that print
   themselves, the manifesto's moving map, and hover life everywhere. Needs cinema.js. */
(function(){'use strict';
const C=window.PDWC;if(!C)return;
const D=document,html=D.documentElement,BASE=html.dataset.base||'',PAGE=html.dataset.page,reduce=C.reduce,MOBILE=C.MOBILE;
const $=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),now=()=>performance.now();
const eio=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const PAGEHAND={home:'quill',worlds:'gold',people:'press',atlas:'illum',journeys:'tide',forge:'burin',unlock:'fairy',ledger:'quill'};

/* ---------------- title hands ---------------- */
function vine(){return '<svg class="vine" viewBox="0 0 100 90" aria-hidden="true"><path d="M8 84 C4 60 14 40 6 22 C2 12 12 4 22 8 C30 11 28 22 20 22 C14 22 14 15 19 14 M8 60 C22 58 30 66 28 76 M10 40 C26 34 36 42 34 52 M6 22 C20 14 40 10 58 6 C72 3 86 6 94 14 M94 14 C98 22 92 30 84 28" fill="none"/><g class="lv"><ellipse cx="28" cy="76" rx="5" ry="2.6" transform="rotate(-30 28 76)"/><ellipse cx="34" cy="52" rx="5" ry="2.6" transform="rotate(-40 34 52)"/><ellipse cx="58" cy="6" rx="5" ry="2.4" transform="rotate(-10 58 6)"/><ellipse cx="84" cy="28" rx="4.6" ry="2.4" transform="rotate(20 84 28)"/><circle cx="19" cy="14" r="2"/></g></svg>'}
function hand(el,h){if(!el||!h)return;if(C.draw&&C.draw(el,h,cssHand))return;cssHand(el,h)}
function cssHand(el,h){if(!el||!h)return;C.split(el);if(!el.dataset.split)return;
  el.classList.remove(...[...el.classList].filter(c=>c.startsWith('hand')));el.classList.add('hand','hand-'+h);
  if(h==='illum'){el.classList.add('hand-pen');const f=$('.ch',el);if(f&&!f.classList.contains('cap')){f.classList.add('cap');f.insertAdjacentHTML('beforeend',vine())}}
  if(h==='pen'||h==='illum'){if(!$('.blot',el)){const ws=$$('.w',el),lw=ws[ws.length-1];if(lw&&!/[.,;:!?]$/.test(lw.textContent))lw.insertAdjacentHTML('beforeend','<span class="blot" aria-hidden="true"></span>')}}}
C.hand=hand;

/* ---------------- words that print themselves (ink wicking into paper) ---------------- */
function inkLines(el){if(!el||el.dataset.ln||!el.textContent.trim())return;el.dataset.ln=1;
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){if(!c.textContent.trim())return;const f=D.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(D.createTextNode(w));return}const s=D.createElement('span');s.className='wk';s.textContent=w;f.appendChild(s)});c.replaceWith(f)}
    else if(c.nodeType===1&&!/^(BR|SVG|IMG|BUTTON)$/i.test(c.nodeName)){if(c.matches('a,b,em,i,strong,abbr,cite,span:not(.wk)')&&c.children.length===0&&c.textContent.length<40){c.classList.add('wk')}else walk(c)}})};
  walk(el);const ws=$$('.wk',el);if(!ws.length)return;
  // lines by their top edge; each word is delayed by its line and how far along it sits
  let line=-1,top=-1e9,x0=0,W=Math.max(1,el.getBoundingClientRect().width);const bx=el.getBoundingClientRect().left;
  ws.forEach(w=>{const r=w.getBoundingClientRect();if(Math.abs(r.top-top)>4){line++;top=r.top}w.style.setProperty('--d',(line*.16+((r.left-bx)/W)*.55).toFixed(3)+'s')});
  el.classList.add('wick')}
C.inkLines=inkLines;

/* ---------------- the flood ---------------- */
const FS=`precision mediump float;varying vec2 v;uniform vec4 uA,uB;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 uv=v;float ca=uA.z,t=uA.w,s=uB.z;vec2 A=vec2(ca,1.);float X=uv.x*ca;
 // viscous front: a few slow lobes, no cloud
 float lob=.055*sin(X*4.3+s)+.035*sin(X*9.7+s*1.9+t*.35)+.06*(n(vec2(X*2.2,s))-.5)+.018*sin(X*23.+s*3.)+.03*(n(vec2(X*13.,uv.y*3.+s))-.5);
 float base=uB.w>.5?(1.-uv.y):length((uv-uB.xy)*A)/max(ca,1.);
 float e=uA.x*1.32-.12+lob-base;
 // paper grain: long vertical fibres the ink wicks up
 float f1=n(vec2(X*58.+s,uv.y*2.6)),f2=n(vec2(X*150.+s*2.,uv.y*5.5)),f3=n(vec2(X*9.+s,uv.y*1.4));
 float reach=pow(f1,2.6)*.13+pow(f2,4.)*.1+pow(f3,2.)*.04;
 float ou=max(-e,0.);
 float tend=(1.-smoothstep(0.,reach+.001,ou))*step(e,0.)*smoothstep(.0,.05,reach);
 float body=smoothstep(-.0015,.0015,e);
 float halo=(1.-smoothstep(0.,.03+f1*.04,ou))*step(e,0.);
 float rim=smoothstep(0.,.003,e)*(1.-smoothstep(.003,.016,e));
 float hl=smoothstep(.016,.02,e)*(1.-smoothstep(.02,.03,e));
 // hairline feeder veins just ahead of the front
 float vn=1.-smoothstep(0.,.03,abs(n(vec2(X*5.,uv.y*16.)+s)-.5));vn*=step(e,0.)*(1.-smoothstep(0.,.11,ou))*smoothstep(.55,.9,f3+.3);
 // spatters thrown ahead of the pool
 vec2 cg=uv*A*16.;vec2 ci=floor(cg);float hs=h(ci+s);vec2 cp=vec2(h(ci+s+1.3),h(ci+s+2.7));float sp=step(.955,hs)*(1.-smoothstep(.06,.12+hs*.08,length(fract(cg)-cp)))*step(e,0.)*(1.-smoothstep(.05,.2,ou));
 // drying: lifts from the centre, a tide line forms where it dries, a faint stain stays in the fibres
 // it dries from several wandering spots, not one centre, with a warped, fibre-led edge: no symmetry to read as a shape
 vec2 w1=vec2(n(uv*A*2.1+s*.7),n(uv*A*2.1+s*1.3+5.))-.5;vec2 up=uv+w1*.34;
 vec2 c1=vec2(.2+.6*h(vec2(s,1.)),.2+.6*h(vec2(s,2.))),c2=vec2(.2+.6*h(vec2(s,3.)),.2+.6*h(vec2(s,4.))),c3=vec2(.2+.6*h(vec2(s,5.)),.2+.6*h(vec2(s,6.)));
 float d1=length((up-c1)*A),d2=length((up-c2)*A)*1.12,d3=length((up-c3)*A)*1.3;
 float dc=min(d1,min(d2,d3))/max(ca,1.)*.82,lob2=.11*(n(up*A*4.+s)-.5)+.05*(n(uv*A*11.+s*2.)-.5)+.07*(f1-.5)+.04*(f3-.5);
 float rec=min(uA.y,1.),dry=rec*1.95-.18-dc+lob2;float dried=smoothstep(0.,.03+.03*f2,dry);
 float tide=smoothstep(-.035,0.,dry)*(1.-smoothstep(0.,.016,dry))*(.6+.4*f1);
 float wet=max(max(body,tend*.85),max(halo*.42,max(vn*.6,sp)));
 float a=wet*(1.-dried);
 float stain=dried*body*(.06+.07*f1+.05*f2)+dried*body*smoothstep(.75,1.,n(uv*A*6.+s))*.05;
 float fade=1.-clamp(uA.y-1.,0.,1.);
 a=max(a,stain*fade)+tide*.55*body*(1.-step(1.,uA.y)*0.);
 a=min(a,1.);
 vec3 ink=vec3(.022,.017,.012)+vec3(.05,.035,.02)*smoothstep(.4,.9,n(uv*A*90.+s))*.5;
 ink+=vec3(.16,.13,.1)*.05*smoothstep(.0,.5,1.-abs(uv.y-.4-.08*sin(t*.4+X*2.))*6.);
 vec3 col=ink;
 col=mix(col,vec3(.012,.009,.006),rim);
 col+=vec3(.28,.24,.19)*hl*.6*(1.-dried);
 col=mix(col,vec3(.13,.09,.055),clamp(halo*(1.-body)*1.2,0.,1.));
 col=mix(col,vec3(.07,.05,.03),tend*(1.-body)*.6);
 col=mix(col,vec3(.16,.11,.06),dried);
 col=mix(col,vec3(.09,.06,.035),tide);
 gl_FragColor=vec4(col*a,a);}`;
const F={el:null,cv:null,gl:null,u:null,st:'idle',x:0,y:0,t0:0,hold:800,seed:0,mode:1,o:[.5,1],cb:null,keep:false,key:null,last:0};
function mount(){if(F.el)return true;const el=D.createElement('div');el.className='flood';el.setAttribute('aria-hidden','true');
  el.innerHTML='<canvas></canvas><div class="flood-t"><p class="ft-k"></p><h2 class="ft-h"></h2></div>';D.body.appendChild(el);F.el=el;F.cv=$('canvas',el);
  try{const gl=F.cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,depth:false,stencil:false});if(!gl)throw 0;
    const mk=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s};
    const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
    F.gl=gl;F.u={A:gl.getUniformLocation(pr,'uA'),B:gl.getUniformLocation(pr,'uB')}}catch(e){console.warn('pdw flood',e);F.gl=null;const c2=D.createElement('canvas');F.cv.replaceWith(c2);F.cv=c2;F.x2=F.cv.getContext('2d')}
  size();addEventListener('resize',size);return true}
function size(){if(!F.cv)return;const s=MOBILE?.5:.6;F.cv.width=Math.ceil(innerWidth*s);F.cv.height=Math.ceil(innerHeight*s);if(F.gl)F.gl.viewport(0,0,F.cv.width,F.cv.height)}
function draw(rise,rec,tn){const W=F.cv.width,H=F.cv.height;
  if(F.gl){const gl=F.gl;gl.uniform4f(F.u.A,rise,rec,W/H,tn/1000);gl.uniform4f(F.u.B,F.o[0],F.o[1],F.seed,F.mode);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);return}
  const x=F.x2;x.clearRect(0,0,W,H);x.fillStyle='#0d0a08';const a=rec>1?0:1-eio(rec);x.globalAlpha=a;x.beginPath();const y0=H*(1-rise*1.25);x.moveTo(0,H);
  for(let i=0;i<=40;i++){const px=i/40*W;x.lineTo(px,y0+Math.sin(i*1.7+F.seed)*H*.04+Math.sin(i*.6+F.seed*2)*H*.06)}x.lineTo(W,H);x.fill();x.globalAlpha=1}
function setTitle(t,k,h){const H=$('.ft-h',F.el),K=$('.ft-k',F.el);if(H.dataset.t===t)return;H.dataset.t=t;
  H.removeAttribute('data-split');delete H.dataset.dh;H.removeAttribute('aria-label');H.className='ft-h';H.textContent=t||'';K.textContent=k||'';
  if(t){hand(H,h||'pen');void H.offsetWidth;H.classList.add('lit')}F.el.classList.toggle('has-t',!!t)}
function flood(o){if(reduce){o.onCover&&o.onCover();return}mount();C.drawPreload&&o.hand&&C.drawPreload(o.hand);
  const tn=now();F.cb=o.onCover||null;F.keep=!!o.keep;F.hold=o.hold||(o.keep?820:640);
  if(F.st==='idle'||F.st==='rec'||F.st==='stain'){const running=F.st!=='idle';
    if(F.st==='stain')F.st='idle';F.el.classList.remove('rec');if(F.st==='rec'){F.st='rise';F.t0=tn-(1-F.rec)*560}else{F.st='rise';F.t0=tn;F.seed=Math.random()*50;F.mode=o.mode==null?1:o.mode;F.o=o.from||[.5,1]}
    setTitle('', '', '');F.title=[o.title,o.kicker,o.hand];F.el.classList.add('on');C.sfx('flood');if(!running)requestAnimationFrame(tick)}
  else{F.title=[o.title,o.kicker,o.hand];if(F.st==='hold'){setTitle(o.title,o.kicker,o.hand);F.t1=tn;F.cb&&F.cb()}}}
function tick(tn){const k=clamp((tn-F.t0)/560);
  if(F.st==='rise'){draw(eio(k),0,tn);if(k>=1){F.st='hold';F.t1=tn;const T=F.title||[];setTitle(T[0],T[1],T[2]);F.cb&&F.cb();if(F.keep){F.el.classList.add('kept');return}}}
  else if(F.st==='hold'){draw(1,0,tn);if(tn-F.t1>F.hold){F.st='rec';F.t2=tn;F.el.classList.add('rec');C.sfx('recede')}}
  else if(F.st==='rec'){F.rec=clamp((tn-F.t2)/1000);draw(1,eio(F.rec),tn);if(F.rec>=1){F.st='stain';F.t3=tn;F.el.classList.remove('rec','has-t');setTitle('','','')}}
  else if(F.st==='stain'){const k2=clamp((tn-F.t3)/1600);draw(1,1+k2,tn);if(k2>=1){F.st='idle';F.el.classList.remove('on');draw(0,0,tn);return}}
  requestAnimationFrame(tick)}
function arrive(t,k,h){mount();F.st='hold';F.t1=now()+260;F.hold=820;F.seed=Math.random()*50;F.mode=1;F.title=[t,k,h];F.el.classList.add('on');draw(1,0,now());
  setTimeout(()=>{setTitle(t,k,h);html.classList.remove('pdw-inkin')},30);requestAnimationFrame(tick)}
C.flood=flood;C.fst=()=>F.st;C._fs=v=>{F.seed=v};C._fd=(r,c,tn,t)=>{mount();F.el.classList.add('on');if(t){setTitle(t[0],t[1],t[2])}draw(r,c,tn||0)};

/* page to page: the flood rises from where you touched, prints where you are going, then the new page drains out of it */
D.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a)return;
  const url=new URL(a.getAttribute('href'),location.href);if(url.origin!==location.origin||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
  if(url.pathname===location.pathname&&(url.hash||url.search===location.search))return;e.preventDefault();
  const label=(a.querySelector('b,.d-t')||a).textContent.replace(/[→←]/g,'').replace(/\s+/g,' ').trim().slice(0,48);
  const seg=url.pathname.replace(/\/$/,'').split('/').pop()||'home';const go=()=>{try{sessionStorage.setItem('pdw-ink',JSON.stringify({p:seg}))}catch(x){}location.href=url.href};
  if(reduce){go();return}
  const X=e.clientX||innerWidth/2,Y=e.clientY||innerHeight/2;let gone=false;const g=()=>{if(!gone){gone=true;go()}};
  flood({mode:0,from:[X/innerWidth,Y/innerHeight],title:label,kicker:'',hand:PAGEHAND[seg]||'pen',keep:true,onCover:()=>setTimeout(g,420)});setTimeout(g,1800)});
addEventListener('pageshow',e=>{if(e.persisted&&F.el){F.st='idle';F.el.classList.remove('on','kept','rec','has-t');draw(0,0,now())}});

/* ---------------- the manifesto: a map that breathes, paper on the wind, ink running in rivers ---------------- */
function rivers(cv){const x=cv.getContext('2d');let W=0,H=0;const R=Math.random;
  const fit=()=>{const r=cv.getBoundingClientRect();W=cv.width=Math.max(2,Math.round(r.width*.6));H=cv.height=Math.max(2,Math.round(r.height*.6))};fit();addEventListener('resize',fit);
  const heads=[...Array(MOBILE?4:7)].map(()=>mk());function mk(){return{x:R()*W,y:R()*H,a:R()*6.28,w:1+R()*2.6,life:4+R()*8,s:12+R()*20}}
  let vis=false;new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(cv);let last=now();
  (function f(tn){requestAnimationFrame(f);const dt=Math.min(.05,(tn-last)/1000);last=tn;if(!vis)return;
    x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.012)';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
    for(const h of heads){const ox=h.x,oy=h.y;h.a+=(Math.sin(tn*.0007+h.x*.01)+Math.cos(h.y*.013+tn*.0005))*dt*1.4;h.x+=Math.cos(h.a)*h.s*dt;h.y+=Math.sin(h.a)*h.s*dt;h.life-=dt;
      const w=h.w*(.6+.4*Math.sin(tn*.002+h.s));x.strokeStyle='rgba(18,12,7,.55)';x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(ox,oy);x.lineTo(h.x,h.y);x.stroke();
      if(R()<.02){x.fillStyle='rgba(18,12,7,.35)';x.beginPath();x.arc(h.x,h.y,w*1.8,0,7);x.fill()}
      if(h.life<0||h.x<-20||h.y<-20||h.x>W+20||h.y>H+20)Object.assign(h,mk())}})(now())}
function idea(){const sec=$('section.idea');if(!sec)return;const bg=$('.idea-bg',sec);if(!bg)return;const img=$('img',bg),txt=$('.idea-text',sec);
  // one viewport tall and pinned, so the living map costs a screen, not the whole section
  const stk=D.createElement('div');stk.className='stk';[...bg.children].forEach(c=>stk.appendChild(c));bg.appendChild(stk);
  if(img&&C.Live)new C.Live(img,{kind:'band',key:'atlas-base',host:stk,scrim:txt?()=>[{el:txt,a:.55}]:null});
  const rv=$('canvas.rivers',bg);if(rv&&!reduce)rivers(rv)}

/* ---------------- hover life: plates tilt, ink blooms under the cursor ---------------- */
function tiltOn(sel){D.addEventListener('pointermove',e=>{const el=e.target.closest(sel);if(!el)return;const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty('--mx',(x*100).toFixed(1)+'%');el.style.setProperty('--my',(y*100).toFixed(1)+'%');el.style.setProperty('--ax',(y-.5).toFixed(3));el.style.setProperty('--ay',(.5-x).toFixed(3));el.classList.add('tilt-on');
  if(!el.__tl){el.__tl=1;el.addEventListener('pointerleave',()=>{el.classList.remove('tilt-on')})}},{passive:true})}

/* ---------------- slower text layer: words hang a little behind the art ---------------- */
function drift(){const els=$$('main section:not(.hero):not(.band) > .wrap, main .seams-grid, main .cast-text, main .fs-copy').filter(el=>!el.closest('.journey'));if(!els.length)return;
  let tk=false;const run=()=>{tk=false;const vh=innerHeight;for(const el of els){const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)continue;const c=(r.top+r.height/2-vh/2)/vh;el.style.translate=`0 ${(c*(MOBILE?14:26)).toFixed(1)}px`}};
  addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(run)}},{passive:true});run()}

/* ---------------- boot ---------------- */
function boot(){
  const ink=window.__pdwInk;
  if(reduce){html.classList.remove('pdw-inkin');return}
  // hands on every title
  $$('.band').forEach(b=>{const h=$('.band-h',b);if(h)hand(h,C.HAND[b.dataset.band]||PAGEHAND[PAGE])});
  const hl=$('.hero .hl');if(hl)hand(hl,'quill');
  $$('#plates .plate').forEach(pl=>{const k=(pl.className.match(/plate-([a-z-]+)/)||[])[1];hand($('h2',pl),C.HAND[k]||'pen');['.hd','.bd','.who','blockquote','cite'].forEach(s=>inkLines($(s,pl)))});
  const ph=PAGEHAND[PAGE]||'pen';
  const heads=$$('main h2.big, main .d-h, main .book-h, main .room-t h3, main .seams h2, main .cast h2');heads.forEach(h=>hand(h,ph));
  const prose=$$('main .lede, main .fs-copy p, main .seams-text p, main .cast-text > p, main .sc-t, main .map-note, main .honest, main .clock-note, main .band-lede, main .idea-text p:not(.kicker), main .hero-body, main .curator-line, main .room-t p, main .after p, main .leaf-cap').filter(el=>!el.closest('.plate,.tome,.flood'));
  prose.forEach(inkLines);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const el=e.target;el.classList.add(el.classList.contains('split')?'lit':'inked');io.unobserve(el)}}),{threshold:.25,rootMargin:'0px 0px -8% 0px'});
  heads.forEach(h=>h.dataset.split&&io.observe(h));prose.forEach(p=>p.classList.contains('wick')&&!p.closest('.hero')&&io.observe(p));
  const hb=$('.hero-body');if(hb){const go=()=>hb.classList.add('inked');if(html.classList.contains('pdw-intro')){const mo=new MutationObserver(()=>{if(html.classList.contains('pdw-intro-done')){mo.disconnect();setTimeout(go,300)}});mo.observe(html,{attributes:true,attributeFilter:['class']})}else setTimeout(go,900)}
  idea();drift();
  if(!matchMedia('(pointer: coarse)').matches)tiltOn('.door-list a, .room, .tp, .rows > *, .routes > *, .hn, .fs-art, .seam-fig, .idea-fig, .strip, .cast-grid > *, .opens > *, .leaf-wrap, .phases > *');
  // arriving through the flood
  if(ink&&html.classList.contains('pdw-inkin')){const bh=$('.band-h')||hl;const b=$('.band');arrive(bh?bh.getAttribute('aria-label')||bh.textContent.trim():'',$('.band .kicker')?$('.band .kicker').textContent:'',b?(C.HAND[b.dataset.band]||PAGEHAND[PAGE]):'pen')}
  else html.classList.remove('pdw-inkin')}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
