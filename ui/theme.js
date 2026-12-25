'use strict';
const MAC=/Mac/.test(navigator.platform);if(MAC)document.documentElement.dataset.os='mac';
/* Colours. Loaded first, so a dark window never flashes white.
     theme   light, dark, or whatever the computer uses
     page    the background: "blush" or any "#rrggbb"
     accent  buttons and panels: a name below or any "#rrggbb"
   Only the default look is written down (room.css). Every other one is worked out here, in OKLCH,
   where "as light as" means the same for every hue. Text always keeps enough contrast. */
const DYE={berry:'#8a1c4a',rose:'#b83d68',plum:'#6d3a8c',sage:'#4c6f56',blush:'#f8eeed'},hexOf=v=>DYE[v]||v;
const within=(v,a,b)=>Math.max(a,Math.min(b,v)),lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,rgbOf=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255));
/* "#rrggbb" -> [lightness 0-1, strength, hue 0-360] */
function lch(h){const [r,g,b]=rgbOf(h),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),
 A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;return[.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(A,B),(Math.atan2(B,A)*180/Math.PI+360)%360]}
/* and back; a colour no screen can show gets weaker until one can */
function hex(L,C,H){const a=H*Math.PI/180;L=within(L,0,1);for(;;C=Math.max(0,C-.004)){const A=C*Math.cos(a),B=C*Math.sin(a),l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3,
 v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
 if(C>0&&v.some(x=>x<-.0005||x>1.0005))continue;return'#'+v.map(x=>{x=within(x,0,1);return Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)).toString(16).padStart(2,'0')}).join('')}}
const shine=h=>{const [r,g,b]=rgbOf(h);return .2126*r+.7152*g+.0722*b},contrast=(a,b)=>{const x=shine(a),y=shine(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* the nearest shade of a colour that can be read on `on` */
function readable(L,C,H,on,min){const d=shine(on)>.18?-.01:.01;let h=hex(L,C,H);while(contrast(h,on)<min&&L>0&&L<1)h=hex(L+=d,C,H);return h}

function pageColours(page,dark){const [l,c,h]=lch(hexOf(page)),
 light=()=>{const C=Math.min(c,.07),L=within(l,.915,.985),card=hex(Math.min(.992,L+.03),C*.4,h);return{bg:hex(L,C,h),side:hex(L-.012,C*1.15,h),card,line:hex(L-.06,C*1.3+.004,h),fill:hex(L-.024,C*1.2,h),fill2:hex(L-.08,C*1.5+.004,h),ink:hex(.27,Math.min(.05,.015+C),h),soft:readable(.53,Math.min(.05,.01+C),h,hex(L-.024,C*1.2,h),4.6),faint:hex(.66,Math.min(.05,.01+C),h)}},
 night=()=>{const C=Math.min(l<.4?c:c*1.6,.055),L=l<.4?within(l,.16,.27):.215,card=hex(L+.05,C,h);return{bg:hex(L,C,h),side:hex(L+.022,C,h),card,line:hex(L+.125,C*1.05,h),fill:hex(L+.09,C*1.05,h),fill2:hex(L+.18,C*1.1,h),ink:hex(.955,Math.min(.014,C),h),soft:readable(.78,Math.min(.04,C),h,hex(L+.09,C,h),4.6),faint:hex(.63,Math.min(.045,C),h)}};
 const p=light();return{...(dark?night():p),paper:p.card,'paper-fill':p.fill,'paper-line':p.fill2,deep:p.ink,'deep-soft':p.soft,veil:hex(.24,Math.min(c,.045),h)}}
function accentColours(accent,dark,card,paper){let [L,C,h]=lch(hexOf(accent));L=within(L,dark?.36:.24,.9);const white='#fff8f8',ink=hex(.22,Math.min(C,.05),h);let a1=hex(L,C,h),l=L;
 for(;contrast(a1,white)<4.5&&L-l<.08;a1=hex(l,C,h))l-=.01;
 const pale=contrast(a1,white)<4.5;if(pale)a1=hex(l=L,C,h);if(pale&&contrast(a1,ink)<6)a1=readable(L,C,h,ink,6);const a2=pale?readable(l-.05,C,h,ink,5):hex(Math.max(.16,l-.1),C*.85,h),on=pale?ink:white,D=Math.min(C,.11);
 return{a1,a2,on,'on-soft':readable(pale?.36:.88,Math.min(C,.045),h,pale?a2:a1,4.5),hand:pale?ink:'#e8c08e',pink:readable(dark?.8:l,Math.min(C,dark?.12:.3),h,card,4.5),arc:readable(l,C,h,paper,3),
  ...(dark?{d1:hex(.4,D*.8,h),d2:hex(.3,D*.5,h),'d-line':hex(.45,D*.8,h),'d-ink':hex(.96,D*.12,h),'d-soft':hex(.86,D*.4,h)}:{d1:hex(.885,D*.65,h),d2:hex(.94,D*.35,h),'d-line':hex(.84,D*.55,h),'d-ink':hex(.28,D*.6,h),'d-soft':hex(.42,D*.8,h)})}}

const winDark=matchMedia('(prefers-color-scheme: dark)'),root=document.documentElement;
const isDark=()=>root.dataset.theme==='dark',darkFor=t=>t==='dark'||t==='auto'&&winDark.matches;
/* everything one look needs; the default page and the default accent add nothing */
function coloursFor({theme,page,accent}){const dark=darkFor(theme),p=page==='blush'?{}:pageColours(page,dark);return{...p,...(accent==='berry'?{}:accentColours(accent,dark,p.card||(dark?'#2d1b24':'#fffaf9'),p.paper||'#fffaf9'))}}
let look={theme:'light',page:'blush',accent:'berry'},worn=[];
function setLook(n){look={theme:n.theme||look.theme,page:n.page||look.page,accent:n.accent||look.accent};let v={};
 try{v=coloursFor(look)}catch(e){look.page='blush';look.accent='berry'}
 root.dataset.theme=darkFor(look.theme)?'dark':'light';worn.forEach(k=>root.style.removeProperty(k));worn=Object.keys(v).map(k=>'--'+k);worn.forEach(k=>root.style.setProperty(k,v[k.slice(2)]));
 try{localStorage.look=JSON.stringify(look)}catch(e){}}
const sameLook=s=>['theme','page','accent'].every(k=>look[k]===s[k]);
winDark.addEventListener('change',()=>setLook({}));
try{setLook(JSON.parse(localStorage.look||'null')||{theme:localStorage.theme,accent:localStorage.accent})}catch(e){setLook({})}
