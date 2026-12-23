'use strict';
const MAC=/Mac/.test(navigator.platform);if(MAC)document.documentElement.dataset.os='mac';
/* Light, dark, or whatever the computer uses. Loaded first, so a dark window never flashes white. */
const winDark=matchMedia('(prefers-color-scheme: dark)');
const isDark=()=>document.documentElement.dataset.theme==='dark';
let themeNow='light';
function setTheme(t){themeNow=t;document.documentElement.dataset.theme=t==='dark'||t==='auto'&&winDark.matches?'dark':'light';try{localStorage.theme=t}catch(e){}}
winDark.addEventListener('change',()=>setTheme(themeNow));
try{setTheme(localStorage.theme||'light')}catch(e){setTheme('light')}
function setAccent(a){document.documentElement.dataset.accent=a;try{localStorage.accent=a}catch(e){}}
try{setAccent(localStorage.accent||'berry')}catch(e){setAccent('berry')}
