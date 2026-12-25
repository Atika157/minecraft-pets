'use strict';
/* The garden: one small island you can play with. Every good habit is a plant.
   Click things, water things, drag flowers to a new spot, drag the lawn to look around. */
const KINDS={water:{name:'Sunflower',icon:'drop',from:'glass',max:10,petal:['#ffcf33','#ffdb57','#ffb52e']},
 eye:{name:'Hibiscus',icon:'eye',from:'eye break',max:12,petal:['#ff7fb0','#ffa3c7','#ffa06a']},
 stretch:{name:'Tulip',icon:'stretch',from:'stretch',max:6,petal:['#ff9fc0','#fff0b8','#d3b4ff']},
 focus:{name:'Lavender',icon:'timer',from:'focus time',max:6,petal:['#b79bf5','#9f80e8','#d7c6ff']}};

function Garden(box,hooks){
const cv=box.querySelector('canvas'),tip=box.querySelector('.tip'),say=box.querySelector('.say'),pick=a=>a[Math.floor(Math.random()*a.length)],lim=(v,a,b)=>Math.max(a,Math.min(b,v)),far=(a,b,c,d)=>Math.hypot(a-c,b-d);
const s=scene(),W=60,D=38,POND={x:15,z:8,w:9.5,d:6},TREE={x:-20,z:-9},LAMP={x:24,z:-11},eye=new THREE.OrthographicCamera(-1,1,1,-1,.1,400);
const wet=(x,z,m=0)=>((x-POND.x)/(POND.w+m))**2+((z-POND.z)/(POND.d+m))**2<1;
const free=(x,z,m=1.5)=>Math.abs(x)<W/2-3&&Math.abs(z)<D/2-2.5&&!wet(x,z,m)&&far(x,z,TREE.x,TREE.z)>4&&far(x,z,LAMP.x,LAMP.z)>4;
let now=0,yaw=-.12,yawTo=-.12,tool='hand',night=0,nightTo=0,S=null,day=null,dayKey='',mouse=null,held=null,down=null,hot=null,shake=-9,talkEnd=0,talker=null,view={w:1,h:1,H:46};

/* ---------- things that never move ---------- */
const tinted=[],glows=[];
function ground(){const pal=['#a9dd88','#9bd37a','#bce89c'],path=[[-27,15],[-22,12.5],[-17,11],[-11.5,10.5],[-6,8.5],[-2,4.5],[0,-.5],[1,-6],[2,-11.5]];
 const top=tex('garden',W*2,D*2,c=>{fillPx(c,W*2,D*2,(px,py)=>{const x=px/2-W/2,z=py/2-D/2,q=((x-POND.x)/POND.w)**2+((z-POND.z)/POND.d)**2,edge=q+Math.sin(px*.5)*.05+Math.sin(py*.7)*.05;
   if(edge<.2)return '#6cc3ea';if(edge<.62)return rnd(px>>1,py,4)<.14?'#a5e2f8':'#7fd0f0';if(edge<.92)return '#a3e0f5';if(edge<1.12)return rnd(px,py,3)<.3?'#f3dfae':'#fbeac2';if(edge<1.24)return '#8bc86c';
   for(let i=0;i<path.length;i++){const [a,b]=path[i],r=Math.hypot((x-a)/1.9,(z-b)/1.45);if(r<1)return rnd(px,py,i)<.2?'#e4dbe3':'#f2ebf0';if(r<1.28)return '#8fca70'}
   const v=Math.sin(px*.13+1)+Math.sin(py*.17+2)+Math.sin((px+py)*.09)+(rnd(px,py,8)-.5)*.8;return v>1.1?pal[2]:v<-.9?pal[1]:pal[0]});
  for(let i=0;i<46;i++){const x=Math.floor(rnd(i,1,5)*(W*2-6))+3,y=Math.floor(rnd(i,2,6)*(D*2-6))+3;if(wet(x/2-W/2,y/2-D/2,2))continue;const q=['#ffffff','#ffc6dd','#fff3b0'][i%3];[[-1,0],[1,0],[0,-1],[0,1]].forEach(([a,b])=>dot(c,x+a,y+b,q));dot(c,x,y,i%3===2?'#ff9ec6':'#ffd23f')}});
 const soil=n=>tex('gsoil'+n,n,9,c=>fillPx(c,n,9,(x,y)=>{const d=2+Math.floor(rnd(x>>1,3,5)*2.8);return y<d?(y===d-1?'#7fbf62':'#9bd37a'):y>6?'#b27d57':rnd(x>>1,y>>1,6)<.22?'#bd8862':'#cb9a73'})),a=soil(W*2),b=soil(D*2);
 T(s,[0,-2.25,0],[W,4.5,D],['#c99770','#b98560'],{top,front:a,back:a,left:b,right:b},tinted)}
/* soft round shadows, one shared picture */
const shadeM=new THREE.MeshBasicMaterial({map:tex('gshade',12,12,c=>fillPx(c,12,12,(x,y)=>{const r=Math.hypot(x-5.5,y-5.5);return r<4?'rgba(38,84,44,.24)':r<5.8?'rgba(38,84,44,.13)':'rgba(0,0,0,0)'})),transparent:true,depthWrite:false}),flat=new THREE.PlaneGeometry(1,1);
function shade(g,w,d=w*.8,y=.06){const m=new THREE.Mesh(flat,shadeM);m.rotation.x=-1.5708;m.scale.set(w,d,1);m.position.y=y;g.add(m);return m}
function fence(){const L=[],P='#fffaf6',Q='#f2e4e6';for(let x=-28.5;x<=28.5;x+=3){L.push([x,2.3,-18,1.3,4.6,.8,P],[x,4.8,-18,.7,.6,.8,P])}L.push([0,1.6,-18.3,57,.7,.5,Q],[0,3.4,-18.3,57,.7,.5,Q]);
 for(let z=-15;z<=0;z+=3)L.push([-29,2.3,z,.8,4.6,1.3,P],[-29,4.8,z,.8,.6,.7,P]);L.push([-29.3,1.6,-9,.5,.7,18,Q],[-29.3,3.4,-9,.5,.7,18,Q]);
 /* a little climbing rose on the fence */
 [[-25,3],[-23.6,4.6],[-22,3.4],[-10,4.2],[-8.4,3],[6,4.4],[7.6,3.2],[9,4.7],[20,3.2],[21.4,4.6]].forEach(([x,y],i)=>{L.push([x,y,-17.3,1.7,1.5,.8,'#7cc264'],[x+.2,y+.2,-16.8,1,1,.7,['#ff9ec6','#ffffff','#ffb9d5'][i%3]],[x+.2,y+.2,-16.4,.4,.4,.3,'#ffd23f'])});cubes(s,L)}
function greens(){const L=[],C=['#6fb856','#86cb68','#a3dd82'];
 [[-26,4],[-27,-3],[-12,-15],[-3,-15.5],[12,-15.5],[27,-4],[27.5,14],[5,16],[-9,16.5],[-26,9],[24,16],[3,13.5],[26,2],[-14,2]].forEach(([x,z],i)=>[[0,0,2.2],[-.6,.1,1.5],[.6,.1,1.6],[-1.1,.2,.9],[1.1,.2,1]].forEach(([a,b,h])=>{L.push([x+a,h*.35,z+b,.5,h*.7,.5,C[0]],[x+a*1.2,h*.85,z+b,.45,h*.4,.45,C[1+i%2]])}));
 /* mushrooms under the tree */
 [[-24.5,-4,1.3,'#ff8fae'],[-22.8,-2.6,.9,'#ffb0c6'],[-15.5,-12.5,1,'#ff8fae']].forEach(([x,z,k,c])=>{L.push([x,.9*k,z,1*k,1.8*k,1*k,'#fff6ea'],[x,2*k,z,2.6*k,.9*k,2.6*k,c],[x,2.7*k,z,1.8*k,.6*k,1.8*k,c],[x-.6*k,2.5*k,z+1.1*k,.5*k,.4*k,.5*k,'#ffffff'],[x+.7*k,2.2*k,z+1.2*k,.45*k,.4*k,.4*k,'#ffffff'])});
 /* lily pads and a lotus */
 [[9.5,7,1.5],[19.5,11,1.7],[20.5,5.4,1.2]].forEach(([x,z,r],i)=>{L.push([x,.12,z,r*2,.2,r*1.3,'#6fbf6a'],[x,.12,z,r*1.3,.2,r*2,'#6fbf6a']);if(i!==2){[[-.6,0],[.6,0],[0,-.6],[0,.6]].forEach(([a,b])=>L.push([x+a,.6,z+b,.7,.8,.7,'#ffb3d1']));L.push([x,.8,z,.6,.9,.6,'#fff0a8'])}});
 cubes(s,L)}
const tree=G(s,TREE.x,0,TREE.z),crown=G(tree);
function blossom(){shade(tree,17,13);const L=[],B1=['#8a5b45','#7d503c','#96664f'];for(let y=0;y<9;y+=1)L.push([Math.sin(y*.5)*.5,y+.5,0,2.4-y*.1,1,2.4-y*.1,pickC(B1,0,y,1)]);[[-1.6,7,.4],[-2.6,8,.6],[1.8,8,.3],[2.8,9,.2]].forEach(q=>L.push([...q,1.3,1.3,1.3,B1[1]]));L.push([-1.4,.4,.8,1.4,.8,1.2,B1[0]],[1.3,.4,.9,1.3,.8,1.3,B1[1]]);cubes(tree,L);
 const P=['#ffc3da','#ffb0ce','#ffd6e6','#ffe6f0','#ff9fc2'],Q=[],u=1.5,balls=[[0,14,0,5.6],[-4.6,11.6,.6,4.2],[4.8,12,0,4.4],[.6,11,3.2,3.6]];
 for(let y=6;y<21;y+=u)for(let x=-10;x<11;x+=u)for(let z=-6;z<8;z+=u){const d=Math.min(...balls.map(([a,b,c,r])=>Math.hypot(x-a,y-b,z-c)/r));if(d<1&&d>.62&&rnd(x+y*3,z*2+y,9)<.93)Q.push([x,y,z,u,u,u,y<9.5?P[rnd(x,z,2)<.5?4:1]:pickC(P.slice(0,4),x+y,z,3)])}cubes(crown,Q)}
ground();fence();greens();blossom();
const lamp=lantern(s);lamp.position.set(LAMP.x,0,LAMP.z);lamp.scale.setScalar(.62);let lampOn=null;

/* ---------- clouds, the duck and butterflies ---------- */
const clouds=[[-8,23,-14,.95],[5,20.5,-15,.65]].map(([x,y,z,k])=>{const g=G(s,x,y,z);cubes(g,[[0,0,0,8,2.6,4,'#ffffff'],[-1.5,1.8,0,4.4,2.2,3.4,'#ffffff'],[2,1.4,0,3.2,1.6,3,'#fbfdff'],[-4.6,-.2,0,2,1.8,3,'#f3f8ff'],[4.7,-.2,0,2,1.8,3,'#f3f8ff']]);
 [-1,1].forEach(q=>{B(g,q*1.2-.2,-.4,2.1,.5,.8,.2,'#5b4a66',true);B(g,q*2.3-.2,-.9,2.1,.9,.4,.2,'#ffb3cd',true)});B(g,-.2,-.8,2.1,.8,.3,.2,'#5b4a66',true);g.scale.setScalar(k);return{g,x,rain:0,hop:-9}});
const duck={g:G(s),a:0,hop:-9};(()=>{const g=duck.g,Y='#ffd84f';B(g,0,.2,0,3.4,1.8,4.4,Y);B(g,0,1.2,-2.4,1.8,1.2,1,Y);B(g,0,1.9,1.5,2.6,2.4,2.4,Y);B(g,0,2.5,3,1.5,.6,1,'#ff9a3c');[-1,1].forEach(q=>{B(g,q*.8,3.2,2.75,.45,.6,.2,'#3b2a2a',true);B(g,q*1.8,.9,-.2,.4,1,2.4,'#ffc832');B(g,q*1.15,2.75,2.72,.4,.35,.2,'#ffab8f',true)});g.scale.setScalar(.72)})();
const flies=['#ffb0cf','#a9c8ff','#ffe08a','#cdb4ff'].map((c,i)=>{const g=G(s,i*5-8,8,0);B(g,0,-.2,0,.3,.4,1.5,'#4a3a50',true);const w=[-1,1].map(q=>{const a=G(g);B(a,q*.95,0,.35,1.6,.12,1.3,c,true);B(a,q*.75,0,-.65,1.1,.12,.9,'#ffffff',true);return a});g.scale.setScalar(.95);return{g,w,to:null,wait:i,sit:0,pal:0,seed:i*2.1}});
const sparks=Array.from({length:16},(_,i)=>{const m=B(s,0,0,0,.42,.42,.42,'#fff2a0',true);m.visible=false;return{m,seed:i*1.7,x:rnd(i,1,1)*52-26,z:rnd(i,2,2)*32-16}});
const can=G(s);(()=>{const C='#8fc7ff',E='#6fb0f0';B(can,0,-1.4,0,3.6,3,2.8,C);B(can,0,1.6,0,3,.5,2.3,E);B(can,0,-1.7,0,3.9,.5,3.1,E);B(can,-2.5,-.4,0,1.6,.8,.8,E);B(can,-3.6,.4,0,1.3,.8,.8,E);B(can,-4.4,1.1,0,.9,1.4,1.7,'#ffd36b');B(can,2.4,-.8,0,1.3,.6,.7,E);B(can,2.8,-.4,0,.6,2,.7,E);B(can,2.3,1.2,0,1.3,.6,.7,E);B(can,0,-.5,1.45,1.2,1,.1,'#ffffff',true)})();can.visible=false;

/* ---------- little bits that fly about: petals, drops, sparkles ---------- */
const bits=[];function bit(x,y,z,c,o={}){if(bits.length>240)return;const k=o.k||.5,m=B(s,x,y,z,k,k*(o.flat||1),k,c,true);bits.push({m,k,t:0,life:o.life||1.6,vx:(Math.random()-.5)*(o.sp||6),vy:o.vy??5,vz:(Math.random()-.5)*(o.sp||6),g:o.g??9,f:o.flat||1,spin:o.spin??3,drop:o.drop})}
const burst=(x,y,z,C,n=12)=>{for(let i=0;i<n;i++)bit(x,y,z,pick(C),{k:.45+Math.random()*.35,flat:.4,g:5,vy:2+Math.random()*5,sp:9,life:1.7})};
const petal=()=>bit(TREE.x+(Math.random()-.5)*15,9+Math.random()*7,TREE.z+(Math.random()-.5)*9,pick(['#ffc3da','#ffd6e6','#ffb0ce']),{k:.6,flat:.3,g:.5,vy:-1.5,sp:3,life:5.5});
const rings=[];function ripple(x,z,n=1){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,20),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false}));m.rotation.x=-1.5708;m.position.set(x,.1,z);m.visible=false;s.add(m);rings.push({m,t:-i*.28})}}
function bitStep(dt){for(let i=bits.length;i--;){const b=bits[i],m=b.m;b.t+=dt;b.vy-=b.g*dt;m.position.x+=b.vx*dt;m.position.y+=b.vy*dt;m.position.z+=b.vz*dt;m.rotation.x+=b.spin*dt;m.rotation.z+=b.spin*.7*dt;const land=m.position.y<.15;
  if(land&&b.drop){splash(m.position.x,m.position.z);b.t=9}else if(land){m.position.y=.15;b.vx=b.vz=b.vy=b.spin=0;b.g=0}
  if(b.t>b.life){s.remove(m);bits.splice(i,1)}else{const q=b.k*Math.min(1,(b.life-b.t)*2.5);m.scale.set(q,q*(b.drop?2:b.f),q)}}
 for(let i=rings.length;i--;){const r=rings[i];r.t+=dt;r.m.visible=r.t>0;const k=r.t/1.5;if(k>1){s.remove(r.m);r.m.geometry.dispose();r.m.material.dispose();rings.splice(i,1)}else if(k>0){r.m.scale.set(.5+k*4.2,.4+k*2.6,1);r.m.material.opacity=.85*(1-k)}}}
function splash(x,z){if(wet(x,z)){if(Math.random()<.4)ripple(x,z);return}plants.forEach(p=>{if(far(x,z,p.x,p.z)<3.6){p.wet=Math.min(1,p.wet+.07);if(now-p.wob>.5)p.wob=now;if(Math.random()<.12)bit(p.x,p.h*.9,p.z+1,'#fff7c4',{k:.45,g:-1,vy:2,sp:5,life:.9})}})}

/* ---------- plants ---------- */
function tulip(g,n){const L=[],A=['#5cb265','#4ea257','#6fc276'],C=[['#ff9fc0','#ff86b0','#ffc0d6'],['#fff0b8','#ffe28a','#fff8dc'],['#d3b4ff','#bf9af5','#e6d4ff'],['#ff9a8a','#ff8272','#ffbcb0']][n%4],h=8+n%3;for(let y=0;y<h;y++)L.push([0,y+.5,0,.9,1,.9,A[y%2]]);
 [-1,1].forEach(q=>[[.9,1.4],[1.6,3],[2.2,4.6],[2.5,5.9]].forEach(([x,y],i)=>L.push([q*x,y-(q>0?.8:0),.2,1,1.9,1.5-i*.25,A[i%3]])));cubes(g,L);
 const H=[],o=G(g,0,h,0);[[0,1.5],[1,2.2],[2,2.5],[3,2.5],[4,2.2]].forEach(([y,r])=>{for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const d=Math.hypot(x,z);if(d<=r&&(y<2||d>r-1.3))H.push([x*.95,y+.5,z*.95,.95,1,.95,x===0||z===0?C[2]:C[(x+z+y)&1]])}});[[-2,0],[2,0],[0,2],[0,-2]].forEach(([x,z])=>H.push([x*.9,5.4,z*.9,.95,1,.95,C[2]]));H.push([0,3.4,0,.9,2.4,.9,'#ffe07a']);cubes(o,H);g.head=o}
function lavender(g,n){const L=[],o=G(g),H=[],P=['#b79bf5','#a586ec','#cdb8ff','#9173dc'];[[-2.2,.3,7.6],[-1,-.8,9.4],[.2,.7,10.6],[1.4,-.5,9],[2.5,.4,7.4]].forEach(([x,z,h],i)=>{const lean=x*.12;for(let y=0;y<h-3;y++)L.push([x*.5+lean*y*.5,y+.5,z,.5,1,.5,y%2?'#7fbf7a':'#6db069']);for(let y=0;y<5;y++){const w=[1.5,1.7,1.5,1.2,.8][y];H.push([x*.5+lean*(h-3+y)*.5,h-2.6+y*.95,z,w,.85,w,P[(y+i+n)%4]])}});[-1,1].forEach(q=>L.push([q*1.5,1,.3,1.6,.7,.9,'#7fbf7a'],[q*2.4,1.6,.3,1,.7,.8,'#8fcc88']));cubes(g,L);cubes(o,H);g.head=o}
/* spread-out places for up to 40 plants, always the same ones */
const spots=(()=>{const L=[];for(let i=0,m=6.4;L.length<40&&i<9000;i++){if(i%900===899)m*=.92;const x=rnd(i,3,11)*(W-10)-(W-10)/2,z=rnd(i,5,12)*(D-9)-(D-9)/2;if(free(x,z,2.6)&&L.every(q=>far(x,z*1.2,q[0],q[1]*1.2)>m))L.push([x,z])}
 /* in an order that always fills the biggest gap next, so three flowers look as good as thirty */
 const O=[L.shift()];while(L.length){let b=0,best=-1;L.forEach((p,i)=>{const d=Math.min(...O.map(q=>far(p[0],p[1]*1.3,q[0],q[1]*1.3)));if(d>best){best=d;b=i}});O.push(L.splice(b,1)[0])}return O})();
let plants=[];
function plant(kind,n){const key=kind+n,g=G(s),b=G(g),i=Object.keys(KINDS).indexOf(kind);if(kind==='water')flower(b,false,n).position.y=0;else if(kind==='eye')flower(b,true,n);else if(kind==='stretch')tulip(b,n);else lavender(b,n);
 const used=S.settings.garden[key],taken=plants.map(p=>[p.x,p.z]),at=used||spots.find(q=>taken.every(t=>far(...q,...t)>3))||spots[(i*10+n)%spots.length];
 shade(g,4.6,3.4);return{key,kind,n,g,b,x:at[0],z:at[1],k:{water:.5,eye:.5,stretch:.52,focus:.62}[kind],h:{water:6,eye:5,stretch:5.8,focus:5.3}[kind],born:now+.1,wob:-9,wet:0,lift:0,seed:n*1.3+i}}
/* how many of each, for the day on show */
const wanted=d=>Object.entries(KINDS).flatMap(([k,q])=>Array.from({length:Math.min(d[k]||0,q.max)},(_,n)=>[k,n]));
const drop=p=>{s.remove(p.g);p.g.traverse(o=>o.isInstancedMesh&&o.dispose())};
function sync(state,d){S=state;const fresh=d.date!==dayKey,want=wanted(d),keys=want.map(q=>q.join(''));day=d;dayKey=d.date;
 plants=plants.filter(p=>{if(!fresh&&keys.includes(p.key))return true;drop(p);return false});let i=0;
 /* moved flowers first, so nobody is planted on top of them */
 want.sort((a,b)=>!!S.settings.garden[b.join('')]-!!S.settings.garden[a.join('')]).forEach(([k,n])=>{if(!plants.some(p=>p.key===k+n)){const p=plant(k,n);p.born=now+.15+i++*(fresh?.07:.2);p.first=!fresh;plants.push(p)}});
 plants.forEach(p=>{const q=S.settings.garden[p.key];if(q&&p!==held)[p.x,p.z]=q});crew()}

/* ---------- pets at play ---------- */
const TRICKS={toffee:[GEST.toffee],rani:[GEST.rani],panda:Object.values(PLAY),foxi:Object.values(FOXY),malai:Object.values(HOPPY)};
let pets=[];const sleepy=()=>S.reason==='bed'||S.reason==='away';
function crew(){const ids=S.settings.pets;pets=pets.filter(p=>ids.includes(p.id)||(s.remove(p.g),false));ids.forEach((id,i)=>{let p=pets.find(q=>q.id===id);const fit=S.settings.worn[id]||0;
  if(!p){p=make(s,id);p.fit=fit;p.set('happy');const at=[[-9,14],[4,11],[-4,-3],[10,-6],[-16,6]][i%5];Object.assign(p,{x:at[0],z:at[1],tx:at[0],tz:at[1],y:0,yaw:0,wait:2+i*1.5,rush:0});p.sh=shade(p.g,15,12,.1);p.g.scale.setScalar(.5);p.after=()=>{};pets.push(p)}
  p.home=sleepy()?'asleep':'happy';if(p.fit!==fit||p.mood!==p.home&&!p.tm&&!p.pw){p.fit=fit;p.set(p.home)}})}
function feel(p,m,secs){if(p.pw)return;p.set(m);clearTimeout(p.tm);p.tm=setTimeout(()=>{p.tm=0;p.set(p.home)},secs*1000)}
function speak(p,text,secs=2.6){talker=p;talkEnd=now+secs;say.firstChild.textContent=text;say.hidden=true;void say.offsetWidth;say.hidden=false}
function petStep(p,t,dt,i){let walk=false,want=0;p.y=Math.max(0,p.y+((p.id==='rani'&&p.mood!=='asleep'?5:0)-p.y)*Math.min(1,dt*2));
 if(p.mood!=='asleep'&&p.mood!=='love'&&!still&&p.mv==null){const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);
  if(d>.6){const v=(p.rush?17:p.id==='panda'?4:6)*dt,nx=p.x+dx/d*Math.min(d,v),nz=p.z+dz/d*Math.min(d,v);if(p.id==='rani'||free(nx,nz,.8)){p.x=nx;p.z=nz;walk=true;want=Math.atan2(dx,dz)}else{/* walk round the pond, not through it */const s1=[-dz,dx],side=(nx-POND.x)*s1[0]+(nz-POND.z)*s1[1]>0?1:-1,ax=p.x+s1[0]/d*v*side,az=p.z+s1[1]/d*v*side;if(free(ax,az,.6)){p.x=ax;p.z=az;walk=true;want=Math.atan2(s1[0]*side,s1[1]*side)}else{p.tx=p.x;p.tz=p.z}}}
  else{if(p.rush){p.rush=0;feel(p,'party',1.4)}if((p.wait-=dt)<0){p.wait=4+Math.random()*8;if(Math.random()<.22){p.mf=pick(TRICKS[p.id]);p.mv=t}else if(plants.length&&Math.random()<.6){const f=pick(plants);p.tx=f.x+(Math.random()<.5?-4:4);p.tz=f.z+2.5;p.sniff=f}else for(let k=0;k<9;k++){p.tx=(Math.random()-.5)*(W-12);p.tz=(Math.random()-.5)*(D-10);if(free(p.tx,p.tz,2.5))break}
     p.tx=lim(p.tx,-26,26);p.tz=lim(p.tz,-14,15)}else if(p.sniff){p.sniff.wob=now;p.sniff=null}}}
 if(!walk&&mouse&&S.settings.follow)want=lim((mouse.x-p.x)/24,-.8,.8);p.yaw+=Math.atan2(Math.sin(want-p.yaw),Math.cos(want-p.yaw))*Math.min(1,dt*6);
 p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=p.yaw;p.sh.position.y=.1-p.y*2;pose(p,t,walk)}

/* ---------- one step ---------- */
const back=k=>{k=lim(k,0,1);const c=1.9;return 1+(c+1)*(k-1)**3+c*(k-1)**2};
function step(t,dt){
 plants.forEach(p=>{const k=(t-p.born)/.7,w=t-p.wob,z=still?1:back(k);if(p.first&&k>.5){p.first=false;burst(p.x,p.h,p.z,KINDS[p.kind].petal,16)}p.lift+=((p===held?3:0)-p.lift)*Math.min(1,dt*12);
  p.g.visible=k>0;p.g.position.set(p.x,0,p.z);p.b.position.y=p.lift;const q=p.k*Math.max(.01,z)*(1+p.wet*.18+(p===hot?.05:0)),sq=w<.9?Math.sin(w*16)*Math.exp(-w*5)*.12:0;p.b.scale.set(q*(1+sq),q*(1-sq),q*(1+sq));
  p.b.rotation.z=(still?0:Math.sin(t*1.3+p.x*.15+p.seed)*.035)+(w<1.4?Math.sin(w*11)*Math.exp(-w*2.8)*.24:0);p.b.rotation.y=(w<.9&&p.spin?w/.9*6.283:0);if(w>.9)p.spin=false});
 pets.forEach((p,i)=>petStep(p,t,dt,i));
 /* the duck goes round the pond */
 if(!still)duck.a+=dt*.32;const h=t-duck.hop;duck.g.position.set(POND.x+Math.cos(duck.a)*5.4,Math.sin(t*2)*.12+(h<.6?Math.sin(h/.6*3.14)*3:0),POND.z+Math.sin(duck.a)*2.9);duck.g.rotation.y=Math.atan2(-Math.sin(duck.a)*5.4,Math.cos(duck.a)*2.9)+(h<.6?h/.6*6.283:0);if(!still&&Math.random()<dt*.5)ripple(duck.g.position.x,duck.g.position.z);if(duck.wet&&h>.58){duck.wet=false;ripple(duck.g.position.x,duck.g.position.z,3)}
 clouds.forEach((c,i)=>{if(!still)c.g.position.x=c.x+Math.sin(t*.09+i*2)*5;const j=t-c.hop;c.g.scale.y=(i?.75:1)*(j<.6?1-Math.sin(j/.6*3.14)*.25:1);if(t<c.rain)for(let n=0;n<2;n++)if(Math.random()<dt*26)bit(c.g.position.x+(Math.random()-.5)*14,20,-13+Math.random()*28,'#8fd0ff',{k:.3,drop:1,g:16,vy:-9,sp:.4,spin:0,life:4})});
 flies.forEach((f,i)=>{const g=f.g.position,sleep=night>.6;f.g.visible=!sleep;if(sleep)return;f.w.forEach((w,k)=>w.rotation.z=(k?1:-1)*(f.sit>t?.5+Math.sin(t*3+f.seed)*.45:.2+Math.sin(t*19+f.seed)*.9));if(still)return;
  let to=f.to;if(f.pal>t&&mouse)to=[mouse.x+Math.sin(t*2+f.seed)*2,7,mouse.z+Math.cos(t*2+f.seed)*2];else if(f.sit>t)return;else if(!to){const p=plants.length&&pick(plants);to=f.to=p?[p.x,p.h+.8,p.z+.5]:[(Math.random()-.5)*44,5+Math.random()*7,(Math.random()-.5)*26];f.on=p}
  const d=Math.hypot(to[0]-g.x,to[1]-g.y,to[2]-g.z),v=Math.min(1,dt*(f.pal>t?3.2:8/Math.max(4,d)));g.x+=(to[0]-g.x)*v+Math.sin(t*3+f.seed)*dt*2.4;g.y+=(to[1]-g.y)*v+Math.sin(t*5+f.seed)*dt*3;g.z+=(to[2]-g.z)*v;f.g.rotation.y=Math.atan2(to[0]-g.x,to[2]-g.z);if(d<1&&f.pal<t){f.sit=f.on?t+3+Math.random()*5:0;f.to=null}});
 sparks.forEach((q,i)=>{q.m.visible=night>.4&&Math.sin(t*1.7+q.seed)>-.3;q.m.position.set(q.x+Math.sin(t*.4+q.seed)*4,3+Math.sin(t*.7+q.seed*2)*2+i%4,q.z+Math.cos(t*.35+q.seed)*3)});
 if(!still&&Math.random()<dt*.7)petal();const sk=t-shake;crown.rotation.z=(still?0:Math.sin(t*.9)*.012)+(sk<1?Math.sin(sk*24)*Math.exp(-sk*3)*.07:0);
 const w=tool==='can'&&mouse&&!still;can.visible=tool==='can'&&!!mouse;if(can.visible){can.position.set(mouse.x+4,10.5+Math.sin(t*3)*.25,mouse.z);can.rotation.z+=((down?.62:.05)-can.rotation.z)*Math.min(1,dt*12);if(down&&Math.random()<dt*34)bit(mouse.x-.4+(Math.random()-.5)*2,9.4,mouse.z+(Math.random()-.5)*2.4,'#8fd0ff',{k:.3,drop:1,g:22,vy:-5,sp:1,spin:0,life:2})}
 bitStep(dt);yaw+=(yawTo-yaw)*Math.min(1,dt*9);night+=(nightTo-night)*Math.min(1,dt*2.2);if(lampOn===null?nightTo!==+lamp.on:lampOn!==lamp.on)lamp.light(lampOn===null?!!nightTo:lampOn);lamp.flicker(t)}

/* ---------- drawing ---------- */
const dayC=new THREE.Color('#ffffff'),nightC=new THREE.Color('#aab0ee'),mix=new THREE.Color();
function draw(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,2),pw=Math.round(w*d),ph=Math.round(h*d);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
 const H=Math.max(46,70*h/w),e=.5;view={w,h,H};eye.left=-H*w/h/2;eye.right=H*w/h/2;eye.top=H/2;eye.bottom=-H/2;eye.position.set(Math.sin(yaw)*Math.cos(e)*120,Math.sin(e)*120+7,Math.cos(yaw)*Math.cos(e)*120);eye.lookAt(0,7,0);eye.updateProjectionMatrix();eye.updateMatrixWorld();
 /* evening: everything that draws its own light is dimmed for this picture only */
 mix.copy(dayC).lerp(nightC,night);tinted.forEach(m=>m.color.copy(mix).multiplyScalar(m.lit));GLUE[1].color.copy(mix);GLUE[2].color.copy(mix);s.amb.color.copy(mix);s.amb.intensity=.68+night*.06;s.sun.intensity=.52-night*.3;pets.forEach(p=>p.p.mats&&p.p.mats.forEach(m=>m.transparent&&m.color.copy(mix).multiplyScalar(m.lit)));
 R.setSize(pw,ph,false);R.render(s,eye);GLUE[1].color.set('#ffffff');GLUE[2].color.set('#ffffff');const x=cv.getContext('2d');x.clearRect(0,0,pw,ph);x.drawImage(R.domElement,0,0);
 if(!say.hidden){if(now>talkEnd)say.hidden=true;else{const o=talker===duck?duck.g.position:talker.g.position,[a,b]=flatten(o.x,o.y+(talker===duck?4.5:talker.id==='rani'?9.5:11.5),o.z),l=lim(a-say.offsetWidth/2,8,w-say.offsetWidth-8);say.style.left=l+'px';say.style.top=Math.max(8,b-say.offsetHeight-8)+'px';say.style.setProperty('--tip',lim(a-l,18,say.offsetWidth-18)+'px')}}}
const v3=new THREE.Vector3(),flatten=(x,y,z)=>{v3.set(x,y,z).project(eye);return[(v3.x+1)/2*view.w,(1-v3.y)/2*view.h]};
const ray=new THREE.Raycaster(),lawn=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function spotAt(e){const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;ray.setFromCamera({x:px/view.w*2-1,y:1-py/view.h*2},eye);const p=ray.ray.intersectPlane(lawn,new THREE.Vector3())||{x:0,z:0};return{px,py,x:p.x,z:p.z}}
/* the thing under the mouse: near enough on the picture is good enough */
function under(q){const u=view.h/view.H,near=(x,y,z,r)=>{const [a,b]=flatten(x,y,z),d=Math.hypot(a-q.px,b-q.py)/u;return d<r?d/r:9},L=[];
 flies.forEach(f=>f.g.visible&&L.push([near(f.g.position.x,f.g.position.y,f.g.position.z,2)-.5,'fly',f]));pets.forEach(p=>L.push([near(p.x,p.y+4.6,p.z,5)-.2,'pet',p]));plants.forEach(p=>L.push([Math.min(near(p.x,p.h*(1+p.wet*.18),p.z,3.6),near(p.x,p.h*.4,p.z,2)),'plant',p]));
 L.push([near(duck.g.position.x,duck.g.position.y+1.6,duck.g.position.z,2.8)-.2,'duck'],[near(TREE.x,12.5,TREE.z,8),'tree'],[near(LAMP.x,4,LAMP.z,4),'lamp']);clouds.forEach(c=>L.push([near(c.g.position.x,c.g.position.y+.5,c.g.position.z,5),'cloud',c]));
 L.sort((a,b)=>a[0]-b[0]);return L[0][0]<1?{type:L[0][1],it:L[0][2]}:null}

/* ---------- the mouse ---------- */
const when=p=>{const e=day.events&&day.events.filter(e=>e[1]===p.kind)[p.n];return e?' at '+new Date(e[0]*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):''};
const LABEL={plant:p=>`<b>${KINDS[p.kind].name}</b>${KINDS[p.kind].from} ${p.n+1}${when(p)}`,pet:p=>`<b>${CAST[p.id].name}</b>click to pat`,duck:()=>'<b>Batakh</b>the duck',tree:()=>'<b>Blossom tree</b>give it a shake',lamp:()=>`<b>Lantern</b>turn it ${lamp.on?'off':'on'}`,cloud:()=>'<b>Cloud</b>click for rain',fly:()=>'<b>Butterfly</b>make a friend'};
function hover(q){const u=held?null:under(q);hot=u&&u.type==='plant'?u.it:null;if(u&&tool==='hand'&&!down){tip.innerHTML=LABEL[u.type](u.it);tip.hidden=false;tip.style.left=lim(q.px+14,6,view.w-tip.offsetWidth-6)+'px';tip.style.top=lim(q.py+18,6,view.h-tip.offsetHeight-6)+'px'}else tip.hidden=true;cv.style.cursor=tool==='can'?'none':held?'grabbing':u?'pointer':'grab'}
const HIT={plant(p){p.wob=now;p.spin=true;burst(p.x,p.h,p.z+1,KINDS[p.kind].petal);const f=flies.find(f=>f.sit<now&&f.pal<now);if(f){f.to=[p.x,p.h+.8,p.z+.5];f.on=p}},
 pet(p){if(p.mood==='asleep')return speak(p,'Zzz',1.6);p.tx=p.x;p.tz=p.z;feel(p,'love',2.4);const [a,b]=flatten(p.x,p.y+8,p.z);heartsAt(box,a+22,b,1);speak(p,pick(CAST[p.id].say.love.concat(CAST[p.id].say.happy)))},
 duck(){duck.hop=now;duck.wet=true;speak(duck,pick(['Quack!','Quack quack.','Splash!']),1.6)},tree(){shake=now;for(let i=0;i<26;i++)petal()},lamp(){lampOn=!lamp.on},
 cloud(c){c.hop=now;c.rain=now+5},fly(f){f.pal=now+9;f.sit=0;f.to=null;bit(f.g.position.x,f.g.position.y,f.g.position.z,'#ffffff',{k:.4,g:0,vy:3,life:.8})}};
cv.addEventListener('pointerdown',e=>{if(e.button)return;const q=spotAt(e),u=under(q);down={...q,u,yaw:yawTo};try{cv.setPointerCapture(e.pointerId)}catch(_){}tip.hidden=true;mouse=q});
cv.addEventListener('pointermove',e=>{const q=spotAt(e);mouse=q;if(!down)return hover(q);if(tool==='can')return;if(!down.moved&&Math.hypot(q.px-down.px,q.py-down.py)<5)return;
 if(!down.moved){down.moved=true;if(down.u&&down.u.type==='plant'&&hooks.today()){held=down.u.it;down.from=[held.x,held.z]}}
 if(held){held.x=lim(q.x,-W/2+2,W/2-2);held.z=lim(q.z,-D/2+2,D/2-2);held.wob=-9}else yawTo=lim(down.yaw-(q.px-down.px)/view.w*2.2,-.62,.62);hover(q)});
function up(e){if(!down)return;const d=down,q=e?spotAt(e):d;down=null;if(held){const p=held;held=null;if(free(p.x,p.z,.6)){p.wob=now;burst(p.x,.6,p.z,['#b98560','#a5dd86'],8);hooks.move(p.key,[+p.x.toFixed(1),+p.z.toFixed(1)])}else{const swim=wet(p.x,p.z);[p.x,p.z]=d.from;hooks.toast(swim?'Flowers can’t swim':'It can’t grow there')}}
 else if(tool==='hand'&&!d.moved){if(d.u)HIT[d.u.type](d.u.it);else if(wet(q.x,q.z)){ripple(q.x,q.z,3)}else if(Math.abs(q.x)<W/2&&Math.abs(q.z)<D/2)call(q)}if(e)hover(q)}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>up());cv.addEventListener('pointerleave',()=>{if(!down){mouse=null;tip.hidden=true;hot=null}});
/* click the grass and everybody runs over */
function call(q){for(let i=0;i<5;i++)bit(q.x,.4,q.z,pick(['#a5dd86','#ffffff','#ffc6dd']),{k:.4,vy:4,sp:6,life:.8});if(sleepy())return;pets.forEach((p,i)=>{const a=i/pets.length*6.28,r=pets.length>1?5.5:0;p.tx=lim(q.x+Math.cos(a)*r*1.3,-26,26);p.tz=lim(q.z+Math.sin(a)*r,-14,15);p.rush=1;p.wait=5;p.sniff=null;clearTimeout(p.tm);p.tm=0;if(p.mood!==p.home&&!p.pw)p.set(p.home)})}
let last=0;
return{sync,frame(t){const dt=Math.min(.06,Math.max(.001,t-last));last=now=t;if(!S)return;step(t,dt);draw()},setTool(t){tool=t;tip.hidden=true;cv.style.cursor=t==='can'?'none':'grab'},setNight(v,jump){nightTo=v?1:0;lampOn=null;if(jump)night=nightTo},cheer(){pets.forEach(p=>feel(p,'party',2.2))},rain(){clouds.forEach(c=>{c.hop=now;c.rain=now+6})},
 /* for the test page */get plants(){return plants},get pets(){return pets},get duck(){return duck},flatten,spots}}
