'use strict';
/* The one normal window. Rust keeps the numbers; this file shows them. */
{
const T=window.__TAURI__,call=(c,a)=>T.core.invoke(c,a).catch(e=>console.warn(c,e)),on=(n,f)=>T.event.listen(n,e=>f(e.payload));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],pick=a=>a[Math.floor(Math.random()*a.length)];
if(MAC){$('#tagline').textContent='your little Dock friends';$('#auto').textContent='Match my Mac';$('#keys').textContent='Control + Option + D';$('#os').textContent='my Mac'}
$$('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)));$$('button[title]').forEach(b=>b.setAttribute('aria-label',b.title));
let S=null,tab='',who='toffee',now=0,metric='water',dayOn='';
const time=s=>s<3600?`${Math.floor(s/60)}m`:`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`,many=(n,w,p=w+'s')=>`${n} ${n===1?w:p}`,noon=d=>new Date(d+'T12:00'),two=n=>String(n).padStart(2,'0');
/* change a few settings and send them all; Rust checks them */
const save=o=>{S.settings={...S.settings,...o};call('settings',{new:S.settings})};
/* a short message; with a label it also has one button, and stays a little longer */
let toastT=0;const toast=(t,label,act)=>{const B=$('.toast'),b=$('#toastB');$('#toast').textContent=t;b.hidden=!label;b.textContent=label||'';b.onclick=()=>{B.classList.remove('on');act&&act()};B.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>B.classList.remove('on'),label?6000:2400)};
/* only touch the page when something really changed */
const put=(q,html)=>{const e=typeof q==='string'?$(q):q;if(e.k!==html){e.k=html;e.innerHTML=html}};

/* ---------- tabs ---------- */
/* pages you left give their pictures back, and the shared 3D canvas shrinks to what this page needs */
const letGo=()=>{$$('section[hidden] canvas').forEach(c=>{if(c.width)c.width=c.height=0;c.k=c.done=null});R.setSize(1,1,false)};
/* when was this window last used? */
let used=0;const use=()=>used=performance.now()/1000;['pointermove','pointerdown','keydown','wheel','focus'].forEach(n=>addEventListener(n,use,{passive:true,capture:true}));
function open(t){if(t==='scrolling')t='scrollu';if(t!=='pets')dropMinis();use();tab=$(`[data-page="${t}"]`)?t:'today';$$('[data-page]').forEach(s=>s.hidden=s.dataset.page!==tab);letGo();$$('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));$('main').scrollTop=0;if(S)show()}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.tab)};
$('nav').onkeydown=e=>{const L=$$('[data-tab]'),i=L.indexOf(document.activeElement),d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const b=L[(i+d+L.length)%L.length];b.focus();open(b.dataset.tab)}};

/* ---------- a pet on a canvas ---------- */
const MOOD={away:'asleep',bed:'asleep',stretch:'happy'};
function stand(c,H=29,mid=11){const s=scene(),v={c,s,p:null,yaw:0,want:0,id:'',set(id,fit,mood){if(v.id!==id){if(v.p)scrap(v.p.g);v.p=make(s,id);v.p.fit=fit;v.id=id;v.p.set(mood)}else if(v.p.fit!==fit||v.p.mood!==mood&&!v.p.pw&&!v.tm){v.p.fit=fit;v.p.set(mood)}v.p.home=mood},
 brief(m,secs){if(!v.p||v.p.pw)return;v.p.set(m);clearTimeout(v.tm);v.tm=setTimeout(()=>{v.tm=0;v.p.set(v.p.home)},secs*1000)},
 draw(t){if(!v.p||!c.clientWidth)return;v.yaw+=(v.want-v.yaw)*.15;v.p.g.rotation.y=v.yaw+Math.sin(t*.6)*.12;pose(v.p,still?.4:t,false);paint(c,s,H,mid,[13,18,34])}};
 /* drag to turn it; it only looks at the mouse if the pets may do that */
 c.onpointermove=e=>{if(!e.buttons&&!S.settings.follow)return v.want=0;const r=c.getBoundingClientRect();v.want=((e.clientX-r.left)/r.width-.5)*(e.buttons?6.2:1.6)};c.onpointerleave=()=>v.want=0;return v}
const live=stand($('#live'),34,13.5),model=stand($('#model'));
/* pictures wait in a line and are made between frames, so buttons and pages never wait for them */
const line=[];function photo(c,id,fit){const k=id+fit;if(c.k===k||!c.clientWidth)return;c.k=k;line.push(()=>c.k===k&&develop(c,id,fit))}
function pictures(){const t=performance.now();while(line.length&&performance.now()-t<5)line.shift()()}
function develop(c,id,fit){const sc=scene(),p=make(sc,id);p.fit=fit;p.set('happy');p.seed=0;pose(p,0,false);paint(c,sc,28,10.5,[13,18,34]);scrap(p.g)}

/* the little 3D model on every outfit and power card. Outfits turn, powers play again and again.
   Point at a card and it spins all the way round. Models are kept, so going back to a pet is quick. */
const MINI={};let turnN=0;
/* the outfit cards of one pet are 11 models; let them go when you leave the page */
const dropMinis=()=>Object.keys(MINI).forEach(k=>{scrap(MINI[k].p.g);delete MINI[k]});
function mini(id,fit,pow){const k=`${id} ${fit} ${pow}`;if(MINI[k])return MINI[k];const s=scene(),p=make(s,id);p.fit=fit;p.home='happy';p.set('happy');p.seed=0;return MINI[k]={s,p,spin:0,from:0,view:pow===4?[38,13]:pow===3?[32,10]:pow>0?[27,10]:pow===0?[27,11]:id==='rani'?[19,8.5]:id==='malai'?[21,9]:[23,10]}}
function minis(t){turnN++;let fresh=1;$$('.grid canvas').forEach((c,i)=>{if(!MINI[`${who} ${+c.dataset.fit} ${+c.dataset.pow}`]&&fresh--<=0)return;if(c.done&&(still||(i+turnN)%2))return;const r=c.getBoundingClientRect();if(c.done&&(r.bottom<0||r.top>innerHeight))return;
 const pow=+c.dataset.pow,m=mini(who,+c.dataset.fit,pow),p=m.p,dt=Math.min(.1,t-(m.t||t));m.t=t;c.done=true;
 if(still){if(pow>=0&&!p.pw)power(p,pow,0);pose(p,pow<0?.4:LONG[pow]*(pow||who!=='panda'?.45:.17),false)}
 else{if(pow>=0&&!p.pw&&t>m.from){power(p,pow,t);m.from=t+LONG[pow]+1.4}
  /* a hovered card keeps turning, then finds its way back to the front */
  if(c.parentNode.matches(':hover,:focus-visible'))m.spin+=dt*2.6;else m.spin+=(Math.round(m.spin/6.2832)*6.2832-m.spin)*Math.min(1,dt*5);
  p.g.rotation.y=m.spin+Math.sin(t*.9+i*.5)*(pow<0?.6:.2);pose(p,t,false)}
 paint(c,m.s,...m.view,[13,18,34])})}

/* ---------- today ---------- */
const FEEL={happy:['escape','All good','Everything’s on track','Everyone is happy.'],away:['faint','Napping','See you soon','Move the mouse and they wake up.'],bed:['focus','Bedtime','Time for bed','They are asleep. You should be too.'],thirsty:['water','Thirsty','Time for some water',''],tired:['eye','Tired eyes','Rest your eyes','Look at something far away for 20 seconds.'],stretch:['stretch','Stiff','Time to stretch','Stand up and reach for the ceiling.'],sad:['water','Sad','You opened a scroll site','Close it and they cheer up.'],worried:['stretch','Scrolling','Scrollu is here','Close the site now and earn 2 sparks.'],angry:['pink','Angry','That’s enough scrolling','']};
const GO={water:['drop','I drank water'],look:['eye','Start 20 seconds'],stretch:['stretch','I stretched'],focus:['timer','Stop focus']};
/* the pets count your eye break; if they are hidden, this window counts instead */
let count=0;function countHere(){clearInterval(count);let n=20;const say=()=>toast(`Look far away. ${n}`);say();count=setInterval(()=>{if(--n>0)return say();clearInterval(count);count=0;call('deed',{kind:'eye'})},1000)}
const away=()=>S.put_away||S.hidden;
const doIt=k=>{if(k!=='look')return call('deed',{kind:k});if(away()){if(!count)countHere();return}call('play',{what:'look'});toast('Look far away. Your pets are counting.')};
$('.acts').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='hush')return menu($('#menu').hidden);if(b.dataset.q!=null){menu(false);call('hush',{minutes:+b.dataset.q});return toast(+b.dataset.q?'Shh. Reminders are quiet.':'Reminders are back on.')}doIt(b.dataset.do)};
function menu(v){$('#menu').hidden=!v;$('#hush').setAttribute('aria-expanded',v)}
addEventListener('pointerdown',e=>{if(!e.target.closest('.tray'))menu(false)});addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let said='';const speak=(t)=>{$('#heroSay').hidden=false;if($('#heroSay').firstChild.textContent!==t)$('#heroSay').firstChild.textContent=t};
$('#stage').onclick=e=>{if(!live.p||live.p.home==='asleep')return;live.brief('love',2.4);const r=$('#stage').getBoundingClientRect();heartsAt($('#stage'),r.width*.5+58,r.height*.45,1.3);speak(pick(CAST[live.id].say.love.concat(CAST[live.id].say.happy)))};
const NAMES={water:['drop','Glass of water'],eye:['eye','Eye break'],stretch:['stretch','Stretch'],focus:['timer','Focus time'],escape:['ghost','Chased Scrollu away']};
const HABIT=[['water','Drink water','water'],['eye','Rest my eyes','look'],['stretch','Stretch','stretch'],['focus','Focus time','focus'],['escape','Chase Scrollu away','']];
const goals=()=>({water:S.settings.water_goal,eye:8,stretch:3,focus:2});
/* the day i days ago, by the calendar; a day the computer stayed off has nothing in it */
const dateAgo=i=>{const d=noon(S.today.date);d.setDate(d.getDate()-i);return`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`};
const EMPTY={water:0,eye:0,stretch:0,focus:0,escape:0,screen_secs:0,scroll_secs:0},dayAgo=i=>i?S.history.find(d=>d.date===dateAgo(i))||{...EMPTY,date:dateAgo(i),off:true}:S.today;
/* days in a row, today included once it is done */
const run=(k,n)=>{let r=S.today[k]>=n?1:0;for(let i=1;dayAgo(i)[k]>=n;i++)r++;return r};
const clockAt=(h,m)=>new Date(2000,0,1,h,m).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),soon=m=>m<60?`in ${m} min`:`in ${Math.floor(m/60)}h ${m%60}m`;
/* hills, sky and flowers behind the greeting; one more flower for every good habit */
const PLACES=[[748,268],[606,284],[708,296],[655,262],[742,300],[570,300],[772,300],[628,302],[682,276],[592,262],[728,272],[548,280]];
function scenery(){const d=S.today,L=['water','eye','stretch','focus'].flatMap(k=>Array(Math.min(d[k],8)).fill(k)).slice(0,PLACES.length);
 put('#scene',`<circle class="sun" cx="655" cy="36" r="21"/>${[[480,48],[610,30],[350,70],[740,100],[540,90],[430,28]].map(([x,y])=>`<circle class="st" cx="${x}" cy="${y}" r="1.600"/>`).join('')}<path class="cl" d="M430 74a16 16 0 0 1 30-8 20 20 0 0 1 38 4 14 14 0 0 1 2 28h-66a13 13 0 0 1-4-24zM600 46a11 11 0 0 1 21-5 14 14 0 0 1 26 3 10 10 0 0 1 1 19h-45a9 9 0 0 1-3-17z"/><g class="hill"><path d="M300 262q130-74 270-24t240-34v120H300z" fill="#b9dfb0"/><path d="M0 300q220-66 430-24t380-26v80H0z" fill="#98cd8e"/><path d="M330 318q200-52 470-28v30z" fill="#7fbd78"/></g>${L.map((k,i)=>`<g transform="translate(${PLACES[i][0]-16} ${PLACES[i][1]-40}) scale(.58)">${BLOOM[k]}</g>`).join('')}`)}
let fEnd=0,fLen=1;
function today(){const d=S.today,s=S.settings,h=new Date().getHours(),g=goals(),id=s.pets.includes(live.id)?live.id:s.pets[0];live.set(id,s.worn[id]||0,MOOD[S.reason]||S.reason);
 $('#hello').textContent=h<5?'Still awake?':h<12?'Good morning':h<18?'Good afternoon':'Good evening';$('#date').textContent=new Date().toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});$('#hero').classList.toggle('night',h<6||h>=19);scenery();
 let [,pill,a,b]=FEEL[S.reason],m={tired:'look',stretch:'stretch'}[S.reason]||'water';
 if(S.reason==='happy')b=`${CAST[id].name} is happy. Keep going, gently.`;
 if(S.reason==='thirsty')b=`${many(S.water_mins,'minute')} since your last glass.`;if(S.reason==='angry')b=`${time(S.scroll_secs)} of scrolling. Close it and they calm down.`;
 if(S.focus_left)[pill,a,b,m]=['Focus','Focus time','The pets are keeping quiet for you.','focus'];else if(S.quiet&&S.reason==='happy')[pill,a,b]=['Quiet','Quiet time','Reminders are off for now.'];
 $('#state').textContent=pill;$('#head').textContent=a;$('#sub').textContent=b;put('#main',icon(GO[m][0])+GO[m][1]);$('#main').dataset.do=m;
 const n=d.water+d.eye+d.stretch+d.focus;$('#tagW').textContent=`${d.water} of ${g.water} glasses`;$('#tagB').textContent=`${n} in bloom`;
 $$('.tray [data-do]').forEach(x=>x.hidden=x.dataset.do===m);$('#hush').classList.toggle('on',S.quiet);$('#unhush').hidden=!S.quiet;
 $('#stage').style.setProperty('--b',({toffee:220,panda:220,foxi:204,malai:200,rani:192})[id]+'px');const mood=id+S.reason;if(said!==mood){said=mood;const L=CAST[id].say[S.reason];if(L)speak(pick(L));else $('#heroSay').hidden=true}
 const K=Object.keys(g),part=K.reduce((q,k)=>q+Math.min(1,d[k]/g[k]),0)/K.length,full=K.filter(k=>d[k]>=g[k]).length,arc=2*Math.PI*61;$('#pct').textContent=Math.round(part*100)+'%';$('#pctN').textContent=`${full} of ${K.length} habits`;$('#glow').style.strokeDasharray=arc;$('#glow').style.strokeDashoffset=arc*(1-part);$('#glow').style.opacity=part?1:0;
 /* what comes next, soonest first */
 const now=new Date(),min=now.getHours()*60+now.getMinutes(),till=([H,M])=>(H*60+M-min+1440)%1440,L=[['water','Glass of water',Math.max(0,s.water_min-S.water_mins)],['eye','Eye break',S.eye_left],['stretch','Stretch',S.stretch_left]];if(s.bed_on)L.push(['focus','Bedtime',S.reason==='bed'?0:till(s.bed),clockAt(...s.bed)]);
 put('#next',S.quiet?`<li style="--c:var(--hand)"><i></i><b>Quiet time</b><span>reminders are off</span></li>`:L.sort((x,y)=>x[2]-y[2]).map(([c,t,q,at])=>`<li style="--c:var(--${c})"><i></i><b>${t}</b><span>${q<=0?'<em>Now</em>':''}${at?at+' · ':''}${q<=0?'it’s time':soon(q)}</span></li>`).join(''));
 track();put('#habits',HABIT.map(([k,t,act])=>{const goal=g[k],done=goal?d[k]>=goal:d[k]>0,r=run(k,goal||1);return`<button class="habit ${done?'done':''}" style="--c:var(--${k})" ${act?`data-do="${act}"`:'data-go="scrollu"'}><div><u>${icon(done?'check':act?'plus':'ghost')}</u>${r?`<s>${icon('flame')}${r}</s>`:''}</div><b>${t}</b><small>${goal?`${d[k]} / ${goal}`:many(d[k],'time')}</small>${bloomPic(k)}</button>`}).join(''));
 const left=g.water-d.water;$('#drN').textContent=`${d.water} of ${g.water} glasses`;put('#drC',`${d.water} <span>/ ${g.water}</span>`);$('#drL').textContent=left>0?`${left} more to go`:'All done. Lovely.';$('#lv').style.transform=`translateY(${(104*(1-Math.min(1,d.water/g.water))).toFixed(1)}px)`;put('#cups',Array.from({length:g.water},(_,i)=>`<i class="${i<d.water?'on':''}"></i>`).join(''));
 $('#foN').textContent=`${many(d.focus,'round')} today`;put('#lens',[...new Set([15,25,45,60,s.focus_min])].sort((x,y)=>x-y).map(q=>`<button class="pill" data-f="${q}" aria-pressed="${q===s.focus_min}">${q}</button>`).join(''));$$('#lens button').forEach(x=>x.disabled=!!S.focus_left);$('#foB').textContent=S.focus_left?'Stop':'Start focus';$('#foS').textContent=S.focus_left?'FOCUS':'READY';clock();
 const lim=s.angry_min*60;put('#facts',[['focus','Screen time',time(d.screen_secs),d.screen_secs/36000],['eye','Scrolling',time(d.scroll_secs),d.scroll_secs/3600],['water','Water streak',many(run('water',g.water),'day'),run('water',g.water)/7]].map(([c,t,v,w])=>`<div style="--c:var(--${c})"><span>${t}</span><p class="meter"><i style="width:${Math.min(100,w*100).toFixed(0)}%"></i></p><b>${v}</b></div>`).join(''));
 const here=['worried','angry'].includes(S.reason);$('#scH').textContent=here?'Scrollu is here!':S.blind?`Can’t see ${S.blind.browser}`:'Scrollu is away';$('#toScrollu .pill').textContent=S.blind&&!here?'Let the pets see':'Meet Scrollu';$('#scP').textContent=S.blind&&!here?'Until you allow it, the pets can’t notice when you scroll.':here?'Close the site and the pets chase Scrollu off.':d.escape?`You chased Scrollu away ${many(d.escape,'time')} today.`:'All quiet. Keep it that way.';monster($('#mini'),here?'angry':'happy')}
/* the focus clock ticks here, so Rust only has to tell us when it ends */
function clock(){const l=Math.max(0,fEnd?Math.round((fEnd-Date.now())/1000):S.settings.focus_min*60),t=`${two(Math.floor(l/60))}:${two(l%60)}`,all=S.settings.focus_min*60,arc=2*Math.PI*60;$('#foT').textContent=t;$('#foA').style.strokeDasharray=arc;$('#foA').style.strokeDashoffset=fEnd?arc*(1-Math.min(1,l/all)):0;$('#chip').hidden=!fEnd||tab==='today';$('#chip b').textContent=t}
setInterval(()=>{if(S&&fEnd)clock()},500);$('#chip').onclick=()=>open('today');
$('[data-page=today]').addEventListener('click',e=>{const f=e.target.closest('[data-f]'),b=e.target.closest('[data-do]'),go=e.target.closest('[data-go],#toScrollu');if(f){save({focus_min:+f.dataset.f});today()}else if(b&&!b.closest('.acts'))doIt(b.dataset.do);else if(go)open('scrollu')});
$('#level').onclick=()=>open('pets');
/* the day as a line, from waking up to midnight */
function track(){const t=new Date(),from=new Date(t),E=S.today.events||[];from.setHours(Math.min(S.settings.wake[0],t.getHours(),...E.map(e=>new Date(e[0]*1000).getHours())),0,0,0);const end=new Date(t);end.setHours(24,0,0,0);const x=q=>Math.max(0,Math.min(100,(q-from)/(end-from)*100)).toFixed(1),H=[];
 for(let h=from.getHours();h<24;h+=3)H.push(h);
 put('#track',`<u></u><em style="width:${x(t)}%"></em>`+H.map(h=>{const q=new Date(from);q.setHours(h);return`<span style="left:${x(q)}%">${q.toLocaleTimeString([],{hour:'numeric'})}</span>`}).join('')+E.map(([s,k])=>`<b style="left:${x(s*1000)}%;--c:var(--${k})" title="${NAMES[k][1]}, ${new Date(s*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}">${icon(NAMES[k][0])}</b>`).join(''));
 $('#dayN').textContent=E.length?`${many(E.length,'good habit')} so far`:'tap a card when you have done it'}

/* ---------- Scrollu ---------- */
const beast=stand($('#beast'),31,11.5);
function monster(c,mood){if(c.k===mood||!c.clientWidth)return;c.k=mood;line.push(()=>c.k===mood&&portrait(c,mood))}
function portrait(c,mood){const sc=scene(),p=make(sc,'scrollu',mood);p.seed=0;p.g.rotation.y=-.25;pose(p,.4,false);paint(c,sc,29,11,[13,18,34]);scrap(p.g)}
function scrollu(){const d=S.today,s=S.settings,here=['worried','angry'].includes(S.reason),n=S.site?S.scroll_secs:0;beast.set('scrollu',0,S.reason==='angry'?'angry':'happy');
 $('#scState').textContent=here?'On your screen right now':!s.scroll_on?'Not watching':S.site?'Getting closer…':'Hiding, for now';$('#scBig').textContent=here?`${time(n)} of scrolling`:!s.scroll_on?'Scrollu is asleep':S.site?`Comes at ${many(s.scrollu_min,'minute')}`:'No scrolling. No Scrollu.';
 $('#invite').hidden=here;$('#scBar').style.width=Math.min(100,n/(s.angry_min*60)*100)+'%';$('#scToday').textContent=time(d.scroll_secs);$('#scWin').textContent=many(d.escape,'time');blind();forms()}
/* macOS asks before one app may look into another; until then Scrollu cannot know what is open */
function blind(){const b=S.blind;$('#blind').hidden=!b;if(!b)return;$('#blH').textContent=`Scrollu can’t see ${b.browser} yet`;$('#blP').textContent=b.titles?`${b.browser} does not share its address, so your Mac asks for the Accessibility permission instead. It is only used to read the window title. Choose Allow, then switch on minecraft_pets.`:b.denied?`You said no to this before. Open Privacy settings and switch on ${b.browser} under minecraft_pets.`:'Your Mac will ask you once. Only the address of the open tab is checked, then forgotten. Nothing leaves this computer.';$('#blB').textContent=b.denied?'Open settings':`Allow ${b.browser}`}
$('#blB').onclick=()=>call('ask_to_see');
$('#invite').onclick=()=>{if(['worried','angry'].includes(S.reason))return toast('Scrollu is already here.');if(away())return toast('The pets are hidden. Bring them back first.');if(S.reason==='bed')return toast('It’s bedtime. Try tomorrow.');beast.p.mv=now;call('play',{what:'scrollu'});toast(`Look ${MAC?'above your Dock':'at your taskbar'}. The pets will handle it.`)};

/* ---------- garden ---------- */
let G3=null,nightNow=null,nightBy=null;
const shown=()=>dayOn&&S.history.find(d=>d.date===dayOn)||S.today,dark=()=>{const h=new Date().getHours();return h<6||h>=19};
function setNight(v,jump){nightNow=v;$('#plot').classList.toggle('night',v);G3.setNight(v,jump);put('#gNight',icon(v?'sun':'moon'));$('#gNight').title=v?'Make it day':'Make it night';$('#gNight').setAttribute('aria-label',$('#gNight').title)}
function setTool(t){$$('[data-tool]').forEach(b=>{b.classList.toggle('on',b.dataset.tool===t);b.setAttribute('aria-pressed',b.dataset.tool===t)});G3.setTool(t)}
function garden(){const first=!G3;if(first){G3=Garden($('#plot'),{today:()=>true,toast,move:(k,p)=>save({garden:{...S.settings.garden,[k]:p}})});setTool('hand')}
 if(nightBy===null&&nightNow!==dark())setNight(dark(),first);const d=shown(),n=Object.keys(KINDS).reduce((a,k)=>a+(d[k]||0),0);G3.sync(S,d);
 $('#gWhen').textContent=n?`${many(n,'plant')} ${d===S.today?'today':'that day'}`:'Drink a glass to plant the first one';$('#gTidy').hidden=!Object.keys(S.settings.garden).length;
 put('#days',[S.today,...S.history.slice(-13).reverse()].map(q=>`<button data-d="${q.date}" aria-pressed="${q===d}">${q===S.today?'Today':noon(q.date).toLocaleDateString([],{weekday:'short',day:'numeric'})}</button>`).join(''));
 put('#kinds',Object.entries(KINDS).map(([k,q])=>`<div style="--c:var(--${k})">${bloomPic(k)}<p><b>${d[k]||0} ${q.name.toLowerCase()}${d[k]===1||k==='eye'||k==='focus'?'':'s'}</b><small>one per ${q.from}</small></p></div>`).join(''))}
$('#days').onclick=e=>{const b=e.target.closest('button');if(b){dayOn=b.dataset.d===S.today.date?'':b.dataset.d;garden()}};
$('.tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tool)setTool(b.dataset.tool);else if(b.id==='gNight'){nightBy=1;setNight(!nightNow)}else{save({garden:{}});G3.sync(S,{...shown(),date:''});garden();toast('Every flower is back in its place.')}};

/* ---------- week ---------- */
const MET={water:['water',d=>d.water,v=>Math.round(v*10)/10+''],eye:['eye',d=>d.eye,v=>Math.round(v*10)/10+''],screen:['focus',d=>d.screen_secs,time],scroll:['stretch',d=>d.scroll_secs,time]};
$('#seg').onclick=e=>{const b=e.target.closest('button');if(b){metric=b.dataset.m;week()}};
function week(){const [c,f,say]=MET[metric],D=[6,5,4,3,2,1,0].map(dayAgo),V=D.map(f),on=D.filter(d=>!d.off).length,top=Math.max(...V,metric==='water'?S.settings.water_goal:metric==='eye'?6:3600),best=V.indexOf(Math.max(...V)),low=metric==='screen'||metric==='scroll',name=d=>d===S.today?'Today':noon(d.date).toLocaleDateString([],{weekday:'short'});
 $$('#seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===metric));
 put('#sums',[['Daily average',say(V.reduce((a,b)=>a+b,0)/on)],[low?'Highest day':'Best day',V[best]?`${say(V[best])} <small>${name(D[best])}</small>`:'None yet'],['Today',say(f(S.today))]].map(q=>`<p><small>${q[0]}</small><b>${q[1]}</b></p>`).join(''));
 put('#bars',D.map((d,i)=>`<div class="${d===S.today?'on':d.off?'off':''}" style="--c:var(--${c})"><p>${d.off?'–':say(V[i])}<i style="height:${(V[i]/top*82).toFixed(1)}%"></i></p>${name(d)}</div>`).join(''))}

/* ---------- pets ---------- */
$('#cast').innerHTML=IDS.map(id=>`<button data-id="${id}"><canvas aria-hidden="true"></canvas>${CAST[id].name}<small></small></button>`).join('');
$('#cast').onclick=e=>{const b=e.target.closest('button');if(b){who=b.dataset.id;pets()}};
$('#out').onchange=e=>{let L=S.settings.pets.filter(p=>p!==who);if(e.target.checked)L=IDS.filter(p=>L.includes(p)||p===who);if(!L.length){e.target.checked=true;return toast('Somebody has to stay.')}save({pets:L});pets()};
$('#wear').onclick=e=>{const b=e.target.closest('button');if(!b)return;const w={...S.settings.worn};if(+b.dataset.n)w[who]=+b.dataset.n;else delete w[who];save({worn:w});show()};
$('#pow').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!model.p.pw)power(model.p,+b.dataset.n,now);if(S.settings.pets.includes(who))call('play',{what:`power:${who}.${b.dataset.n}`})};
function pets(){const s=S.settings;$$('.grid canvas').forEach(c=>c.done=false);$('#outN').textContent=`${s.pets.length} on your screen`;$$('#cast button').forEach(b=>{const id=b.dataset.id,o=s.pets.includes(id);b.setAttribute('aria-pressed',id===who);b.classList.toggle('off',!o);b.lastChild.textContent=o?'Out':'At home';photo(b.firstChild,id,s.worn[id]||0)});
 const q=CAST[who];$('#pn').textContent=q.name;$('#pi').textContent=q.is;$('#out').checked=s.pets.includes(who);model.set(who,s.worn[who]||0,'happy');
 const lock=at=>S.sparks>=at?'':`<small>${icon('lock')}${at} sparks</small>`;
 put('#wear',q.wear.map((n,i)=>{const at=i?WEAR_AT[i-1]:0;return`<button data-n="${i}" aria-pressed="${(s.worn[who]||0)===i}" ${S.sparks<at?'disabled':''}><canvas data-fit="${i}" data-pow="-1" aria-hidden="true"></canvas><b>${n}</b>${lock(at)}</button>`}).join(''));
 put('#pow',q.power.map((n,i)=>`<button data-n="${i}" ${S.sparks<POWER_AT[i]?'disabled':''}><canvas data-fit="${s.worn[who]||0}" data-pow="${i}" aria-hidden="true"></canvas><b>${n}</b>${lock(POWER_AT[i])}</button>`).join(''))}

/* ---------- reminders, rules, settings ---------- */
$$('[data-n][data-o]').forEach(x=>x.onchange=()=>save({[x.dataset.n]:+x.value}));$$('[data-b]').forEach(x=>x.onchange=()=>save({[x.dataset.b]:x.checked}));
$$('[data-t]').forEach(x=>x.onchange=()=>{if(x.value)save({[x.dataset.t]:x.value.split(':').map(Number)});else forms()});
/* the pets on the taskbar grow and shrink while you slide */
const sized=n=>$('#size').style.setProperty('--v',(n-60)/1.4+'%');let sizeT=0;const resize=n=>{n=Math.max(60,Math.min(200,n));$('#size').value=n;sized(n);$('#sizeN').textContent=n+'%';S.settings.size=n;clearTimeout(sizeT);sizeT=setTimeout(()=>save({}),60)};
$('#size').oninput=e=>resize(+e.target.value);$('#less').onclick=()=>resize(S.settings.size-10);$('#more').onclick=()=>resize(S.settings.size+10);
/* colours: a ready-made theme sets all three parts of a look; each part can also be changed alone */
const THEMES=[['Blush','blush','berry'],['Strawberry','#fde3ec','#d6336c'],['Peach','#fee9dc','#c2512f'],['Butter','#fdf3cf','#f2c230'],['Matcha','#e9f2dc','#4f7a3a'],['Mint','#dcf4ea','#137a63'],['Sky','#e0f0fc','#2468b0'],['Lavender','#ece6fb','#7048c6'],['Latte','#f3e9de','#74492f'],['Paper','#f6f6f5','#2f3136'],
 ['Midnight wine','blush','berry',1],['Cherry night','#241015','#e0445f',1],['Cocoa','#231811','#c98a4b',1],['Forest','#101f17','#4fa56d',1],['Deep sea','#0b2026','#2fa6b5',1],['Starry','#121a33','#5b86e5',1],['Grape','#1e1433','#9a6cf0',1],['Bubblegum','#25122a','#ff8fc7',1],['Honey night','#1d1a12','#f3b93a',1],['Charcoal','#1a1a1c','#d9d9de',1]].map(([name,page,accent,d])=>({name,page,accent,theme:d?'dark':'light'}));
const DYES={page:[['Blush','blush'],['Rose','#fde3ec'],['Peach','#fee9dc'],['Butter','#fdf3cf'],['Green','#e9f2dc'],['Mint','#dcf4ea'],['Teal','#d9f2f5'],['Sky','#e0f0fc'],['Lavender','#ece6fb'],['Orchid','#f8e4f8'],['Latte','#f3e9de'],['Grey','#f4f4f4']],
 accent:[['Berry','berry'],['Rose','rose'],['Cherry','#c62f45'],['Coral','#f2785c'],['Orange','#c2611a'],['Honey','#f2c230'],['Sage','sage'],['Green','#2f7d4a'],['Teal','#13787f'],['Blue','#2468b0'],['Plum','plum'],['Violet','#7048c6'],['Pink','#f59ac4'],['Cocoa','#74492f'],['Black','#2f3136']]};
/* what a look really turns into, for the little pictures; the default is only written in room.css */
const swatch=q=>{const d=darkFor(q.theme),v=coloursFor(q),p=d?['#1f1218','#26161e','#2d1b24','#442b37']:['#f8eeed','#f5e8e8','#fffaf9','#efdbde'];return`--p:${v.bg||p[0]};--s:${v.side||p[1]};--q:${v.card||p[2]};--l:${v.line||p[3]};--x:${v.a1||'#8a1c4a'};--y:${v.a2||'#64173c'}`};
put('#themes',THEMES.map((q,i)=>`<button data-i="${i}" style="${swatch(q)}"><i><u></u></i>${q.name}</button>`).join(''));
$('#chatty').onclick=e=>{const b=e.target.closest('button');if(b){save({chatty:+b.dataset.v});forms()}};
let lookT=0;const wear=n=>{setLook(n);Object.assign(S.settings,look);clearTimeout(lookT);lookT=setTimeout(()=>{lookT=0;save({...look})},200);dyes()};
$('#themes').onclick=e=>{const b=e.target.closest('button');if(b){const {theme,page,accent}=THEMES[b.dataset.i];wear({theme,page,accent})}};
$('#theme').onclick=e=>{const b=e.target.closest('button');if(b)wear({theme:b.dataset.v})};
const MIX={page:{c:.07,at:()=>.93},accent:{c:.24,at:v=>.25+v*.0062}},mixed={};
for(const k in DYES){const D=$('#dyes-'+k),X=$('#mix-'+k),I=c=>$(`#${k}-${c}`),m=MIX[k];
 D.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c)return wear({[k]:b.dataset.c});X.hidden=!X.hidden;dyes()};
 const slide=()=>{const l=m.at(k==='accent'?+I('l').value:0);wear({[k]:mixed[k]=hex(l,I('c').value/100*m.c,+I('h').value%360)})};
 ['h','c','l'].forEach(c=>{if(I(c))I(c).oninput=slide});
 I('x').oninput=e=>{const v='#'+e.target.value.trim().replace(/^#/,'').toLowerCase(),ok=/^#[0-9a-f]{6}$/.test(v);e.target.classList.toggle('bad',!ok&&e.target.value.length>6);if(ok)wear({[k]:v})};I('x').onblur=()=>{I('x').classList.remove('bad');dyes()}}
function dyes(){const dark=isDark();$$('#themes button').forEach((b,i)=>{const q=THEMES[i];b.setAttribute('aria-pressed',q.page===look.page&&q.accent===look.accent&&(q.theme==='dark')===dark)});$$('#theme button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===look.theme));
 for(const k in DYES){const v=look[k],X=$('#mix-'+k),own=!DYES[k].some(d=>d[1]===v),I=c=>$(`#${k}-${c}`),dot=c=>{const q=pageColours(c,dark);if(k==='page'){/* dark pages are too alike for a small dot, so the dot is brighter */const [,C,H]=lch(hexOf(c)),x=dark?hex(.42,Math.min(.1,c==='blush'?.05:C*2.6),H):c==='blush'?DYE.blush:q.bg;return`--x:${x};--y:${x}`}return swatch({theme:look.theme,page:'blush',accent:c}).split(';').slice(-2).join(';')};
  put('#dyes-'+k,DYES[k].map(([n,c])=>`<button data-c="${c}" title="${n}" aria-label="${n}" aria-pressed="${c===v}" style="${dot(c)}"></button>`).join('')+`<button class="own" title="Mix your own" aria-label="Mix your own" aria-expanded="${!X.hidden}" aria-pressed="${own}">+</button>`);
  if(X.hidden)continue;let [L,C,H]=lch(hexOf(v));
  /* the sliders follow a colour from elsewhere, but never jump under your finger */
  if(mixed[k]!==v){mixed[k]=v;if(C>.004)I('h').value=H;I('c').value=C/MIX[k].c*100;if(I('l'))I('l').value=(L-.25)/.0062}
  const h=+I('h').value,c=I('c').value/100*MIX[k].c,l=k==='page'?.9:MIX[k].at(+I('l').value),bar=f=>`linear-gradient(90deg,${[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>f(i/12)).join()})`;
  I('h').style.setProperty('--t',bar(i=>hex(.75,.13,i*360)));I('c').style.setProperty('--t',bar(i=>hex(k==='page'?.85:l,i*(k==='page'?.13:.24),h)));if(I('l'))I('l').style.setProperty('--t',bar(i=>hex(MIX.accent.at(i*100),c,h)));
  if(document.activeElement!==I('x'))I('x').value=hexOf(v)}}
$('#sites').onclick=e=>{const b=e.target.closest('button');if(b)save({sites:S.settings.sites.filter(s=>s!==b.dataset.s)})};
$('#add').onsubmit=e=>{e.preventDefault();const v=$('#site').value.trim();$('#site').value='';if(v&&!S.settings.sites.includes(v.toLowerCase()))save({sites:[...S.settings.sites,v]})};
function forms(){const s=S.settings;$('#size').value=s.size;sized(s.size);$('#sizeN').textContent=s.size+'%';$('#less').disabled=s.size<=60;$('#more').disabled=s.size>=200;dyes();$$('#chatty button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===(s.chatty||3)));$('#howmuch').hidden=!s.comments;
 $$('[data-n][data-o]').forEach(x=>{const v=s[x.dataset.n],L=[...new Set([...x.dataset.o.split(',').map(Number),v])].sort((a,b)=>a-b);put(x,L.map(n=>`<option value="${n}">${n} ${n===1?x.dataset.u.slice(0,-1):x.dataset.u}</option>`).join(''));if(document.activeElement!==x||+x.value!==v)x.value=v});
 $$('[data-b]').forEach(x=>x.checked=s[x.dataset.b]);$$('[data-t]').forEach(x=>{if(document.activeElement!==x)x.value=s[x.dataset.t].map(two).join(':')});
 const k=s.sites.join();if($('#sites').dataset.k!==k){$('#sites').dataset.k=k;$('#sites').replaceChildren(...s.sites.map(n=>{const b=document.createElement('button');b.dataset.s=n;b.textContent=n;b.insertAdjacentHTML('beforeend',icon('x'));b.setAttribute('aria-label','Stop counting '+n);return b}))}}

/* ---------- updates ---------- */
let up={now:'',ready:null},busy=false;
function news(u){if(u)up=u;$('[data-tab=settings]').classList.toggle('new',!!up.ready);$('#upT').textContent=up.ready?`Version ${up.ready} is ready`:`Version ${up.now}`;$('#upB').textContent=up.ready?'Update now':'Check for updates';$('#upB').classList.toggle('go',!!up.ready);if(!busy)$('#upS').textContent=up.ready?`You have ${up.now}. The app closes for a moment and opens again.`:''}
$('#upB').onclick=async()=>{if(busy)return;busy=true;$('#upB').disabled=true;let note='';
 try{if(up.ready){$('#upS').textContent='Downloading…';await T.core.invoke('install_update');note='Installing…'}else{$('#upS').textContent='Looking…';const u=await T.core.invoke('check_update');news(u);if(!u.ready)note='You have the newest version.'}}
 catch(e){console.warn(e);note=up.ready?'The update did not work. Please try again.':String(e)==='no-build'?`The newest version has no ${MAC?'Mac ':''}installer yet. Please look again later.`:'Could not check. Are you online?'}
 busy=false;$('#upB').disabled=false;news();if(note)$('#upS').textContent=note};
on('update',u=>{const fresh=u.ready&&u.ready!==up.ready;news(u);if(fresh&&tab!=='settings')toast(`Version ${u.ready} is ready. See Settings.`)});on('progress',n=>{$('#upS').textContent=n<100?`Downloading… ${n}%`:'Installing…'});
call('update_info').then(u=>u&&news(u));

function show(){const s=S.settings,id=s.pets[0],won=PRIZES.filter(p=>p.at<=S.sparks).length,n=PRIZES[won],from=won?PRIZES[won-1].at:0;if(!lookT&&!sameLook(s))setLook(s);fEnd=S.focus_left?Date.now()+S.focus_left*1000:0;clock();
 $('#sparks').textContent=many(S.sparks,'spark');$('#lvl').textContent=n?`Level ${won+1}`:'Top level';$('#nextB').style.width=(n?(S.sparks-from)/(n.at-from)*100:100)+'%';$('#nextN').textContent=n?`${n.at-S.sparks} to ${n.kind==='power'?'a new power':'new clothes'}`:'You have won everything';photo($('#face'),id,s.worn[id]||0);({today,garden,week,pets,scrollu,reminders:forms,settings:forms})[tab]()}
/* As smooth as the screen while you use it, 30 a second while it only stands there. When you are in another app, or have not touched anything
   for a while, the last picture simply stays: drawing on would cost a fifth of a processor core. */
const asleep=()=>now-used>(!document.hasFocus()?2.5:tab==='garden'?120:30)&&!line.length&&!$$('.grid canvas').some(c=>!c.done&&c.clientWidth);
function loop(ms){const go=()=>requestAnimationFrame(loop),still3d=!['today','pets','garden','scrollu'].includes(tab);now=ms/1000;if(document.hidden)setTimeout(go,500);else if(asleep())return setTimeout(go,120);else if(still3d&&!line.length)setTimeout(go,100);else if(!still3d&&now-used>1.5)setTimeout(go,23);else go();if(document.hidden)return;pictures();if(tab==='today')live.draw(now);if(tab==='pets')batch(()=>{model.draw(now);minis(now)});if(tab==='scrollu')beast.draw(now);if(tab==='garden'&&G3)G3.frame(now)}
const GOOD={water:'Glass logged. A sunflower grew.',eye:'Eyes rested. A hibiscus opened.',stretch:'Nice stretch. A tulip popped up.',focus:'Focus done. Lavender for you.',escape:'You closed it. Well done.',again:'Nice try. One glass at a time.',rest:'You’re well rested already.',undone:'Taken back.',nothing:'There is nothing to take back.','focus-on':'Focus started. The pets will be quiet.','focus-off':'Focus stopped.'};
on('state',s=>{if(!S||S.reason!==s.reason||S.settings.pets[0]!==s.settings.pets[0]||S.sparks!==s.sparks)use();S=s;show()});on('cheer',c=>{use();S=c.state;show();const n=S.sparks-c.before;if(GOOD[c.kind]){const t=GOOD[c.kind]+(n>0?` +${many(n,'spark')}`:'');['water','stretch'].includes(c.kind)?toast(t,'Undo',()=>call('deed',{kind:'undo'})):toast(t)}if(['water','eye','stretch','focus','escape'].includes(c.kind)){if(tab==='today'){live.brief('party',2.2);const L=CAST[live.id].say[c.kind==='stretch'?'stretched':c.kind];if(L)speak(pick(L))}if(tab==='garden')G3.cheer()}});on('tab',open);
call('get_state').then(s=>{S=s;open(location.hash.slice(1));requestAnimationFrame(()=>setTimeout(()=>requestAnimationFrame(loop)))});
/* for the test page */
window.ROOM={get S(){return S},get asleep(){return asleep()},get garden(){return G3},open,setNight};
}
