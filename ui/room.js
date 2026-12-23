'use strict';
/* The one normal window: Today, Garden, Pets and Settings. */
{
const T=window.__TAURI__,call=(c,a)=>T.core.invoke(c,a).catch(e=>console.warn(c,e)),on=(n,f)=>T.event.listen(n,e=>f(e.payload));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let S=null,tab='',who='toffee',now=0,drawn='';
const time=s=>s<3600?`${Math.floor(s/60)} min`:`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`,many=(n,w,p=w+'s')=>`${n} ${n===1?w:p}`;
/* change a few settings and send them all; Rust checks them */
const save=o=>{S.settings={...S.settings,...o};call('settings',{new:S.settings})};

/* ---------- tabs ---------- */
function open(t){tab=['today','garden','pets','settings'].includes(t)?t:'today';$$('[data-page]').forEach(s=>s.hidden=s.dataset.page!==tab);$$('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));$('main').scrollTop=0;drawn='';if(S)show()}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.tab)};
$('nav').onkeydown=e=>{const L=$$('[data-tab]'),i=L.indexOf(document.activeElement),d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const b=L[(i+d+L.length)%L.length];b.focus();open(b.dataset.tab)}};

/* ---------- a pet on a canvas ---------- */
const MOOD={away:'asleep',bed:'asleep',stretch:'happy'};
function stand(c){const s=scene(),v={c,s,p:null,yaw:0,want:0,id:'',set(id,fit,mood){if(v.id!==id){if(v.p)s.remove(v.p.g);v.p=make(s,id);v.p.fit=fit;v.id=id;v.p.set(mood)}else if(v.p.fit!==fit||v.p.mood!==mood&&!v.p.pw){v.p.fit=fit;v.p.set(mood)}v.p.home=mood;c.style.setProperty('--sky',CAST[id].sky)},
 draw(t){if(!v.p||!c.clientWidth)return;v.yaw+=(v.want-v.yaw)*.15;v.p.g.rotation.y=v.yaw+Math.sin(t*.6)*.12;pose(v.p,still?.4:t,false);paint(c,s,29,11,[13,18,34])}};
 c.onpointermove=e=>{const r=c.getBoundingClientRect();v.want=((e.clientX-r.left)/r.width-.5)*(e.buttons?6.2:1.6)};c.onpointerleave=()=>v.want=0;return v}
const live=stand($('#live')),model=stand($('#model'));

/* ---------- today ---------- */
const HEAD={happy:['All good','Everyone is happy.'],away:['Nap time','Move the mouse and they wake up.'],bed:['Time for bed','They are asleep. You should be too.'],thirsty:['Time for some water','',['I drank water','water']],tired:['Rest your eyes','Look at something far away for 20 seconds.',['Start 20 seconds','look']],stretch:['Time to stretch','Stand up and reach for the ceiling.',['I stretched','stretch']],worried:['Scrollu is here','Close it now and earn 2 sparks.'],angry:['They are angry!','']};
const doIt=k=>k==='look'?call('play',{what:'look'}):call('deed',{kind:k});
$('.hero').onclick=e=>{const b=e.target.closest('button');if(b)doIt(b.id==='main'?b.dataset.k:b.dataset.do)};
function today(){const d=S.today,s=S.settings,h=HEAD[S.reason],id=s.pets.includes(live.id)?live.id:s.pets[0];live.set(id,s.worn[id]||0,MOOD[S.reason]||S.reason);
 let [a,b,m]=h;if(S.reason==='thirsty')b=`${many(S.water_mins,'minute')} since your last glass.`;if(S.reason==='angry')b=`${time(S.scroll_secs)} of scrolling. Close it and they calm down.`;if(S.focus_left){a='Focus time';b=`${many(Math.ceil(S.focus_left/60),'minute')} left. The pets are keeping quiet.`;m=['Stop focus','focus']}else if(S.quiet&&S.reason==='happy'){a='Quiet time';b='Reminders are off for now.'}
 $('#head').textContent=a;$('#sub').textContent=b;$('#main').hidden=!m;if(m){$('#main').textContent=m[0];$('#main').dataset.k=m[1]}
 $$('.row [data-do]').forEach(b=>b.hidden=!!m&&m[1]===b.dataset.do);$('#focus').textContent=`Focus ${s.focus_min} min`;
 $('#tiles').innerHTML=[[`${d.water}/${s.water_goal}`,'Water'],[d.eye,'Eye breaks'],[d.stretch,'Stretches'],[time(d.screen_secs),'Screen time'],[time(d.scroll_secs),'Scrolling']].map(t=>`<div><b>${t[0]}</b><span>${t[1]}</span></div>`).join('');
 const n=PRIZES.find(p=>p.at>S.sparks),i=PRIZES.indexOf(n),from=i>0?PRIZES[i-1].at:0;
 $('#nextT').textContent=n?`Next: ${n.kind==='power'?'a new power':'new clothes'} for everyone`:'You have won everything';$('#nextN').textContent=n?`${many(n.at-S.sparks,'spark')} to go`:'';$('#nextB').style.width=(n?(S.sparks-from)/(n.at-from)*100:100)+'%'}

/* ---------- garden ---------- */
function plot(c,d,wide){const s=scene(),w=wide?46:23,g=meadow(s,7,w),n=Math.min(d.water,10),m=Math.min(d.eye,10),k=n+m,mix=[...Array(k).keys()].sort((a,b)=>a*.618%1-b*.618%1);
 /* mix sorts the flowers so both kinds spread over the whole bed */
 for(let i=0;i<k;i++){const hib=i>=n,f=flower(s,hib,i),slot=mix.indexOf(i);f.position.set((slot+.5)/k*(w-5)-(w-5)/2,0,slot%2?-3.8:1);f.scale.setScalar((wide?.72:.6)+i%3*.06);f.rotation.y=(i%3-1)*.3}
 paint(c,s,wide?22:24,wide?6.5:6,[6,17,34])}
const words=d=>`${many(d.water,'sunflower')}, ${d.eye===1?'1 hibiscus':d.eye+' hibiscus'}`;
function garden(){const k=JSON.stringify([S.today.date,S.today.water,S.today.eye,S.history.length,innerWidth]);if(k===drawn)return;drawn=k;
 plot($('#now'),S.today,true);$('#nowC').textContent='Today: '+(S.today.water+S.today.eye?words(S.today):'nothing planted yet. Drink a glass to start.');$('#now').setAttribute('aria-label',$('#nowC').textContent);
 const L=S.history.slice(-6).reverse();$('#week').innerHTML=L.map(d=>`<figure class="card plot"><canvas aria-hidden="true"></canvas><figcaption>${new Date(d.date+'T12:00').toLocaleDateString('en',{weekday:'short',day:'numeric',month:'short'})}<br><span class="soft">${words(d)}</span></figcaption></figure>`).join('');$$('#week canvas').forEach((c,i)=>plot(c,L[i],false))}

/* ---------- pets ---------- */
$('#cast').innerHTML=IDS.map(id=>`<button data-id="${id}"><canvas aria-hidden="true"></canvas>${CAST[id].name}</button>`).join('');
$('#cast').onclick=e=>{const b=e.target.closest('button');if(b){who=b.dataset.id;pets()}};
$('#out').onchange=e=>{let L=S.settings.pets.filter(p=>p!==who);if(e.target.checked)L=IDS.filter(p=>L.includes(p)||p===who);if(!L.length){e.target.checked=true;return}save({pets:L});pets()};
$('#wear').onclick=e=>{const b=e.target.closest('button');if(!b)return;const w={...S.settings.worn};if(+b.dataset.i)w[who]=+b.dataset.i;else delete w[who];save({worn:w});pets()};
$('#pow').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!model.p.pw)power(model.p,+b.dataset.i,now);if(S.settings.pets.includes(who))call('play',{what:`power:${who}.${b.dataset.i}`})};
function pets(){const s=S.settings;$$('#cast button').forEach(b=>{const id=b.dataset.id,k=id+(s.worn[id]||0);b.setAttribute('aria-pressed',id===who);b.classList.toggle('off',!s.pets.includes(id));const c=b.firstChild;if(c.dataset.k!==k&&c.clientWidth){c.dataset.k=k;const sc=scene(),p=make(sc,id);p.fit=s.worn[id]||0;p.set('happy');p.seed=0;pose(p,0,false);paint(c,sc,30,11,[13,18,34])}});
 const q=CAST[who];$('#pn').textContent=q.name;$('#pi').textContent=q.is;$('#out').checked=s.pets.includes(who);model.set(who,s.worn[who]||0,'happy');
 const lock=(n,at)=>S.sparks>=at?'':`<small>${at} sparks</small>`;
 $('#wear').innerHTML=q.wear.map((n,i)=>{const at=i?WEAR_AT[i-1]:0;return `<button data-i="${i}" aria-pressed="${(s.worn[who]||0)===i}" ${S.sparks<at?'disabled':''}>${n}${lock(n,at)}</button>`}).join('');
 $('#pow').innerHTML=q.power.map((n,i)=>`<button data-i="${i}" ${S.sparks<POWER_AT[i]?'disabled':''}>${n}${lock(n,POWER_AT[i])}</button>`).join('')}

/* ---------- settings ---------- */
const two=n=>String(n).padStart(2,'0');
$$('[data-n]').forEach(x=>x.onchange=()=>save({[x.dataset.n]:+x.value}));$$('[data-b]').forEach(x=>x.onchange=()=>save({[x.dataset.b]:x.checked}));
$$('[data-t]').forEach(x=>x.onchange=()=>{if(x.value)save({[x.dataset.t]:x.value.split(':').map(Number)});else setts()});
/* the pets on the taskbar grow and shrink while you slide */
let sizeT=0;const resize=n=>{n=Math.max(60,Math.min(200,n));$('#size').value=n;$('#sizeN').textContent=n+'%';S.settings.size=n;clearTimeout(sizeT);sizeT=setTimeout(()=>save({}),60)};
$('#size').oninput=e=>resize(+e.target.value);$('#less').onclick=()=>resize(S.settings.size-10);$('#more').onclick=()=>resize(S.settings.size+10);
$('#theme').onclick=e=>{const b=e.target.closest('button');if(b){setTheme(b.dataset.v);save({theme:b.dataset.v})}};
$('#sites').onclick=e=>{const b=e.target.closest('button');if(b)save({sites:S.settings.sites.filter(s=>s!==b.dataset.s)})};
$('#add').onsubmit=e=>{e.preventDefault();const v=$('#site').value.trim();$('#site').value='';if(v&&!S.settings.sites.includes(v.toLowerCase()))save({sites:[...S.settings.sites,v]})};
function setts(){const s=S.settings;$('#size').value=s.size;$('#sizeN').textContent=s.size+'%';$('#less').disabled=s.size<=60;$('#more').disabled=s.size>=200;$$('#theme button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===s.theme));$$('[data-n]').forEach(x=>{const v=s[x.dataset.n],L=[...new Set([...x.dataset.o.split(',').map(Number),v])].sort((a,b)=>a-b).join();if(x.dataset.l!==L){x.dataset.l=L;x.innerHTML=L.split(',').map(n=>`<option value="${n}">${n} ${x.dataset.u}</option>`).join('')}if(document.activeElement!==x||+x.value!==v)x.value=v});
 $$('[data-b]').forEach(x=>x.checked=s[x.dataset.b]);$$('[data-t]').forEach(x=>{if(document.activeElement!==x)x.value=s[x.dataset.t].map(two).join(':')});
 const k=s.sites.join();if($('#sites').dataset.k!==k){$('#sites').dataset.k=k;$('#sites').replaceChildren(...s.sites.map(n=>{const b=document.createElement('button');b.dataset.s=n;b.textContent=n+' ×';b.setAttribute('aria-label','Stop counting '+n);return b}))}}

function show(){if(themeNow!==S.settings.theme)setTheme(S.settings.theme);$('#sparks').textContent=S.sparks;({today,garden,pets,settings:setts})[tab]()}
let last=0;function loop(ms){setTimeout(()=>requestAnimationFrame(loop),document.hidden?500:tab==='today'||tab==='pets'?25:200);last=ms;now=ms/1000;if(tab==='today')live.draw(now);if(tab==='pets')model.draw(now)}
on('state',s=>{S=s;show()});on('cheer',c=>{S=c.state;show();if(tab==='today'&&live.p&&!live.p.pw&&['water','eye','stretch','focus','escape'].includes(c.kind)){const p=live.p;p.set('party');setTimeout(()=>p.set(p.home),2200)}});on('tab',open);
addEventListener('resize',()=>{if(S&&tab==='garden')garden()});
call('get_state').then(s=>{S=s;open(location.hash.slice(1));requestAnimationFrame(loop)});
}
