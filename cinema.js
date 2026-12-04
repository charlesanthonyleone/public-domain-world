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

/* ---------------- world moods ----------------
   rects are [x0,y0,x1,y1] in plate coordinates (0..1, y down) of the 16:9 plate. */
const TALL={oz:[.5422,.3156],sherlock:[.5422,.3156],lovecraft:[.5016,.3156],dracula:[.4625,.3156],verne:[.2422,.3156],olympus:[.4813,.3156],camelot:[.3922,.3156],'treasure-island':[.4422,.3156],neverland:[.4625,.3156],'hero-stitched-world':[.3922,.3156],'atlas-base':[.2422,.3156]};
const WARM=[1,.78,.45];
const WORLD={
 'hero-stitched-world':{par:.032,grade:[1.03,1,.94,1.04],
   sky:{th:.11,w:.007,s:.035,sh:.2},fog:{c:[.88,.82,.7],d:.6,b:[.5,.82],far:.5,s:.02},
   water:[{r:[0,.5,.33,.88],a:.0028,f:46,s:1,h:.0012},{r:[.7,.62,1,.8],a:.0016,f:90,s:1.1,h:0}],
   bob:[{r:[.745,.645,.81,.715],a:.0022,rot:.012,s:.8,g:0}],
   lights:[{p:[.885,.43],r:.1,fl:.05,c:[1,.78,.48],i:.5}],rays:{p:[.885,.43],s:.42,c:[1,.83,.58]}},
 oz:{par:.03,grade:[1.02,1.03,.95,1.06],
   sky:{th:.13,w:.004,s:.03,sh:.1},fog:{c:[1,.94,.78],d:.25,b:[.7,.9],far:.25,s:.018},
   sway:[{r:[0,.72,.32,1],a:.006,f:9,s:1.25,pv:1},{r:[.5,.7,1,1],a:.0055,f:10,s:1.1,pv:1},{r:[.28,.76,.55,.86],a:.003,f:12,s:1.4,pv:1}],
   fx:{shim:1},cyc:{x:.15,a:.6},rays:{p:[.05,-.05],s:.2,c:[1,.9,.65]}},
 wonderland:{par:.03,grade:[.98,.98,1.03,.95],
   fog:{c:[.9,.88,.96],d:.18,b:[.55,1],far:.7,s:.01},fx:{vert:.04},
   lights:[{p:[.24,.21],r:.035,fl:.25,c:[1,.84,.58],i:.6,w:1},{p:[.355,.27],r:.024,fl:.25,c:[1,.84,.58],i:.55,w:1},{p:[.497,.27],r:.03,fl:.25,c:[1,.84,.58],i:.6,w:1},{p:[.61,.3],r:.024,fl:.25,c:[1,.84,.58],i:.55,w:1},{p:[.735,.68],r:.035,fl:.05,c:[1,.96,.78],i:.45,w:1}],
   sway:[{r:[.19,0,.3,.27],a:.004,f:2,s:.7,pv:-1,w:1},{r:[.44,0,.55,.33],a:.004,f:2,s:.6,pv:-1,w:1},{r:[.65,0,.77,.31],a:.004,f:2,s:.75,pv:-1,w:1},{r:[.82,0,1,.96],a:.004,f:4,s:.5,pv:-1,w:1}]},
 sherlock:{par:.03,grade:[1,.96,.86,.95],
   sky:{th:.1,w:.004,s:.025,sh:.1},fog:{c:[.86,.78,.56],d:.6,b:[.3,.95],far:1,s:.016},
   water:[{r:[.3,.69,1,1],a:.0016,f:95,s:1.6,h:0}],
   lights:[{p:[.365,.235],r:.05,fl:.4,c:WARM,i:.7},{p:[.405,.44],r:.026,fl:.4,c:WARM,i:.55},{p:[.42,.505],r:.016,fl:.35,c:WARM,i:.5},{p:[.722,.455],r:.022,fl:.55,c:WARM,i:.65},{p:[.77,.447],r:.019,fl:.55,c:WARM,i:.6}]},
 lovecraft:{par:.03,grade:[.84,.94,.9,.85],
   sky:{th:.13,w:.011,s:.055,sh:.28},fog:{c:[.5,.6,.56],d:.85,b:[.58,1],far:.45,s:.03},
   water:[{r:[0,.69,.34,.8],a:.003,f:70,s:1,h:.0015},{r:[.18,.78,.82,1],a:.0055,f:30,s:.7,h:.0045}],
   bob:[{r:[.16,.62,.225,.705],a:.003,rot:.02,s:.9,g:0}],smoke:{r:[.165,.56,.235,.67],a:.006},
   under:{r:[0,.7,.85,1],a:1},lights:[{p:[.232,.225],r:.06,fl:.15,c:[.8,.95,.9],i:.3}]},
 dracula:{par:.03,grade:[.86,.9,1.02,.85],
   sky:{th:.1,w:.013,s:.065,sh:.32},fog:{c:[.78,.8,.88],d:.7,b:[.48,.86],far:.6,s:.026},
   sway:[{r:[.68,.2,1,1],a:.0022,f:5,s:1.3,pv:1},{r:[.3,.72,.5,1],a:.0018,f:6,s:1.1,pv:1}],
   lights:[{p:[.315,.2],r:.075,fl:.18,c:[.84,.9,1],i:.32}]},
 verne:{par:.034,grade:[.88,1,1,.95],
   fog:{c:[.2,.34,.36],d:.5,b:[0,0],far:1,s:.01},fx:{caus:1},
   water:[{r:[.03,.03,.97,.15],a:.003,f:40,s:.8,h:0}],
   bob:[{r:[.1,.25,.9,.68],a:.004,rot:.004,s:.35,g:.35}],
   lights:[{p:[.445,.52],r:.045,fl:.08,c:[1,.96,.82],i:.55}],rays:{p:[.5,-.08],s:.45,c:[.66,.9,.88]}},
 olympus:{par:.03,grade:[1.05,1.01,.92,1.05],
   sky:{th:.48,w:.006,s:.022,sh:.12},fog:{c:[1,.97,.9],d:.38,b:[.6,1],far:.4,s:.02},
   water:[{r:[.1,.74,.38,.92],a:.0016,f:80,s:1,h:0}],
   lights:[{p:[.43,.12],r:.13,fl:.06,c:[1,.92,.72],i:.35}],rays:{p:[.43,.1],s:.6,c:[1,.92,.74]}},
 camelot:{par:.03,grade:[1,.98,.92,1],
   sky:{th:.1,w:.005,s:.03,sh:.15},fog:{c:[.92,.9,.82],d:.55,b:[.42,.63],far:.3,s:.015},
   water:[{r:[0,.6,1,1],a:.0018,f:80,s:1,h:.0008}],ring:[.548,.81,.0045],
   bob:[{r:[.15,.58,.43,.9],a:.0025,rot:.007,s:.7,g:0}],sway:[{r:[0,.35,.17,1],a:.006,f:8,s:1.1,pv:1}],
   lights:[{p:[.53,.38],r:.012,fl:.7,c:[1,1,.94],i:.55}],rays:{p:[.2,-.05],s:.3,c:[1,.92,.7]}},
 'treasure-island':{par:.032,grade:[.98,1,1,1],
   sky:{th:.12,w:.004,s:.03,sh:.1},fog:{c:[.95,.95,.92],d:.3,b:[.6,.76],far:.2,s:.04},
   water:[{r:[0,.6,1,1],a:.004,f:40,s:1.1,h:.004}],
   bob:[{r:[0,0,.38,1],a:.006,rot:.012,s:.55,g:.55}],sway:[{r:[0,0,.18,.32],a:.004,f:6,s:1.5,pv:-1}]},
 neverland:{par:.03,grade:[.95,.95,1.02,1],dusk:.35,
   sky:{th:.1,w:.004,s:.025,sh:.08},fog:{c:[.85,.85,.95],d:.22,b:[.6,1],far:.25,s:.015},fx:{stars:1},
   water:[{r:[0,.37,.4,.62],a:.0015,f:120,s:1.2,h:0},{r:[.13,.52,.7,.73],a:.0015,f:100,s:1,h:0},{r:[.28,.8,.48,1],a:.002,f:60,s:2,h:0}],
   bob:[{r:[.17,.38,.29,.6],a:.002,rot:.02,s:.8,g:0}],smoke:{r:[.6,.17,.76,.48],a:.007},
   sway:[{r:[.45,.18,1,.62],a:.0015,f:6,s:.7,pv:1}],
   lights:[{p:[.758,.085],r:.035,fl:.45,c:[.86,.93,1],i:.9},{p:[.2,.57],r:.013,fl:.5,c:WARM,i:.75},{p:[.265,.575],r:.011,fl:.5,c:WARM,i:.7}]},
 'atlas-base':{par:.02,grade:[1.02,1,.95,1]},
 paper:{par:.028,grade:[1,1,1,1]},
 portrait:{par:.05,grade:[1.02,1,.96,1],lights:[{p:[.12,.08],r:.35,fl:.3,c:[1,.82,.55],i:.22}]}
};

function resolve(key,tall){const src=WORLD[key]||WORLD.paper,m=tall&&TALL[key];
  if(!tall)return src;if(!m)return Object.assign({},src,{lights:null,sway:null,bob:null,water:null,smoke:null,under:null,ring:null,cyc:null,rays:null});
  const X=x=>(x-m[0])/m[1],R=r=>[X(r[0]),r[1],X(r[2]),r[3]];
  const o=JSON.parse(JSON.stringify(src));
  ['water','sway','bob'].forEach(k=>{if(o[k])o[k]=o[k].filter(v=>!v.w).map(v=>Object.assign(v,{r:R(v.r)}))});
  if(o.lights)o.lights=o.lights.filter(v=>!v.w).map(v=>Object.assign(v,{p:[X(v.p[0]),v.p[1]],r:v.r/m[1]}));
  if(o.smoke)o.smoke.r=R(o.smoke.r);if(o.under)o.under.r=R(o.under.r);if(o.ring)o.ring=[X(o.ring[0]),o.ring[1],o.ring[2]];
  if(o.cyc)o.cyc.x=X(o.cyc.x);if(o.rays)o.rays.p=[X(o.rays.p[0]),o.rays.p[1]];
  return o}

/* ---------------- shader ---------------- */
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
function FS(c){const n=a=>a?a.length:0,f=c.fx||{};
 const def=[['NW',n(c.water)],['NS',n(c.sway)],['NB',n(c.bob)],['NL',n(c.lights)],['RAYS',c.rays?1:0],['FOG',c.fog?1:0],['SKY',c.sky?1:0],
  ['STARS',f.stars?1:0],['SHIM',f.shim?1:0],['VERT',f.vert?1:0],['CAUS',f.caus?1:0],['CYC',c.cyc?1:0],['UNDER',c.under?1:0],['SMOKE',c.smoke?1:0],['RING',c.ring?1:0],['DUSK',c.dusk?1:0],['OCT',MOBILE?3:4]];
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
uniform vec4 uRy,uRyC,uF,uFP,uSk,uFx,uU,uRg,uG,uSm;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float rm(vec2 p,vec4 r){const float e=.022;return smoothstep(r.x-e,r.x+e,p.x)*smoothstep(r.z+e,r.z-e,p.x)*smoothstep(r.y-e,r.y+e,p.y)*smoothstep(r.w+e,r.w-e,p.y);}
void main(){
 float t=uA.x,zoom=uA.y,par=uA.z,rev=uA.w,mono=uB.x,ptrA=uB.y,ia=uB.w;
 vec2 uv=v;float ca=uRes.x/uRes.y;vec2 p=uv;
 if(ca>ia)p.y=(uv.y-.5)*ia/ca+.5;else p.x=(uv.x-.5)*ca/ia+.5;
 p=(p-.5)/zoom+.5+uE.zw;
#if VERT
 {float d0=texture2D(uD,p).r;p=(p-vec2(.5,.44))*(1.+uFx.z*sin(t*.29)*(1.-d0))+vec2(.5,.44);}
#endif
 vec2 off=uC.xy*par;float d=texture2D(uD,p).r;vec2 p1=p+off*(d-.5);d=texture2D(uD,p1).r;p=p+off*(d-.5);
#if NS>0
 for(int i=0;i<NS;i++){vec4 r=uS[i],s=uSP[i];float w=rm(p,r);float k=s.w>.5?clamp((r.w-p.y)/(r.w-r.y),0.,1.):(s.w<-.5?clamp((p.y-r.y)/(r.w-r.y),0.,1.):1.);
  p.x+=w*k*s.x*(sin(t*s.z+p.y*s.y+p.x*3.)+.5*sin(t*s.z*1.73+p.x*s.y*.7+1.3));}
#endif
#if NB>0
 for(int i=0;i<NB;i++){vec4 r=uBo[i],s=uBP[i];float ph=t*s.z+float(i)*1.7;float w=rm(p,r);if(s.w>0.)w*=smoothstep(s.w-.08,s.w+.04,d);
  vec2 c=vec2((r.x+r.z)*.5,r.w);vec2 q=p-c;float an=sin(ph)*s.y;vec2 qa=vec2(q.x*ia,q.y);qa=vec2(qa.x*cos(an)-qa.y*sin(an),qa.x*sin(an)+qa.y*cos(an));
  p=mix(p,c+vec2(qa.x/ia,qa.y)+vec2(0.,cos(ph*1.1)*s.x),w);}
#endif
 float wat=0.;
#if NW>0
 for(int i=0;i<NW;i++){vec4 r=uW[i],s=uWP[i];float w=rm(p,r);if(w>0.){wat=max(wat,w);
  float pr=mix(.45,1.4,clamp((p.y-r.y)/(r.w-r.y),0.,1.));
  vec2 nn=vec2(vn(vec2(p.x*s.y*.25,p.y*s.y+t*s.z))-.5,vn(vec2(p.x*s.y*.5+t*s.z*.6,p.y*s.y*1.3))-.5);
  p+=w*pr*s.x*(nn*2.+vec2(0.,sin(p.y*s.y*1.5-t*s.z*2.)*.5));
  p.y+=w*pr*s.w*(sin(p.x*5.+t*.55)+.6*sin(p.x*11.-t*.9));}}
#endif
#if RING
 {vec2 q=(p-uRg.xy)*vec2(ia,ia*3.2);float r=length(q)+1e-4;p+=(q/r)*vec2(1./ia,1./(ia*3.2))*sin(r*55.-t*2.2)*uRg.z*exp(-r*2.2)*smoothstep(0.,.04,r);}
#endif
#if SMOKE
 {float w=rm(p,uSm);p+=w*uFx.w*vec2(vn(vec2(p.x*14.,p.y*9.+t*.55))-.5,vn(vec2(p.x*9.+3.,p.y*14.+t*.75))-.5);}
#endif
 d=texture2D(uD,p).r;
 float sky=0.;
#if SKY
 sky=smoothstep(uSk.x,uSk.x*.25,d);
 if(sky>0.){vec2 sp=p*vec2(2.,3.);float n1=fbm(sp+vec2(t*uSk.z,0.));float n2=fbm(sp*1.3+vec2(-t*uSk.z*.6,t*uSk.z*.2)+5.);p+=sky*uSk.y*vec2(n1-.5,n2-.5);}
#endif
 p=clamp(p,.001,.999);
 vec3 c=texture2D(uI,p).rgb;float lum=dot(c,vec3(.299,.587,.114));
#if SKY
 if(sky>0.){float cs=fbm(p*vec2(3.,5.)+vec2(t*uSk.z*1.6,0.));c*=1.-sky*uSk.w*(cs-.45)*2.;}
#endif
 if(wat>0.){float g=vn(vec2(p.x*230.,p.y*60.+t*1.2))*vn(vec2(p.x*90.-t*.7,p.y*150.));c+=wat*smoothstep(.55,.92,g)*smoothstep(.3,.8,lum)*.32;}
#if SHIM
 {float gr=c.g-max(c.r*.92,c.b);float m=smoothstep(0.,.08,gr);vec2 cl=floor(p*vec2(320.,180.));float rn=h21(cl);float tw=pow(max(0.,sin(t*(1.+rn*2.)+rn*40.)),22.);
  c+=m*tw*step(.84,rn)*vec3(.6,1.,.7)*.95;c=mix(c,c*vec3(.94,1.07,.98),m*(.2+.08*sin(t*.7+p.x*9.)));}
#endif
#if STARS
 {vec2 g=p*vec2(170.,96.);vec2 cl=floor(g);float rn=h21(cl);vec2 fq=fract(g)-.5-(vec2(h21(cl+3.),h21(cl+7.))-.5)*.6;
  float st=smoothstep(.1,0.,length(fq))*step(.94,rn)*(.45+.55*sin(t*(1.3+rn*3.)+rn*20.));c+=st*(1.-d)*smoothstep(.45,.0,p.y)*vec3(1.,.97,.9)*.9;}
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
#if FOG
 {vec2 fq=uv*vec2(1.6*max(ca,1.),3.2);float f1=fbm(fq+vec2(t*uFP.w,0.));float f2=fbm(fq*1.9+vec2(-t*uFP.w*1.4,t*.004)+7.);
  float band=smoothstep(uFP.x-.12,uFP.x+.1,p.y)*smoothstep(uFP.y+.12,uFP.y-.05,p.y);
  float dens=uF.w*(band+uFP.z*(1.-d)*.8)*(f1*.75+f2*.5-.3);c=mix(c,uF.rgb,clamp(dens,0.,.78));}
#endif
#if NL>0
 for(int i=0;i<NL;i++){vec4 L=uL[i],C=uLC[i];vec2 q=(p-L.xy)*vec2(1.,1./ia);float r=length(q)/L.z;
  float fl=1.-L.w*(.55+.45*sin(t*9.+float(i)*7.))*vn(vec2(t*5.,float(i)*3.));float hl=exp(-r*r*1.2)*.9+exp(-r*1.6)*.28;
  vec3 Lc=C.rgb*hl*C.w*fl;c=1.-(1.-c)*(1.-clamp(Lc,0.,1.));}
#endif
 if(ptrA>0.){vec2 q=(uv-uE.xy)*vec2(ca,1.);c*=1.+ptrA*.2*exp(-dot(q,q)*5.);}
#if DUSK
 c*=1.-uB.z*smoothstep(.6,0.,p.y);
#endif
 c*=uG.rgb;c=mix(vec3(dot(c,vec3(.333))),c,uG.w);
 if(mono>0.){float l=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(l)*vec3(1.06,.97,.82),mono);}
 if(rev<1.){vec2 q=(uv-uC.zw)*vec2(ca,1.);float dist=length(q)/max(ca,1.);
  float n=fbm(uv*vec2(ca,1.)*2.4+uC.zw*17.)-.5;float n2=fbm(uv*vec2(ca,1.)*11.+3.)-.5;
  float e=rev*1.75-.12-dist+n*.46+n2*.1;float a=smoothstep(0.,.022,e);
  float fr=smoothstep(-.004,.02,e)-smoothstep(.03,.15,e);vec3 ink=vec3(.035,.03,.024);
  c=mix(c,ink,fr*.9);float halo=smoothstep(-.07,0.,e)*(1.-a)*.85;float A=max(a,halo);
  gl_FragColor=vec4(mix(ink,c,a)*A,A);return;}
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
if(coarse&&'DeviceOrientationEvent' in window&&typeof DeviceOrientationEvent.requestPermission!=='function'){
  addEventListener('deviceorientation',e=>{if(e.gamma==null)return;P.tx=clamp(e.gamma/40,-.5,.5);P.ty=clamp((e.beta-45)/50,-.5,.5)},{passive:true})}

/* ---------------- the living plate ---------------- */
const LIVES=[];const CAP=MOBILE?3:7;
const vio=new IntersectionObserver(es=>es.forEach(e=>{const l=e.target.__live;if(l)l.visible=e.isIntersecting}),{rootMargin:'160px 0px'});
class Live{
 constructor(img,o){this.img=img;this.o=o||{};this.kind=this.o.kind||'band';this.key=this.o.key||keyFor(img);this.reveal=this.o.reveal==null?1:this.o.reveal;
  this.inkO=this.o.inkO||[.5,.55];this.mono=0;this.zx=0;this.active=true;this.visible=false;this.hover=false;this.gl=null;this.t0=now()-Math.random()*20000;this.lastWant=now();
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
   const U=n=>gl.getUniformLocation(pr,n);this.u={};['uRes','uA','uB','uC','uE','uRy','uRyC','uF','uFP','uSk','uFx','uU','uRg','uG'].forEach(n=>this.u[n]=U(n));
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
  arr('uL',c.lights,w=>[w.p[0],w.p[1],w.r,w.fl]);arr('uLC',c.lights,w=>[...w.c,w.i]);
  if(c.rays){u4('uRy',[c.rays.p[0],c.rays.p[1],c.rays.s,0]);u4('uRyC',[...c.rays.c,1])}
  if(c.fog){u4('uF',[...c.fog.c,c.fog.d]);u4('uFP',[c.fog.b[0],c.fog.b[1],c.fog.far,c.fog.s])}
  if(c.sky)u4('uSk',[c.sky.th,c.sky.w,c.sky.s,c.sky.sh]);
  const f=c.fx||{};u4('uFx',[c.cyc?c.cyc.a:0,c.cyc?c.cyc.x:0,f.vert||0,c.smoke?c.smoke.a:0]);u4('uSm',c.smoke?c.smoke.r:[0,0,0,0]);
  u4('uU',c.under?c.under.r:[0,0,0,0]);u4('uRg',c.ring?[c.ring[0],c.ring[1],c.ring[2],0]:[0,0,0,0]);
  u4('uG',c.grade||[1,1,1,1])}
 place(){const im=this.img,cv=this.cv;if(!cv)return;const w=im.offsetWidth,h=im.offsetHeight;
  cv.style.left=im.offsetLeft+'px';cv.style.top=im.offsetTop+'px';cv.style.width=w+'px';cv.style.height=h+'px';
  const s=Math.min(devicePixelRatio||1,MOBILE?1.5:1.25)*(this.kind==='hover'?.9:1);const W=Math.max(2,Math.round(w*s)),H=Math.max(2,Math.round(h*s));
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
  else{cx=-P.x*1.25+Math.sin(t*.071)*.45+Math.sin(t*.023)*.25;cy=-P.y*.9+Math.cos(t*.053)*.3;
    const push=.5-.5*Math.cos(t*2*Math.PI/46);zoom=1.055+.045*push+this.zx;
    if(this.kind==='band'){const pr=clamp(-r.top/Math.max(1,r.height));zoom+=pr*.09;pan=[0,pr*.025]}
    if(P.cx>=0&&!MOBILE){lp=[clamp((P.cx-r.left)/r.width,-1,2),clamp((P.cy-r.top)/r.height,-1,2)];ptrA=.55}}
  gl.uniform2f(u.uRes,this.W,this.H);
  gl.uniform4f(u.uA,t,zoom,c.par||.03,reduce?1:this.reveal);
  gl.uniform4f(u.uB,this.mono,ptrA,c.dusk||0,this.ia);
  gl.uniform4f(u.uC,reduce?0:cx,reduce?0:cy,this.inkO[0],this.inkO[1]);
  gl.uniform4f(u.uE,lp[0],lp[1],pan[0],pan[1]);
  gl.drawArrays(gl.TRIANGLES,0,3)}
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
  const words=s=>s.split(/(\s+)/).map(w=>!w?'':/^\s+$/.test(w)?' ':`<span class="w" aria-hidden="true">${[...w].map(ch=>`<span class="ch" style="--i:${i++}">${ch.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>`).join('')}</span>`).join('');
  el.innerHTML=[...el.childNodes].map(n=>n.nodeName==='BR'?'<br>':words(n.textContent)).join('');
  el.classList.add('split')}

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
 night(o){const st=every(.7,1.4,()=>{for(let i=0;i<3;i++)setTimeout(()=>blip(o,{type:'sine',f:4400,q:8,dur:.025,v:.018}),i*45)});return[{stop:st}]}
};
const SCENE={home:['wind','pad'],'hero-stitched-world':['wind','pad'],oz:['wind','bright'],wonderland:['clock','eerie','room'],sherlock:['rain','street','hooves'],
 lovecraft:['sea','dread','thunder'],dracula:['gale','rain','thunder'],verne:['under','bubbles'],olympus:['pad','high','farthunder'],camelot:['lake','wind','pad'],
 'treasure-island':['surf','wind'],neverland:['calm','night','bright'],forge:['fire','wind'],people:['room','fire','slowclock'],journeys:['under','bubbles'],atlas:['lake','wind'],unlock:['bright','night'],ledger:['room','slowclock'],worlds:['surf','wind']};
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
  if(kind==='ink'){blip(o,{type:'sine',f:70,f2:38,q:.5,dur:2.4,v:.4,ft:'lowpass',at:.3});blip(o,{f:400,q:.4,dur:2,v:.18,ft:'lowpass',at:.6})}}
let sndBtn=null;
function ui(){if(!sndBtn)return;sndBtn.setAttribute('aria-pressed',S.on?'true':'false');sndBtn.classList.toggle('on',S.on);$('.snd-l',sndBtn).textContent=S.on?'Sound on':'Sound'}
function mountSound(){const bar=$('#bar');if(!bar)return;sndBtn=D.createElement('button');sndBtn.className='snd';sndBtn.type='button';sndBtn.setAttribute('aria-pressed','false');
  sndBtn.setAttribute('aria-label','Ambient sound, generated for each world. Off by default.');
  sndBtn.innerHTML='<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M2 7h5l6-5v16l-6-5H2z" fill="none" stroke="currentColor" stroke-width="1.3"/><path class="w1" d="M17 6c2 2 2 6 0 8" fill="none" stroke="currentColor" stroke-width="1.3"/><path class="w2" d="M20.5 3c4 4 4 10 0 14" fill="none" stroke="currentColor" stroke-width="1.3"/><path class="x" d="M18 7l6 6M24 7l-6 6" stroke="currentColor" stroke-width="1.3"/></svg><span class="snd-l">Sound</span>';
  const mb=$('#menuBtn',bar);bar.insertBefore(sndBtn,mb);
  sndBtn.addEventListener('click',()=>{if(S.on){soundOff();try{localStorage.setItem('pdw-sound','0')}catch(e){}}else{soundOn();try{localStorage.setItem('pdw-sound','1')}catch(e){}}});
  let pref='0';try{pref=localStorage.getItem('pdw-sound')||'0'}catch(e){}
  if(pref==='1'){const arm=()=>{removeEventListener('pointerdown',arm);removeEventListener('keydown',arm);if(!S.on)soundOn()};addEventListener('pointerdown',arm);addEventListener('keydown',arm)}}

/* ---------------- page-to-page: ink floods the page, then the next world blooms out of it ---------------- */
function inkWipe(href){const cv=D.createElement('canvas');cv.className='inkwipe';D.body.appendChild(cv);const W=cv.width=Math.ceil(innerWidth/2),H=cv.height=Math.ceil(innerHeight/2),x=cv.getContext('2d');
  const md=Math.hypot(W,H);const blots=[...Array(9)].map((_,i)=>({x:i===0?P.cx>=0?P.cx/2:W/2:Math.random()*W,y:i===0?P.cy>=0?P.cy/2:H/2:Math.random()*H,d:i===0?0:.08+Math.random()*.25,s:.6+Math.random()*.7,ph:Math.random()*9}));
  const t0=now(),dur=reduce?10:640;sfx('page');let gone=false;
  (function f(){const k=clamp((now()-t0)/dur);x.clearRect(0,0,W,H);x.fillStyle='#0b0a09';
    for(const b of blots){const e=eio(clamp((k-b.d)/(1-b.d)));if(e<=0)continue;const r=e*md*b.s*1.15;x.beginPath();
      for(let a=0;a<=64;a++){const an=a/64*Math.PI*2,rr=r*(1+.16*Math.sin(an*5+b.ph)+.08*Math.sin(an*13+b.ph*2));a?x.lineTo(b.x+Math.cos(an)*rr,b.y+Math.sin(an)*rr):x.moveTo(b.x+Math.cos(an)*rr,b.y+Math.sin(an)*rr)}x.fill();
      for(let s=0;s<6;s++){const an=b.ph+s*1.1,rr=r*(1.08+.2*((s*37)%5)/5);x.beginPath();x.arc(b.x+Math.cos(an)*rr,b.y+Math.sin(an)*rr,Math.max(.5,r*.03*(1+s%3)),0,7);x.fill()}}
    if(k<1)requestAnimationFrame(f);else if(!gone){gone=true;x.fillRect(0,0,W,H);try{sessionStorage.setItem('pdw-ink','1')}catch(e){}location.href=href}})();
  setTimeout(()=>{if(!gone){gone=true;location.href=href}},1400)}
D.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a)return;
  const url=new URL(a.getAttribute('href'),location.href);if(url.origin!==location.origin||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
  if(url.pathname===location.pathname&&(url.hash||url.search===location.search))return;e.preventDefault();inkWipe(url.href)});
addEventListener('pageshow',e=>{if(e.persisted)$$('.inkwipe').forEach(c=>c.remove())});

/* ---------------- attach life ---------------- */
function boot(){
  mountSound();
  if(reduce){html.classList.remove('pdw-boot','pdw-intro');return}
  // bands and hero
  const hero=$('#hero');
  $$('.band').forEach((b,i)=>{const img=$('.band-art img',b);if(!img)return;const l=new Live(img,{kind:'band',key:b.dataset.band,inkO:[.28+Math.random()*.2,.62]});autoInk(l,60,1900);split($('.band-h',b));
    setTimeout(()=>$('.band-h',b)&&$('.band-h',b).classList.add('lit'),450)});
  if(hero){const img=$('.hero-art img',hero);const l=new Live(img,{kind:'hero',key:'hero-stitched-world',inkO:[.66,.5]});l.reveal=0;intro(l)}
  // the worlds journey: one living plate per scene, ink between worlds
  const J=window.__pdw;
  if(J&&J.scenes){J.scenes.forEach((s,i)=>{const l=new Live(s.img,{kind:'scene',key:s.key,host:s.el,inkO:[[.5,.55],[.18,.7],[.82,.35],[.5,.2],[.25,.3],[.75,.75],[.5,.85],[.15,.45],[.85,.6],[.5,.5]][i%10]});l.active=i===0;s.live=l});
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
  if(!first){if(tome)tome.remove();autoInk(l,80,2000);l.mono=0;setTimeout(titleIn,500);return}
  let speed=1,T0=now(),done=false;const at=ms=>T0+ms/speed;
  l.zx=.2;l.mono=1;l.reveal=0;
  const steps=[[120,()=>tome&&tome.classList.add('open')],[900,()=>{tome&&tome.classList.add('turn');sfx('page')}],[1250,()=>{l.inkStart=now();l.inkDur=2500/speed;sfx('ink')}],
    [2050,()=>tome&&tome.classList.add('fade')],[2500,titleIn],[3300,()=>html.classList.add('pdw-intro-done')],[4300,finish]];
  let si=0;
  function finish(){if(done)return;done=true;html.classList.remove('pdw-intro');html.classList.add('pdw-intro-done');tome&&tome.remove();l.reveal=1;l.inkStart=null}
  const skip=()=>{if(done)return;speed=6;T0=now()-(now()-T0)*1;};
  tome&&tome.addEventListener('click',skip);addEventListener('keydown',skip,{once:true});addEventListener('wheel',skip,{once:true,passive:true});
  const tick=()=>{if(done)return;const tn=now();while(si<steps.length&&tn>=T0+steps[si][0]/speed){steps[si][1]();si++}
    const e=(tn-T0)*speed;l.mono=1-eio((e-1700)/2000);l.zx=.2*(1-eo(e/4300));if(si<steps.length)requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
  setTimeout(()=>{if(!l.gl){/* no WebGL: let the paper plate show */l.reveal=1;html.classList.remove('pdw-boot')}},2600)}

/* ---------------- loop ---------------- */
let last=now(),hidden=false;D.addEventListener('visibilitychange',()=>{hidden=D.hidden});
function loop(tn){requestAnimationFrame(loop);const dt=Math.min(.05,(tn-last)/1000);last=tn;if(hidden)return;
  P.x+=(P.tx-P.x)*.045;P.y+=(P.ty-P.y)*.045;pool(tn);
  for(const l of LIVES){if(!l.gl)continue;
    if(l.inkStart){const k=(tn-l.inkStart)/l.inkDur;if(k>=0){l.reveal=eio(k);if(k>=1)l.inkStart=null}}
    if(!l.visible&&l.reveal>=1)continue;if(l.kind==='scene'&&!l.active)continue;l.frame(tn,dt)}}

/* ---------------- hooks for the journey ---------------- */
window.PDWC={sound:sceneSet,sfx,split,ready:i=>{const J=window.__pdw;const s=J&&J.scenes&&J.scenes[i];return !!(s&&s.live&&s.live.gl)}};
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
