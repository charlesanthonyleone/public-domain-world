/* r13: drawn title hands. Each world's title is lettered as real outlines (OFL period faces,
   traced to paths in hands/*.json) and the mark itself is laid down: gold leaf in flakes,
   a steel nib with pooling ink, a burin cut, a chisel, gaslight, rope stencil, fairy dust. */
(function(){'use strict';
const C=window.PDWC;if(!C)return;
const D=document,html=D.documentElement,BASE=html.dataset.base||'',NS='http://www.w3.org/2000/svg';
const HF={gold:'berk',pen:'pinyon',quill:'fell',gas:'fell',stone:'fell',burin:'fell',moon:'frak',tide:'play',illum:'uncial',rope:'stencil',fairy:'almendra',press:'rye',chisel:'marc',brass:'dipl',inscr:'jul'};
const KADJ={berk:1.22,pinyon:1.32,fell:1,frak:1.06,play:1.02,uncial:1.08,stencil:1,almendra:1.14,rye:.96,marc:1.02,dipl:.95,jul:1.04};
const XS={brass:.74};
const TRACK={gold:10,pen:-30,quill:14,gas:18,stone:26,burin:22,moon:0,tide:0,illum:8,rope:30,fairy:16,press:8,chisel:46,brass:34,inscr:90};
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
  <filter id="hPress" x="-6%" y="-20%" width="112%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="11" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.55" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="t"/>
    <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="5" result="w"/><feDisplacementMap in="t" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="hChisel" x="-6%" y="-22%" width="112%" height="144%" color-interpolation-filters="sRGB">
    <feTurbulence type="turbulence" baseFrequency=".028" numOctaves="3" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="B" result="r"/>
    <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="3" result="pn"/><feColorMatrix in="pn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.2" result="pits"/>
    <feComposite in="r" in2="pits" operator="in" result="ch"/>
    <feFlood flood-color="#030605" result="fl"/><feComposite in="fl" in2="ch" operator="out" result="inv"/><feOffset in="inv" dx="20" dy="30" result="o"/><feGaussianBlur in="o" stdDeviation="7" result="ob"/><feComposite in="ob" in2="ch" operator="in" result="ish"/>
    <feFlood flood-color="#dfe9dc" flood-opacity=".75" result="lf"/><feComposite in="lf" in2="ch" operator="out" result="linv"/><feOffset in="linv" dx="-9" dy="-12" result="lo"/><feGaussianBlur in="lo" stdDeviation="3" result="lb"/><feComposite in="lb" in2="ch" operator="in" result="lsh"/>
    <feMerge><feMergeNode in="ch"/><feMergeNode in="ish"/><feMergeNode in="lsh"/></feMerge></filter>
  <filter id="hChip" x="-6%" y="-22%" width="112%" height="144%"><feTurbulence type="turbulence" baseFrequency=".05" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="hVcut" x="-10%" y="-20%" width="120%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/>
    <feDiffuseLighting in="b" surfaceScale="-11" diffuseConstant="1.3" lighting-color="#ffffff" result="dl"><feDistantLight azimuth="225" elevation="34"/></feDiffuseLighting>
    <feComposite in="SourceGraphic" in2="dl" operator="arithmetic" k1="1.2" k2="0" k3="0" k4="0" result="m"/>
    <feSpecularLighting in="b" surfaceScale="-11" specularConstant="1" specularExponent="16" lighting-color="#fff4cf" result="sp"><feDistantLight azimuth="225" elevation="34"/></feSpecularLighting>
    <feComposite in="sp" in2="SourceAlpha" operator="in" result="spi"/><feComposite in="m" in2="spi" operator="arithmetic" k2="1" k3=".75" result="o"/><feComposite in="o" in2="SourceAlpha" operator="in"/></filter>
  <filter id="hFogC" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="22"/></filter>
  <linearGradient id="hAu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#e2b453"/><stop offset="1" stop-color="#a8761f"/></linearGradient>
  <pattern id="hHatch" patternUnits="userSpaceOnUse" width="36" height="36" patternTransform="rotate(-10)"><rect width="36" height="36" fill="#4a3612"/><rect y="4" width="36" height="17" fill="#e6c97e"/><rect y="21" width="36" height="3" fill="#a88a45"/></pattern>
  <pattern id="hRope" patternUnits="userSpaceOnUse" width="56" height="56" patternTransform="rotate(-35)"><rect width="56" height="56" fill="#6e4c22"/>
    <rect x="0" y="3" width="56" height="22" rx="11" fill="#dcb46e"/><rect x="0" y="31" width="56" height="22" rx="11" fill="#c69a55"/>
    <rect x="0" y="8" width="56" height="5" fill="#e2c38c" opacity=".7"/><rect x="0" y="36" width="56" height="5" fill="#d7b57c" opacity=".6"/></pattern>
  <linearGradient id="hStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cbbf"/><stop offset="1" stop-color="#8f998c"/></linearGradient>
  <linearGradient id="hRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8432a"/><stop offset="1" stop-color="#7e1d12"/></linearGradient>
  <radialGradient id="hFairy"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>
  </defs>`;D.body.appendChild(s)}

const TONES=['#d3a84c','#efd082','#c39439','#f7e3a0','#ddb85f','#b48731','#e6c26c'];
// torn leaf: ragged shards of uneven size, overlapping at odd angles, some with a lifted edge that catches the light
function shard(cx,cy,s,a){const n=6+((R()*4)|0);let pts=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2+(R()-.5)*.5,rr=s*(.55+R()*.5)*(i%2?1:.82);pts.push([cx+Math.cos(t+a)*rr*(1.25+R()*.3),cy+Math.sin(t+a)*rr*(.8+R()*.25)])}
  // tear: a few small bites on one side
  const out=[];pts.forEach((p,i)=>{out.push(p);if(R()<.45){const q=pts[(i+1)%n],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,dx=cx-mx,dy=cy-my;out.push([mx+dx*(.12+R()*.2),my+dy*(.12+R()*.2)])}});return out}
function flakes(b,d0){const [x0,y0,x1,y1]=b,w=x1-x0,h=y1-y0;if(w<=0||h<=0)return'';const n=Math.max(5,Math.round(w*h/7000));let o='';
  const P=[];for(let k=0;k<n;k++){const s=38+R()*(R()<.25?120:70);P.push([x0+R()*w,y0+R()*h,s])}P.sort((a,b)=>b[2]-a[2]);
  P.forEach(([cx,cy,s],k)=>{const a=R()*Math.PI,pts=shard(cx,cy,s,a).map(p=>f1(p[0])+','+f1(p[1])).join(' ');const lift=R()<.4;
    o+=`<g class="fk" style="--fd:${(d0+k*.03+R()*.12).toFixed(3)}s;--fr:${(R()*70-35).toFixed(0)}deg">${lift?`<polygon points="${pts}" fill="#4a2c0c" opacity=".55" transform="translate(5 8)"/>`:''}<polygon points="${pts}" fill="${TONES[(R()*TONES.length)|0]}" stroke="${lift?'#fff1c2':'#8a6224'}" stroke-width="${lift?3.5:2}" stroke-opacity="${lift?.85:.45}"/></g>`});return o}
function star(x,y,s,d){return `<path class="st" d="M${x} ${y-s}L${f1(x+s*.22)} ${f1(y-s*.22)}L${x+s} ${y}L${f1(x+s*.22)} ${f1(y+s*.22)}L${x} ${y+s}L${f1(x-s*.22)} ${f1(y+s*.22)}L${x-s} ${y}L${f1(x-s*.22)} ${f1(y-s*.22)}Z" style="--sd:${d.toFixed(2)}s"/>`}

function delay(h,gi,px,r){switch(h){
  case 'gold':return .1+gi*.07;case 'pen':return .1+gi*.085;case 'quill':return .1+gi*.06;case 'gas':return .1+r*.9+gi*.02;
  case 'stone':return .1+gi*.09;case 'moon':return .15+px*1.4;case 'tide':return .1+gi*.05+r*.12;case 'burin':return .12+gi*.08;
  case 'press':return .1+px*1.15+r*.14;case 'chisel':return .15+gi*.11;case 'brass':return .75+gi*.07;case 'inscr':return .15+gi*.1;
  case 'illum':return gi===0?.05:.5+gi*.06;case 'rope':return .1+gi*.06;case 'fairy':return .15+px*1.6;default:return .1+gi*.06}}

function letter(h,L,id){const P=c=>`<path class="${c}" d="${L.d}" pathLength="1"/>`;const b=L.b;const bx=(b[0]+b[2])/2,by=b[3];let o='';
  switch(h){
  case 'gold':o=`<clipPath id="${id}"><path d="${L.d}"/></clipPath>${P('s')}<g clip-path="url(#${id})"><path class="f" d="${L.d}"/>${flakes(b,L.dl+.35)}</g>`;
    if(R()<.5)o+=star(f1(b[0]+(b[2]-b[0])*R()),f1(b[1]+(b[3]-b[1])*.3*R()),40+R()*30,L.dl+1.6+R()*5);break;
  case 'pen':case 'quill':o=`<clipPath id="${id}"><path d="${L.d}"/></clipPath>${P('wet')}${P('f')}<g clip-path="url(#${id})"><ellipse class="pool" cx="${f1(bx+(R()-.5)*(b[2]-b[0])*.5)}" cy="${f1(by-(b[3]-b[1])*.12)}" rx="${f1((b[2]-b[0])*.32+20)}" ry="${f1((b[3]-b[1])*.16+16)}"/></g>${P('s')}`;break;
  case 'gas':o=`${P('so')}${P('gw')}${P('f')}`;break;
  case 'stone':o=`${P('f')}${P('s')}`;for(let k=0;k<4;k++)o+=`<circle class="du" cx="${f1(b[0]+(b[2]-b[0])*R())}" cy="${f1(b[1]+(b[3]-b[1])*(.4+R()*.6))}" r="${f1(4+R()*7)}" style="--dd:${(R()*.5).toFixed(2)}s;--dx:${f1((R()-.5)*60)}px"/>`;break;
  case 'moon':o=`${P('gw')}${P('f')}`;break;
  case 'press':o=`${P('d2')}${P('d1')}${P('so')}${P('gw')}${P('f')}`;break;
  case 'chisel':o=`<clipPath id="${id}"><path d="${L.d}"/></clipPath>${P('s')}${P('f')}<g clip-path="url(#${id})" class="fcg">`;for(let k=0;k<2;k++)o+=`<ellipse class="fc" cx="${f1(b[0]+(b[2]-b[0])*R())}" cy="${f1(b[1]+(b[3]-b[1])*(.35+R()*.6))}" rx="${f1(120+R()*90)}" ry="${f1(60+R()*40)}" style="--fx:${f1((R()-.5)*200)}px;--fdur:${(5+R()*4).toFixed(1)}s"/>`;o+='</g>';
    for(let k=0;k<4;k++)o+=`<circle class="du" cx="${f1(b[0]+(b[2]-b[0])*R())}" cy="${f1(b[1]+(b[3]-b[1])*(.4+R()*.6))}" r="${f1(4+R()*8)}" style="--dd:${(R()*.6).toFixed(2)}s;--dx:${f1((R()-.5)*70)}px"/>`;
    if(R()<.6)o+=`<ellipse class="fw" cx="${f1(bx+(R()-.5)*80)}" cy="${f1(b[1]+(b[3]-b[1])*.3)}" rx="${f1(70+R()*50)}" ry="${f1(36+R()*20)}" style="--wdl:${(R()*6).toFixed(2)}s;--wx:${f1((R()-.5)*160)}px"/>`;break;
  case 'brass':o=`${P('hl')}${P('f')}${P('s')}`;break;
  case 'inscr':o=`${P('gl')}${P('gv')}<g class="au">${P('af')}</g>${P('s')}`;for(let k=0;k<3;k++)o+=`<circle class="du" cx="${f1(b[0]+(b[2]-b[0])*R())}" cy="${f1(b[1]+(b[3]-b[1])*(.3+R()*.7))}" r="${f1(4+R()*6)}" style="--dd:${(R()*.5).toFixed(2)}s;--dx:${f1((R()-.5)*60)}px"/>`;break;
  case 'tide':o=`${P('f')}`;if(R()<.4)o+=`<circle class="dr" cx="${f1(bx+(R()-.5)*60)}" cy="${by}" r="${f1(9+R()*7)}"/>`;break;
  case 'burin':o=`${P('pt')}<g class="eng">${P('f')}${P('h')}</g>${P('s')}`;break;
  case 'illum':if(L.gi===0)o=`${P('cf')}${P('cs')}`;else o=`${P('f')}${P('s')}`;break;
  case 'rope':o=`${P('sh')}${P('f')}${P('s')}`;for(let k=0;k<3;k++)o+=`<circle class="sp" cx="${f1(b[0]-30+(b[2]-b[0]+60)*R())}" cy="${f1(b[1]-20+(b[3]-b[1]+40)*R())}" r="${f1(3+R()*6)}"/>`;break;
  case 'fairy':o=`${P('gw')}${P('f')}`;for(let k=0;k<2;k++)o+=star(f1(b[0]+(b[2]-b[0])*R()),f1(b[1]+(b[3]-b[1])*R()),26+R()*26,L.dl+.4+R()*4);break;}
  return o}

function vineUnder(w,y,dl){let d=`M0 ${y}`;const n=Math.max(2,Math.round(w/260));for(let i=0;i<n;i++){const x0=i*w/n,x1=(i+1)*w/n,m=(x0+x1)/2;d+=` Q${f1(m)} ${y+(i%2?-46:46)} ${f1(x1)} ${y}`}
  let lv='';for(let i=0;i<n;i++){const x=(i+.5)*w/n,yy=y+(i%2?-30:30);lv+=`<ellipse class="lv" cx="${f1(x)}" cy="${yy}" rx="40" ry="16" transform="rotate(${i%2?-30:30} ${f1(x)} ${yy})" style="--ld:${(dl+.6+i*.15).toFixed(2)}s"/>`+(i%3===1?`<circle class="bry" cx="${f1(x+30)}" cy="${yy+(i%2?-18:18)}" r="14" style="--ld:${(dl+.9+i*.15).toFixed(2)}s"/>`:'')}
  return `<path class="vn" d="${d}" pathLength="1" style="--ld:${dl.toFixed(2)}s"/>${lv}`}

function build(el,h,F,text){const s=CAP/(F.cap/1000)*(KADJ[HF[h]]||1)/1000;const tr=TRACK[h]||0,xs=XS[h]||1;
  const words=text.split(/\s+/).filter(Boolean);let gi=0;
  // total width for x-based reveals
  const ww=words.map(w=>{let x=0;for(const ch of w){const g=F.g[ch]||F.g[ch.toLowerCase()]||F.g[ch.toUpperCase()];x+=(g?g[0]*xs:300)+tr}return x});const TW=ww.reduce((a,b)=>a+b,0)||1;let acc=0;
  const H=F.asc-F.desc+PAD*2;let out='';
  words.forEach((w,wi)=>{let x=0,body='';const L0=[];
    for(const ch of w){const g=F.g[ch]||F.g[ch.toLowerCase()]||F.g[ch.toUpperCase()];if(!g){x+=300;continue}
      const px=(acc+x)/TW,r=R(),dl=delay(h,gi,px,r);const L={d:g[1],b:g[2],gi,dl};
      if(g[1]){const id='h'+(++uid);let inner=letter(h,L,id);
        let tf=xs!==1?`translate(${x} 0) scale(${xs} 1)`:`translate(${x} 0)`;if(h==='illum'&&gi===0){tf=`translate(${x} ${f1(-F.desc*0.55)}) scale(1.9)`;x+=g[0]*.9}
        body+=`<g transform="${tf}"><g class="l" style="--d:${dl.toFixed(3)}s;--r:${r.toFixed(2)};--i:${gi}">${inner}</g></g>`}
      L0.push(L);x+=g[0]*xs+tr;gi++}
    x-=tr;const ipx=h==='inscr'&&wi<words.length-1;if(ipx)x+=210;const W=Math.max(1,x);let pre='',post='';
    if((h==='pen'||h==='quill')&&wi===words.length-1&&!/[.,;:!?]$/.test(w)){const ex=x+40,ey=-30;post+=`<g class="eb" style="--d:${(L0.length?L0[L0.length-1].dl+.9:.9).toFixed(2)}s"><circle cx="${ex}" cy="${ey}" r="30"/><circle cx="${ex+52}" cy="${ey-34}" r="9"/><circle cx="${ex-30}" cy="${ey+38}" r="6"/><circle cx="${ex+70}" cy="${ey+20}" r="4"/></g>`}
    if(h==='chisel'||h==='inscr')post=`<rect class="sheen" x="${-PAD}" y="${-F.asc}" width="${f1(W*.3+260)}" height="${F.asc-F.desc}" fill="url(#sg${uid})" style="--sw:${f1(W+500)}px;--sd:${(L0.length*.1+1.6+R()*2).toFixed(2)}s"/>`;
    if(h==='press'){let fg='';for(let k=0;k<3;k++){const fx=W*(.45+R()*.55);fg+=`<ellipse class="fg" cx="${f1(fx)}" cy="${f1(-F.cap*(.2+R()*.6))}" rx="${f1(220+R()*160)}" ry="${f1(90+R()*60)}" style="--o:${(.18+(acc+fx)/TW*.4).toFixed(2)};--fdur:${(7+R()*5).toFixed(1)}s;--fx:${f1(-80-R()*120)}px"/>`}post=`<g class="fog">${fg}</g>`}
    if(ipx)post+=`<g class="ip" style="--d:${(L0.length?L0[L0.length-1].dl+.4:.4).toFixed(2)}s"><circle cx="${f1(W-95)}" cy="${f1(-F.cap*.42)}" r="30" fill="#241a0d"/><circle cx="${f1(W-95)}" cy="${f1(-F.cap*.42)}" r="19" fill="url(#hAu)"/></g>`;
    if(h==='gold')post=`<rect class="sheen" x="${-PAD}" y="${-F.asc}" width="${f1(W*.35+200)}" height="${F.asc-F.desc}" fill="url(#sg${uid})" style="--sw:${f1(W+400)}px;--sd:${(L0.length*.07+1.2).toFixed(2)}s"/>`;
    if(h==='illum')post=vineUnder(W,120,.6+wi*.35);
    if(h==='tide')post=`<path class="wave" d="M${-PAD} 0 ${Array.from({length:Math.ceil((W+PAD*2)/120)},(_,i)=>`q30 -26 60 0 t60 0`).join(' ')}" style="--wd:${(.05+acc/TW*.3).toFixed(2)}s"/>`;
    if(h==='fairy')post=`<circle class="tk" cx="0" cy="${f1(-F.cap*.45)}" r="22" style="--tw:${f1(W)}px;--td:${(.1+acc/TW*1.6).toFixed(2)}s;--tdur:${(W/TW*1.6+.2).toFixed(2)}s"/>`;
    if(h==='burin')pre=`<g class="plate-tone"></g>`;
    const sc=h==='chisel'?'#d9f2e6':'#fff6d8';let grad='';if(h==='gold'||h==='chisel'||h==='inscr')grad=`<linearGradient id="sg${uid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${sc}" stop-opacity="0"/><stop offset=".5" stop-color="${sc}" stop-opacity="${h==='chisel'?.4:.55}"/><stop offset="1" stop-color="${sc}" stop-opacity="0"/></linearGradient><clipPath id="sc${uid}">${L0.map(()=>'').join('')}</clipPath>`;
    const ink=h==='press'?' filter="url(#hPress)"':h==='chisel'?' filter="url(#hChisel)"':h==='inscr'?' filter="url(#hChip)"':h==='gold'?' filter="url(#hEmboss)"':h==='burin'?' filter="url(#hBevel)"':h==='stone'?' filter="url(#hIncise)"':'';
    const em=v=>(v*s).toFixed(4)+'em';
    out+=(wi?' ':'')+`<svg class="dw" xmlns="${NS}" viewBox="${-PAD} ${-F.asc-PAD} ${f1(W+PAD*2)} ${H}" style="width:${em(W+PAD*2)};height:${em(H)};vertical-align:${em(F.desc)};margin:${em(-PAD)}" aria-hidden="true" focusable="false"><defs>${grad}</defs>${pre}<g class="ink"${ink}>${body}</g>${post}</svg>`;
    acc+=ww[wi]});
  el.innerHTML=out;if(h==='brass'){el._bf=F;requestAnimationFrame(()=>bplate(el,s))}
  if(h==='gold'||h==='chisel'||h==='inscr'){$$('svg.dw',el).forEach(sv=>{const sh=sv.querySelector('.sheen');if(!sh)return;const m=D.createElementNS(NS,'mask');const id='hm'+(++uid);m.id=id;
    sv.querySelectorAll('g.l').forEach(g=>{const p=g.querySelector(h==='inscr'?'path.af':'path.f');if(p){const c=p.cloneNode();c.removeAttribute('class');c.setAttribute('fill','#fff');c.setAttribute('transform',g.parentNode.getAttribute('transform'));m.appendChild(c)}});
    sv.querySelector('defs').appendChild(m);const gg=D.createElementNS(NS,'g');gg.setAttribute('mask',`url(#${id})`);sh.replaceWith(gg);gg.appendChild(sh)})}
  el.style.setProperty('--n',gi)}
const $$=(s,r)=>[...r.querySelectorAll(s)];
/* Nautilus: a brass maker's plate behind the engraved line: brushed metal, a verdigris edge, four rivets, caustic light off the sea */
function bplate(el,s){const old=el.querySelector('.bplate');if(old)old.remove();const sv=$$('svg.dw',el);if(!sv.length)return;const er=el.getBoundingClientRect();if(!er.width)return;
  const F=el._bf||{asc:930,cap:650,desc:-287},fs=parseFloat(getComputedStyle(el).fontSize)||40,ins=PAD*s*fs;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  sv.forEach(v=>{const r=v.getBoundingClientRect();x0=Math.min(x0,r.left+ins);y0=Math.min(y0,r.top+ins+(F.asc-F.cap)*s*fs);x1=Math.max(x1,r.right-ins);y1=Math.max(y1,r.top+ins+F.asc*s*fs)});
  const px=fs*.38,py=fs*.2;x0-=px;x1+=px;y0-=py;y1+=py;const W=Math.round(x1-x0),H=Math.round(y1-y0);if(W<20||H<10)return;
  const id='bp'+(++uid),rv=Math.max(4,Math.min(9,fs*.09)),ri=rv*2.4;
  const riv=[[ri,ri],[W-ri,ri],[ri,H-ri],[W-ri,H-ri]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${rv}" fill="url(#${id}r)"/><circle cx="${x}" cy="${y}" r="${rv}" fill="none" stroke="#3b2a10" stroke-width="1" opacity=".7"/>`).join('');
  let cw='';for(let i=0;i<9;i++){cw+=`<ellipse cx="${f1(W*R())}" cy="${f1(H*R())}" rx="${f1(W*(.05+R()*.08))}" ry="${f1(H*(.08+R()*.12))}" style="--cx:${f1((R()-.5)*W*.25)}px;--cy:${f1((R()-.5)*H*.3)}px;--cd:${(4+R()*5).toFixed(1)}s;--cdl:${(R()*-6).toFixed(1)}s"/>`}
  const b=D.createElement('span');b.className='bplate';b.setAttribute('aria-hidden','true');
  b.style.cssText=`left:${f1(x0-er.left)}px;top:${f1(y0-er.top)}px;width:${W}px;height:${H}px`;
  b.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
   <linearGradient id="${id}g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#c7a965"/><stop offset=".35" stop-color="#9d7d3f"/><stop offset=".72" stop-color="#76592a"/><stop offset="1" stop-color="#55401c"/></linearGradient>
   <radialGradient id="${id}r" cx=".35" cy=".3"><stop offset="0" stop-color="#fff0c0"/><stop offset=".4" stop-color="#c9963f"/><stop offset="1" stop-color="#5a3d14"/></radialGradient>
   <filter id="${id}b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .55" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .03  0 0 0 .5 0" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in" result="mm"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="mm"/></feMerge></filter>
   <filter id="${id}p"><feGaussianBlur stdDeviation="${f1(fs*.12)}"/></filter><filter id="${id}c" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f1(fs*.16)}"/></filter><radialGradient id="${id}v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a1005" stop-opacity=".55"/></radialGradient>
   <clipPath id="${id}k"><rect width="${W}" height="${H}" rx="${f1(fs*.06)}"/></clipPath></defs>
   <g clip-path="url(#${id}k)"><rect width="${W}" height="${H}" fill="url(#${id}g)" filter="url(#${id}b)"/>
   <rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#4f8a70" stroke-width="${f1(fs*.34)}" opacity=".55" filter="url(#${id}p)"/>
   <rect width="${W}" height="${H}" fill="url(#${id}v)"/><g class="cau" filter="url(#${id}c)">${cw}</g>
   <rect x="2" y="2" width="${W-4}" height="${H-4}" fill="none" stroke="#fff0c4" stroke-width="1.6" opacity=".6"/><rect x="${f1(fs*.12)}" y="${f1(fs*.12)}" width="${f1(W-fs*.24)}" height="${f1(H-fs*.24)}" fill="none" stroke="#3b2a10" stroke-width="1.2" opacity=".55"/>
   ${riv}</g></svg>`;
  el.insertBefore(b,el.firstChild)}
let bpT=0;addEventListener('resize',()=>{clearTimeout(bpT);bpT=setTimeout(()=>$$('.dh-brass',D).forEach(el=>{if(el.querySelector('svg.dw'))bplate(el,CAP/(.65)*(KADJ.dipl)/1000)}),300)});
/* Olympus: when Zeus strikes, the bloom catches the gold laid in the cuts */
addEventListener('pdw:flash',e=>{if(!e.detail||e.detail.key!=='olympus')return;$$('.dh-inscr',D).forEach(el=>{el.classList.remove('strike');void el.offsetWidth;el.classList.add('strike');setTimeout(()=>el.classList.remove('strike'),2600)})});

const MAXA=(C.MOBILE?4:8),ratio=new Map();let vio=null;
// worlds plates are stacked in one sticky stage, so every title intersects; rank the shown plate first
const sc=(el,r)=>{const pl=el.closest&&el.closest('.plate');return r+(pl?(pl.classList.contains('on')?10:pl.dataset.near?2:0):5)};
let sT=0;const resettle=()=>{clearTimeout(sT);sT=setTimeout(settle,60)};
if('MutationObserver' in window)new MutationObserver(ms=>{if(ms.some(m=>m.target.classList&&m.target.classList.contains('plate')))resettle()}).observe(D.documentElement,{subtree:true,attributes:true,attributeFilter:['class','data-near']});
function settle(){const on=[...ratio.entries()].filter(([,r])=>r>0).map(([el,r])=>[el,sc(el,r)]).sort((a,b)=>b[1]-a[1]);const keep=new Set(on.slice(0,MAXA).map(e=>e[0]));ratio.forEach((r,el)=>el.classList.toggle('vis',keep.has(el)))}
function watch(el){if(!('IntersectionObserver' in window)){el.classList.add('vis');return}
  vio=vio||new IntersectionObserver(es=>{es.forEach(e=>ratio.set(e.target,e.isIntersecting?Math.max(.01,e.intersectionRatio):0));settle()},{rootMargin:'80px',threshold:[0,.25,.5,.75,1]});ratio.set(el,0);vio.observe(el)}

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
