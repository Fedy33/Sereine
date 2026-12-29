/* ---------- Onglets ---------- */
const sv=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICONS={
  home:sv('<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>'),
  steps:sv('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="m8.5 9 1.5 1.5L13 7.5M8.5 15h7"/>'),
  garde:sv('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5"/>'),
  money:sv('<path d="M4 7.5h13.5a2.5 2.5 0 0 1 2.5 2.5v7.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 7.5 15 4.5v3"/><circle cx="16" cy="13.75" r="1.25"/>'),
  plate:sv('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'),
  care:sv('<path d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6z"/>'),
  gift:sv('<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3.5 9h17M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>')
};
const TABS=[['accueil','Accueil','home'],['demarches','Démarches','steps'],['garde','Garde','garde'],['argent','Argent','money'],['manger','Manger ?','plate']];
let tab=(location.hash||'').slice(1); if(tab==='soutien')tab='aide'; if(!TABS.some(t=>t[0]===tab)&&tab!=='aide'&&tab!=='suivi'&&tab!=='rembourse'&&tab!=='bonsplans'&&tab!=='reglages')tab='accueil';
let stepFilter='todo', stepMore=false;

function renderTabs(){
  const lateSteps=steps().filter(s=>stepState(s)[0]==='late').length;
  const dueSteps=steps().filter(s=>!S.done[s.id]&&!waitBirth(s)&&diff(s.d,today)<=0).length;
  const latePay=payments().filter(p=>payState(p)[0]==='late').length;
  const badges={accueil:toAsk().length,demarches:dueSteps,argent:latePay,garde:relanceDue().length};
  const soft={accueil:1,garde:1,demarches:lateSteps?0:1};
  document.getElementById('tabs').innerHTML=TABS.map(([id,lab,ic])=>
    `<button type="button" id="tab-${id}" data-tab="${id}" ${tab===id?'aria-current="page"':''}><span class="ic">${ICONS[ic]}${badges[id]?`<span class="pip${soft[id]?' soft':''}"></span>`:''}</span><span class="tlab">${lab}</span>${id==='manger'?'<span class="sr"> : ce que je peux manger ou utiliser enceinte</span>':''}${badges[id]?`<span class="sr"> (${badges[id]} à voir)</span>`:''}</button>`).join('');
}
/* Tour du 26/12 (2) : le geste Retour du téléphone revient à l'écran d'avant au lieu de quitter l'app */
const SUBT=['aide','suivi','rembourse','bonsplans','reglages'];
function go(t){if(pendingBack){afterBack=()=>go(t);return}scanStop();gJust=null;welcome=null;bornOpen=false;bornOther=false;{const te=document.getElementById('toast');if(te&&!te.hidden){te.hidden=true;clearTimeout(toastT);toastUndo=null}}{const prev=tab,st=history.state||{};tab=t;try{if(SUBT.includes(t)&&!SUBT.includes(prev))history.pushState({sub:1,from:prev},'','#'+t);else if(SUBT.includes(t))history.replaceState(st,'','#'+t);else if(st.sub&&st.from===t)history.back();else history.replaceState(null,'','#'+t)}catch(_){location.hash=t}}render();window.scrollTo(0,0);/* Le focus va au titre de l'écran : la lecture vocale commence par le contenu (tour du 4/12) */const hd=document.querySelector('#view h1,#view h2');if(hd){hd.tabIndex=-1;hd.focus({preventScroll:true})}else{const tb=document.getElementById('tab-'+t);if(tb)tb.focus({preventScroll:true})}say(t==='aide'?'Aide':t==='reglages'?'Mes réglages':t==='suivi'?'Mon suivi':t==='rembourse'?'Ce qui est remboursé':t==='bonsplans'?'Bons plans':(TABS.find(x=>x[0]===t)||[])[1]||'')}
document.getElementById('tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b)go(b.dataset.tab)});
window.addEventListener('hashchange',()=>{let h=location.hash.slice(1);if(h==='soutien')h='aide';if((TABS.some(t=>t[0]===h)||h==='aide'||h==='suivi'||h==='rembourse'||h==='bonsplans'||h==='reglages')&&h!==tab){tab=h;welcome=null;render();window.scrollTo(0,0)}});
let pendingBack=false,afterBack=null;
const endBack=()=>{if(!pendingBack)return;pendingBack=false;const f=afterBack;afterBack=null;if(f)f()};
window.addEventListener('popstate',()=>{if(pendingBack){setTimeout(endBack,0);return}if(typeof sheet!=='undefined'&&!sheet.hidden&&!(history.state&&history.state.sheet))closeSettings(true)});

