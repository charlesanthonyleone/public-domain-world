/* r13: drawn title hands. Each world's title is lettered as real outlines (OFL period faces,
   traced to paths in hands/*.json) and the mark itself is laid down: gold leaf in flakes,
   a steel nib with pooling ink, a burin cut, a chisel, gaslight, rope stencil, fairy dust. */
(function(){'use strict';
const C=window.PDWC;if(!C)return;
const D=document,html=D.documentElement,BASE=html.dataset.base||'',NS='http://www.w3.org/2000/svg';
const HF={gold:'berk',pen:'pinyon',quill:'fell',gas:'fell',stone:'fell',burin:'fell',moon:'frak',tide:'play',illum:'uncial',rope:'stencil',fairy:'almendra'};
const KADJ={berk:1.22,pinyon:1.32,fell:1,frak:1.06,play:1.02,uncial:1.08,stencil:1,almendra:1.14};
const TRACK={gold:10,pen:-30,quill:14,gas:18,stone:26,burin:22,moon:0,tide:0,illum:8,rope:30,fairy:16};
const CAP=.70,PAD=90;
const fonts={};const font=k=>fonts[k]||(fonts[k]=fetch(BASE+'hands/'+k+'.json').then(r=>r.ok?r.json():null).catch(()=>null));
const R=Math.random,f1=v=>Math.round(v*10)/10;let uid=0;

function defs(){if(D.getElementById('pdw-hdefs'))return;const s=D.createElementNS(NS,'svg');s.id='pdw-hdefs';s.setAttribute('aria-hidden','true');
  s.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden');
  s.innerHTML=`<defs>
  <filter id="hEmboss" x="-8%" y="-25%" width="116%" height="150%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="16" result="b"/>
    <feSpecularLighting in="b" surfaceScale="11" specularConstant="1.15" specularExponent="16" lighting-color="#fff2c4" result="s"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
    <feComposite in="s" in2="SourceAlpha" operator="in" result="si"/>
    <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3=".62" k4="0" result="lit"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="sb"/><feOffset in="sb" dx="8" dy="16" result="so"/>
    <feFlood flood-color="#0a0703" flood-opacity=".75"/><feComposite in2="so" operator="in" result="sh"/>
    <feMerge><feMergeNode in="sh"/><feMergeNode in="lit"/></feMerge></filter>
  <filter id="hBevel" x="-8%" y="-25%" width="116%" height="150%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/>
    <feSpecularLighting in="b" surfaceScale="9" specularConstant="1" specularExponent="22" lighting-color="#fff6dc" result="s"><feDistantLight azimuth="235" elevation="35"/></feSpecularLighting>
    <feComposite in="s" in2="SourceAlpha" operator="in" result="si"/>
    <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3=".7" k4="0"/></filter>
  <filter id="hIncise" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB">
    <feFlood flood-color="#050807" result="fl"/><feComposite in="fl" in2="SourceAlpha" operator="out" result="inv"/>
    <feOffset in="inv" dx="22" dy="32" result="o"/><feGaussianBlur in="o" stdDeviation="9" result="ob"/>
    <feComposite in="ob" in2="SourceAlpha" operator="in" result="ish"/>
    <feFlood flood-color="#eef4e6" flood-opacity=".7" result="lf"/><feComposite in="lf" in2="SourceAlpha" operator="out" result="linv"/>
    <feOffset in="linv" dx="-10" dy="-14" result="lo"/><feGaussianBlur in="lo" stdDeviation="4" result="lb"/><feComposite in="lb" in2="SourceAlpha" operator="in" result="lsh"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ish"/><feMergeNode in="lsh"/></feMerge></filter>
  <filter id="hNib" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="hWet" x="-10%" y="-30%" width="120%" height="160%"><feMorphology operator="dilate" radius="5" in="SourceGraphic" result="d"/><feGaussianBlur in="d" stdDeviation="3" result="g"/><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="9"/><feDisplacementMap in="g" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="hGlow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="26"/></filter>
  <filter id="hSoot" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="hSpark" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="9" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <pattern id="hHatch" patternUnits="userSpaceOnUse" width="36" height="36" patternTransform="rotate(-10)"><rect width="36" height="36" fill="#4a3612"/><rect y="4" width="36" height="17" fill="#e6c97e"/><rect y="21" width="36" height="3" fill="#a88a45"/></pattern>
  <pattern id="hRope" patternUnits="userSpaceOnUse" width="56" height="56" patternTransform="rotate(-35)"><rect width="56" height="56" fill="#6e4c22"/>
    <rect x="0" y="3" width="56" height="22" rx="11" fill="#dcb46e"/><rect x="0" y="31" width="56" height="22" rx="11" fill="#c69a55"/>
    <rect x="0" y="8" width="56" height="5" fill="#e2c38c" opacity=".7"/><rect x="0" y="36" width="56" height="5" fill="#d7b57c" opacity=".6"/></pattern>
  <linearGradient id="hStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cbbf"/><stop offset="1" stop-color="#8f998c"/></linearGradient>
  <linearGradient id="hRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8432a"/><stop offset="1" stop-color="#7e1d12"/></linearGradient>
  <radialGradient id="hFairy"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>
  </defs>`;D.body.appendChild(s)}

const TONES=['#d3a84c','#efd082','#c39439','#f7e3a0','#ddb85f','#b48731','#e6c26c'];
function flakes(b,d0){const [x0,y0,x1,y1]=b,w=x1-x0,h=y1-y0;if(w<=0||h<=0)return'';const cols=Math.max(2,Math.round(w/150)),rows=Math.max(2,Math.round(h/150));let o='';let k=0;
  const cw=w/cols,ch=h/rows;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const cx=x0+cw*(c+.5)+(R()-.5)*cw*.3,cy=y0+ch*(r+.5)+(R()-.5)*ch*.3,a=R()*.5-.25,sx=cw*.72,sy=ch*.72;
    const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const px=u*sx*(1+R()*.15),py=v*sy*(1+R()*.15);return f1(cx+px*Math.cos(a)-py*Math.sin(a))+','+f1(cy+px*Math.sin(a)+py*Math.cos(a))}).join(' ');
    o+=`<polygon class="fk" points="${pts}" fill="${TONES[(R()*TONES.length)|0]}" stroke="#7a5520" stroke-width="3" stroke-opacity=".55" style="--fd:${(d0+k*.045+R()*.08).toFixed(3)}s;--fr:${(R()*50-25).toFixed(0)}deg"/>`;k++}return o}
function star(x,y,s,d){return `<path class="st" d="M${x} ${y-s}L${f1(x+s*.22)} ${f1(y-s*.22)}L${x+s} ${y}L${f1(x+s*.22)} ${f1(y+s*.22)}L${x} ${y+s}L${f1(x-s*.22)} ${f1(y+s*.22)}L${x-s} ${y}L${f1(x-s*.22)} ${f1(y-s*.22)}Z" style="--sd:${d.toFixed(2)}s"/>`}

function delay(h,gi,px,r){switch(h){
  case 'gold':return .1+gi*.07;case 'pen':return .1+gi*.085;case 'quill':return .1+gi*.06;case 'gas':return .1+r*.9+gi*.02;
  case 'stone':return .1+gi*.09;case 'moon':return .15+px*1.4;case 'tide':return .1+gi*.05+r*.12;case 'burin':return .12+gi*.08;
  case 'illum':return gi===0?.05:.5+gi*.06;case 'rope':return .1+gi*.06;case 'fairy':return .15+px*1.6;default:return .1+gi*.06}}

function letter(h,L,id){const P=c=>`<path class="${c}" d="${L.d}" pathLength="1"/>`;const b=L.b;const bx=(b[0]+b[2])/2,by=b[3];let o='';
  switch(h){
  case 'gold':o=`<clipPath id="${id}"><path d="${L.d}"/></clipPath>${P('s')}<g clip-path="url(#${id})"><path class="f" d="${L.d}"/>${flakes(b,L.dl+.35)}</g>`;
    if(R()<.5)o+=star(f1(b[0]+(b[2]-b[0])*R()),f1(b[1]+(b[3]-b[1])*.3*R()),40+R()*30,L.dl+1.6+R()*5);break;
  case 'pen':case 'quill':o=`<clipPath id="${id}"><path d="${L.d}"/></clipPath>${P('wet')}${P('f')}<g clip-path="url(#${id})"><ellipse class="pool" cx="${f1(bx+(R()-.5)*(b[2]-b[0])*.5)}" cy="${f1(by-(b[3]-b[1])*.12)}" rx="${f1((b[2]-b[0])*.32+20)}" ry="${f1((b[3]-b[1])*.16+16)}"/></g>${P('s')}`;break;
  case 'gas':o=`${P('so')}${P('gw')}${P('f')}`;break;
  case 'stone':o=`${P('f')}${P('s')}`;for(let k=0;k<4;k++)o+=`<circle class="du" cx="${f1(b[0]+(b[2]-b[0])*R())}" cy="${f1(b[1]+(b[3]-b[1])*(.4+R()*.6))}" r="${f1(4+R()*7)}" style="--dd:${(R()*.5).toFixed(2)}s;--dx:${f1((R()-.5)*60)}px"/>`;break;
  case 'moon':o=`${P('gw')}${P('f')}`;break;
  case 'tide':o=`${P('f')}`;if(R()<.4)o+=`<circle class="dr" cx="${f1(bx+(R()-.5)*60)}" cy="${by}" r="${f1(9+R()*7)}"/>`;break;
  case 'burin':o=`${P('pt')}<g class="eng">${P('f')}${P('h')}</g>${P('s')}`;break;
  case 'illum':if(L.gi===0)o=`${P('cf')}${P('cs')}`;else o=`${P('f')}${P('s')}`;break;
  case 'rope':o=`${P('sh')}${P('f')}${P('s')}`;for(let k=0;k<3;k++)o+=`<circle class="sp" cx="${f1(b[0]-30+(b[2]-b[0]+60)*R())}" cy="${f1(b[1]-20+(b[3]-b[1]+40)*R())}" r="${f1(3+R()*6)}"/>`;break;
  case 'fairy':o=`${P('gw')}${P('f')}`;for(let k=0;k<2;k++)o+=star(f1(b[0]+(b[2]-b[0])*R()),f1(b[1]+(b[3]-b[1])*R()),26+R()*26,L.dl+.4+R()*4);break;}
  return o}

function vineUnder(w,y,dl){let d=`M0 ${y}`;const n=Math.max(2,Math.round(w/260));for(let i=0;i<n;i++){const x0=i*w/n,x1=(i+1)*w/n,m=(x0+x1)/2;d+=` Q${f1(m)} ${y+(i%2?-46:46)} ${f1(x1)} ${y}`}
  let lv='';for(let i=0;i<n;i++){const x=(i+.5)*w/n,yy=y+(i%2?-30:30);lv+=`<ellipse class="lv" cx="${f1(x)}" cy="${yy}" rx="40" ry="16" transform="rotate(${i%2?-30:30} ${f1(x)} ${yy})" style="--ld:${(dl+.6+i*.15).toFixed(2)}s"/>`+(i%3===1?`<circle class="bry" cx="${f1(x+30)}" cy="${yy+(i%2?-18:18)}" r="14" style="--ld:${(dl+.9+i*.15).toFixed(2)}s"/>`:'')}
  return `<path class="vn" d="${d}" pathLength="1" style="--ld:${dl.toFixed(2)}s"/>${lv}`}

function build(el,h,F,text){const s=CAP/(F.cap/1000)*(KADJ[HF[h]]||1)/1000;const tr=TRACK[h]||0;
  const words=text.split(/\s+/).filter(Boolean);let gi=0;
  // total width for x-based reveals
  const ww=words.map(w=>{let x=0;for(const ch of w){const g=F.g[ch]||F.g[ch.toLowerCase()]||F.g[ch.toUpperCase()];x+=(g?g[0]:300)+tr}return x});const TW=ww.reduce((a,b)=>a+b,0)||1;let acc=0;
  const H=F.asc-F.desc+PAD*2;let out='';
  words.forEach((w,wi)=>{let x=0,body='';const L0=[];
    for(const ch of w){const g=F.g[ch]||F.g[ch.toLowerCase()]||F.g[ch.toUpperCase()];if(!g){x+=300;continue}
      const px=(acc+x)/TW,r=R(),dl=delay(h,gi,px,r);const L={d:g[1],b:g[2],gi,dl};
      if(g[1]){const id='h'+(++uid);let inner=letter(h,L,id);
        let tf=`translate(${x} 0)`;if(h==='illum'&&gi===0){tf=`translate(${x} ${f1(-F.desc*0.55)}) scale(1.9)`;x+=g[0]*.9}
        body+=`<g transform="${tf}"><g class="l" style="--d:${dl.toFixed(3)}s;--r:${r.toFixed(2)};--i:${gi}">${inner}</g></g>`}
      L0.push(L);x+=g[0]+tr;gi++}
    x-=tr;const W=Math.max(1,x);let pre='',post='';
    if((h==='pen'||h==='quill')&&wi===words.length-1&&!/[.,;:!?]$/.test(w)){const ex=x+40,ey=-30;post+=`<g class="eb" style="--d:${(L0.length?L0[L0.length-1].dl+.9:.9).toFixed(2)}s"><circle cx="${ex}" cy="${ey}" r="30"/><circle cx="${ex+52}" cy="${ey-34}" r="9"/><circle cx="${ex-30}" cy="${ey+38}" r="6"/><circle cx="${ex+70}" cy="${ey+20}" r="4"/></g>`}
    if(h==='gold')post=`<rect class="sheen" x="${-PAD}" y="${-F.asc}" width="${f1(W*.35+200)}" height="${F.asc-F.desc}" fill="url(#sg${uid})" style="--sw:${f1(W+400)}px;--sd:${(L0.length*.07+1.2).toFixed(2)}s"/>`;
    if(h==='illum')post=vineUnder(W,120,.6+wi*.35);
    if(h==='tide')post=`<path class="wave" d="M${-PAD} 0 ${Array.from({length:Math.ceil((W+PAD*2)/120)},(_,i)=>`q30 -26 60 0 t60 0`).join(' ')}" style="--wd:${(.05+acc/TW*.3).toFixed(2)}s"/>`;
    if(h==='fairy')post=`<circle class="tk" cx="0" cy="${f1(-F.cap*.45)}" r="22" style="--tw:${f1(W)}px;--td:${(.1+acc/TW*1.6).toFixed(2)}s;--tdur:${(W/TW*1.6+.2).toFixed(2)}s"/>`;
    if(h==='burin')pre=`<g class="plate-tone"></g>`;
    let grad='';if(h==='gold')grad=`<linearGradient id="sg${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset=".5" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient><clipPath id="sc${uid}">${L0.map(()=>'').join('')}</clipPath>`;
    const ink=h==='gold'?' filter="url(#hEmboss)"':h==='burin'?' filter="url(#hBevel)"':h==='stone'?' filter="url(#hIncise)"':'';
    const em=v=>(v*s).toFixed(4)+'em';
    out+=(wi?' ':'')+`<svg class="dw" xmlns="${NS}" viewBox="${-PAD} ${-F.asc-PAD} ${f1(W+PAD*2)} ${H}" style="width:${em(W+PAD*2)};height:${em(H)};vertical-align:${em(F.desc)};margin:${em(-PAD)}" aria-hidden="true" focusable="false"><defs>${grad}</defs>${pre}<g class="ink"${ink}>${body}</g>${post}</svg>`;
    acc+=ww[wi]});
  el.innerHTML=out;
  if(h==='gold'){$$('svg.dw',el).forEach(sv=>{const sh=sv.querySelector('.sheen');if(!sh)return;const m=D.createElementNS(NS,'mask');const id='hm'+(++uid);m.id=id;
    sv.querySelectorAll('g.l').forEach(g=>{const p=g.querySelector('path.f');if(p){const c=p.cloneNode();c.removeAttribute('class');c.setAttribute('fill','#fff');c.setAttribute('transform',g.parentNode.getAttribute('transform'));m.appendChild(c)}});
    sv.querySelector('defs').appendChild(m);const gg=D.createElementNS(NS,'g');gg.setAttribute('mask',`url(#${id})`);sh.replaceWith(gg);gg.appendChild(sh)})}
  el.style.setProperty('--n',gi)}
const $$=(s,r)=>[...r.querySelectorAll(s)];

let vio=null;function watch(el){if(!('IntersectionObserver' in window)){el.classList.add('vis');return}
  vio=vio||new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('vis',e.isIntersecting)),{rootMargin:'80px'});vio.observe(el)}

function draw(el,h,fallback){if(!el||!HF[h])return false;
  // plate titles wait until their plate is about to be shown, so the worlds page fetches one hand, not ten
  const pl=el.closest&&el.closest('.plate');if(pl&&!pl.classList.contains('on')&&!el.dataset.dhq){el.dataset.dhq=1;
    if(!el.getAttribute('aria-label'))el.setAttribute('aria-label',el.textContent.trim().replace(/\s+/g,' '));el.classList.add('dh-wait');
    const mo=new MutationObserver(()=>{if(pl.classList.contains('on')||pl.dataset.near){mo.disconnect();draw(el,h,fallback)}});mo.observe(pl,{attributes:true,attributeFilter:['class','data-near']});return true}const text=(el.getAttribute('aria-label')||el.textContent).trim().replace(/\s+/g,' ');if(!text)return false;
  if(el.dataset.dh===text+'|'+h)return true;el.dataset.dh=text+'|'+h;defs();
  el.setAttribute('aria-label',text);el.dataset.split=1;el.classList.remove(...[...el.classList].filter(c=>c.startsWith('hand')||c.startsWith('dh-')));el.classList.add('split','dh','dh-'+h,'dh-wait');
  const t0=performance.now();
  font(HF[h]).then(F=>{if(el.dataset.dh!==text+'|'+h)return;if(!F||!F.g){el.classList.remove('dh','dh-wait','dh-'+h);delete el.dataset.dh;delete el.dataset.split;el.textContent=text;fallback&&fallback(el,h);return}
    build(el,h,F,text);el.classList.remove('dh-wait');watch(el)});
  setTimeout(()=>{if(el.classList.contains('dh-wait')){el.classList.remove('dh-wait')}},2500);return true}
C.draw=draw;C.drawPreload=h=>HF[h]&&font(HF[h]);
})();
