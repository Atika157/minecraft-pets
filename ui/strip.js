'use strict';
/* The strip: everyone who is out, walking along the top of the taskbar.
   Rust decides how they feel ("state"), this file only acts it out. */
{
const T=window.__TAURI__,call=(c,a)=>T.core.invoke(c,a).catch(e=>console.warn(c,e)),on=(n,f)=>T.event.listen(n,e=>f(e.payload));
const $=s=>document.querySelector(s),pick=a=>a[Math.floor(Math.random()*a.length)],lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const world=scene(),cv=R.domElement,PX=4.9,LOW=46;
document.body.prepend(cv);R.setClearColor(0,0);
let S=null,mob=[],now=0,seen=true,unit=PX,WW=300,H=LOW,floor=2.5;
let visit=0,held=null,mouse=null,lookT=-9,rest=0,villain=null,chase=false,picnicG=null,picnicEnd=0,nextTalk=20,nextAsk=0,asking='';
const balls=[],foods=[],blocks=[],groundG=G(world);
const get=id=>mob.find(p=>p.id===id),name=p=>CAST[p.id].name,edge=()=>WW/2-7,calm=()=>S&&S.reason==='happy'||S&&['thirsty','tired','stretch'].includes(S.reason);
const MOOD={away:'asleep',bed:'asleep',sad:'sad',angry:'angry',worried:'worried',thirsty:'thirsty',tired:'tired',stretch:'happy',happy:'happy'};

/* ---------- size and drawing ---------- */
/* only the part of the strip where somebody is gets drawn: [left, right] in screen pixels.
   It grows at once, in steps, and shrinks after two quiet seconds, so the canvas is rarely resized. */
let box=null,boxT=0;
function reach(){const w=innerWidth;if(!S||S.settings.ground||held||picnicG||balls.length||mob.some(p=>p.pw||p.mv!=null))return[0,w];
 const X=mob.concat(foods,villain||[]).map(p=>sx(p.x));if(!X.length)return[0,w];const m=22*unit,a=Math.max(0,Math.floor((Math.min(...X)-m)/128)*128),b=Math.min(w,Math.ceil((Math.max(...X)+m)/128)*128);
 if(!box||box[1]>w||a<box[0]||b>box[1]){boxT=now;return box=[box&&box[1]<=w?Math.min(a,box[0]):a,box&&box[1]<=w?Math.max(b,box[1]):b]}
 if(a===box[0]&&b===box[1])boxT=now;else if(now-boxT>2){boxT=now;box=[a,b]}return box}
function layout(){unit=PX*S.settings.size/100;WW=innerWidth/unit;floor=S.settings.ground?5.5:2.5;
 /* as high as the highest of them, in steps: the whole screen would take 60 MB */
 const top=Math.max(0,...mob.map(p=>p.y+p.fly+(p.pw?30:0)),...balls.map(o=>o.y-10),...foods.map(o=>o.y-10)),want=held?innerHeight/unit:Math.min(innerHeight/unit,LOW+(top>18?Math.ceil((top-18)/24)*24:0));
 H=want;const h=Math.round(H*unit),d=Math.min(devicePixelRatio||1,2),[x0,x1]=reach(),w=x1-x0;
 if(cv.dataset.k!==`${x0} ${w} ${h} ${d}`){cv.dataset.k=`${x0} ${w} ${h} ${d}`;cv.style.left=x0+'px';cv.style.width=w+'px';cv.style.height=h+'px';R.setPixelRatio(d);R.setSize(w,h,false)}
 const mid=H/2-floor;cam.left=x0/unit-WW/2;cam.right=x1/unit-WW/2;cam.top=H/2;cam.bottom=-H/2;cam.position.set(0,mid+9,60);cam.lookAt(0,mid,0);cam.updateProjectionMatrix()}
const sx=x=>innerWidth/2+x*unit,sy=y=>innerHeight-(y+floor)*unit,at=e=>({x:(e.clientX-innerWidth/2)/unit,y:(innerHeight-e.clientY)/unit-floor});
function lay(){groundG.clear();blocks.length=0;if(!S.settings.ground)return;const n=Math.ceil(WW/5)+2;
 for(let i=0;i<n;i++){const x=(i-(n-1)/2)*5,g=G(groundG,x,0,0);B(g,0,-1,0,5,1,14,i%2?'#a9dc87':'#b3e393');B(g,0,-6,0,5,5,14,i%2?'#b07a4f':'#bb8459');B(g,(i%3-1)*1.4,-2.6,7.1,1,.8,.3,'#e6bd8d');blocks.push({g,x,y:0,to:0})}}

/* after a change of size everybody keeps their place on the screen, then steps apart if it is a squeeze */
function resettle(){const old=unit;layout();lay();const k=old/unit,e=edge();[...mob,...balls,...foods].forEach(p=>{p.x=lim(p.x*k,-e,e);p.to=p.x});if(picnicG){picnicG.x=lim(picnicG.x*k,-WW/2+11,WW/2-11);picnicG.position.x=picnicG.x}
 const L=mob.slice().sort((a,b)=>a.x-b.x),gap=Math.min(17,2*e/Math.max(1,L.length-1));for(let i=1;i<L.length;i++)L[i].to=Math.max(L[i].to,L[i-1].to+gap);for(let i=L.length,m=e;i--;m=L[i].to-gap)L[i].to=Math.min(L[i].to,m)}

/* ---------- who is out, and how they feel ---------- */
function cast(){const ids=S.settings.pets;mob=mob.filter(p=>{if(ids.includes(p.id))return true;scrap(p.g);if(held===p)held=null;return false});
 ids.forEach((id,i)=>{let p=get(id);if(!p){p=make(world,id);Object.assign(p,{x:(i-(ids.length-1)/2)*Math.min(34,WW/ids.length)+WW*.18*(ids.length<4?1:0),y:0,vx:0,vy:0,fly:0,flyTo:id==='rani'?6:0,wait:1+Math.random()*4,yaw:0});p.x=lim(p.x,-edge(),edge());p.to=p.x;p.after=()=>feel(p);mob.push(p);if(S.reason==='happy'){p.y=26;p.vy=-1}}
  const fit=S.settings.worn[id]||0;if(p.fit!==fit){p.fit=fit;p.set(p.mood)}})}
function feel(p){if(p===held||p.pw)return;const m=p.napping&&calm()?'asleep':MOOD[S.reason];p.home=m;if(p.mood!==m){p.eat=null;if(m==='asleep'&&!p.napping)p.nap=p.id==='toffee'?Math.floor(Math.random()*3):Math.floor(Math.random()*2);p.set(m)}}
const feelAll=()=>mob.forEach(feel),brief=(p,m,s=1.8)=>{if(p.pw)return;p.set(m);clearTimeout(p.tm);p.tm=setTimeout(()=>feel(p),s*1000)};
const move=(p,f)=>{if(!p||p.pw||p.y||p===held)return;p.eat=null;p.to=p.x;p.mf=f;p.mv=now};
const wake=p=>{if(p&&p.napping){p.napping=false;feel(p);if(p.id==='toffee')move(p,GEST.toffee)}};

/* ---------- one bubble at a time ---------- */
let who=null,until=0,begged=false;const bub=$('#bubble'),ans=$('#answer');
function say(p,text,secs=5,label,act){if(!p)return;who=p;until=now+secs;$('#words').textContent=text;bub.classList.toggle('mad',S.reason==='angry');ans.hidden=!label;ans.textContent=label||'';ans.onclick=act||null;bub.hidden=true;void bub.offsetWidth;bub.hidden=false}
const hush=()=>{bub.hidden=true;who=null;asking=''},line=(p,k)=>pick(CAST[p.id].say[k]);
function talk(p,k,secs,label,act){if(p)say(p,line(p,k),secs,label,act)}
const ASK={thirsty:['I drank water',()=>{hush();call('deed',{kind:'water'})}],tired:['Rest for 20 seconds',()=>startRest()],stretch:['I stretched',()=>{hush();call('deed',{kind:'stretch'})}]};
/* a guided 20 second look into the distance */
function startRest(){if(!mob.length)return;rest=now+20.9;lookT=now+19;asking='rest';const p=who||pick(mob);say(p,'Look far away. 20',22)}
function placeBubble(){if(bub.hidden)return;if(now>until&&asking!=='rest'||!mob.includes(who)&&who!==villain)return hush();
 const w=bub.offsetWidth,h=bub.offsetHeight,x=sx(who.x),l=lim(x-w/2,6,innerWidth-w-6),top=who.id==='rani'?18:who.id==='malai'?20:23;
 bub.style.transform=`translate(${Math.round(l)}px,${Math.round(Math.max(4,sy(who.y+who.fly+top)-h-6))}px)`;bub.style.setProperty('--tip',lim(x-l,18,w-18)+'px')}
const hearts=p=>{const k=S.settings.size/100;heartsAt(document.body,sx(p.x+10),sy(p.y+p.fly+(p.id==='rani'?10:13)),k)};
function chatter(){if(rest){const n=Math.ceil(rest-now);if(n<=0){rest=0;hush();call('deed',{kind:'eye'})}else if(who)$('#words').textContent='Look far away. '+n;return}
 if(!S||!mob.length||held)return;const r=S.reason;
 /* macOS has to allow it before they can notice any scrolling, so they ask for that themselves, once */
 if(S.blind&&!begged&&calm()&&!S.quiet&&!S.focus_left&&bub.hidden&&now>4){begged=true;const p=pick(mob);wake(p);asking='see';return say(p,`I can’t see ${S.blind.browser}, so I won’t notice when you scroll.`,40,S.blind.denied?'Open settings':'Let me look',()=>{hush();call('ask_to_see')})}
 if(r==='angry'||r==='worried'||r==='sad'){if(now>=nextAsk){nextAsk=now+(r==='angry'?9:r==='sad'?25:45);talk(pick(mob),r,6)}}
 else if(ASK[r]){if(now>nextAsk){nextAsk=now+240;asking=r;const p=pick(mob);wake(p);talk(p,r,25,...ASK[r])}}
 else if(r==='bed'){if(now>nextAsk){nextAsk=now+900;talk(pick(mob),'bed',7)}}
 else if(r==='happy'&&!S.quiet&&!S.focus_left&&S.settings.tricks&&now>nextTalk){nextTalk=now+420+Math.random()*300;const p=pick(mob.filter(p=>!p.napping));if(p)talk(p,'happy',4.5)}}

/* ---------- news from Rust ---------- */
function state(s){const old=S;S=s;const first=!old;
 if(first||old.settings.size!==s.settings.size||old.settings.ground!==s.settings.ground)resettle();
 if(themeNow!==s.settings.theme)setTheme(s.settings.theme);cast();
 if(first||old.reason!==s.reason){if(asking&&asking!=='rest'&&asking!==s.reason)hush();if(rest&&['angry','worried','sad','away'].includes(s.reason)){rest=0;hush()}nextAsk=now+(first?3:s.reason==='sad'?0:.6);
  if(['sad','worried','angry'].includes(s.reason)){mob.forEach(p=>{clearTimeout(p.tm);p.napping=false;p.y||(p.mv=null)});endPicnic()}
  else if(villain&&!chase){chase=true;mob.forEach(p=>p.napping=false)}
  feelAll()}
 /* Scrollu is here for as long as the scrolling lasts, if the settings allow it */
 const bad=['worried','angry'].includes(s.reason);if(bad&&s.settings.scrollu_on){visit=0;if(seen&&(!villain||chase))arrive()}else if(bad&&villain&&!chase)chase=true;
 blocks.forEach((b,i)=>b.to=villain&&!chase&&i>=blocks.length-Math.min(s.eaten,Math.floor(blocks.length*.35))?-14:0)}
function cheer(c){const old=S?S.sparks:c.before;state(c.state);const k=c.kind,L=mob.filter(p=>p!==held);if(!L.length)return;const p=who&&L.includes(who)?who:pick(L);
 if(k==='again')return say(p,'Nice try. One glass at a time.',4);if(k==='rest')return say(p,'You’re well rested already.',4);if(k==='undone')return say(p,'Okay. That one didn’t count.',4);if(k==='nothing')return;
 if(k==='focus-on')return say(p,`${c.state.settings.focus_min} minutes. We’ll be quiet.`,4);if(k==='focus-off')return say(p,'Focus stopped. That’s fine.',4);
 mob.forEach(wake);const won=PRIZES.filter(q=>q.at>c.before&&q.at<=c.state.sparks),sleepy=MOOD[S.reason]==='asleep';
 if(!sleepy){const got=POWER_AT.filter(a=>c.state.sparks>=a).length;
  if(got&&!p.y){p.mv=null;p.home=MOOD[S.reason];const top=won.find(q=>q.kind==='power');power(p,top?top.i:Math.floor(Math.random()*got),now)}else brief(p,'party',2.6);
  L.forEach(q=>q!==p&&!q.pw&&brief(q,'party',2.2))}
 if(won.length)say(p,won[0].kind==='power'?`New power: ${CAST[p.id].power[won[0].i]}!`:'New clothes! Look in the wardrobe.',7);
 else talk(p,k==='stretch'?'stretched':k,5)}

/* ---------- Scrollu ---------- */
function arrive(){if(villain)scrap(villain.g);villain=make(world,'scrollu');Object.assign(villain,{x:WW/2+9,y:0,fly:0,bite:0});chase=false}
function villainStep(t,dt){const v=villain;if(!v)return;if(visit&&t>visit&&!chase){visit=0;chase=true}
 if(chase){v.x+=34*dt;if(v.x>WW/2+14||still){scrap(v.g);villain=null;chase=false;mob.forEach(p=>{if(!p.pw&&calm())brief(p,'party')})}}
 else{const up=blocks.filter(b=>!b.to),g=up[up.length-1],goal=Math.min(WW/2-10,g?g.x-3:1e9);if(v.x>goal+.5)v.x-=13*dt;else if(v.x<goal-1)v.x+=13*dt;else if(t>v.bite){v.mv=t;v.bite=t+5}}
 v.g.position.set(v.x,0,3);v.g.rotation.y=chase?.8:-.6;pose(v,t,chase||!still)}

/* ---------- toys, snacks and the picnic ---------- */
const PLAYS={
 ball(){const c=get('toffee');if(!c)return;wake(c);c.hits=0;if(balls.length>2)world.remove(balls.shift().g);const s=c.x>0?-1:1;balls.push({g:ball(world,Math.floor(Math.random()*TOYS.length)),x:lim(c.x+s*45,-edge(),edge()),y:24,vx:-s*(14+Math.random()*16),vy:6,rot:0,end:now+90});say(c,'Throw it. I’m ready.',3)},
 nap(){const c=get('toffee');if(!c||c.y)return;if(c.napping)return wake(c);c.napping=true;c.wakeAt=now+600;c.mv=null;c.to=c.x;c.nap=Math.floor(Math.random()*3);feel(c);say(c,'Just five minutes. Or five hours.',4)},
 feed(){const p=get('panda');if(!p)return;wake(p);if(foods.length>3)world.remove(foods.shift().g);const k=Math.floor(Math.random()*2),g=stalk(world,k,4);g.scale.setScalar(.85);foods.push({g,k,x:lim(p.x+(Math.random()<.5?-1:1)*(12+Math.random()*16),-edge(),edge()),y:26,vy:0,tip:0})},
 fox(){const p=get('foxi');if(!p)return;const k=pick(['dive','listen','dig','zoom']);move(p,FOXY[k]);say(p,{dive:'Something moved!',listen:'Shh. I hear something.',dig:'Shall I hide this for later?',zoom:'Zoomies!'}[k],3.5)},
 basket(){const p=get('malai');if(!p)return;if(picnicG)return endPicnic();picnicG=G(world);const g=picnic(picnicG);g.visible=true;picnicG.scale.setScalar(.8);picnicG.x=lim(p.x-4,-WW/2+11,WW/2-11);picnicG.position.set(picnicG.x,1.2,-1);picnicEnd=now+180;p.to=picnicG.x+4.2;say(p,'It’s picnic weather today!',4)},
 fly(){const p=get('rani');if(!p||p.y)return;p.flyTo=Math.min(innerHeight/unit*.6,70);p.to=-Math.sign(p.x||1)*edge()*.8;p.wait=9;say(p,'One lap, then work.',3)},
 look(){startRest()},
 /* a short visit, only to say hello */
 scrollu(){if(villain)return;mob.forEach(wake);arrive();visit=now+9;mob.forEach(p=>brief(p,'worried',8));talk(pick(mob),'worried',5)},
 power(a){const [id,n]=a.split('.'),p=get(id);if(p&&!p.y&&p!==held&&!p.pw){wake(p);p.home=MOOD[S.reason];power(p,+n,now)}}};
function endPicnic(){if(picnicG){world.remove(picnicG);picnicG=null}}
function toyStep(t,dt){const e=WW/2-3;
 for(let i=balls.length;i--;){const o=balls[i];if(o!==held){o.vy-=95*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.y<=0){o.y=0;o.vy=o.vy<-9?-o.vy*.72:0;o.vx*=o.vy?.93:1}if(!o.vy&&!o.y)o.vx*=Math.exp(-dt*.9);if(Math.abs(o.x)>e){o.x=Math.sign(o.x)*e;o.vx*=-.8}if(t>o.end&&!o.y){world.remove(o.g);balls.splice(i,1);continue}}o.rot-=o.vx*dt/1.5;o.g.position.set(o.x,o.y+1.5,6);o.g.rotation.z=o.rot}
 foods.forEach(o=>{if(o.y>0||o.vy){o.vy-=95*dt;o.y+=o.vy*dt;if(o.y<=0){o.y=0;o.vy=o.vy<-12?-o.vy*.3:0}}o.tip+=((o.y?0:1.42)-o.tip)*Math.min(1,dt*5);o.g.position.set(o.x,o.y+.7,7);o.g.rotation.z=o.tip});
 if(picnicG&&t>picnicEnd)endPicnic()}
const near=(L,p)=>L.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
function habits(p,t){p.run=0;if(p.napping){p.to=p.x;if(t>p.wakeAt||!calm())wake(p);return}if(!calm()||chase||p.pw||p===held||p.y)return;
 if(p.id==='toffee'&&balls.length&&p.mv==null){const o=near(balls,p),d=o.x-p.x;p.run=26;p.to=lim(o.x-Math.sign(d||1)*4.5,-edge(),edge());
  if(Math.abs(d)<7.5&&o.y<9&&o!==held&&t>(p.next||0)){p.next=t+.75;p.hits=(p.hits||0)+1;p.batT=t;const w=Math.abs(o.x)>WW/2-12?-Math.sign(o.x):Math.sign(d||1);o.vx=w*(22+Math.random()*24);o.vy=22+Math.random()*20;if(p.hits>7){PLAYS.nap();p.wakeAt=t+40;balls.forEach(b=>b.end=0)}}return}
 if(p.id==='panda'){if(p.eat){p.to=p.x;return}if((p.eaten||0)>=3){p.eaten=0;p.napping=true;p.wakeAt=t+40;p.nap=Math.floor(Math.random()*2);feel(p);return say(p,'Three snacks. Nap time.',4)}
  const o=foods.length&&near(foods,p);if(o){p.run=9;p.to=lim(o.x,-edge(),edge());if(Math.abs(o.x-p.x)<6&&!o.y&&!o.vy){world.remove(o.g);foods.splice(foods.indexOf(o),1);p.eat={k:o.k,t,d:4.2}}return}}
 if(p.id==='malai'&&picnicG){p.to=picnicG.x+4.2;return}
 /* now and then, something only they do */
 if(S.settings.tricks&&!still&&!S.focus_left&&p.mv==null&&t>(p.fun||(p.fun=t+20+Math.random()*50))){p.fun=t+45+Math.random()*80;const L={toffee:[GEST.toffee],rani:[GEST.rani],panda:Object.values(PLAY),foxi:Object.values(FOXY),malai:Object.values(HOPPY)}[p.id];move(p,pick(L))}}

/* ---------- one step of the world ---------- */
function step(t,dt){layout();toyStep(t,dt);const e=edge();let busy=!!(held||villain||balls.length||foods.length||picnicG);
 mob.forEach((p,i)=>{habits(p,t);let walk=false,want=p.id==='rani'?-.5:-.12;const ok=calm();
  if(p!==held){
   if(p.y>0||p.vy){busy=true;p.vy-=110*dt;p.y+=p.vy*dt;p.x+=p.vx*dt;if(p.y<=0){p.y=0;p.vy=p.vy<-14?-p.vy*.38:0;p.vx*=.6;if(!p.vy){p.vx=0;p.to=p.x}}if(Math.abs(p.x)>e){p.x=Math.sign(p.x)*e;p.vx*=-.6}}
   else if(!still&&villain){p.to=chase?Math.min(e,villain.x-14-i*9):lim(villain.x-30-(mob.length-1-i)*13,-e+i*4,e)}
   else if(!still&&ok&&!p.run&&!p.napping&&!p.eat&&t>lookT+2&&!(p.id==='malai'&&picnicG)&&(p.wait-=dt)<0){
    /* a short stroll, but not into somebody else's seat */
    for(let k=0;k<6;k++){p.to=lim(p.x+(Math.random()-.5)*70,-e,e);if(!mob.some(q=>q!==p&&Math.abs(q.to-p.to)<15))break}
    p.flyTo=p.id==='rani'?3+Math.random()*12:0;p.wait=S.focus_left?25+Math.random()*30:6+Math.random()*14}
   if(!still&&!p.y&&!p.vy&&p.mv==null&&!p.pw&&MOOD[S.reason]!=='asleep'&&!p.napping){const d=p.to-p.x,sp=p.run||(villain?chase?34:22:p.id==='panda'?4.5:p.id==='rani'?11:7);if(Math.abs(d)>.5){p.x+=Math.sign(d)*Math.min(Math.abs(d),sp*dt);walk=true;busy=true;want=Math.sign(d)*(p.id==='rani'?.9:1.2)}}}
  if(p.napping||MOOD[S.reason]==='asleep')want=-.12;else if(t<lookT)want=2.6;else if(!walk&&villain)want=lim((villain.x-p.x)/30,-.9,.9);else if(!walk&&mouse)want=lim((mouse.x-p.x)/40,-.9,.9);
  if(p.mv!=null||p.pw||p.eat)busy=true;
  p.yaw+=(want-p.yaw)*Math.min(1,dt*7);const land=p===held||p.napping||MOOD[S.reason]==='asleep';p.fly+=((land?0:p.flyTo)-p.fly)*Math.min(1,dt*1.5);if(p.fly<.02)p.fly=0;
  p.g.position.set(p.x,p.y+p.fly+(p.id==='malai'&&picnicG&&Math.abs(p.x-picnicG.x-4.2)<4?1.2:0),(i%3)*1.6);p.g.rotation.y=p.yaw;p.g.rotation.z=p===held||p.y>0?lim(-p.vx/90,-.6,.6):0;pose(p,t,walk);
  if(p.batT&&t-p.batT<.35&&p.p.paws){const h=Math.sin((t-p.batT)/.35*3.14);p.p.paws[1].rotation.set(-h*1.7,0,h*.4);p.p.legs[1].rotation.x=-h*1.5}});
 villainStep(t,dt);blocks.forEach(b=>{b.y+=(b.to-b.y)*Math.min(1,dt*5);b.g.position.y=b.y});
 chatter();placeBubble();R.render(world,cam);return busy}

/* ---------- the mouse ---------- */
function rects(){const r=mob.map(p=>[sx(p.x)-7.5*unit,sy(p.y+p.fly+20),15*unit,21*unit]).concat(balls.map(o=>[sx(o.x)-3*unit,sy(o.y+4.5),6*unit,6*unit]));if(!bub.hidden){const b=bub.getBoundingClientRect();r.push([b.x,b.y,b.width,b.height+8])}return r.map(q=>q.map(Math.round))}
let sent='';function tellHits(){const r=rects(),k=JSON.stringify(r)+!!held+Math.floor(performance.now()/1000);if(k!==sent){sent=k;call('hits',{r,held:!!held})}}
let down=null;
addEventListener('pointerdown',e=>{if(e.button||e.ctrlKey&&MAC||e.target.closest('#bubble'))return;const q=at(e),o=balls.find(o=>Math.hypot(o.x-q.x,o.y+1.5-q.y)<4),p=o||mob.filter(p=>Math.abs(p.x-q.x)<8&&q.y>p.y+p.fly-2&&q.y<p.y+p.fly+21).sort((a,b)=>Math.abs(a.x-q.x)-Math.abs(b.x-q.x))[0];if(!p)return;
 down={p,x:e.clientX,y:e.clientY,dy:q.y-p.y-(p.fly||0),ball:!!o,t:performance.now()};held=p;p.vx=p.vy=0;if(!o){p.y+=p.fly;p.fly=0;p.eat=null;p.mv=null}document.body.classList.add('held');hurry();cv.setPointerCapture(e.pointerId);tellHits()});
addEventListener('pointermove',e=>{const q=at(e);mouse=q;if(!held)return;if(!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5)return;
 if(!down.moved){down.moved=true;if(!down.ball){held.napping=false;if(!held.pw)held.set('party')}}
 const t=performance.now(),dt=Math.max(8,t-down.t)/1000,ny=Math.max(0,q.y-down.dy);held.vx=.6*held.vx+.4*(q.x-held.x)/dt;held.vy=.6*held.vy+.4*(ny-held.y)/dt;held.x=q.x;held.y=ny;down.t=t});
function drop(){if(!held)return;const p=held,d=down;held=down=null;document.body.classList.remove('held');
 if(d.moved){const old=performance.now()-d.t>120;p.vx=old?0:lim(p.vx,-110,110);p.vy=old?0:lim(p.vy,-110,130);p.to=p.x;if(!d.ball)setTimeout(()=>feel(p),900)}
 else if(!d.ball){p.vx=p.vy=0;if(p.y<9&&p.id!=='rani')p.y=0;else if(p.id==='rani'){p.fly=p.y;p.y=0}
  if(p.napping)wake(p);else if(calm()){brief(p,'love',2.6);hearts(p);if(!asking)talk(p,'love',2.6)}else if(S.reason==='angry')talk(p,'angry',4)}
 tellHits()}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
addEventListener('contextmenu',e=>{e.preventDefault();drop();call('open_menu')});

/* every picture the screen can show while something moves, 30 a second when it is calm, 20 while
   they sleep, none while hidden. Fewer than that looks broken. */
let last=0,gap=0,timer=0,frame=0;const next=()=>{clearTimeout(timer);cancelAnimationFrame(frame);const go=()=>frame=requestAnimationFrame(loop);if(seen&&!gap)go();else timer=setTimeout(go,seen?gap-10:500)};
/* somebody touched them: do not wait for the next slow picture */
const hurry=()=>{if(gap){gap=0;next()}};
function loop(ms){next();if(!seen||!S)return;const dt=Math.min(.06,(ms-last)/1000);last=ms;now=ms/1000;const busy=step(now,dt);gap=busy?0:MOOD[S.reason]==='asleep'?50:33;if(Math.floor(ms/120)!==loop.k){loop.k=Math.floor(ms/120);tellHits()}}
on('state',s=>{const r=S&&S.reason;state(s);if(r!==s.reason)hurry()});on('cheer',c=>{cheer(c);hurry()});on('play',w=>{hurry();const [k,...a]=w.split(':');if(k!=='look'&&!calm()&&k!=='power')return say(pick(mob),S.reason==='bed'?'Shh. It’s bedtime.':'Not now. Close that first.',4);if(PLAYS[k])PLAYS[k](a.join(':'))});
on('mouse',([x,y])=>{if(!held)mouse={x:(x-innerWidth/2)/unit,y:0}});on('seen',v=>{seen=v;if(v)sent=''});
addEventListener('resize',()=>{if(S)resettle()});
call('get_state').then(s=>{if(s){state(s);requestAnimationFrame(loop)}});
/* for the tests in tools/ */
window.MINECRAFT_PETS={get S(){return S},get mob(){return mob},get villain(){return villain},get balls(){return balls},get foods(){return foods},get picnic(){return picnicG},rects,bub}
}
