'use strict';
/* The one normal window. Rust keeps the numbers; this file shows them. */
{
const T=window.__TAURI__,call=(c,a)=>T.core.invoke(c,a).catch(e=>console.warn(c,e)),on=(n,f)=>T.event.listen(n,e=>f(e.payload));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],pick=a=>a[Math.floor(Math.random()*a.length)];
$$('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)));$$('button[title]').forEach(b=>b.setAttribute('aria-label',b.title));
let S=null,tab='',who='toffee',now=0,metric='water',dayOn='';
const time=s=>s<3600?`${Math.floor(s/60)}m`:`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`,many=(n,w,p=w+'s')=>`${n} ${n===1?w:p}`,noon=d=>new Date(d+'T12:00');
/* change a few settings and send them all; Rust checks them */
const save=o=>{S.settings={...S.settings,...o};call('settings',{new:S.settings})};
let toastT=0;const toast=t=>{$('#toast').textContent=t;$('#toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('#toast').classList.remove('on'),2400)};
/* only touch the page when something really changed */
const put=(q,html)=>{const e=typeof q==='string'?$(q):q;if(e.k!==html){e.k=html;e.innerHTML=html}};

/* ---------- tabs ---------- */
function open(t){tab=$(`[data-page="${t}"]`)?t:'today';$$('[data-page]').forEach(s=>s.hidden=s.dataset.page!==tab);$$('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));$('main').scrollTop=0;if(S)show()}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.tab)};
$('nav').onkeydown=e=>{const L=$$('[data-tab]'),i=L.indexOf(document.activeElement),d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const b=L[(i+d+L.length)%L.length];b.focus();open(b.dataset.tab)}};

/* ---------- a pet on a canvas ---------- */
const MOOD={away:'asleep',bed:'asleep',stretch:'happy'};
function stand(c,H=29,mid=11){const s=scene(),v={c,s,p:null,yaw:0,want:0,id:'',set(id,fit,mood){if(v.id!==id){if(v.p)s.remove(v.p.g);v.p=make(s,id);v.p.fit=fit;v.id=id;v.p.set(mood)}else if(v.p.fit!==fit||v.p.mood!==mood&&!v.p.pw&&!v.tm){v.p.fit=fit;v.p.set(mood)}v.p.home=mood},
 brief(m,secs){if(!v.p||v.p.pw)return;v.p.set(m);clearTimeout(v.tm);v.tm=setTimeout(()=>{v.tm=0;v.p.set(v.p.home)},secs*1000)},
 draw(t){if(!v.p||!c.clientWidth)return;v.yaw+=(v.want-v.yaw)*.15;v.p.g.rotation.y=v.yaw+Math.sin(t*.6)*.12;pose(v.p,still?.4:t,false);paint(c,s,H,mid,[13,18,34])}};
 c.onpointermove=e=>{const r=c.getBoundingClientRect();v.want=((e.clientX-r.left)/r.width-.5)*(e.buttons?6.2:1.6)};c.onpointerleave=()=>v.want=0;return v}
const live=stand($('#live'),33,12.5),model=stand($('#model'));
function photo(c,id,fit){const k=id+fit;if(c.k===k||!c.clientWidth)return;c.k=k;const sc=scene(),p=make(sc,id);p.fit=fit;p.set('happy');p.seed=0;pose(p,0,false);paint(c,sc,28,10.5,[13,18,34])}

/* ---------- today ---------- */
const FEEL={happy:['escape','All good','Everything’s on track','Everyone is happy.'],away:['faint','Napping','See you soon','Move the mouse and they wake up.'],bed:['focus','Bedtime','Time for bed','They are asleep. You should be too.'],thirsty:['water','Thirsty','Time for some water',''],tired:['eye','Tired eyes','Rest your eyes','Look at something far away for 20 seconds.'],stretch:['stretch','Stiff','Time to stretch','Stand up and reach for the ceiling.'],worried:['stretch','Scrolling','Scrollu is here','Close it now and earn 2 sparks.'],angry:['pink','Angry','That’s enough scrolling','']};
const GO={water:['drop','I drank water'],look:['eye','Start 20 seconds'],stretch:['stretch','I stretched'],focus:['timer','Stop focus']};
const doIt=k=>k==='look'?(call('play',{what:'look'}),toast('Look far away. Your pets are counting.')):call('deed',{kind:k});
$('.acts').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='hush')return menu($('#menu').hidden);if(b.dataset.q!=null){menu(false);call('hush',{minutes:+b.dataset.q});return toast(+b.dataset.q?'Shh. Reminders are quiet.':'Reminders are back on.')}doIt(b.dataset.do)};
function menu(v){$('#menu').hidden=!v;$('#hush').setAttribute('aria-expanded',v)}
addEventListener('pointerdown',e=>{if(!e.target.closest('.tray'))menu(false)});addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let said='';const speak=(t)=>{$('#heroSay').hidden=false;if($('#heroSay').firstChild.textContent!==t)$('#heroSay').firstChild.textContent=t};
$('#stage').onclick=e=>{if(!live.p||live.p.home==='asleep')return;live.brief('love',2.4);const r=$('#stage').getBoundingClientRect();heartsAt($('#stage'),r.width*.5+58,r.height*.42,1.3);speak(pick(CAST[live.id].say.love.concat(CAST[live.id].say.happy)))};
const RING=[['water','Water',52],['eye','Eye breaks',38],['stretch','Stretches',24]];
$('#rings').innerHTML=RING.map(([c,,r])=>`<circle class="bg" cx="60" cy="60" r="${r}" stroke="var(--${c})"/><circle class="arc" cx="60" cy="60" r="${r}" stroke="var(--${c})" stroke-dasharray="${6.2832*r}" stroke-dashoffset="${6.2832*r}"/>`).join('');
const NAMES={water:['drop','Glass of water'],eye:['eye','Eye break'],stretch:['stretch','Stretch'],focus:['timer','Focus time'],escape:['phone','Stopped scrolling']};
function today(){const d=S.today,s=S.settings,h=new Date().getHours(),id=s.pets.includes(live.id)?live.id:s.pets[0];live.set(id,s.worn[id]||0,MOOD[S.reason]||S.reason);
 $('#hello').textContent=h<5?'Still awake?':h<12?'Good morning':h<18?'Good afternoon':'Good evening';$('#date').textContent=new Date().toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});
 let [c,pill,a,b]=FEEL[S.reason],m={tired:'look',stretch:'stretch'}[S.reason]||'water';
 if(S.reason==='happy'){const left=s.water_min-S.water_mins;b=`${CAST[id].name} is happy.${left>0?` Next water in about ${many(left,'minute')}.`:''}`}
 if(S.reason==='thirsty')b=`${many(S.water_mins,'minute')} since your last glass.`;if(S.reason==='angry')b=`${time(S.scroll_secs)} of scrolling. Close it and they calm down.`;
 if(S.focus_left){[c,pill,a,b,m]=['focus','Focus','Focus time',`${many(Math.ceil(S.focus_left/60),'minute')} left. The pets are keeping quiet.`,'focus']}else if(S.quiet&&S.reason==='happy')[c,pill,a,b]=['faint','Quiet','Quiet time','Reminders are off for now.'];
 $('#state').style.setProperty('--c',`var(--${c})`);$('#state').lastChild.textContent=pill;$('#head').textContent=a;$('#sub').textContent=b;put('#main',icon(GO[m][0])+GO[m][1]);$('#main').dataset.do=m;
 $$('.tray [data-do]').forEach(x=>x.hidden=x.dataset.do===m);$('#focus').title=`Focus for ${s.focus_min} minutes`;$('#hush').classList.toggle('on',S.quiet);$('#unhush').hidden=!S.quiet;
 const mood=id+S.reason;if(said!==mood){said=mood;const L=CAST[id].say[S.reason];if(L)speak(pick(L));else $('#heroSay').hidden=true}
 const goal=[s.water_goal,8,3];$$('#rings .arc').forEach((x,i)=>{const n=6.2832*RING[i][2];x.style.strokeDashoffset=n*(1-Math.min(1,d[RING[i][0]]/goal[i]));x.style.opacity=d[RING[i][0]]?1:0});
 put('#legend',RING.map(([k,n],i)=>`<li style="--c:var(--${k})"><i></i><b>${d[k]} <span>/ ${goal[i]}</span></b><small>${n}</small></li>`).join(''));
 let run=d.water>=s.water_goal?1:0;for(const q of S.history.slice().reverse()){if(q.water<s.water_goal)break;run++}
 put('#facts',[['screen','focus','Screen time',time(d.screen_secs)],['phone','eye','Scrolling',time(d.scroll_secs)],['flame','stretch','Water streak',many(run,'day')]].map(([i,c,n,v])=>`<div style="--c:var(--${c})">${icon(i)}<p><small>${n}</small><b>${v}</b></p></div>`).join(''));
 track();const n=PRIZES.find(p=>p.at>S.sparks),i=PRIZES.indexOf(n),from=i>0?PRIZES[i-1].at:0;
 $('#nextT').textContent=n?`Next: ${n.kind==='power'?'a new power':'new clothes'} for everyone`:'You have won everything';$('#nextN').textContent=n?`${many(n.at-S.sparks,'spark')} to go`:'';$('#nextB').style.width=(n?(S.sparks-from)/(n.at-from)*100:100)+'%'}
/* the day as a line, from waking up to midnight */
function track(){const t=new Date(),from=new Date(t),E=S.today.events||[];from.setHours(Math.min(S.settings.wake[0],t.getHours(),...E.map(e=>new Date(e[0]*1000).getHours())),0,0,0);const end=new Date(t);end.setHours(24,0,0,0);const x=q=>Math.max(0,Math.min(100,(q-from)/(end-from)*100)).toFixed(1),H=[];
 for(let h=from.getHours();h<24;h+=3)H.push(h);
 put('#track',`<u></u><em style="width:${x(t)}%"></em>`+H.map(h=>{const q=new Date(from);q.setHours(h);return`<span style="left:${x(q)}%">${q.toLocaleTimeString([],{hour:'numeric'})}</span>`}).join('')+(E.length?E.map(([s,k])=>`<b style="left:${x(s*1000)}%;--c:var(--${k})" title="${NAMES[k][1]}, ${new Date(s*1000).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}">${icon(NAMES[k][0])}</b>`).join(''):'<p>Your good habits show up here.</p>'));
 $('#dayN').textContent=E.length?`${many(E.length,'good habit')} so far`:''}

/* ---------- garden ---------- */
let G3=null,nightNow=null,nightBy=null;
const shown=()=>dayOn&&S.history.find(d=>d.date===dayOn)||S.today,dark=()=>{const h=new Date().getHours();return h<6||h>=19};
function setNight(v,jump){nightNow=v;$('#plot').classList.toggle('night',v);G3.setNight(v,jump);put('#gNight',icon(v?'sun':'moon'));$('#gNight').title=v?'Make it day':'Make it night';$('#gNight').setAttribute('aria-label',$('#gNight').title)}
function setTool(t){$$('[data-tool]').forEach(b=>{b.classList.toggle('on',b.dataset.tool===t);b.setAttribute('aria-pressed',b.dataset.tool===t)});G3.setTool(t)}
function garden(){const first=!G3;if(first){G3=Garden($('#plot'),{today:()=>true,toast,move:(k,p)=>save({garden:{...S.settings.garden,[k]:p}})});setTool('hand')}
 if(nightBy===null&&nightNow!==dark())setNight(dark(),first);const d=shown(),n=Object.keys(KINDS).reduce((a,k)=>a+(d[k]||0),0);G3.sync(S,d);
 $('#gWhen').textContent=n?`${many(n,'plant')} ${d===S.today?'today':'that day'}`:'Drink a glass to plant the first one';$('#gTidy').hidden=!Object.keys(S.settings.garden).length;
 put('#days',[S.today,...S.history.slice(-13).reverse()].map(q=>`<button data-d="${q.date}" aria-pressed="${q===d}">${q===S.today?'Today':noon(q.date).toLocaleDateString([],{weekday:'short',day:'numeric'})}</button>`).join(''));
 put('#kinds',Object.entries(KINDS).map(([k,q])=>`<div style="--c:var(--${k})">${icon(q.icon)}<p><b>${d[k]||0} ${q.name.toLowerCase()}${d[k]===1||k==='eye'||k==='focus'?'':'s'}</b><small>one per ${q.from}</small></p></div>`).join(''))}
$('#days').onclick=e=>{const b=e.target.closest('button');if(b){dayOn=b.dataset.d===S.today.date?'':b.dataset.d;garden()}};
$('.tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tool)setTool(b.dataset.tool);else if(b.id==='gNight'){nightBy=1;setNight(!nightNow)}else{save({garden:{}});G3.sync(S,{...shown(),date:''});garden();toast('Every flower is back in its place.')}};

/* ---------- week ---------- */
const MET={water:['water',d=>d.water,v=>Math.round(v*10)/10+''],eye:['eye',d=>d.eye,v=>Math.round(v*10)/10+''],screen:['focus',d=>d.screen_secs,time],scroll:['stretch',d=>d.scroll_secs,time]};
$('#seg').onclick=e=>{const b=e.target.closest('button');if(b){metric=b.dataset.m;week()}};
function week(){const [c,f,say]=MET[metric],D=S.history.concat(S.today).slice(-7),V=D.map(f),top=Math.max(...V,metric==='water'?S.settings.water_goal:metric==='eye'?6:3600),best=V.indexOf(Math.max(...V)),low=metric==='screen'||metric==='scroll',name=d=>d===S.today?'Today':noon(d.date).toLocaleDateString([],{weekday:'short'});
 $$('#seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===metric));
 put('#sums',[['Daily average',say(V.reduce((a,b)=>a+b,0)/V.length)],[low?'Highest day':'Best day',V[best]?`${say(V[best])} <small>${name(D[best])}</small>`:'None yet'],['Today',say(f(S.today))]].map(q=>`<p><small>${q[0]}</small><b>${q[1]}</b></p>`).join(''));
 put('#bars',D.map((d,i)=>`<div class="${d===S.today?'on':''}" style="--c:var(--${c})"><p>${say(V[i])}<i style="height:${(V[i]/top*82).toFixed(1)}%"></i></p>${name(d)}</div>`).join(''))}

/* ---------- pets ---------- */
$('#cast').innerHTML=IDS.map(id=>`<button data-id="${id}"><canvas aria-hidden="true"></canvas>${CAST[id].name}<small></small></button>`).join('');
$('#cast').onclick=e=>{const b=e.target.closest('button');if(b){who=b.dataset.id;pets()}};
$('#out').onchange=e=>{let L=S.settings.pets.filter(p=>p!==who);if(e.target.checked)L=IDS.filter(p=>L.includes(p)||p===who);if(!L.length){e.target.checked=true;return toast('Somebody has to stay.')}save({pets:L});pets()};
$('#wear').onclick=e=>{const b=e.target.closest('button');if(!b)return;const w={...S.settings.worn};if(+b.dataset.n)w[who]=+b.dataset.n;else delete w[who];save({worn:w});show()};
$('#pow').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!model.p.pw)power(model.p,+b.dataset.n,now);if(S.settings.pets.includes(who))call('play',{what:`power:${who}.${b.dataset.n}`})};
function pets(){const s=S.settings;$('#outN').textContent=`${s.pets.length} on your screen`;$$('#cast button').forEach(b=>{const id=b.dataset.id,o=s.pets.includes(id);b.setAttribute('aria-pressed',id===who);b.classList.toggle('off',!o);b.lastChild.textContent=o?'Out':'At home';photo(b.firstChild,id,s.worn[id]||0)});
 const q=CAST[who];$('#pn').textContent=q.name;$('#pi').textContent=q.is;$('#out').checked=s.pets.includes(who);model.set(who,s.worn[who]||0,'happy');
 const lock=at=>S.sparks>=at?'':`<small>${icon('lock')}${at} sparks</small>`;
 put('#wear',q.wear.map((n,i)=>{const at=i?WEAR_AT[i-1]:0;return`<button data-n="${i}" aria-pressed="${(s.worn[who]||0)===i}" ${S.sparks<at?'disabled':''}>${n}${lock(at)}</button>`}).join(''));
 put('#pow',q.power.map((n,i)=>`<button data-n="${i}" ${S.sparks<POWER_AT[i]?'disabled':''}>${n}${lock(POWER_AT[i])}</button>`).join(''))}

/* ---------- reminders, scrolling, settings ---------- */
const two=n=>String(n).padStart(2,'0');
$$('[data-n][data-o]').forEach(x=>x.onchange=()=>save({[x.dataset.n]:+x.value}));$$('[data-b]').forEach(x=>x.onchange=()=>save({[x.dataset.b]:x.checked}));
$$('[data-t]').forEach(x=>x.onchange=()=>{if(x.value)save({[x.dataset.t]:x.value.split(':').map(Number)});else forms()});
/* the pets on the taskbar grow and shrink while you slide */
let sizeT=0;const resize=n=>{n=Math.max(60,Math.min(200,n));$('#size').value=n;$('#sizeN').textContent=n+'%';S.settings.size=n;clearTimeout(sizeT);sizeT=setTimeout(()=>save({}),60)};
$('#size').oninput=e=>resize(+e.target.value);$('#less').onclick=()=>resize(S.settings.size-10);$('#more').onclick=()=>resize(S.settings.size+10);
$('#theme').onclick=e=>{const b=e.target.closest('button');if(b){setTheme(b.dataset.v);save({theme:b.dataset.v})}};
$('#sites').onclick=e=>{const b=e.target.closest('button');if(b)save({sites:S.settings.sites.filter(s=>s!==b.dataset.s)})};
$('#add').onsubmit=e=>{e.preventDefault();const v=$('#site').value.trim();$('#site').value='';if(v&&!S.settings.sites.includes(v.toLowerCase()))save({sites:[...S.settings.sites,v]})};
function forms(){const s=S.settings,d=S.today;$('#size').value=s.size;$('#sizeN').textContent=s.size+'%';$('#less').disabled=s.size<=60;$('#more').disabled=s.size>=200;$$('#theme button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===s.theme));
 $$('[data-n][data-o]').forEach(x=>{const v=s[x.dataset.n],L=[...new Set([...x.dataset.o.split(',').map(Number),v])].sort((a,b)=>a-b);put(x,L.map(n=>`<option value="${n}">${n} ${x.dataset.u}</option>`).join(''));if(document.activeElement!==x||+x.value!==v)x.value=v});
 $$('[data-b]').forEach(x=>x.checked=s[x.dataset.b]);$$('[data-t]').forEach(x=>{if(document.activeElement!==x)x.value=s[x.dataset.t].map(two).join(':')});
 $('#scToday').textContent=time(d.scroll_secs);$('#scWin').textContent=d.escape?`You closed it ${many(d.escape,'time')} today. Well done.`:'Close it when Scrollu turns up and earn 2 sparks.';
 const k=s.sites.join();if($('#sites').dataset.k!==k){$('#sites').dataset.k=k;$('#sites').replaceChildren(...s.sites.map(n=>{const b=document.createElement('button');b.dataset.s=n;b.textContent=n;b.insertAdjacentHTML('beforeend',icon('x'));b.setAttribute('aria-label','Stop counting '+n);return b}))}}

/* ---------- updates ---------- */
let up={now:'',ready:null},busy=false;
function news(u){if(u)up=u;$('[data-tab=settings]').classList.toggle('new',!!up.ready);$('#upT').textContent=up.ready?`Version ${up.ready} is ready`:`Version ${up.now}`;$('#upB').textContent=up.ready?'Update now':'Check for updates';$('#upB').classList.toggle('go',!!up.ready);if(!busy)$('#upS').textContent=up.ready?`You have ${up.now}. The app closes for a moment and opens again.`:''}
$('#upB').onclick=async()=>{if(busy)return;busy=true;$('#upB').disabled=true;let note='';
 try{if(up.ready){$('#upS').textContent='Downloading…';await T.core.invoke('install_update');note='Installing…'}else{$('#upS').textContent='Looking…';const u=await T.core.invoke('check_update');news(u);if(!u.ready)note='You have the newest version.'}}
 catch(e){console.warn(e);note=up.ready?'The update did not work. Please try again.':'Could not check. Are you online?'}
 busy=false;$('#upB').disabled=false;news();if(note)$('#upS').textContent=note};
on('update',u=>{const fresh=u.ready&&u.ready!==up.ready;news(u);if(fresh&&tab!=='settings')toast(`Version ${u.ready} is ready. See Settings.`)});on('progress',n=>{$('#upS').textContent=n<100?`Downloading… ${n}%`:'Installing…'});
call('update_info').then(u=>u&&news(u));

function show(){const s=S.settings,id=s.pets[0];if(themeNow!==s.theme)setTheme(s.theme);$('#sparks').textContent=S.sparks;$('#meName').textContent=CAST[id].name;photo($('#face'),id,s.worn[id]||0);({today,garden,week,pets,reminders:forms,scrolling:forms,settings:forms})[tab]()}
function loop(ms){setTimeout(()=>requestAnimationFrame(loop),document.hidden?500:['today','pets','garden'].includes(tab)?25:250);now=ms/1000;if(document.hidden)return;if(tab==='today')live.draw(now);if(tab==='pets')model.draw(now);if(tab==='garden'&&G3)G3.frame(now)}
const GOOD={water:'Glass logged. A sunflower grew.',eye:'Eyes rested. A hibiscus opened.',stretch:'Nice stretch. A tulip popped up.',focus:'Focus done. Lavender for you.',escape:'You closed it. Well done.',again:'Nice try. One glass at a time.',rest:'You’re well rested already.','focus-on':'Focus started. The pets will be quiet.','focus-off':'Focus stopped.'};
on('state',s=>{S=s;show()});on('cheer',c=>{S=c.state;show();const n=S.sparks-c.before;if(GOOD[c.kind])toast(GOOD[c.kind]+(n>0?` +${many(n,'spark')}`:''));if(['water','eye','stretch','focus','escape'].includes(c.kind)){if(tab==='today'){live.brief('party',2.2);const L=CAST[live.id].say[c.kind==='stretch'?'stretched':c.kind];if(L)speak(pick(L))}if(tab==='garden')G3.cheer()}});on('tab',open);
call('get_state').then(s=>{S=s;open(location.hash.slice(1));requestAnimationFrame(loop)});
/* for the test page */
window.ROOM={get S(){return S},get garden(){return G3},open,setNight};
}
