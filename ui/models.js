'use strict';
/* Every minecraft_pets character, prop and power, made of little boxes. Reviewed on their own models page. */
/* ---------- box helpers ---------- */
const geo=new THREE.BoxGeometry(1,1,1),mats={};
/* the pictures are drawn once and are tiny. Without this, Safari's engine gives every one of them
   a surface on the graphics card: 300 of them, about 20 MB */
const SOFT={willReadFrequently:true};
const mat=(c,glow)=>mats[c+!!glow]||(mats[c+!!glow]=glow?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshLambertMaterial({color:c}));
/* B(parent, x, bottom y, z, width, height, depth, colour, glow) */
function B(g,x,y,z,w,h,d,c,glow){const m=new THREE.Mesh(geo,mat(c,glow));m.scale.set(w,h,d);m.position.set(x,y+h/2,z);g.add(m);return m}
function G(g,x=0,y=0,z=0){const n=new THREE.Group();n.position.set(x,y,z);g.add(n);return n}
const K='#2a1720',W='#ffffff',BL='#ff7f9f',TEAR='#5cc4f2';
/* a face made of little boxes; y = eye line, z = front of the body, e = eye spacing */
function face(g,y,z,mood,e=2.6,blush=BL,mouth=true,ink=K){
 const q=(x,yy,w,h,c)=>B(g,x,yy,z+.1,w,h,.4,c);
 for(const s of[-1,1]){const x=s*e;
  if(mood==='asleep')q(x,y+.3,2.2,.6,ink);
  else if(mood==='love'){q(x-.7,y+1.2,1.1,1.1,'#ff3f7f');q(x+.7,y+1.2,1.1,1.1,'#ff3f7f');q(x,y+.5,2.4,.9,'#ff3f7f');q(x,y-.2,1.1,.8,'#ff3f7f')}
  else if(mood==='party'){q(x,y+1.2,1.1,.7,ink);q(x-.9,y+.5,.7,.9,ink);q(x+.9,y+.5,.7,.9,ink)}
  else if(mood==='tired'){q(x,y,2,1,ink);q(x,y+1,2.3,.5,'#a889b8');q(x,y-.7,2,.4,'#a889b8')}
  else if(mood==='sour'){q(x-s*.5,y+.5,1.2,.7,ink);q(x+s*.5,y+1.2,1.2,.7,ink);q(x+s*.5,y-.2,1.2,.7,ink)}
  else{q(x,y,2,2.2,ink);B(g,x-.45,y+1.15,z+.3,.8,.8,.3,W);if(mood==='worried'){q(x-s*.4,y+3,1.2,.5,ink);q(x+s*.6,y+2.5,1.1,.5,ink)}}
  if(blush&&mood!=='tired')q(s*(e+1.5),y-1.1,1.2,.8,blush)}
 if(mood==='worried')q(e+.2,y-1.6,.8,1.4,TEAR);
 if(mood==='thirsty')q(e+2.2,y+2,.9,1.5,TEAR);
 if(!mouth)return;
 if(mood==='happy'||mood==='love'){q(0,y-2,1.6,.6,ink);q(-1.1,y-1.5,.7,.6,ink);q(1.1,y-1.5,.7,.6,ink)}
 else if(mood==='party'){q(0,y-2.6,2.4,1.7,ink);B(g,0,y-2.5,z+.3,1.4,.7,.3,'#ff5d86')}
 else if(mood==='thirsty')q(0,y-2.3,1.2,1.3,ink);
 else if(mood==='worried'||mood==='sour'){q(0,y-1.6,1.5,.6,ink);q(-1.1,y-2.1,.7,.6,ink);q(1.1,y-2.1,.7,.6,ink)}
 else q(0,y-1.8,1.4,.6,ink);
}
const feet=(g,c,x=2.4,z=1)=>[-1,1].map(s=>B(g,s*x,0,z,2.4,1.4,3,c));

/* ---------- PETS: change boxes and colours here ---------- */
const PETS={
 scrollu(g,m){[-1,1].forEach(s=>B(g,s*2.2,0,.4,2,2,2.6,'#48206e'));
  B(g,0,2,0,9.6,14,3.4,'#7436ad');B(g,0,3,1.7,8,12,.4,'#1b0a2b');
  const eye=G(g,0,10.6,2);B(eye,0,-1.8,0,4.8,3.8,.4,'#d6ff3d',true);const pu=B(eye,0,-1,.3,1.6,2.2,.3,'#1b0a2b');
  B(g,0,14.2,2,5,.8,.4,'#7436ad');const jaw=G(g,0,4,2);B(jaw,0,0,0,6.4,3,.4,'#ff3d7f',true);
  [-2.4,-.8,.8,2.4].forEach(x=>{B(jaw,x,2.1,.3,.9,1,.3,W);B(jaw,x+.0,0,.3,.9,.8,.3,W)});
  const arms=[-1,1].map(s=>{const a=G(g,s*5,9.4,0);B(a,s*.9,-6,0,1.6,6,1.8,'#5b2a8a');B(a,s*.9,-7.2,.3,2.6,1.6,2.6,'#ff3d7f');return a});
  [-1,1].forEach(s=>B(g,s*3.6,16,0,1.8,2,1.8,'#48206e'));return{jaw,arms,pupil:pu}}
};
/* ---------- little pictures: speckles, pixels and boxes that wear them ---------- */
/* a steady "random" number from 0 to 1 for a place and a seed */
const rnd=(x,y,s)=>{let h=Math.imul(Math.round(x*8)+7919,0x27d4eb2d)^Math.imul(Math.round(y*8)+104729,0x165667b1)^Math.imul(Math.round(s*8)+31,0x5bd1e995);h=Math.imul(h^h>>>15,0x2c1b3c6d);h=Math.imul(h^h>>>12,0x297a2d39);return((h^h>>>15)>>>0)/4294967296};
const dot=(c,x,y,f)=>{c.fillStyle=f;c.fillRect(x,y,1,1)};
const fillPx=(c,w,h,f)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)dot(c,x,y,f(x,y))};
const texs={};
function tex(key,w,h,draw){if(texs[key])return texs[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',SOFT),w,h);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return texs[key]=t}
const speck=(a,b,s)=>(c,w,h)=>fillPx(c,w,h,(x,y)=>rnd(x,y,s)<.22?b:a);
/* T(parent, centre, size, [colour, speckle], faces, list) ; every side has its own shade */
const geoS=new THREE.BoxGeometry(1,1,1);{const a=[];[.92,.85,1.06,.63,1,.78].forEach(l=>{for(let i=0;i<4;i++)a.push(l,l,l)});geoS.setAttribute('color',new THREE.Float32BufferAttribute(a,3))}
function S1(g,c,z,m,out){const [w,h,d]=z,W=Math.max(1,Math.round(Math.max(w,d))),H=Math.max(1,Math.round(h)),q=new THREE.MeshBasicMaterial({vertexColors:true,map:tex([m,W,H,'s'].join(),W,H,speck(m[0],m[1],W*7+H))});q.lit=1;out.push(q);const b=new THREE.Mesh(geoS,q);b.scale.set(w,h,d);b.position.set(...c);g.add(b);return b}
function T(g,c,z,m,ov={},out=[],clear){const [w,h,d]=z,f=[['right',d,h,.92],['left',d,h,.85],['top',w,d,1.06],['bottom',w,d,.63],['front',w,h,1],['back',w,h,.78]];
 const ms=f.map(([n,a,b,l],i)=>{const W=Math.max(1,Math.round(a)),H=Math.max(1,Math.round(b)),q=new THREE.MeshBasicMaterial({map:ov[n]||tex([m,W,H,i].join(),W,H,speck(m[0],m[1],W*7+i)),transparent:!!clear,side:clear?THREE.DoubleSide:THREE.FrontSide});q.color.setScalar(l);q.lit=l;out.push(q);return q});
 const b=new THREE.Mesh(geo,ms);b.scale.set(w,h,d);b.position.set(...c);g.add(b);return b}
/* ---------- RANI: the honeybee queen ---------- */
const HONEY=['#ffc93c','#ffb627'],COCOA=['#5b3a29','#6e4632'],BARK=['#3a2620','#4a3024'];
/* one picture per mood, drawn as rows of letters */
const BEE_INK={b:'#6e4632',k:'#2b1d2e',w:'#ffffff',p:'#ff8fab',h:'#ff4f8b',t:'#ff6f91',s:'#6ec6ff',l:'#c9a0dc',o:'#f0a01c',r:'#ff5a4f'},BEE_TOP='bb.b..b.bb',BEE_FACE={
 happy:['','..wk..wk..','..kk..kk..','.pp....pp.','...k..k...','....kk....'],
 love:['','.h.h..h.h.','.hhh..hhh.','..h....h..','.p.k..k.p.','....kk....'],
 party:['','..k....k..','.k.k..k.k.','.p......p.','...kkkk...','...kttk...','....kk....'],
 tired:['','..oo..oo..','..kk..kk..','..ll..ll..','','....kk....'],
 thirsty:['.........s','..wk..wk.s','..kk..kk..','.p......p.','....kk....','....kk....'],
 worried:['','..wk..wk..','..kk..kk..','..s.......','..s.kk....','...k..k...'],
 angry:['.kk....kk.','..kk..kk..','..wk..kw..','.r......r.','....kk....','...k..k...'],
 asleep:['','','..kk..kk..','.pp....pp.','....kk....']};
const beeFace=m=>tex('rani-'+m,10,8,c=>{speck(...HONEY,41)(c,10,8);[BEE_TOP,...(BEE_FACE[m]||BEE_FACE.happy)].forEach((row,y)=>[...row].forEach((q,x)=>BEE_INK[q]&&dot(c,x,y,BEE_INK[q])))});
/* honey and cocoa bands; along() says how far from the face a pixel is */
const BANDS=[[3,4],[7,8]],beeCoat=(key,w,h,along)=>tex('coat-'+key,w,h,c=>fillPx(c,w,h,(x,y)=>{const far=along(x,y);return(BANDS.some(([a,b])=>far>=a&&far<=b)?COCOA:HONEY)[rnd(x,y,w+h*3)<.24?1:0]}));
PETS.rani=(root,m,fit=0)=>{const g=G(root),mats=[],box=(c,z,q,faces)=>T(g,c,z,q,faces||{},mats);g.scale.setScalar(.8);
 box([0,6,0],[10,8,12],HONEY,{front:beeFace(m),right:beeCoat('r',12,8,x=>x),left:beeCoat('l',12,8,x=>11-x),top:beeCoat('t',10,12,(x,y)=>11-y),bottom:tex('beebelly',10,12,speck(...COCOA,43))});
 for(const side of [-1,1]){box([side*2.5,11.5,4.5],[1,3,1],BARK);box([side*3.5,12.5,4.5],[1,1,1],BARK);for(const z of [-3,3])box([side*2.5,1,z],[1,2,1],COCOA)}
 box([0,5,-6.75],[1,1,1.5],BARK);
 /* heart-lace wings: white frame, see-through panes, a heart in the middle, and a small wing behind */
 const lace=(key,rows)=>tex(key,rows[0].length,rows.length,c=>rows.forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='.')dot(c,x,y,q==='p'?'rgba(255,255,255,.38)':q==='h'?((x+y)%3?'#ffc4d8':'#ffb0ca'):(x*3+y*5)%7<2?'#e4e9fb':'#ffffff')})));
 const big=lace('wingbig',['...WWWWW...','.WWpppppWW.','WpphhphhppW','WphhhhhhhpW','WphhhhhhhpW','WpphhhhhppW','.WpphhhppW.','..WpphppW..','...WWWWW...']),small=lace('wingsmall',['.WWWWW.','WphphpW','WphhhpW','WpphppW','.WWWWW.']),none=tex('none',1,1,()=>{});
 const wings=[-1,1].map(s=>{const w=G(g,s*2.4,10.3,-.6);w.rotation.y=s*.32;w.rotation.x=.55;[[big,4.6,0,0,9,7.4],[small,3,-.5,-4.6,5.6,4]].forEach(([t,x,y,z,a,b])=>T(w,[s*x,y+.2,z],[a,.3,b],['#ffffff','#ffffff'],{top:t,bottom:t,left:none,right:none,front:none,back:none},mats,true));return w});
 /* and a crown */
 const C=['#ffd84a','#ffc21f'];if(fit!==1&&fit!==2){T(g,[0,10.6,1.2],[5,1.2,4],C,{},mats);[[-2,3],[0,3.6],[2,3]].forEach(([x,h])=>[-.3,2.7].forEach(z=>T(g,[x,10+h/2,z],[1,h,1],C,{},mats)));T(g,[0,10.7,3.3],[1,1,.4],['#ff4f8b','#ff4f8b'],{},mats)}
 if(fit)FITS.rani[fit]((c,z,q)=>T(g,c,z,q,{},mats));
 return{wings,mats}};
function lilac(g){const f=tex('lilac',16,16,(c)=>{speck('#ece4ff','#e0d5ff',21)(c,16,16);[[3,3],[11,4],[6,10],[13,12],[2,13],[9,7]].forEach(([a,b])=>{dot(c,a,b,'#ffd23f');[[-1,0],[1,0],[0,-1],[0,1]].forEach(([x,y])=>dot(c,a+x,b+y,'#ffb3cd'))})});T(g,[0,-.75,0],[16,1.5,16],['#d9ccff','#cdbdff'],{top:f})}
/* ---------- FLOWERS: sunflower and hibiscus, sculpted from little cubes ---------- */
const flowerMat=new THREE.MeshLambertMaterial({color:'#ffffff'});
/* draws a list of cubes [x,y,z,w,h,d,colour] in one go, so a full garden stays fast */
function cubes(g,list){const m=new THREE.InstancedMesh(geo,flowerMat,list.length),o=new THREE.Object3D(),c=new THREE.Color();list.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.scale.set(q[3],q[4],q[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(q[6]))});m.frustumCulled=false;g.add(m);return m}
const HIB=[['#e8374a','#d3263c','#f2596a','#8e1228'],['#ff7fb0','#f5629a','#ffa3c7','#b52763'],['#ffa06a','#fa8a4e','#ffbd92','#c04a2a']];
const pickC=(a,x,y,s)=>a[Math.floor(rnd(x+20,y+20,s)*a.length)];
function sunHead(g){const L=[],u=.68;for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const r=Math.hypot(x,y),t=Math.atan2(y,x),edge=6.15+.8*Math.cos(t*12);
  if(r<2.1)L.push([x*u,y*u,.75,u,u,1.1,pickC(['#3f2212','#4c2a16'],x,y,2)]);else if(r<3.2)L.push([x*u,y*u,.55,u,u,1.1,pickC(['#7a4420','#8a5128','#6b3a1a'],x,y,3)]);
  else if(r<edge)L.push([x*u,y*u,.1-(r-3)*.12,u,u,.7,r<4.2?pickC(['#f7a51c','#ffb52e'],x,y,4):pickC(['#ffcf33','#ffdb57','#ffc21f'],x,y,5)])}
 return cubes(g,L)}
function hibHead(g,k=0){const L=[],u=.68,H=HIB[k%3];for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const r=Math.hypot(x,y),t=Math.atan2(y,x)-1.57,c=Math.abs(Math.cos(t*2.5)),edge=3.1+3.7*Math.pow(c,.55);
  if(r<edge)L.push([x*u,y*u,.15+r*.16-(c<.35?.35:0),u,u,.8,r<1.7?H[3]:c<.3?H[1]:r>edge-1.1?H[2]:pickC([H[0],H[0],H[1]],x,y,6)])}
 for(let i=0;i<6;i++)L.push([.3+i*.42,.3+i*.46,1+i*.55,.62,.62,.62,i<4?'#ffc83d':'#ffdf7a']);[[2.9,3.3,4.2],[2.2,3.6,3.9],[3.4,2.6,3.9],[2,2.6,3.6],[3,3,4.8]].forEach((q,i)=>L.push([...q,.55,.55,.55,i%2?'#ffe28a':H[3]]));
 return cubes(g,L)}
/* a whole plant: stem, broad leaves and a head that turns a little */
function flower(parent,hib,n=0){const g=G(parent),L=[],top=hib?7.2+n%3*.7:8.6+n%4*.9,A=['#3f9a3c','#4fae49','#348534'];
 for(let y=0;y<top;y+=.9)L.push([Math.sin(y*.5+n)*.18,y+.45,0,.95,.95,.95,pickC(A,0,y,7)]);
 [-1,1].forEach((s,i)=>{const y0=(hib?1.7:2.2)+i*1.1;[[1,1],[1.9,1.9],[2.7,2.2],[3.5,1.8],[4.2,1]].forEach(([x,h],j)=>L.push([s*x,y0+j*.32,.25,.9,h*.8,1.5-j*.12,j%2?A[1]:A[0]]))});
 cubes(g,L);const h=G(g,0,top+(hib?2.2:2.6),.5);h.rotation.set(-.12,((n*.37)%1-.5)*.7,((n*.61)%1-.5)*.3);hib?hibHead(h,n):sunHead(h);g.head=h;return g}
/* the meadow plate for Toffee and Ladoo: a soft lawn with daisies, grass spilling over the soil, tufts and flowers round the rim.
   w is the width: 16 like Rani's plate, or wider when the lantern needs its own patch on the left */
function meadow(parent,seed,w=16){const g=G(parent),mats=[],e=w-16,put=x=>x<-3?x-e/2:x+e/2,GR=['#a6da84','#98d077','#b8e698'];
 const top=tex('lawn'+seed+w,w*2,32,c=>{fillPx(c,w*2,32,(x,y)=>{const v=Math.sin(x*.42+seed)+Math.sin(y*.5+seed*2)+Math.sin((x+y)*.27)+(rnd(x,y,seed)-.5)*.9;return v>.95?GR[2]:v<-.75?GR[1]:GR[0]});
  [[5,6],[25,4],[28,17],[4,20],[14,27],[23,28],[15,3],[8,13],...(e?[[36,8],[41,24],[33,28]]:[])].forEach(([a,b],i)=>{const q=i%3===1?'#ffc2dc':'#ffffff';[[-1,0],[1,0],[0,-1],[0,1]].forEach(([x,y])=>dot(c,a+x,b+y,q));dot(c,a,b,'#ffd23f')})});
 const soil=n=>tex('soil'+seed+n,n,6,c=>fillPx(c,n,6,(x,y)=>{const drip=2+Math.floor(rnd(x>>1,3,seed)*2.6);return y<drip?(y===drip-1?'#7fbf62':'#98d077'):rnd(x>>1,y>>1,seed+1)<.25?'#b98560':'#c99770'})),side=soil(32),long=soil(w*2);
 T(g,[0,-.75,0],[w,1.5,16],['#c99770','#b98560'],{top,front:long,back:long,left:side,right:side},mats);
 const L=[],C=['#6fb856','#86cb68','#a3dd82'];
 /* a tuft is a little fan: tall in the middle, dark at the root, light at the tip */
 [[-7.2,-6.6,1],[-4.4,-7.3,.8],[4.6,-7.2,1],[7.2,-5.4,.9],[7.3,.6,.7],[-7.3,-1.2,.8],[-7.2,6.9,.75],[7.1,7,.8],[.3,7.4,.5],...(e?[[-2.9,-7.2,.9]]:[])].forEach(([x,z,s])=>{x=put(x);
  [[0,0,2.3],[-.5,.1,1.6],[.5,.1,1.7],[-.95,.2,.95],[.95,.2,1],[.1,.5,1.1]].forEach(([a,b,h])=>{h*=s;const lean=a*.22;L.push([x+a*.8,h*.3,z+b,.42,h*.6,.42,C[0]]);L.push([x+a*.8+lean*.6,h*.72,z+b,.4,h*.34,.4,C[1]]);L.push([x+a*.8+lean*1.3,h*.98,z+b,.36,h*.22,.36,C[2]])})});
 /* daisies and pink ones on short stems */
 [[-6,-7,2.2,0],[6.2,-6.8,2.6,1],[7.2,-2.4,1.8,0],[-7.2,-3.9,1.9,1],[-6.2,7.2,1.3,0],[6,7.3,1.4,1],[-1.2,7.3,.9,0],...(e?[[-2.5,-6.6,2,1]]:[])].forEach(([x,z,h,k])=>{x=put(x);const P=k?'#ff9ec6':'#ffffff';
  L.push([x,h/2,z,.24,h,.24,C[0]],[x+.4,h*.35,z,.6,.22,.36,C[1]]);[[-.52,0],[.52,0],[0,-.52],[0,.52]].forEach(([a,b])=>L.push([x+a,h+.15,z+b,.52,.3,.52,P]));L.push([x,h+.25,z,.54,.42,.54,'#ffcf3a'])});
 cubes(g,L);g.mats=mats;return g}
/* small loose blooms that float in the garden finales */
const bloom=(g,i)=>{const q=G(g);q.scale.setScalar(.36);i%3===0?sunHead(q):hibHead(q,i)};
const ITEM={
 rani:(g,i)=>bloom(g,i)};
const BUD={
 rani(g){const b=G(g,0,3,0);b.scale.setScalar(.42);PETS.rani(b,'happy')}};
let p5=0;
const RING={toffee:'#ff9cc4',rani:'#ffcf3f'};
const GEST={
 rani(p,k,b){p.in.rotation.x=b*.55;p.in.position.y+=b*3;p.in.rotation.z=Math.sin(k*18)*.15*b}};
const BASIC={dance:(p,k,b)=>{p.in.rotation.z=Math.sin(k*25)*.22*b;p.in.position.y+=Math.abs(Math.sin(k*25))*1.6*b},hop:(p,k)=>{p.in.position.y+=Math.abs(Math.sin(k*Math.PI*3))*5},spin:(p,k)=>{p.in.rotation.y=k*Math.PI*4},look:(p,k,b)=>{p.in.rotation.y=Math.sin(k*Math.PI*2)*.9}};
/* the five powers: gesture, orbit, helper, wave, finale */
const LONG=[2.6,3.6,4,2.2,6];
function power(p,n,t){p.look=n===4&&p.id!=='rani'?6:null;p.eat=null;p5=n===4;if(p.pw)p.g.remove(p.pw.g);p.mv=null;p.set(n===0?p.mood==='asleep'?'happy':p.mood:'party');const g=G(p.g),a=[];p.pw={n,t,g,a};const mk=(i,s=1)=>{const o=G(g);ITEM[p.id](o,i);o.s=s;a.push(o);return o};
 if(n===1)for(let i=0;i<6;i++)mk(i);if(n===2)BUD[p.id](g);
 if(n===3)for(let i=0;i<22;i++)a.push(B(g,0,0,0,1.9,1.5,1.9,RING[p.id],true));
 if(n===4){for(let i=0;i<20;i++){const o=mk(i,1.1+(i%3)*.25);o.x=((i*.618)%1-.5)*32;o.y=(i*.271%1)*19+3}const c=mk(1,4.2);c.x=8;c.y=18;c.big=1}}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function powerStep(p,t){const w=p.pw,d=LONG[w.n],k=Math.min(1,(t-w.t)/d),s=t-w.t,on=ease(s*2)*ease((d-s)*2);
 if(w.n===0)GEST[p.id](p,k,Math.sin(k*Math.PI));
 if(w.n===1)w.a.forEach((o,i)=>{const r=s*2+i*Math.PI/3;o.position.set(Math.cos(r)*10*on,8+Math.sin(s*3+i)*1.2,Math.sin(r)*10*on);o.scale.setScalar(Math.max(.01,on))});
 if(w.n===2){w.g.position.set(11+(1-on)*8,Math.abs(Math.sin(s*5))*1.6,2);w.g.scale.setScalar(Math.max(.01,on))}
 if(w.n===3){p.in.position.y+=k<.25?Math.sin(k*4*Math.PI)*6:0;const e=ease((k-.2)/.8)*17,h=Math.max(.01,1-ease((k-.7)/.3));w.a.forEach((o,i)=>{const r=i/22*Math.PI*2;o.visible=k>.2;o.position.set(Math.cos(r)*e,.6+Math.abs(Math.sin(k*9+i))*1.4*h,Math.sin(r)*e);o.scale.set(1.9*h,1.8*h,1.9*h)})}
 if(w.n===4)w.a.forEach((o,i)=>{const q=ease(s*1.6-(o.big?0:.3+i*.05))*ease((d-s)*1.6);o.position.set(o.x,o.y-(1-q)*10+Math.sin(s*1.6+i)*.5,-13);o.scale.setScalar(Math.max(.01,q*o.s))});
 if(k>=1){p.g.remove(w.g);p.pw=null;p.look=null;p.set(p.home||'happy');if(p.after)p.after()}}
/* ---------- TOFFEE: an original calico cat, and the wardrobe ---------- */
const FUR={K:['#3d3746','#403a49'],O:['#f6a045','#f8a54c'],W:['#ffffff','#fdfafc'],P:['#ff94b4','#ff94b4'],D:['#231c2a','#231c2a'],G:['#4fbf67','#4fbf67'],g:['#8fe39a','#8fe39a'],A:['#ffae1f','#ffae1f'],a:['#ffd66b','#ffd66b'],H:['#ffffff','#ffffff'],R:['#ff4f86','#ff4f86'],T:['#6ec6ff','#6ec6ff'],B:['#ffc2d3','#ffc2d3']};
const fur=(key,rows,seed=1)=>tex('fur'+key,rows[0].length,rows.length,c=>rows.forEach((r,y)=>[...r].forEach((q,x)=>dot(c,x,y,FUR[q][rnd(x,y,seed)<.8?0:1]))));
/* one big soft oval patch on white, ginger or charcoal */
const patch=(w,h,seed)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>Math.hypot((x+.5-w*.5)/(w*.4),(y+.5-h*.3)/(h*.5))<1?(seed%2?'K':'O'):'W').join(''));
const flip=rows=>rows.map(r=>[...r].reverse().join(''));
function catFace(m){const F=['OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOWWWWKKKK','OOOWWWWWWKKK','OBWWWWWWWWBK','WWWWWWWWWWWW','WWWWWWWWWWWW'].map(r=>[...r]);
 const put=(x,y,rows)=>rows.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='.')F[y+j][x+i]=q})),two=(a,b)=>{put(1,3,a);put(8,3,b)};
 if(['happy','worried','thirsty'].includes(m))two(['DHD','GDG','ggg'],['DHD','ADA','aaa']);
 if(m==='angry'){put(1,2,['DD.','GDD','gDD']);put(8,2,['.WW','WWA','aDA'])}
 if(m==='tired')two(['...','DDD','GDg'],['...','WWW','aDA']);
 if(m==='love')two(['R.R','RRR','.R.'],['R.R','RRR','.R.']);
 if(m==='party')two(['.D.','D.D','...'],['.W.','W.W','...']);
 if(m==='asleep')two(['...','D.D','.D.'],['...','W.W','.W.']);
 if(m==='worried')put(2,6,['T','T']);if(m==='thirsty')put(10,2,['T','T']);
 return fur('face'+m,F.map(r=>r.join('')),4)}
const FITS={toffee:[null,
 a=>{for(let i=0;i<10;i++){const t=i/10*6.283;a.neck([Math.cos(t)*5.4,-.9,Math.sin(t)*4.5],[2.2,2.2,2.2],['#ffffff','#f4f0ff']);a.neck([Math.cos(t)*6.3,-.8,Math.sin(t)*5.4],[1.1,1.1,1.1],['#ffc83d','#ffbd1f'])}},
 a=>{const Y=['#ffd23f','#f7c220'];a.sit([0,8.4,1.4],[9.4,5.4,6.6],Y);a.sit([0,6,-3.2],[9.4,6,5.4],Y);a.stand([0,7.4,0],[8.2,5.6,12.4],Y);a.head([0,9.6,0],[13,1.3,9.4],Y);a.head([0,10.8,-.6],[9,1.6,7],Y);a.head([0,8.7,5],[13,.7,2.4],['#f0b41f','#e6a90f'])},
 a=>{const N=['#0f8f7c','#0c7f6e'],Z=['#ffc83d','#f0b41f'];[-1,1].forEach(s=>{a.sit([s*2.9,8.6,1.5],[3.4,5.6,6],N);a.stand([s*3.7,7,.4],[1,4.6,11],N)});a.stand([0,9.4,.4],[7.8,.8,11],N);[7,8.8,10.6].forEach(y=>a.sit([1.6,y,4.7],[.7,.7,.5],Z));a.sit([-3,10.4,4.7],[1,1,.4],Z)},
 a=>{const C=['#d9b27a','#cfa66b'],Q=['#4f8f5b','#467f51'];a.head([0,9.3,0],[14.5,.7,12],C);a.head([0,10.8,0],[8.4,2.6,7],C);a.head([0,9.9,0],[8.8,.9,7.4],Q);a.sit([0,9.4,-4.4],[6.4,6,3.4],Q);a.sit([0,8.4,-6.4],[4,3,1],C);a.stand([0,11.4,-1.5],[6,3,6],Q);a.stand([0,11,2],[4,2,1.2],C)},
 a=>{const M=['#ff8fb8','#f77fab'],C=['#fff4f8','#fbe8f0'];a.head([0,9.6,1.6],[9.6,.9,1.7],M);[-1,1].forEach(s=>{a.head([s*5.4,9.1,1.6],[2,1.1,1.7],M);a.head([s*6.5,7.6,1.6],[.9,2.8,1.5],M);a.head([s*6.6,4.6,1],[1.5,4,4.2],C);a.head([s*7.5,4.6,1],[.9,3.2,3.4],M);a.head([s*8,4.2,1],[.3,1.3,1.5],['#ffffff','#ffffff']);[-.9,0,.9].forEach(z=>a.head([s*8,5.5,1+z],[.3,.7,.6],['#ffffff','#ffffff']))})},
 a=>{['#ff8fc0','#ffd0e4','#ffffff','#ff8fc0','#ffd0e4','#ffffff','#ff8fc0','#ffd0e4'].forEach((c,i)=>{const t=i/8*6.283;a.head([Math.cos(t)*4.6,9.8,Math.sin(t)*3.2],[2.4,1.8,2.4],[c,c]);a.head([Math.cos(t)*4.6,10.8,Math.sin(t)*3.2],[.9,.6,.9],['#ffd84a','#ffd84a'])});a.glow=1}]};
PETS.toffee=(root,m,fit=0)=>{const g=G(root),mats=[],BW=['#ffffff','#fdfafc'],KK=['#3d3746','#403a49'],OO=['#f6a045','#f8a54c'];g.scale.setScalar(.8);
 const add=p=>(c,z,q,ov={})=>T(p,c,z,q,ov,mats),wrap=(id,w,h,d,s,low)=>({left:fur(id+'l',patch(d,h,s,low),s),right:fur(id+'r',patch(d,h,s+3,low),s),top:fur(id+'t',patch(w,d,s+5),s),back:fur(id+'b',patch(w,h,s+7,low),s)});
 /* sitting */
 const sit=G(g),S=add(sit);
 S([0,9,1.6],[8,5.4,5.4],BW);
 S([0,6.2,-1.8],[8.6,11.4,3.4],OO);S([0,5,-4.8],[9,9,3.2],OO);S([0,3.6,-7.6],[8.2,6.6,2.8],KK);S([0,1,-3.4],[9.2,2,8.4],BW);
 const paws=[-1,1].map(s=>{const l=G(sit,s*2.3,7.2,3.2),L=add(l);L([0,-3.2,0],[3,6.6,3.2],BW);L([0,-6.3,.8],[3.4,1.8,4.6],BW);L([0,-6.7,3.15],[.3,1,.2],['#e3c3d0','#e3c3d0']);return l});
 [-1,1].forEach(s=>{
  S([s*4.9,3.4,-3.8],[2.2,6,7],BW,s>0?{right:fur('heart',['WWWWWWW','WOOWOOW','WOOOOOW','WOOOOOW','WWOOOWW','WWWOWWW'],6)}:{left:fur('hl',patch(7,6,57),6)});S([s*5,.9,.4],[2.8,1.8,4],BW)});
 /* standing and walking */
 const stand=G(g),N=add(stand);N([0,6.6,0],[7.4,4.8,13],BW);N([0,8.4,1.4],[7.8,3.4,6.4],OO);N([0,8.2,-4.4],[7.8,3.8,4.6],KK);const legs=[[-2.2,4.4],[2.2,4.4],[-2.2,-4.6],[2.2,-4.6]].map(([x,z])=>{const l=G(stand,x,4.6,z);T(l,[0,-1.5,0],[2.6,3.6,2.8],BW,{},mats);T(l,[0,-3.8,.3],[2.8,1.6,3.4],BW,{},mats);return l});
 /* tail: charcoal, ginger, big white tip */
 const tail=G(g,0,2,-8.6),Q=add(tail);Q([0,0,-1],[2.8,2.8,3.2],KK);Q([0,.6,-3.6],[2.8,2.8,2.8],KK);Q([0,2.8,-5.2],[2.9,3,2.9],KK);Q([0,5.4,-5.8],[3.1,2.8,3.1],KK);Q([0,8,-5.6],[3.5,3.2,3.5],BW);Q([0,10,-5],[2.7,1.6,2.7],BW);
 /* naps: curled up, and loaf */
 const curl=G(g),U=add(curl);U([0,2.4,-1.4],[11,4.8,9],BW,wrap('cu',11,5,9,121,1));U([0,5.1,-1.8],[8,1.4,6.4],BW,wrap('cv',8,2,6,133,0));U([6.4,1.4,-3],[2.8,2.8,4],KK);U([6.7,1.4,.8],[2.9,2.9,3.8],OO);U([6.2,1.6,4.4],[3.4,3.2,3.8],BW);U([-3.4,.8,5.4],[3,1.6,4],BW);
 const loaf=G(g),V=add(loaf);V([0,3.1,-1],[9,6.2,13],BW,wrap('lo',9,6,13,147,1));V([0,1,6],[6.4,2,2],BW);V([5.4,1.3,-5],[2.6,2.6,4],KK);V([5.6,1.3,-1.4],[2.7,2.7,3.4],OO);V([5.4,1.4,1.9],[3,2.9,3.4],BW);
 const zs=G(root);[0,1,2].forEach(()=>{const z=G(zs);B(z,0,2.4,0,2.6,.7,.5,'#8f7bf0',true);B(z,.5,1.6,0,.9,.8,.5,'#8f7bf0',true);B(z,-.4,.8,0,.9,.8,.5,'#8f7bf0',true);B(z,0,.1,0,2.6,.7,.5,'#8f7bf0',true)});
 /* neck, collar, bell, head */
 const neck=G(g,0,12.4,2),C=add(neck),TL=['#17a99b','#129485'];C([0,.1,0],[8.7,1.5,6.6],TL);const bell=G(neck,0,-1.2,3.9);T(bell,[0,0,0],[2.3,2.1,1.7],['#ffc83d','#f5b81f'],{},mats);T(bell,[0,.55,.8],[1,.6,.3],['#fff2b0','#fff2b0'],{},mats);T(bell,[0,-.5,.8],[1.3,.4,.3],['#7a4c12','#7a4c12'],{},mats);
 const head=G(neck,0,.6,1.2),H=add(head),sR=['KKKKKKKK','KKKKKKKK','KKKKKKKK','KKKKKKKK','KKKKKKKK','KKKKKKKK','WKKKKKKK','WWWKKKKK','WWWWWKKK'],sL=flip(['OOOOOOOO','OOOOOOOO','OOOOOOOO','OOOOOOOO','OOOOOOOO','OOOOOOOO','WOOOOOOO','WWWOOOOO','WWWWWOOO']);
 H([0,4.5,0],[12,9,8],BW,{front:catFace(m),right:fur('hr',sR,8),left:fur('hl2',sL,8),top:fur('ht',['OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK','OOOOOWWKKKKK'],8),back:fur('hb',['KKKKKKOOOOOO','KKKKKKOOOOOO','KKKKKKOOOOOO','KKKKKKOOOOOO','KKKKKKOOOOOO','KKKKKKOOOOOO','KKKKKKOOOOOO','WWWWWWWWWWWW','WWWWWWWWWWWW'],8)});
 const lips={angry:['WWWPPPWWW','WWWWPWWWW','WWDDDDDWW','WDWWWWWDW'],happy:['WWWPPPWWW','WWWWPWWWW','WDWWDWWDW','WWDDWDDWW'],party:['WWWPPPWWW','WWDDDDDWW','WWDRRRDWW','WWWDRDWWW'],worried:['WWWPPPWWW','WWWWPWWWW','WWWDDDWWW','WWDWWWDWW'],thirsty:['WWWPPPWWW','WWWWPWWWW','WWWDDDWWW','WWWDRDWWW']};
 H([0,2,4.3],[5.6,2.9,.7],BW,{front:fur('muz'+m,lips[m==='love'?'party':m]||lips.happy,2)});
 [-1,1].forEach(s=>{const q=s<0?OO:KK,e=G(head,s*4.1,9,-.6);e.rotation.z=-s*.12;T(e,[0,1,0],[3.8,2.2,2],q,{},mats);T(e,[s*.3,2.7,0],[2.6,1.4,2],q,{},mats);T(e,[s*.1,1.1,1],[2,1.9,.3],['#ff9dbb','#ff8bad'],{},mats);
  [2.6,1.4].forEach((y,i)=>{const w=T(head,[s*7,y,3.6],[2.8,.26,.26],['#ffffff','#ffffff'],{},mats);w.rotation.z=s*(.14-i*.24)})});
 const A={neck:C,head:H,sit:S,stand:N};if(fit)FITS.toffee[fit](A);
 return{sit,stand,curl,loaf,zs,paws,legs,tail,head,neck,bell,mats}};
/* ---------- TOYS: blocky ping-pong balls ---------- */
const TOYS=[['Classic orange','The one that always rolls under the sofa'],['Paw print','White with a pink paw on the front'],['Mint swirl','Goes dizzy when it spins'],['Moon ball','Glows softly, for playing after dark']];
/* a round ball from thin layers, wide in the middle and narrow at the ends */
function ball(parent,k){const g=G(parent),out=[],Q=[['#ff9a2e','#ffab4d'],['#ffffff','#ece4f2'],['#e6faf2','#d3f1e6'],['#fff2b0','#ffe98a']][k],n=9,R0=1.6,h=R0*2/n;
 for(let i=0;i<n;i++){const y=(i-(n-1)/2)*h,w=Math.sqrt(R0*R0-y*y)*2,c=k===0&&i===4?['#e07c14','#e07c14']:k===2&&i%3===1?['#3cc8a0','#35b993']:Q;
  [[1,.42],[.92,.7],[.7,.92],[.42,1]].forEach(([a,b])=>k===3?B(g,0,y-h/2,0,w*a,h,w*b,Q[i%2],true):S1(g,[0,y,0],[w*a,h,w*b],c,out))}
 const X=(c,z,m)=>B(g,c[0],c[1]-z[1]/2,c[2],...z,m,true);
 if(k===1)[1,-1].forEach(s=>{X([0,-.3,s*1.56],[.95,.7,.16],'#ff7fa5');[-.62,0,.62].forEach(x=>X([x,x?.42:.66,s*(x?1.44:1.5)],[.36,.4,.2],'#ff7fa5'))});
 if(k===3)[[-.5,.55,1.42],[.55,-.4,1.42],[.2,.9,1.2]].forEach(c=>X(c,[.55,.5,.2],'#e9c95c'));
 return g}
/* one round of ball: it rolls in, Toffee bats it, it bounces away */
const bat=kind=>(p,k,b)=>{const u=p.p;if(!u.ball)u.ball=ball(p.in,kind);const o=u.ball,h=k<.4?k/.4:(k-.4)/.6;if(k<.4)o.position.set(15-h*9,1.5+Math.abs(Math.cos(h*4.7))*4*(1-h),7);else o.position.set(6+h*11,1.5+Math.abs(Math.sin(h*6.28))*11*(1-h*.6),7);
 o.rotation.z=k*-16;const hit=Math.max(0,1-Math.abs(k-.4)*7);u.paws[1].rotation.set(-hit*1.7,0,hit*.5);u.head.rotation.set(.08,k<.4?.3:.5,-.1);o.scale.setScalar(Math.min(1,k*12,(1-k)*9))};

/* Rani's outfits are added on top of the bee */
FITS.rani=[null,
 A=>{['#ff8fb8','#ffd23f','#b9a3ff','#ff8fb8','#8fdcc2','#ffd23f','#b9a3ff','#ff9a5c'].forEach((c,i)=>{const a=i/8*6.283;A([Math.cos(a)*2.8,10.7,1+Math.sin(a)*2.4],[1.6,1.4,1.6],[c,c]);A([Math.cos(a)*2.8,11.5,1+Math.sin(a)*2.4],[.7,.5,.7],['#fff6cf','#fff6cf'])})},
 A=>{A([0,10.3,.6],[8.6,.7,7.4],['#5bb8f5','#4aa8e6']);A([0,11.6,.4],[5.6,2.2,5],['#7cc8fa','#6abcf0']);A([0,10.9,.4],[5.9,.7,5.3],['#fff','#eef6ff'])},
 A=>{A([0,3.2,4.6],[10.8,1.9,3.6],['#e2483d','#d43c32']);[-3.6,-.4,2.8].forEach(x=>A([x,3.2,6.5],[1.4,1.95,.3],['#fff','#f5f0ea']));A([3.4,1.4,6.6],[2,3,.8],['#e2483d','#d43c32'])},
 A=>{A([0,10.35,-2.6],[9,.6,8],['#8a3fd1','#7d35c2']);[-1,1].forEach(s=>A([s*5.2,7.4,-2.6],[.5,6,8],['#8a3fd1','#7d35c2']));A([0,7.4,-6.5],[10.4,6.6,.5],['#8a3fd1','#7d35c2']);A([0,4.2,-6.5],[10.8,.9,.8],['#fff','#f3ecff']);[-1,1].forEach(s=>A([s*5.2,4.2,-2.6],[.8,.9,8.2],['#fff','#f3ecff']))},
 A=>{const M=['#a98bf5','#9d7eec'],C=['#fff7e0','#fcedc6'];A([0,10.5,3.9],[9.6,.8,.9],M);[-1,1].forEach(s=>{A([s*5.2,9.9,3.9],[1.2,1.2,.9],M);A([s*5.4,8.6,3.7],[.8,2,1],M);A([s*5.5,6.6,3.2],[1,3.4,3.6],C);A([s*6.2,6.6,3.2],[.8,2.7,2.9],M);A([s*6.65,6.6,3.2],[.25,1.5,.9],['#ffc93c','#ffc93c']);A([s*6.65,6.6,3.2],[.27,.8,1.6],['#ffc93c','#ffc93c'])})}];
Object.assign(ITEM,{toffee:(g,i)=>{if(p5)return bloom(g,i);const c=i%2?'#ff7fb0':'#ffb3d1';B(g,0,-1.5,0,.8,.8,.7,c,true);B(g,0,-.7,0,2.4,.8,.7,c,true);B(g,0,.1,0,4,.8,.7,c,true);[-1,1].forEach(s=>B(g,s*1.2,.9,0,1.6,.8,.7,c,true))}});
Object.assign(BUD,{toffee:g=>{const c='#b9b3cc';B(g,0,.4,0,4.4,3.4,6,c);B(g,0,1,3.4,3.4,2.6,1.6,c);[-1,1].forEach(s=>{B(g,s*1.8,3.6,1.6,1.8,1.8,.7,c);B(g,s*1.8,4,2,1,1,.3,'#ff9dbb');B(g,s*.9,2.4,4.25,.7,.8,.3,'#1d1722')});B(g,0,1.8,4.3,.8,.6,.5,'#ff7fa5');B(g,0,1,-4.6,.6,.6,4,'#ff9dbb')}});
/* big stretch: front paws down, tail up */
Object.assign(GEST,{toffee(p,k,b){const h=Math.min(1,b*1.6),q=p.p;q.sit.visible=q.curl.visible=q.loaf.visible=q.zs.visible=false;q.stand.visible=q.tail.visible=true;standUp(q);p.in.rotation.x=h*.42;p.in.position.y+=h*2.2;q.neck.position.y-=h*2;q.head.rotation.set(-h*.5,0,0);q.tail.rotation.x=h*.7;q.legs[0].rotation.x=q.legs[1].rotation.x=-h*.9}});
/* ---------- LADOO: an original panda, with snacks and a wardrobe ---------- */
const FOODS=['Sugarcane','Bamboo'];
/* a stalk standing on its end: thick lime-green sugarcane, or slim darker bamboo */
function stalk(parent,kind,n=5){const g=G(parent),L=[],A=kind?['#6fbf4a','#5fae3e']:['#a9d255','#97c445'],w=kind?1:1.35;
 for(let i=0;i<n;i++){L.push([0,i*2+1,0,w,1.8,w,A[i%2]]);L.push([0,i*2+2,0,w+.3,.3,w+.3,kind?'#3f8a2c':'#6fa032'])}
 const y=n*2;(kind?[[1,y-1.4,.5],[-1,y-3.2,-.4],[1,y-5,.3]]:[[1,y+.4,.2],[-1,y+.8,-.2],[1,y+1.8,-.4],[-1,y+2.2,.4]]).forEach(([s,q,z])=>{for(let k=0;k<4;k++)L.push([s*(.7+k*.8),q+(kind?k*.25:.5+k*.55-k*k*.16),z,.9,kind?.45:.5,.8-k*.12,k%2?'#4fa53a':'#6cc04c'])});
 cubes(g,L);return g}
FITS.panda=[null,
 a=>{const C=['#ecc873','#dfb95f'];a.head([0,10,0],[17,.8,14],C);a.head([0,11,0],[10,1.4,9],C);a.head([0,12.2,0],[6.4,1.3,6],C);a.head([0,10.6,0],[10.3,.6,9.3],['#d8475f','#c93c54'])},
 a=>{a.sit([0,7.6,4.9],[7.4,6,.5],['#ffffff','#f5eef7']);a.sit([0,10.5,4.8],[9,.9,.8],['#ff8fb8','#f77fab']);[[-1.2,8.2],[1.2,8.2],[0,7],[-.1,8.4]].forEach(([x,y])=>a.sit([x,y,5.25],[1.7,1.5,.2],['#ff8fb8','#ff8fb8']));a.sit([0,6,5.25],[1,1,.2],['#ff8fb8','#ff8fb8'])},
 a=>{const M=['#8f1f3a','#7f1932'],I=['#22366b','#1c2d5c'];a.sit([0,9.4,.2],[12.2,3.6,10],M);a.sit([0,7.4,.2],[12.4,.7,10.2],I);a.sit([-2.6,5.6,5.3],[3,4.4,.6],M);a.sit([-2.6,3.6,5.35],[3.1,.7,.7],I);[-4.5,-1.5,1.5,4.5].forEach(x=>a.sit([x,9.4,5.3],[1,1,.2],['#fff1dc','#fff1dc']));a.walk([0,9.6,1.6],[10.4,5.4,7],M);a.walk([0,7.4,1.6],[10.6,.7,7.2],I)},
 a=>{const N=['#7d8ff0','#6f82e6'];a.head([0,9.8,0],[12,1.6,9.6],['#ffffff','#f3f0ff']);a.head([0,11.6,0],[9.4,2.4,7.6],N);a.head([2.4,13.4,0],[5.4,1.6,4.6],N);a.head([5.6,12.8,0],[2.6,1.4,2.6],N);a.head([7,11.4,0],[2,2,2],['#ffe36b','#ffd84a']);a.sit([0,6,-.1],[11.6,8.4,9.4],N);a.sit([0,6.4,4.75],[5.4,8,.4],['#fbf5ea','#f1e8dc']);a.sit([0,4.6,4.9],[11.8,1.1,.5],['#ffe36b','#ffd84a'])},
 a=>{const M=['#7fbf4d','#74b343'],C=['#fff6dc','#f6ebc8'];a.head([0,10.3,.4],[10,1,2],M);[-1,1].forEach(s=>{a.head([s*5.9,9.5,.4],[2,1.4,2],M);a.head([s*7,7.4,.4],[1,3.4,1.8],M);a.head([s*7.5,4.4,.2],[1.4,4.6,4.8],C);a.head([s*8.4,4.4,.2],[.9,3.6,3.8],M);a.head([s*8.9,4.4,.2],[.3,2.4,.7],['#a9d255','#a9d255']);a.head([s*8.9,4.4,.2],[.32,.4,1.2],['#6fa032','#6fa032'])})},
 a=>{for(let i=0;i<10;i++){const t=i/10*6.283,h=i%2?3.4:2.2;a.head([Math.cos(t)*4.8,9.6+h/2,Math.sin(t)*3.7],[1.3,h,1.3],i%2?['#a9d255','#97c445']:['#8cbc3f','#7dac35']);a.head([Math.cos(t)*4.8,9.8+h,Math.sin(t)*3.7],[1.6,.5,1.6],['#6fa032','#648f2c'])}a.sit([0,9.8,.1],[11.8,1.2,9.8],['#ffd84a','#ffc83d'])}];
PETS.panda=(root,m,fit=0)=>{const g=G(root),mats=[],W1=['#fffdf8','#f3ece6'],K1=['#33303f','#3d394b'],add=p=>(c,z,q)=>S1(p,c,z,q,mats);g.scale.setScalar(.84);
 /* sitting up like a person */
 const sit=G(g),S=add(sit);S([0,5.4,0],[11,8.4,9],W1);S([0,2.6,-.4],[12,4,9.6],W1);S([0,9.3,0],[10,3.4,8.4],K1);S([0,5,4.4],[7.6,6.4,.7],['#ffffff','#faf4ee']);S([0,2.4,-5.4],[3,2.6,2],W1);
 [-1,1].forEach(s=>{S([s*4.3,1.9,5.2],[4.2,3.8,6.4],K1);S([s*4.3,2.2,8.3],[3.6,3.6,.8],K1);S([s*4.3,1.8,8.8],[1.8,1.5,.3],['#c9a3b4','#c9a3b4']);[-1,0,1].forEach(x=>S([s*4.3+x*1.05,3.3,8.8],[.7,.7,.3],['#c9a3b4','#c9a3b4']))});
 const arms=[-1,1].map(s=>{const a=G(sit,s*5.2,9.8,.8),Q=add(a);Q([s*.5,-3,0],[3.5,7.4,3.7],K1);Q([s*.5,-6.6,.3],[3.8,1.8,4.1],K1);return a});
 const snack=[0,1].map(k=>{const q=G(sit);stalk(q,k,5);q.visible=false;return q});
 /* on all fours */
 const walk=G(g),N=add(walk);N([0,8,-1],[9.8,7.6,13],W1);N([0,8.2,3.4],[10.2,7.8,4.2],K1);N([0,9.4,-8],[3,2.6,2],W1);const legs=[[-3,3.6],[3,3.6],[-3,-5],[3,-5]].map(([x,z])=>{const l=G(walk,x,5.4,z);add(l)([0,-2.5,0],[3.8,5.6,4],K1);return l});
 /* flat on the tummy */
 const lie=G(g),Y=add(lie);Y([0,3,-1.6],[11,5.8,13],W1);Y([0,3.1,3.4],[11.4,5.6,3.6],K1);[-1,1].forEach(s=>{Y([s*7,1.3,3.6],[6,2.6,3.6],K1);Y([s*6.2,1.3,-7],[4,2.6,6],K1)});
 /* head */
 const head=G(g),H=add(head);H([0,4.6,0],[12.6,9.2,9],W1);H([0,3.4,.2],[14,5.4,7.6],W1);H([0,9.2,0],[10,1.2,7.2],W1);
 const ears=[-1,1].map(s=>{const e=G(head,s*5.3,8.8,-.4),Q=add(e);Q([0,1,0],[4,3,2.2],K1);Q([0,2.8,0],[2.6,1,2],K1);Q([0,1,1.1],[1.8,1.5,.3],['#5a5268','#5a5268']);return e});
 [-1,1].forEach(s=>{H([s*3.1,4.9,4.6],[3.4,3.6,.5],K1);H([s*3.9,3.4,4.6],[2.6,1.6,.5],K1);H([s*2.7,6.7,4.6],[1.8,.9,.5],K1);H([s*5.6,2,4.15],[1.7,1,.4],['#ff9db5','#ff9db5'])});
 H([0,2.1,4.9],[5.4,3.2,1.4],['#ffffff','#fbf5f0']);H([0,3.2,5.8],[2,1.1,.6],['#2a2735','#2a2735']);
 const I='#2a2735',w=['#ffffff','#ffffff'],d=(x,y,a,b,c)=>H([x,y,5.72],[a,b,.25],[c,c]),ey=(x,y,a,b,c,z=5)=>H([x,y,z],[a,b,.3],[c,c]);
 [-1,1].forEach(s=>{const x=s*3;if(m==='asleep')ey(x,4.5,2,.45,'#ffffff');else if(m==='party'){ey(x,5.4,1,.5,'#ffffff');ey(x-.8,4.9,.6,.7,'#ffffff');ey(x+.8,4.9,.6,.7,'#ffffff')}else if(m==='love'){ey(x-.55,5.3,.9,.9,'#ff5a90');ey(x+.55,5.3,.9,.9,'#ff5a90');ey(x,4.6,1.8,.8,'#ff5a90');ey(x,4,.8,.6,'#ff5a90')}
  else{ey(x,4.9,2,m==='tired'?1:2.2,'#ffffff');ey(x+(s<0?.15:-.15),4.8,1.4,m==='tired'?.9:1.7,'#5a3a2a',5.12);ey(x-.35,m==='angry'?4.9:5.3,.6,m==='tired'?.4:.7,'#ffffff',5.24);if(m==='angry'){ey(x-s*.75,5.7,1.1,1.1,I,5.36);ey(x+s*.35,6,1.5,.7,I,5.36);H([s*2.2,7.5,4.75],[1.7,.7,.5],[I,I]);H([s*3.6,8.1,4.75],[1.7,.7,.5],[I,I])}}});
 if(m==='worried'||m==='angry'){d(0,1.3,1.8,.4,I);d(-1.1,.95,.6,.4,I);d(1.1,.95,.6,.4,I);if(m==='worried')ey(4.6,3,.8,1.3,'#6ec6ff')}else if(m==='party'||m==='love'||m==='thirsty'){d(0,1.4,1.7,1.3,I);if(m!=='thirsty')d(0,1.1,1.1,.6,'#ff6f91');else ey(6,7,.8,1.3,'#6ec6ff')}else{d(0,2,.4,.8,I);d(-.8,1.4,1.3,.4,I);d(.8,1.4,1.3,.4,I)}
 const zs=G(root);[0,1,2].forEach(()=>{const z=G(zs);B(z,0,2.4,0,2.6,.7,.5,'#8f7bf0',true);B(z,.5,1.6,0,.9,.8,.5,'#8f7bf0',true);B(z,-.4,.8,0,.9,.8,.5,'#8f7bf0',true);B(z,0,.1,0,2.6,.7,.5,'#8f7bf0',true)});
 if(fit)FITS.panda[fit]({head:H,sit:S,walk:N});
 return{sitP:sit,walkP:walk,lieP:lie,arms,legsP:legs,head,ears,snack,zs,mats}};
/* sitting, munching, waddling and napping */
function pandaPose(p,t,walk){const q=p.p,i=p.in,m=faceOf(p.mood),up=!!walk||p.y>0,nap=m==='asleep'&&!up?(p.nap||0)%2:-1,s=Math.sin(t*2+p.seed);
 q.sitP.visible=!up&&nap!==0;q.walkP.visible=up;q.lieP.visible=nap===0;q.head.position.set(...(up?[0,8.4,7]:nap===0?[0,.9,6.6]:[0,10.7,.8]));q.head.rotation.set(nap===1?.38:0,0,nap===0?.12:m==='love'?s*.12:nap<0?s*.035:.1);
 if(up)i.rotation.z+=Math.sin(t*7+p.seed)*.07;q.legsP.forEach((l,k)=>l.rotation.x=walk?(k%3?1:-1)*Math.sin(t*8)*.5:0);q.ears.forEach((e,k)=>e.rotation.z=(k?-1:1)*(.1+Math.max(0,Math.sin(t*1.3+k+p.seed)-.93)*4));
 let e=p.eat,u=0;if(e){u=Math.max(0,(t-e.t)/e.d);if(u>=1){p.eat=e=null;p.eaten=(p.eaten||0)+1;if(p.fed)p.fed()}}
 const party=m==='party',hold=!up&&nap<0&&!party&&m!=='angry';q.snack.forEach((n,k)=>n.visible=hold&&k===(e?e.k:0));
 const c=q.snack[e?e.k:0];if(e){const bite=Math.sin(t*13);q.arms.forEach((a,k)=>a.rotation.set(-1.42+bite*.05,0,(k?-1:1)*.42));c.position.set(-3.4,8.9+bite*.12,8.4);c.rotation.set(.1,0,-1.15);c.scale.set(1,1-u*.78,1);q.head.rotation.x=.08+bite*.05;q.head.rotation.z=bite*.02}
 else if(hold){q.arms[0].rotation.set(-1.15+s*.04,0,.42);q.arms[1].rotation.set(-1.15+s*.04,0,-.42);c.position.set(2.2,2.4,8.6);c.rotation.set(-.12,0,.42);c.scale.setScalar(.92)}
 else q.arms.forEach((a,k)=>a.rotation.set(party?0:-.15,0,(k?1:-1)*(party?2.5+Math.sin(t*9)*.25:.1)));
 q.zs.visible=nap>=0;q.zs.children.forEach((z,n)=>{const k=(t*.3+n/3+p.seed)%1;z.position.set(7+k*4+Math.sin(k*9)*.7,(nap?18:10)+k*8,6);z.scale.setScalar(Math.max(.01,Math.sin(k*3.14)*(.5+k*.5)))});if(nap>=0){i.rotation.z=0;i.scale.y=1+Math.sin(t*1.4+p.seed)*.03}}
/* turning the whole panda over around its middle */
const flipP=(p,a,c)=>{p.in.rotation.x=a;p.in.position.y+=c-c*Math.cos(a);p.in.position.z-=c*Math.sin(a)};
const PLAY={roll:(p,k)=>{const e=k<.5?2*k*k:1-2*(1-k)*(1-k);flipP(p,e*6.283,7);p.p.snack.forEach(n=>n.visible=false)},
 handstand:(p,k,b)=>{const h=Math.min(1,b*1.7),a=h*3.14;p.in.rotation.z=a;p.in.position.y+=9.4-9.4*Math.cos(a);p.in.position.x+=9.4*Math.sin(a);p.p.snack.forEach(n=>n.visible=false);p.p.arms.forEach((a,i)=>a.rotation.set(0,0,(i?1:-1)*(.1+h*2.7)));if(h>.95)p.in.rotation.z+=Math.sin(k*40)*.05},
 sneeze:(p,k)=>{const a=k<.5?-Math.sin(k*3.14)*.45:k<.6?.55:.55*(1-(k-.6)/.4);p.p.head.rotation.x=a;if(k>.5&&k<.72)p.in.position.y+=Math.sin((k-.5)/.22*3.14)*4;p.p.ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(k>.5&&k<.8?.7:.1))},
 scratch:(p,k,b)=>{p.in.rotation.z=Math.sin(k*32)*.12*b;p.in.position.y+=Math.sin(k*32)*.7*b;p.p.head.rotation.x=-.25*b}};
Object.assign(ITEM,{panda:(g,i)=>{const q=G(g,0,-2.2,0);q.scale.setScalar(p5?.62:.5);q.rotation.z=.35;stalk(q,i%2,4)}});
/* Chini, a sugar cube with little legs */
Object.assign(BUD,{panda:g=>{const c='#ffffff';B(g,0,1,0,5,5,5,'#fdf6fb');[[-1.4,4.6],[1.2,2],[1.6,5]].forEach(([x,y])=>B(g,x,y,2.5,.7,.7,.15,'#ffd9e8'));[-1,1].forEach(s=>{B(g,s*1.2,0,.3,1.1,1.1,1.6,'#8e5f86');B(g,s*1.1,3.4,2.5,.8,1.1,.3,'#2a2735');B(g,s*1.8,2.5,2.5,.8,.5,.25,'#ff9db5')});B(g,0,2.5,2.5,1,.35,.3,'#2a2735');B(g,.3,6,0,.5,1,.5,'#4fa53a');B(g,-.6,6.8,0,1.6,.5,1,'#6cc04c')}});
Object.assign(GEST,{panda:PLAY.roll});RING.panda='#9ed36a';
/* ---------- THE LANTERN: teal enamel, brass dome, star windows ---------- */
function lantern(parent){const g=G(parent),L=[],T1='#1f8f96',T2='#17757c',Z='#e0a93b',Z2='#c48c27',add=(...q)=>L.push(q);
 add(0,.4,0,7,.8,7,T2);add(0,1.1,0,5.8,.7,5.8,Z);add(0,1.7,0,6.4,.6,6.4,T1);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>{add(x*2.6,4.6,z*2.6,.9,5.4,.9,T1);add(x*2.6,4.6,z*2.6,1.1,.5,1.1,Z)});
 add(0,7.5,0,6.6,.7,6.6,T1);add(0,8.2,0,5.6,.7,5.6,Z);add(0,8.9,0,4.8,.8,4.8,Z2);add(0,9.6,0,3.6,.7,3.6,Z);add(0,10.2,0,2.2,.6,2.2,Z2);add(0,10.8,0,.9,.8,.9,T1);
 [[-.9,11.7],[.9,11.7],[-.9,12.4],[.9,12.4]].forEach(([x,y])=>add(x,y,0,.5,.8,.5,Z));add(0,11.2,0,1.6,.4,.5,Z);add(0,12.9,0,1.6,.4,.5,Z);
 [[-3.3,7.3],[3.3,7.3]].forEach(([x,y])=>{add(x,y-.9,2.9,.35,1.2,.35,'#ff7fa5');add(x,y-1.7,2.9,.7,.6,.7,'#ff9dbb')});
 /* star lattice in every window */
 [0,1,2,3].forEach(k=>{const c=[[0,-1],[1,0],[0,1],[-1,0]][k];[[0,4.6,1.2,1.2],[0,6,.5,1.7],[0,3.2,.5,1.7],[1.35,4.6,1.6,.5],[-1.35,4.6,1.6,.5]].forEach(([u,y,w,h])=>c[0]?add(c[0]*2.65,y,u,.4,h,w,Z):add(u,y,c[1]*2.65,w,h,.4,Z))});
 cubes(g,L);const panes=[];[['#ffd98a','#5d7f86',4.6,5.2],['#fff3c4','#7b979c',2.4,3.2]].forEach(([on,off,w,h],i)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:off}));m.scale.set(w,h,w);m.position.y=4.6;g.add(m);panes.push([m.material,on,off])});
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',SOFT),q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,214,120,.75)');q.addColorStop(.4,'rgba(255,190,90,.28)');q.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=q;x.fillRect(0,0,64,64);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));halo.position.set(0,5,4);halo.scale.setScalar(26);g.add(halo);const bulb=new THREE.PointLight('#ffb45a',0,46);bulb.position.set(0,7,5);g.add(bulb);
 g.light=on=>{g.on=on;panes.forEach(([m,a,b])=>m.color.set(on?a:b));halo.visible=on;bulb.intensity=on?1.1:0};
 g.flicker=t=>{if(g.on){const f=1+Math.sin(t*7)*.03+Math.sin(t*17)*.02;halo.scale.setScalar(26*f);bulb.intensity=1.1*f}};g.light(false);return g}
/* ---------- FOXI: a blocky red fox in the snow ---------- */
const FOXC=[{O:['#f28a35','#f08630'],D:['#e67a28','#e47725'],W:['#fffaf4','#fdf5ec'],K:['#2f2630','#332a35'],T:['#fff6e9','#fdf1e0']},{O:['#9fd8f5','#9ad4f3'],D:['#84c6ee','#80c3ec'],W:['#ffffff','#eefaff'],K:['#3b4f8f','#34467f'],T:['#c9ffe9','#a9f5d8']}];
PETS.foxi=(root,m,fit=0)=>{const g=G(root),mats=[],add=p=>(c,z,q)=>S1(p,c,z,q,mats),{O,D,W,K,T:TP}=FOXC[fit===6?1:0];g.scale.setScalar(.72);
 const px=(key,rows)=>tex('fox'+key+(fit===6),rows[0].length,rows.length,c=>rows.forEach((r,y)=>[...r].forEach((q,x)=>dot(c,x,y,{O,W,D}[q][rnd(x,y,7)<.24?1:0]))));
 /* a full brush of a tail: list of [centre, size, colour] */
 const tailOf=(par,L)=>{const Q=add(par);L.forEach(([c,z,q])=>Q(c,z,q))};
 /* sitting */
 const sitF=G(g),S=add(sitF);S([0,7.6,0],[7,8.4,5.6],O);S([0,4,-3],[7.8,8,6],D);
 [-1,1].forEach(s=>{S([s*3.9,2.6,-1.4],[2,5.2,5.6],O);S([s*4,.6,2.2],[2,1.2,2.4],K)});
 const paws=[-1,1].map(s=>{const l=G(sitF,s*1.95,7,3),L=add(l);L([0,-2.2,0],[2.6,5.6,2.6],O);L([0,-6,.3],[2.7,2,3.4],K);return l});
 [[10,5.4,3],[7.6,4,2],[6.1,2.4,1.2]].forEach(([y,w,h])=>S([0,y,3.4],[w,h,1.6],W));
 const tail=G(sitF,-3,1.2,-4.6);tailOf(tail,[[[-2.6,0,0],[5.4,2.2,2.4],D],[[-6,.1,1.6],[3.4,2.4,4.6],D],[[-6.6,2.6,4.2],[4.2,3.8,4.2],O],[[-6.8,5.6,4.2],[4.8,2.6,4.8],O],[[-6.8,7.8,4.2],[4.2,2,4.2],TP],[[-6.6,9.4,4.2],[2.6,1.3,2.6],TP]]);
 /* on all fours */
 const walkF=G(g),N=add(walkF);N([0,7.6,-.4],[7.2,6,12.4],O);N([0,5,.6],[5.6,1,9],W);N([0,7.4,6],[5.4,5.4,1.6],W);N([0,5.2,6.4],[3,1.6,1.4],W);
 const legsX=[[-2.2,4],[2.2,4],[-2.2,-4.8],[2.2,-4.8]].map(([x,z])=>{const l=G(walkF,x,5.6,z),L=add(l);L([0,-1.4,0],[2.8,3.2,3],O);L([0,-3.9,0],[2.7,2.4,2.8],K);L([0,-5,.4],[2.9,1.2,3.6],K);return l});
 const brush=G(walkF,0,8.4,-6.4);tailOf(brush,[[[0,0,-1],[2.8,2.8,3],D],[[0,.3,-3.6],[4.2,4.2,3.4],O],[[0,.7,-6.6],[5,5,3.6],O],[[0,1,-9.2],[4.6,4.6,2.4],TP],[[0,1.2,-11],[3,3,1.8],TP]]);
 /* curled up, with the tail for a blanket */
 const curlF=G(g),U=add(curlF);U([0,2.6,-2],[12,5.2,9],O);U([0,5.4,-2.4],[8.6,1.4,6.4],D);U([-5.6,2,1.6],[3.6,4,5],O);tailOf(curlF,[[[6.4,1.9,2.6],[3.8,3.8,5],O],[[5.4,1.7,6],[4.8,3.4,4],O],[[2.4,1.5,7.8],[4.6,3,3.4],O],[[-.9,1.3,8.6],[3.4,2.6,3.2],TP],[[-3.1,1.1,8.7],[1.6,1.8,2.4],TP]]);
 /* head */
 const head=G(g),H=add(head),I='#2a2029',ey=(p,x,y,w,h,c,z=4.15)=>S1(p,[x,y,z],[w,h,.3],[c,c],mats);
 T(head,[0,4,0],[11,8,8],O,{front:px('f',['OOOOOOOOOOO','OOOOOOOOOOO','OOOOOOOOOOO','OOOOOOOOOOO','OOOOOOOOOOO','WOOOOOOOOOW','WWWOOOOOWWW','WWWWWWWWWWW']),right:px('r',['OOOOOOOO','OOOOOOOO','OOOOOOOO','OOOOOOOO','WOOOOOOO','WWWOOOOO','WWWWWOOO','WWWWWWOO']),left:px('l',['OOOOOOOO','OOOOOOOO','OOOOOOOO','OOOOOOOO','OOOOOOOW','OOOOOWWW','OOOWWWWW','OOWWWWWW']),top:px('t',['OOOOOOOOOOO'])},mats);
 [-1,1].forEach(s=>{H([s*5.9,1.7,1.6],[1.4,2.6,3.4],W)});
 H([0,1.5,5],[4.8,2.6,2.6],W);H([0,2.7,6.4],[1.7,1.1,.8],['#1f1820','#1f1820']);
 const Z=6.35;ey(head,0,1.5,.35,.9,I,Z);if(m==='worried'){ey(head,0,.7,1.6,.35,I,Z)}else if(m==='angry'){ey(head,0,.95,1.7,.35,I,Z);ey(head,-1,.6,.6,.35,I,Z);ey(head,1,.6,.6,.35,I,Z)}else if(m==='party'||m==='love'||m==='thirsty'){ey(head,0,.7,1.9,.9,I,Z);if(m==='thirsty')ey(head,.2,-.2,1.1,1.5,'#ff7f9f',Z+.1);else ey(head,0,.5,1.1,.45,'#ff7f9f',Z+.1)}else{ey(head,-.75,.95,1.3,.35,I,Z);ey(head,.75,.95,1.3,.35,I,Z)}
 const shut=G(head),open=G(head);[-1,1].forEach(s=>{const x=s*3.1;
  /* contented closed eyes, like two little hills */
  if(m==='party'){ey(shut,x,4.9,1.2,.6,I);ey(shut,x-.9,4.3,.7,.8,I);ey(shut,x+.9,4.3,.7,.8,I)}else{ey(shut,x,3.9,1.6,.6,I);ey(shut,x-1.05,4.35,.7,.6,I);ey(shut,x+1.05,4.35,.7,.6,I)}
  if(m==='love'){ey(open,x-.6,5,1,1,'#ff4f86');ey(open,x+.6,5,1,1,'#ff4f86');ey(open,x,4.3,1.9,.9,'#ff4f86');ey(open,x,3.6,.8,.7,'#ff4f86')}
  else{const h=m==='tired'?1:2.3;ey(open,x,4.3,2,h,fit===6?'#39b8a0':'#f2b53a');ey(open,x-s*.1,4.3,1.15,h,I,4.25);ey(open,x-.45,4.8,.65,m==='tired'?.25:.75,'#ffffff',4.35);if(m==='tired')ey(open,x,4.95,2.2,.4,I,4.25)}
  if(m==='angry'){ey(open,x-s*.85,5.15,1.1,.75,I,4.45);ey(open,x+s*.05,5.55,1.1,.7,I,4.45);ey(open,x+s*.95,5.95,1.1,.65,I,4.45)}if(m==='worried')ey(head,x-s*.3,6.4,1.5,.45,I);ey(head,s*4.3,2.7,1.2,.7,'#ffb08a',4.2)});
 if(m==='thirsty')ey(head,4.9,6.4,.8,1.4,'#6ec6ff',4.4);
 const ears=[-1,1].map(s=>{const e=G(head,s*3.7,7.8,-.4),Q=add(e);Q([0,.9,0],[4,2.2,2],O);Q([s*.2,2.6,0],[3.2,1.6,2],O);Q([s*.35,3.9,0],[2.4,1.3,2],K);Q([s*.45,4.9,0],[1.4,.9,1.8],K);Q([-s*.1,1.3,1],[2.2,2.2,.3],W);Q([s*.1,2.8,1],[1.4,1.1,.3],W);return e});
 const zs=G(root);[0,1,2].forEach(()=>{const z=G(zs);B(z,0,2.4,0,2.6,.7,.5,'#8f7bf0',true);B(z,.5,1.6,0,.9,.8,.5,'#8f7bf0',true);B(z,-.4,.8,0,.9,.8,.5,'#8f7bf0',true);B(z,0,.1,0,2.6,.7,.5,'#8f7bf0',true)});
 if(FITS.foxi[fit])FITS.foxi[fit]({head:H,sit:S,walk:N});
 return{sitF,walkF,curlF,paws4:paws,legsX,tailF:tail,brush,head,shut,open,ears,zs,mats}};
FITS.foxi=[null,
 a=>{for(let i=0;i<12;i++){const t=i/12*6.283,c=i%2?['#3f8f4a','#377f41']:['#57ab5c','#4c9d52'],x=Math.cos(t),z=Math.sin(t);a.sit([x*4.6,11,z*4.5+.6],[2.2,1.8,2.2],c);a.walk([x*3.9,8.4+z*1.2+(z<0?1:0),4.6+z*2.2],[2,2,2],c);if(i%3===0){a.sit([x*5.3,11.2,z*5.4+.6],[1,1,1],['#e5364a','#d02b3f']);a.walk([x*4.6,8.6+z*1.2,4.6+z*2.8],[1,1,1],['#e5364a','#d02b3f'])}}[-.9,.9].forEach(x=>a.sit([x,10.4,6.2],[1.1,1.1,1],['#e5364a','#d02b3f']))},
 a=>{const C=['#4f8fe0','#4583d3'],L=['#7fb4f2','#74a9e8'];[6.2,8.2,10.2].forEach((y,i)=>{a.sit([0,y,-.8],[9.4-(i===2?.8:0),1.9,9.6-i*1.2],i%2?L:C)});[-1,1].forEach(s=>[6.2,8.2,10.2].forEach((y,i)=>a.sit([s*2.2,y,4.6],[3.9,1.9,1.4],i%2?L:C)));a.sit([0,8.2,5.1],[.7,6,.7],['#ffffff','#ffffff']);a.sit([0,11.3,.6],[8.4,1.2,7.2],['#ffffff','#eef4ff']);[-4,-.8,2.4].forEach((z,i)=>a.walk([0,8,z],[8.2,6.4,3],i%2?L:C));a.walk([0,8,4.4],[8.6,6.8,1.2],['#ffffff','#eef4ff'])},
 a=>{const P=['#7b3f98','#70388c'],Y=['#f0c04a','#e2b03b'];a.sit([0,10.2,.6],[9.6,3,9.4],P);a.sit([0,8.4,.6],[9.9,.7,9.7],Y);a.sit([2.4,6.2,5],[3,4.4,.8],P);a.sit([2.4,4.2,5.05],[3.1,.6,.9],Y);[-3.4,-1.1,1.2,3.4].forEach(x=>a.sit([x,10.3,5.4],[.9,.9,.25],Y));a.walk([0,9.6,1.6],[8.4,3.4,7],P);a.walk([0,7.8,1.6],[8.6,.7,7.2],Y)},
 a=>{const C=['#b08a5e','#a57f54'],X=['#8a6840','#7f5f39'];a.sit([0,6.6,-1],[9.6,8,8.6],C);a.sit([0,10.8,.4],[9.8,1.6,9],X);[-1,1].forEach(s=>{a.sit([s*3.1,7,4.5],[2.6,6,1.4],C);a.sit([s*1.9,7.6,5],[.8,4.6,.6],X)});a.sit([0,6,-1],[9.9,1,8.9],X);a.walk([0,8,-.8],[7.8,6.4,10],C);a.walk([0,10.6,2.4],[8,1.4,3.6],X);a.head([0,8.5,0],[9.4,1.2,8.6],X);a.head([0,9.6,0],[5.4,1.8,7.6],C);a.head([0,8.3,4.9],[7,.7,2.4],C);a.head([0,10.7,0],[1.4,.6,1.4],X);[-2,0,2].forEach(x=>a.head([x,9.7,0],[.5,1.9,7.7],X))},
 a=>{const M=['#8fd3ff','#7cc6f5'],C=['#ffffff','#eef6ff'];a.head([0,8.5,1.4],[8.4,.9,1.7],M);[-1,1].forEach(s=>{a.head([s*6.2,7,.8],[1.1,3.6,1.7],M);a.head([s*6.5,4,.4],[1.6,4.2,4.4],C);a.head([s*7.4,4,.4],[.9,3.4,3.6],M);a.head([s*7.95,4,.4],[.25,2.4,.5],C);a.head([s*7.95,4,.4],[.25,.5,2.4],C);[-.8,.8].forEach(z=>[-.8,.8].forEach(y=>a.head([s*7.95,4+y,.4+z],[.25,.5,.5],C)))})},
 a=>{const Y=['#ffe58a','#ffd95c'];[[0,3.4],[-2.2,2.3],[2.2,2.3]].forEach(([x,h])=>a.head([x,8+h/2,3],[1.3,h,1.3],['#c9ffe9','#a9f5d8']));a.head([0,8.4,3],[6.4,1,1.7],Y);a.sit([0,9.6,5.2],[1.6,1.6,.5],Y)}];
const foxUp=q=>{q.sitF.visible=q.curlF.visible=q.zs.visible=false;q.walkF.visible=true;q.head.position.set(0,8.8,6.2);q.head.rotation.set(0,0,0);q.shut.visible=false;q.open.visible=true};
function foxPose(p,t,walk){const q=p.p,i=p.in,m=faceOf(p.mood),up=!!walk||p.y>0,nap=m==='asleep'&&!up,s=Math.sin(t*2+p.seed),w=walk?Math.sin(t*10)*.6:0;
 q.sitF.visible=!up&&!nap;q.walkF.visible=up;q.curlF.visible=nap;q.head.position.set(...(up?[0,8.8,6.2]:nap?[-1.2,1.3,2.2]:[0,11,1.6]));
 q.head.rotation.set(nap?.08:m==='tired'?.2:0,nap?.18:0,up?0:nap?.08:m==='happy'?.2+s*.025:m==='love'?.22*Math.sin(t*2.4):m==='party'?0:.06);
 const peek=(t*.13+p.seed)%1>.72;q.open.visible=m==='happy'?up||peek:m!=='asleep'&&m!=='party';q.shut.visible=!q.open.visible;
 q.legsX.forEach((l,k)=>l.rotation.x=(k%3?1:-1)*w);q.paws4.forEach(l=>l.rotation.set(0,0,0));q.tailF.rotation.set(0,Math.sin(t*(m==='party'?7:1.5)+p.seed)*.13,Math.sin(t*1.5+p.seed)*.05);q.brush.rotation.set(-.22,Math.sin(t*(walk?6:2))*.28,0);
 q.ears.forEach((e,k)=>{const f=Math.max(0,Math.sin(t*1.1+k*2.1+p.seed)-.9)*4;e.rotation.set(0,(k?-1:1)*f,(k?-1:1)*(.05+(m==='worried'||m==='tired'||m==='angry'?-.45:0)))});
 q.zs.visible=nap;if(nap){i.rotation.z=0;i.scale.y=1+Math.sin(t*1.4+p.seed)*.03}q.zs.children.forEach((z,n)=>{const k=(t*.3+n/3+p.seed)%1;z.position.set(7+k*4+Math.sin(k*9)*.7,10+k*8,6);z.scale.setScalar(Math.max(.01,Math.sin(k*3.14)*(.5+k*.5)))})}
/* things real foxes do */
const FOXY={
 dive:(p,k)=>{const q=p.p;foxUp(q);let a=0,y=0;if(k<.16){a=-.12;y=-k*4}else if(k<.58){const u=(k-.16)/.42;a=-.75+u*1.95;y=Math.sin(u*3.14)*11}else if(k<.86){a=1.2;q.brush.rotation.y=Math.sin(k*70)*.5;q.legsX.forEach((l,n)=>{if(n>1)l.rotation.x=Math.sin(k*60+n*3)*.5})}else a=1.2*(1-(k-.86)/.14);p.in.rotation.x=a;p.in.position.y+=y+Math.max(0,9*Math.sin(a)-6.6*Math.cos(a));p.in.position.z-=Math.max(0,a)*4},
 dig:(p,k,b)=>{const q=p.p,h=Math.min(1,b*2);foxUp(q);p.in.rotation.x=.24*h;p.in.position.y+=1.6*h;q.head.rotation.x=.35*h;q.legsX.forEach((l,n)=>{if(n<2)l.rotation.x=(-.5+Math.sin(k*60+n*3.14)*.7)*h});q.brush.rotation.set(-.5*h,Math.sin(k*40)*.4,0)},
 listen:(p,k,b)=>{const q=p.p,h=Math.min(1,b*2.5),a=k<.33?.42:k<.66?-.42:.3;q.open.visible=true;q.shut.visible=false;q.head.rotation.z=a*h;q.ears.forEach((e,n)=>e.rotation.y=Math.sin(k*22+n*2)*.7*h)},
 zoom:(p,k)=>{const q=p.p,a=k*k*(3-2*k)*12.566;foxUp(q);p.in.position.x+=Math.sin(a)*3.4;p.in.position.z+=Math.cos(a)*3.4-3.4;p.in.rotation.y=a+1.57*Math.min(1,k*8,(1-k)*8);p.in.position.y+=Math.abs(Math.sin(k*28))*1.4;q.legsX.forEach((l,n)=>l.rotation.x=(n%3?1:-1)*Math.sin(k*50)*.8)}};
Object.assign(GEST,{foxi:FOXY.dive});RING.foxi='#9adcff';
function flake(g,c='#7cc9ff',e='#ffffff'){B(g,0,-2,0,.6,4,.6,c,true);B(g,0,-.3,0,4,.6,.6,c,true);[-1,1].forEach(x=>[-1,1].forEach(y=>{B(g,x*.8,y*.8-.3,0,.6,.6,.6,c,true);B(g,x*1.4,y*1.4-.3,0,.6,.6,.6,c,true)}));B(g,0,-.4,.2,.8,.8,.7,e,true)}
let big=0;Object.assign(ITEM,{foxi:(g,i)=>{if(!i)big=0;if(p5&&i===1&&big++){g=G(g);g.scale.setScalar(.5)}flake(g,p5?['#8dffd9','#a9c8ff','#ffb3ec'][i%3]:i%2?'#7cc9ff':'#a3b8ff')}});
/* Gola, a snowball with a berry on top */
Object.assign(BUD,{foxi:g=>{const c='#ffffff',d='#e6f1ff';B(g,0,.4,0,4.4,4.4,4.4,c);B(g,0,1.1,0,5.2,3,3.8,d);B(g,0,1.1,0,3.8,3,5.2,c);B(g,0,0,0,3.4,.6,3.4,d);[-1,1].forEach(s=>{B(g,s*1,2.7,2.6,.7,1,.25,'#2a2029');B(g,s*1.6,2,2.6,.7,.45,.25,'#ff9db5');B(g,s*3.2,2.4,0,1.6,.4,.4,'#7a5232')});B(g,0,2.1,2.6,.9,.35,.25,'#2a2029');B(g,0,4.7,0,1.3,1.2,1.3,'#e5364a');B(g,.7,5.6,0,1.3,.4,.8,'#57ab5c')}});
/* the snowy plate: same size as everyone's, with frosty tufts and red berries */
function snowy(parent){const g=G(parent),mats=[],top=tex('snowtop',32,32,c=>fillPx(c,32,32,(x,y)=>{const v=Math.sin(x*.4)+Math.sin(y*.45+2)+Math.sin((x+y)*.3)+(rnd(x,y,3)-.5);return v>1.2?'#ffffff':v<-1.3?'#eaf3fe':'#f5faff'})),side=tex('snowside',32,6,c=>fillPx(c,32,6,(x,y)=>{const d=2+Math.floor(rnd(x>>1,5,8)*2.6);return y<d?(y===d-1?'#cfe2f7':'#f1f7ff'):rnd(x>>1,y>>1,9)<.25?'#9c6e4e':'#ad7d5a'}));
 T(g,[0,-.75,0],[16,1.5,16],['#ad7d5a','#9c6e4e'],{top,front:side,back:side,left:side,right:side},mats);const L=[];
 [[7,-7,.95]].forEach(([x,z,s])=>[[0,0,2.4],[-.7,.2,1.6],[.7,.1,1.8],[.1,.7,1.2]].forEach(([a,b,h])=>{h*=s;L.push([x+a,h*.4,z+b,.5,h*.8,.5,'#5f9f6a']);L.push([x+a,h*.9,z+b,.6,h*.26,.6,'#ffffff'])}));
 [[-6.8,-6.9]].forEach(([x,z])=>{L.push([x,.6,z,1.7,1.2,1.7,'#3f8f4a'],[x,1.35,z,1.8,.5,1.8,'#ffffff']);[[-.6,.7,.8],[.7,.5,.8],[.9,.9,-.2]].forEach(([a,y,b])=>L.push([x+a,y,z+b,.55,.55,.55,'#e5364a']))});
cubes(g,L);g.mats=mats;return g}
/* ---------- MALAI: a cream rabbit with a basket of flowers ---------- */
let geoM=null;
PETS.malai=(root,m,fit=0)=>{const g=G(root),mats=[],add=p=>(c,z,q)=>S1(p,c,z,q,mats),moon=fit===6,W=moon?['#dcd3ff','#d6ccfd']:['#fffdfc','#fffaf8'],P=moon?['#a9f0ff','#a1eafb']:['#ffb9cc','#ffb3c7'],I='#2b2230';g.scale.setScalar(.72);
 /* sitting up, with little paws in front */
 const sitB=G(g),S=add(sitB);sitB.scale.set(.98,.82,.98);S([0,4.2,0],[6.6,8.4,5.6],W);S([0,2.2,-.6],[7.8,4.4,6.4],W);S([0,2.4,-4.4],[2.8,2.8,2.4],W);[-1,1].forEach(s=>{S([s*2.4,1.3,3.9],[3.1,2.6,3.2],W);S([s*2.4,.95,5.55],[1.5,.9,.2],P);[-.95,0,.95].forEach(k=>S([s*2.4+k,1.95,5.55],[.55,.55,.2],P))});
 const arms=[-1,1].map(s=>{const a=G(sitB,s*3.4,7.2,1.4);const b=add(a)([0,-1.8,0],[2,4.4,2.2],W);return a});
 const snack=G(sitB,0,5.3,5.2),Q=add(snack);Q([0,.7,0],[3.4,.8,2],['#e9b872','#e4b069']);Q([0,.15,0],[3.7,.4,2.3],['#8fd06a','#84c85f']);Q([0,-.2,0],[3.5,.4,2.1],['#ff8fa8','#ff8fa8']);Q([0,-.7,0],[3.4,.7,2],['#e9b872','#e4b069']);
 /* hopping */
 const hopB=G(g),N=add(hopB);N([0,4.6,-.6],[6.4,5.6,8.4],W);N([0,5,-5.4],[2.8,2.8,2.4],W);const feet4=[[-1.8,2.6,2,2.2],[1.8,2.6,2,2.2],[-2.4,-2.6,2.4,4],[2.4,-2.6,2.4,4]].map(([x,z,w,d])=>{const l=G(hopB,x,3,z);add(l)([0,-1.6,.3],[w,2.8,d],W);return l});
 /* a loaf of rabbit */
 const loafB=G(g),L=add(loafB);L([0,2.6,-1.6],[8,5.2,9],W);L([0,2.6,-6.6],[2.8,2.8,2.2],W);[-1,1].forEach(s=>L([s*2,.75,7.3],[2.6,1.5,2.2],W));
 /* head: big, soft and simple */
 const head=G(g),H=add(head),ey=(p,x,y,w,h,c,z=4.1)=>S1(p,[x,y,z],[w,h,.3],[c,c],mats);head.scale.setScalar(1.18);H([0,4,0],[9.2,8,8],W);H([0,3.75,0],[10.8,6.1,7.5],W);H([0,8.2,2.2],[1.7,.9,1.5],W);H([.5,8.8,2.3],[.8,.7,.9],W);[-1,1].forEach(s=>ey(head,s*3.75,1.45,1.7,.95,'#ffb0c6'));
 const nose=G(head,0,2.8,4.2);S1(nose,[0,0,0],[1.1,.65,.5],moon?['#7f6fd0','#7f6fd0']:['#e08a98','#e08a98'],mats);
 if(m==='party'||m==='love'||m==='thirsty'){ey(head,0,1.35,1.5,1.1,I);ey(head,0,1.1,.9,.5,'#ff7f9f',4.25)}else if(m==='worried')ey(head,0,1.5,1.4,.4,I);else if(m==='angry')[[-1,1.45],[-.5,1.8],[0,1.8],[.5,1.8],[1,1.45]].forEach(([x,y])=>ey(head,x,y,.52,.38,'#6b4552'));else [[-1,1.95],[-.5,1.6],[0,1.95],[.5,1.6],[1,1.95]].forEach(([x,y])=>ey(head,x,y,.52,.38,'#6b4552'))
 const open=G(head,0,-.3),shut=G(head,0,-.5);[-1,1].forEach(s=>{const x=s*2.5;if(m==='party'){ey(shut,x,4.6,1.1,.5,I);ey(shut,x-.8,4,.6,.7,I);ey(shut,x+.8,4,.6,.7,I)}else{ey(shut,x,3.6,1.3,.5,I);ey(shut,x-.85,4,.6,.5,I);ey(shut,x+.85,4,.6,.5,I)}
  if(m==='love'){ey(open,x-.5,4.6,.9,.9,'#ff4f86');ey(open,x+.5,4.6,.9,.9,'#ff4f86');ey(open,x,3.9,1.7,.8,'#ff4f86');ey(open,x,3.3,.7,.6,'#ff4f86')}else{if(m==='tired')ey(open,x,3.6,2,1.1,I),ey(open,x-.45,3.85,.6,.35,'#ffffff',4.25);else{ey(open,x,4,1.7,2.9,I);ey(open,x,4,2.2,2.2,I);ey(open,x-.15,3.15,.9,.45,moon?'#7f8dff':'#8a5a78',4.22);ey(open,x-.45,4.6,.95,1,'#ffffff',4.28);ey(open,x+.6,3.6,.5,.5,'#ffffff',4.28)}if(m==='worried')ey(open,x-s*.2,5.8,1.2,.4,I);if(m==='angry'){ey(open,x-s*.85,5,1.1,.8,I,4.34);ey(open,x+s*.1,5.5,1.1,.75,I,4.34);ey(open,x+s*1,5.95,1.1,.65,I,4.34)}}});
 if(m==='thirsty'||m==='worried')ey(head,4.3,6.2,.8,1.4,'#6ec6ff',4.3);
 const ears=[-1,1].map(s=>{const e=G(head,s*2.4,7.6,-.4),E=add(e);E([0,3,0],[3,4.8,1.7],W);E([0,3,0],[2.2,6.4,1.6],W);E([0,2.9,.9],[1.5,3.9,.2],P);E([0,2.9,.88],[.9,4.7,.2],P);return e});
 const zs=G(root);[0,1,2].forEach(()=>{const z=G(zs);B(z,0,2.4,0,2.6,.7,.5,'#8f7bf0',true);B(z,.5,1.6,0,.9,.8,.5,'#8f7bf0',true);B(z,-.4,.8,0,.9,.8,.5,'#8f7bf0',true);B(z,0,.1,0,2.6,.7,.5,'#8f7bf0',true)});
 if(!geoM){geoM=geoS.clone();const c=geoM.attributes.color,k=c.itemSize;for(let n=0;n<c.count;n++)[.16,.42,.28].forEach((f,j)=>{const v=geoS.attributes.color.array[n*k+j];if(v<1)c.array[n*k+j]=1-(1-v)*f})}
 g.traverse(o=>{if(o.geometry===geoS)o.geometry=geoM});/* soft pink shadows, never grey */
 if(FITS.malai[fit])FITS.malai[fit]({head:H,sit:S,walk:N});
 return{sitB,hopB,loafB,arms2:arms,snackB:snack,feet4,head,nose,open,shut,ears,zs,mats}};
FITS.malai=[null,
 a=>{const R=['#ff7fab','#f9749f'];[-1,1].forEach(s=>{a.head([2.2+s*1.7,9,1],[2.4,2.6,1],R);a.head([2.2+s*2.9,9,1],[.8,3.4,.9],R)});a.head([2.2,9,1.2],[1.3,1.3,1.2],['#e85f8e','#e85f8e'])},
 a=>{const R=['#f0465c','#ea3f55'],V=['#57b05c','#4fa854'];a.head([0,8.5,.8],[10.4,1.4,7],R);a.head([0,9.6,2],[7,1.2,4],R);a.head([0,10.4,2.2],[4,.6,2.4],V);a.head([0,11.1,2.2],[.7,1.1,.7],V);[-3.4,-1.1,1.2,3.5].forEach(x=>a.head([x,8.5,4.4],[.5,.6,.2],['#ffe58a','#ffe58a']))},
 a=>{const Y=['#ffc83d','#fbc136'],M=['#e2468c','#db3f85'];a.sit([0,7,.2],[7.4,2.4,6.4],Y);a.sit([0,5.7,.2],[7.6,.5,6.6],M);[-1,1].forEach(s=>{a.sit([s*2.5,4,3.3],[1.8,3.6,.6],Y);a.sit([s*2.5,2.4,3.35],[1.9,.6,.7],M)});[-2,0,2].forEach(x=>a.sit([x,7.1,3.5],[.8,.8,.2],M));a.walk([0,6.2,1.6],[7,3,4.4],Y);a.walk([0,4.7,1.6],[7.2,.5,4.6],M)},
 a=>{const C=['#5b8fd9','#5488d3'],Y=['#ffd257','#ffd257'];a.sit([0,2.6,-.4],[8.2,4.8,6.8],C);a.sit([0,5.6,2.9],[4.4,2.8,.5],C);[-1,1].forEach(s=>{a.sit([s*1.9,7.2,2.9],[.9,2.4,.5],C);a.sit([s*1.9,6.4,3.2],[.8,.8,.2],Y)});a.sit([0,5.4,3.2],[1.8,1.4,.2],['#7fabea','#7fabea']);a.walk([0,3.8,-1.8],[6.8,4.6,6.4],C)},
 a=>{const O=['#ff9a3c','#fb9234'],V=['#57b05c','#4fa854'];a.head([0,8.3,1.7],[9.6,.8,1.6],O);[-1,1].forEach(s=>{a.head([s*5.2,7.2,1.7],[.8,2.8,1.6],O);a.head([s*5.6,4,.4],[1.3,3.8,4],['#fff6e6','#fff1dc']);a.head([s*6.4,4,.4],[.8,3,3.2],O);a.head([s*6.9,4.9,.4],[.2,.8,1.4],V)})},
 a=>{const Y=['#ffe58a','#ffdf78'];a.head([0,8.4,3],[5.6,.8,1.4],Y);[[-1,9.2,1.2,1.4],[-1.3,10.3,1.1,1.4],[-.8,11.4,1.4,.9],[0,9,1.2,.9]].forEach(([x,y,w,h])=>a.head([x+.4,y,3],[w,h,1],Y));a.sit([0,6.9,3],[1.4,1.4,.4],Y)}];
function malaiPose(p,t,walk){const q=p.p,i=p.in,m=faceOf(p.mood),up=!!walk||p.y>0,nap=m==='asleep'&&!up,s=Math.sin(t*2+p.seed),h=walk?Math.abs(Math.sin(t*6)):0;
 q.sitB.visible=!up&&!nap;q.hopB.visible=up;q.loafB.visible=nap;q.head.position.set(...(up?[0,5.6,4]:nap?[0,1.3,2]:[0,6.5,.6]));if(walk){i.position.y+=h*3.4;i.rotation.x=(.5-h)*.22}
 q.head.rotation.set(nap?.1:m==='tired'?.16:0,0,up||nap?0:m==='love'?.16*Math.sin(t*2.4):-.07+s*.05);
 const blink=(t*.31+p.seed)%1>.95;q.shut.visible=m==='asleep'||m==='party'||blink&&m!=='love';q.open.visible=!q.shut.visible;
 q.nose.position.y=2.8+(nap?0:Math.sin(t*13)*.1*(Math.sin(t*.8+p.seed)>-.2?1:0));
 const lay=nap?-1.25:walk?-.3-h*.4:m==='worried'?-.7:m==='angry'?-.45:0;q.ears.forEach((e,k)=>{const d=k?-1:1,f=Math.max(0,Math.sin(t*.9+k*2.4+p.seed)-.92)*4;e.rotation.set(lay,0,d*(.07+f)+(m==='tired'||m==='thirsty'?d*.55:0))});
 q.feet4.forEach((l,k)=>l.rotation.x=walk?(k<2?-1:1)*(h-.4)*1.1:0);
 const eat=!up&&!nap&&m!=='party'&&p.fit!==3&&p.fit!==4,bite=eat?Math.max(0,Math.sin(t*1.1+p.seed))*Math.abs(Math.sin(t*9))*.3:0;q.snackB.visible=eat;q.snackB.position.y=5.9+bite;q.arms2.forEach((a,k)=>a.rotation.set(m==='party'?-2.7+Math.sin(t*9+k)*.2:eat?-1.25-bite*.2:-.75,0,(k?-1:1)*(m==='party'?-.3:.3)));
 q.zs.visible=nap;if(nap){i.rotation.z=0;i.scale.y=1+Math.sin(t*1.4+p.seed)*.03}q.zs.children.forEach((z,n)=>{const k=(t*.3+n/3+p.seed)%1;z.position.set(6+k*4+Math.sin(k*9)*.7,8+k*8,6);z.scale.setScalar(Math.max(.01,Math.sin(k*3.14)*(.5+k*.5)))})}
/* things real rabbits do */
const HOPPY={
 binky:(p,k)=>{const q=p.p,u=(k*2)%1,j=Math.sin(u*3.14),d=k<.5?1:-1;q.sitB.visible=false;q.hopB.visible=true;q.head.position.set(0,5.6,4);p.in.position.y+=j*9;p.in.rotation.y=d*Math.sin(u*3.14)*1.1;p.in.rotation.z=d*Math.sin(u*6.28)*.35;p.in.rotation.x=(u-.5)*.6*j;q.ears.forEach(e=>e.rotation.x=-.9*j);q.feet4.forEach((l,n)=>l.rotation.x=(n<2?-1:1)*j*1.1)},
 thump:(p,k,b)=>{const q=p.p,h=Math.min(1,b*2.5),u=Math.abs(Math.sin(k*15.7));p.in.position.y+=u*1.5*h;p.in.scale.y=1-.07*h*(1-u);q.ears.forEach(e=>e.rotation.set(.12*h,0,0));q.shut.visible=false;q.open.visible=true},
 wash:(p,k,b)=>{const q=p.p,h=Math.min(1,b*2.2),u=Math.sin(k*38)*.16;q.snackB.visible=false;q.arms2.forEach((a,n)=>a.rotation.set(-2.5*h+u,0,(n?-1:1)*.35));q.ears.forEach((e,n)=>e.rotation.set(.75*h+u,0,(n?-1:1)*-.1));q.head.rotation.x=.16*h;q.shut.visible=true;q.open.visible=false},
 sniff:(p,k,b)=>{const q=p.p,h=Math.min(1,b*2.2);q.head.position.z+=1.2*h;q.head.rotation.set(-.12*h,Math.sin(k*6.28)*.45*h,0);q.nose.position.y=2.8+Math.sin(k*90)*.22;q.ears.forEach((e,n)=>e.rotation.y=Math.sin(k*12+n)*.5*h)}};
Object.assign(GEST,{malai:HOPPY.binky});RING.malai='#ffc2d8';
function carrot(g){[[2.2,1],[1.8,-.1],[1.3,-1.1],[.8,-2]].forEach(([w,y])=>B(g,0,y,0,w,1.15,w,'#ff9a3c'));B(g,0,2.1,0,.6,1.5,.6,'#57b05c');[-1,1].forEach(s=>B(g,s*.7,2.2,0,.6,1,.6,'#6cc46f'))}
let moons=0;Object.assign(ITEM,{malai:(g,i)=>{if(!i)moons=0;if(!p5)return carrot(g);if(i===1&&moons++){const Y='#ffe9a0';g=G(g);g.scale.setScalar(.36);[[0,2.6,2.6],[-1,1.7,2.4],[-1.5,.4,2],[-1.5,-.9,2],[-1,-2.1,2.4],[0,-3,2.6]].forEach(([x,y,w])=>B(g,x,y,0,w*.8,1.3,.6,Y,true));return}const c=['#fff2b0','#ffd0e6','#cfe3ff'][i%3];B(g,0,-1.2,0,.6,2.4,.5,c,true);B(g,0,-.3,0,2.4,.6,.5,c,true);B(g,0,-.6,0,1.2,1.2,.55,c,true)}});
/* Gajar, a baby carrot with legs */
Object.assign(BUD,{malai:g=>{const O='#ff9a3c';B(g,0,1,0,2.6,1.4,2.6,O);B(g,0,2.4,0,3.4,2.6,3,O);B(g,0,5,0,.7,1.8,.7,'#57b05c');[-1,1].forEach(s=>{B(g,s*.8,5,0,.7,1.2,.7,'#6cc46f');B(g,s*.7,0,.2,.9,1,1.2,'#e07f24');B(g,s*.8,3.3,1.5,.55,.9,.25,'#2b2230');B(g,s*1.3,2.7,1.5,.5,.4,.2,'#ff7f9f')});B(g,0,2.8,1.5,.7,.3,.25,'#2b2230')}});
/* the basket of flowers: woven sides, a white cloth, a tall handle */
function basket(parent){const g=G(parent),weave=tex('weave',14,7,c=>fillPx(c,14,7,(x,y)=>((x>>1)+y)%2?'#c68a4e':'#b47940')),mats=[],o={front:weave,back:weave,left:weave,right:weave};
 T(g,[0,.5,0],[5.6,1,4],['#a86f39','#a86f39'],{},mats);T(g,[0,2.3,0],[6.4,2.8,4.8],['#c68a4e','#b47940'],o,mats);T(g,[0,3.9,0],[7,.7,5.4],['#a86f39','#a36a35'],{},mats);
 const L=[],Z='#b47940';[-1,1].forEach(s=>{L.push([s*3.1,5.9,0,.7,3.6,.9,Z],[s*2.7,7.9,0,.9,.9,.9,Z],[s*1.9,8.6,0,1.1,.8,.9,Z])});L.push([0,9,0,3,.8,.9,Z]);
 [[4.2,.9],[2.8,.9],[1.4,.9]].forEach(([w,h],i)=>L.push([0,3.7-i*.8,2.8,w,h,.3,i%2?'#fff3f7':'#ffffff']));
 [[-2.2,1.2,'#ff9ec6'],[0,1.5,'#ffd257'],[2.2,1.2,'#ffffff'],[-1.2,-.9,'#ffb48a'],[1.2,-.9,'#ff7fab']].forEach(([x,z,c],i)=>{const y=5+(i>2?.9:i===1?.35:0);L.push([x,y-.7,z,.4,1.4,.4,'#57b05c']);[[-.65,0],[.65,0],[0,-.65],[0,.65]].forEach(([a,b])=>L.push([x+a,y,z+b,.8,.6,.8,c]));L.push([x,y+.2,z,.7,.7,.7,c==='#ffd257'?'#ff9a3c':'#ffcf3a'])});
 [-3,3].forEach(x=>L.push([x*.95,4.5,1.9,1,.5,1,'#6cc46f']));cubes(g,L);g.mats=mats;return g}
/* the picnic ground: it only exists together with the basket */
function picnic(parent){const g=G(parent),w=23,mats=[],top=tex('picnic',46,32,c=>fillPx(c,46,32,(x,y)=>{if(x>5&&x<41&&y>6&&y<29){const a=(x>>2)%2,b=(y>>2)%2;return a&&b?'#ff9fc0':a||b?'#ffcfe0':'#fff7fa'}const v=Math.sin(x*.42)+Math.sin(y*.5+1);return v>1.1?'#b8e698':v<-1.1?'#9ed67d':'#a9dc87'})),side=n=>tex('picside'+n,n,6,c=>fillPx(c,n,6,(x,y)=>{const d=2+Math.floor(rnd(x>>1,4,6)*2.4);return y<d?(y===d-1?'#7fbf62':'#a9dc87'):'#c99770'}));
 T(g,[0,-.75,0],[w,1.5,16],['#c99770','#c99770'],{top,front:side(46),back:side(46),left:side(32),right:side(32)},mats);
 const L=[];[[-10.4,-6.9,2.4,'#ff9ec6'],[10.3,-6.8,2.8,'#ff9ec6'],[8.9,-7.2,1.8,'#ffffff']].forEach(([x,z,h,c])=>{L.push([x,h/2,z,.3,h,.3,'#5fae55']);[[-.55,0],[.55,0],[0,-.55],[0,.55]].forEach(([a,b])=>L.push([x+a,h+.15,z+b,.6,.4,.6,c]));L.push([x,h+.3,z,.6,.5,.6,'#ffcf3a'])});cubes(g,L);
 const b=basket(g);b.position.set(-6,0,.6);b.rotation.y=.18;g.mats=mats.concat(b.mats);g.visible=false;return g}
/* special moves: k runs 0 to 1, b is a bump 0-1-0 */
const MOVES={
 scrollu(p,k,b){p.p.jaw.scale.y=1+Math.abs(Math.sin(k*14))*b*.9;p.in.rotation.x=b*.3;p.p.arms.forEach((a,i)=>a.rotation.x=-b*1.8)}
};
/* under the eyes: how far apart, how high, how far forward. Big tears roll down from here when a pet is sad */
const CRY={toffee:[3.9,3.2,4.35],panda:[4.4,2.6,6.6],foxi:[3.4,3,4.5],malai:[3.2,2.6,4.4],rani:[3,5,5.2]};
/* a sad pet wears the worried face, hangs its head and cries */
const faceOf=m=>m==='sad'?'worried':m;
/* where the red anger mark floats, beside each head */
const MAD={toffee:[7.6,8.6,3.4],panda:[8.6,8.8,3.4],foxi:[7.6,7.6,3.4],malai:[7,8.4,3.2],rani:[6.6,11.4,4]};
/* Glues the boxes of each body part into one shape, so a pet needs few drawing calls. All the little
   speckle pictures share one sheet. Anything a pose may move by itself (listed in parts) stays apart. */
const SHEET=1024,sheet=document.createElement('canvas'),spots=new Map();sheet.width=sheet.height=SHEET;
const sheetT=new THREE.CanvasTexture(sheet);sheetT.magFilter=sheetT.minFilter=THREE.NearestFilter;sheetT.generateMipmaps=false;
const GLUE=[new THREE.MeshLambertMaterial({vertexColors:true}),new THREE.MeshBasicMaterial({vertexColors:true}),new THREE.MeshBasicMaterial({vertexColors:true,map:sheetT})];
let glueOn=true,penX=0,penY=0,rowH=0;
function spot(t){let a=spots.get(t);if(a!==undefined)return a;const c=t.image,w=c.width+6,h=c.height+6;if(penX+w>SHEET){penX=0;penY+=rowH;rowH=0}
 if(penY+h>SHEET)a=null;else{a=[penX+3,penY+3,w-6,h-6];const x=sheet.getContext('2d',SOFT);/* a border of the same colours, so neighbours never show at the edges */for(let d=3;d>=0;d--)[[-d,-d],[d,-d],[-d,d],[d,d],[-d,0],[d,0],[0,-d],[0,d]].forEach(([i,j])=>x.drawImage(c,a[0]+i,a[1]+j));penX+=w;rowH=Math.max(rowH,h);sheetT.needsUpdate=true}spots.set(t,a);return a}
/* 0 = lit, 1 = glowing, 2 = has pictures, -1 = leave it alone */
function kind(o){const m=[].concat(o.material);if(o.geometry!==geo&&o.geometry!==geoS||o.children.length||!o.visible||m.some(q=>q.transparent||q.side))return -1;if(m[0].map)return m.every(q=>q.map&&spot(q.map))?2:-1;return m[0].isMeshBasicMaterial?1:0}
function glue(root,parts){if(!glueOn)return;const keep=new Set(),find=o=>{if(!o||typeof o!=='object'||keep.has(o))return;keep.add(o);if(!o.isObject3D)Object.values(o).forEach(find)};find(parts);
 const gs=[],v=new THREE.Vector3(),nm=new THREE.Matrix3();root.traverse(o=>{if(!o.isMesh)gs.push(o)});
 for(const g of gs){const bins=[[],[],[]];g.children.forEach(o=>{if(o.isMesh&&!keep.has(o)){const k=kind(o);if(k>=0)bins[k].push(o)}});
  bins.forEach((L,b)=>{if(L.length<(b<2?2:1))return;const pos=[],nor=[],col=[],uv=[],idx=[];
   L.forEach((o,k)=>{o.updateMatrix();nm.getNormalMatrix(o.matrix);const A=o.geometry.attributes,many=Array.isArray(o.material),n=A.position.count;
    for(let i=0;i<n;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z);
     const m=many?o.material[i>>2]:o.material,c=m.color,l=m.vertexColors?A.color.getX(i):1;col.push(c.r*l,c.g*l,c.b*l);
     if(b===2){const [x,y,w,h]=spot(m.map);uv.push((x+A.uv.getX(i)*w)/SHEET,1-(y+(1-A.uv.getY(i))*h)/SHEET)}}
    const I=o.geometry.index;for(let i=0;i<I.count;i++)idx.push(I.getX(i)+k*n)});
   L.forEach(o=>{g.remove(o);[].concat(o.material).forEach(m=>m.map&&m.dispose())});
   const q=new THREE.BufferGeometry(),set=(n,a,z)=>q.setAttribute(n,new THREE.Float32BufferAttribute(a,z));set('position',pos,3);set('normal',nor,3);set('color',col,3);if(b===2)set('uv',uv,2);q.setIndex(idx);const m=new THREE.Mesh(q,GLUE[b]);m.glued=true;g.add(m)})}}
const unglue=g=>g.traverse(o=>{if(o.glued)o.geometry.dispose()});
/* a model nobody will see again: taking it out of the scene alone would leave its shape in memory */
const scrap=g=>{unglue(g);if(g.parent)g.parent.remove(g)};
function make(parent,id,mood='happy'){const p={id,mood,g:G(parent),mv:null,seed:Math.random()*9};
 p.set=m=>{p.mood=m;if(p.in){unglue(p.in);p.g.remove(p.in)}p.in=G(p.g);p.p=PETS[id](p.in,faceOf(m),p.look==null?p.fit||0:p.look);if(m==='angry'&&MAD[id]){const a=p.mad=G(p.p.head||p.in,...MAD[id]);[-1,1].forEach(x=>[-1,1].forEach(y=>{B(a,x*1.1,y*.55-.25,0,1.4,.5,.4,'#ff3b4e',true);B(a,x*.55,y*1.1-.7,0,.5,1.4,.4,'#ff3b4e',true)}))}else p.mad=null;p.cry=null;if(m==='sad'&&CRY[id]){const [x,y,z]=CRY[id],a=p.cry=G(p.p.head||p.in);[-1,1].forEach(s=>[0,1].forEach(k=>{const d=G(a,s*x,y,z);B(d,0,0,0,1.1,1.3,.5,TEAR);B(d,0,1.3,0,.6,.6,.5,'#a9e2fb');d.at=k/2+(s>0?.22:0);d.top=y}))}glue(p.in,p.p)};p.set(mood);return p}
const standUp=q=>{q.neck.position.set(0,10.2,6);q.tail.position.set(0,8,-5.6)};
/* music notes for anyone wearing headphones */
function notes(p,t){const on=p.fit===5&&p.look==null&&p.mood==='happy'&&!p.eat&&p.mv==null;if(on&&!p.notes){p.notes=G(p.g);['#ff7fb0','#8f7bf0','#3cc8a0'].forEach(c=>{const n=G(p.notes);B(n,0,0,0,1.5,1,.7,c,true);B(n,.6,.6,0,.45,3,.5,c,true);B(n,1.3,2.9,0,1.6,.7,.5,c,true)})}
 if(p.notes){p.notes.visible=on;p.notes.children.forEach((n,i)=>{const k=(t*.35+i/3+.12)%1,s=i%2?-1:1;n.position.set(s*(8.5+k*2.5),(p.id==='rani'?9:14)+k*8,5);n.rotation.z=Math.sin(t*4+i)*.2;n.scale.setScalar(Math.max(.01,Math.sin(k*3.14)*.8))})}
 if(on){const b=Math.sin(t*5.5);if(p.p.head){p.p.head.rotation.x+=.05+b*.06;p.p.head.rotation.z+=Math.sin(t*2.75)*.05}else p.in.rotation.z+=Math.sin(t*2.75)*.09}}
function pose(p,t,walk){const i=p.in,m=p.mood,s=t*(m==='party'?7:m==='asleep'?1.4:2.6)+p.seed;
 i.rotation.set(0,0,0);i.scale.set(1,1,1);i.position.set(0,0,0);
 if(m==='party')i.position.y=Math.abs(Math.sin(s))*2.4;else if(m==='asleep'){i.rotation.z=.07;i.scale.y=.96+Math.sin(s)*.025}
 else if(m==='worried')i.position.x=Math.sin(t*16)*.12;else if(m==='angry'){const h=Math.sin(t*9+p.seed);i.position.y=Math.max(0,h)*.9;i.position.x=Math.sin(t*22)*.1;i.rotation.z=(Math.sin(t*4.5+p.seed)>0?1:-1)*Math.max(0,h)*.05;if(p.mad)p.mad.scale.setScalar(1+Math.sin(t*9)*.14)}else i.scale.y=1+Math.sin(s)*.018;
 if(walk){i.position.y+=Math.abs(Math.sin(t*7+p.seed))*.8;i.rotation.z+=Math.sin(t*7+p.seed)*.05}
 if(p.p.stand){const q=p.p,up=!!walk||p.y>0,w=walk?Math.sin(t*9)*.6:0;const nap=m==='asleep'&&!up?p.nap||0:-1,flop=nap===2;q.sit.visible=!up&&nap<0;q.stand.visible=up||flop;q.curl.visible=nap===0;q.loaf.visible=nap===1;q.tail.visible=nap!==0&&nap!==1;q.paws.forEach(l=>l.rotation.set(0,0,0));q.neck.position.set(0,12.4,2);q.tail.position.set(0,2,-8.6);if(up||flop)standUp(q);if(nap===0)q.neck.position.set(-1,1.1,3.4);if(nap===1)q.neck.position.set(0,5.6,3.6);
  if(flop){i.rotation.z=1.5;i.position.set(5.4,4.9+Math.sin(s)*.15,0)}else if(nap>=0){i.rotation.z=0;i.scale.y=1+Math.sin(s)*.03}
  q.zs.visible=nap>=0;q.zs.rotation.z=-i.rotation.z;q.zs.children.forEach((z,n)=>{const k=(t*.32+n/3+p.seed)%1,x=(flop?-3:6)+k*4+Math.sin(k*9)*.7,y=(nap===1?13:10)+k*9,c=Math.cos(i.rotation.z),e=Math.sin(i.rotation.z);z.position.set(x,y,6);if(flop)q.zs.position.set(-(5.4*c+4.9*e),5.4*e-4.9*c,0);else q.zs.position.set(0,0,0);z.scale.setScalar(Math.max(.01,Math.sin(k*3.14)*(.5+k*.5)))});q.legs.forEach((l,k)=>l.rotation.x=(k%3?1:-1)*w);
  q.tail.rotation.set(m==='asleep'?-.5:0,Math.sin(t*(m==='party'?7:m==='love'?4:1.7)+p.seed)*.38,0);q.head.rotation.set(nap===0?.1:nap===1?.12:flop?0:m==='asleep'?.3:m==='tired'?.16:0,0,nap===0?.2:m==='love'?-.2+Math.sin(t*3)*.08:m==='happy'&&!up?-.13:0);q.bell.rotation.z=Math.sin(t*(up||m==='party'?12:2))*(up||m==='party'?.3:.05)}
 if(p.p.walkP)pandaPose(p,t,walk);if(p.p.walkF)foxPose(p,t,walk);if(p.p.hopB)malaiPose(p,t,walk);
 if(p.id==='rani'&&m!=='asleep')i.position.y+=1+Math.sin(t*2.4)*.7;
 if(p.p.wings&&p.id!=='mithu')p.p.wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*(m==='asleep'?-.5:.6+Math.sin(t*28)*.32));
 if(m==='sad'){const sob=Math.max(0,Math.sin(t*1.7+p.seed))**6*Math.sin(t*26)*.18;i.scale.y=.95+Math.sin(t*1.7+p.seed)*.02;i.position.x+=sob;if(p.p.head){p.p.head.rotation.x+=.2;p.p.head.rotation.z+=Math.sin(t*.9+p.seed)*.07;0}else i.rotation.x=.16;
  if(p.cry)p.cry.children.forEach(d=>{const k=(t*.55+d.at)%1;d.position.y=d.top-k*k*7;d.scale.setScalar(Math.max(.01,Math.min(1,k*6)*(k>.8?(1-k)*5:1)))})}
 if(p.mv!=null){const k=Math.min(1,(t-p.mv)/1.8);if(k>=1){p.mv=null;p.mf=null;p.set(p.mood)}else (p.mf||MOVES[p.id])(p,k,Math.sin(k*Math.PI))}
 notes(p,t);if(p.pw)powerStep(p,t)}

/* ---------- drawing: one 3D renderer shared by every canvas ---------- */
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function scene(){const s=new THREE.Scene();s.amb=new THREE.AmbientLight('#ffffff',.66);s.add(s.amb);s.sun=new THREE.DirectionalLight('#fff3dc',.52);s.sun.position.set(-7,12,14);s.add(s.sun);return s}
const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);
/* Pictures asked for inside batch() share one big drawing and are then cut out of it.
   Changing the size of the 3D canvas is the slow part, so it only ever grows here. */
let queue=null;
function paint(...a){if(queue)queue.push(a);else paintAll([a])}
function batch(f){queue=[];try{f()}finally{const q=queue;queue=null;paintAll(q)}}
function paintAll(list){const d=Math.min(devicePixelRatio||1,2),L=[];let x=0,y=0,row=0,wide=0;
 list.forEach(([c,s,H,mid,pos])=>{const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const pw=Math.round(w*d),ph=Math.round(h*d);if(c.width!==pw||c.height!==ph){c.width=pw;c.height=ph}
  if(x&&x+pw>1400){x=0;y+=row;row=0}L.push({c,s,H:Math.max(H,H*.9*h/w),mid,pos,a:w/h,pw,ph,x,y});x+=pw;row=Math.max(row,ph);wide=Math.max(wide,x)});
 if(!L.length)return;const e=R.domElement,tall=y+row;if(e.width<wide||e.height<tall)R.setSize(Math.max(e.width,wide),Math.max(e.height,tall),false);
 R.setScissorTest(true);L.forEach(o=>{const v=e.height-o.y-o.ph;R.setViewport(o.x,v,o.pw,o.ph);R.setScissor(o.x,v,o.pw,o.ph);
  cam.left=-o.H*o.a/2;cam.right=o.H*o.a/2;cam.top=o.H/2;cam.bottom=-o.H/2;cam.position.set(...o.pos);cam.lookAt(0,o.mid,0);cam.updateProjectionMatrix();R.render(o.s,cam)});R.setScissorTest(false);
 L.forEach(o=>{const g=o.c.getContext('2d');g.clearRect(0,0,o.pw,o.ph);g.drawImage(e,o.x,o.y,o.pw,o.ph,0,0,o.pw,o.ph)})}
