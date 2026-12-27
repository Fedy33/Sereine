/* ---------- Mes dates ---------- */
const sheet=document.getElementById('settings');
const opener=document.getElementById('openSettings');
function openSettings(){document.getElementById('f-nb').value=String(S.nb);document.getElementById('f-rank').value=String(S.rank);document.getElementById('f-dpa').value=S.dpa;document.getElementById('f-birth').value=S.birth||'';document.getElementById('f-job').innerHTML=jobOpts(jobK());document.getElementById('f-job2').innerHTML=jobOpts2(job2K());document.getElementById('f-sa-l').hidden=!!S.birth;document.getElementById('f-m-g').hidden=!!S.birth;fnbSync();fmSync(0);document.getElementById('f-sa').value=S.birth?'':String(saNow());document.getElementById('f-sa').dataset.was=document.getElementById('f-sa').value;delete document.getElementById('f-sa').dataset.auto;document.getElementById('f-sa-h').textContent='';document.getElementById('resetMsg').textContent='';document.getElementById('f-more').open=false;setBornLayout(!!S.birth);if(sheet.hidden){try{history.pushState({sheet:1},'',location.href)}catch(_){}}sheet.hidden=false;document.getElementById('app').inert=true;document.getElementById('tabbar').inert=true;document.getElementById('settingsTitle').focus()}
/* Bébé né : sa date de naissance passe en premier, la date prévue va dans « Plus de précisions » (tour du 3/12) */
function setBornLayout(born){const a=document.getElementById('f-dpa-l'),b=document.getElementById('f-birth-l');if((sheet.dataset.born==='1')!==born){const pa=a.parentNode,na=a.nextSibling;b.parentNode.insertBefore(a,b);pa.insertBefore(b,na);sheet.dataset.born=born?'1':''}
  document.getElementById('f-birth-t').textContent=born?'Date de naissance de ton bébé':'Ton bébé est déjà né ? Sa date de naissance';document.getElementById('f-dpa-t').textContent=born?'Date prévue d\'accouchement (au départ)':'Date prévue d\'accouchement'}
function closeSettings(fromPop){if(sheet.hidden)return;sheet.hidden=true;if(fromPop!==true&&history.state&&history.state.sheet){pendingBack=true;try{history.back()}catch(_){pendingBack=false}setTimeout(endBack,500)}document.getElementById('app').inert=false;document.getElementById('tabbar').inert=false;resetArmed=false;document.getElementById('resetAll').textContent='Tout effacer';if(!opener.hidden)opener.focus()}
opener.addEventListener('click',openSettings);
const tsSync=()=>document.querySelectorAll('#settingsForm [data-tsize]').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.tsize==='1')===!!S.big)));
/* Tour du 27/12 (3) : « Mes dates » comme au premier lancement (bébés et mois en une touche) */
function fnbSync(){const v=document.getElementById('f-nb').value;document.querySelectorAll('#settingsForm [data-fnb]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.fnb===v)))}
function fmSync(m){document.querySelectorAll('#settingsForm [data-fm]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.fm===m)))}
document.getElementById('settingsForm').addEventListener('click',e=>{const n=e.target.closest('[data-fnb]');if(n){document.getElementById('f-nb').value=n.dataset.fnb;fnbSync();say(n.textContent);return}
  const m=e.target.closest('[data-fm]');if(m){const mo=+m.dataset.fm,d=add(today,Math.round((9-mo)*30.44+15)),fd=document.getElementById('f-dpa');fd.value=iso(d);fd.dispatchEvent(new Event('input'));fmSync(mo);const h=document.getElementById('f-sa-h');if(h)h.textContent='Ta date prévue devient environ le '+fmtY(d)+'.';say('Date prévue : environ le '+fmtY(d));return}});
document.getElementById('settingsForm').addEventListener('click',e=>{const b=e.target.closest('[data-tsize]');if(!b)return;S.big=b.dataset.tsize==='1';save();document.documentElement.classList.toggle('big',S.big);tsSync();say(S.big?'Texte plus grand':'Texte normal')});

/* Nouvelle date prévue : les semaines se recalculent toutes seules */
document.getElementById('f-dpa').addEventListener('input',e=>{if(e.isTrusted)fmSync(0);const v=e.target.value,f=document.getElementById('f-sa');if(!v||document.getElementById('f-birth').value)return;const w=String(Math.max(0,Math.floor(diff(today,add(parse(v),-287))/7)));f.value=w;f.dataset.auto=w;const h=document.getElementById('f-sa-h');if(h)h.textContent=''});
/* Tour du 6/12 (3) : taper les semaines met la date prévue à jour (terme à 41 semaines, santé.fr) */
document.getElementById('f-sa').addEventListener('input',e=>{fmSync(0);const w=parseInt(e.target.value,10),fd=document.getElementById('f-dpa'),h=document.getElementById('f-sa-h');if(document.getElementById('f-birth').value)return;if(w>=3&&w<=42){const d=add(today,(41-w)*7);fd.value=iso(d);if(h)h.textContent='Ta date prévue devient le '+fmtY(d)+'.'}else if(h)h.textContent=''});
document.getElementById('fabHelp').addEventListener('click',()=>go('aide'));
document.getElementById('openHelp').addEventListener('click',()=>{if(isFull()){go('aide');return}
  /* Pendant le démarrage : l'Aide s'ouvre par-dessus, « ‹ Retour » ramène au même écran */
  if(!ready())keepOnb(); helpPre=true; render(); window.scrollTo(0,0); const h=document.querySelector('#view h2'); if(h){h.tabIndex=-1;h.focus({preventScroll:true})} say('Aide')});
document.getElementById('closeSettings').addEventListener('click',closeSettings);
document.getElementById('openReglages').addEventListener('click',()=>{closeSettings();go('reglages')});
document.getElementById('openPrivacy').addEventListener('click',()=>{closeSettings();go('reglages');const d=document.getElementById('confidentialite');if(d){d.open=true;d.scrollIntoView({block:'start'});const sm=d.querySelector('summary');if(sm)sm.focus({preventScroll:true})}});
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSettings()});
document.getElementById('settingsForm').addEventListener('submit',e=>{e.preventDefault();
  const before=JSON.stringify([S.dpa,S.birth||'',S.nb,S.rank,S.saRef||null,S.job||'',S.job2||'']);
  S.job=document.getElementById('f-job').value; S.job2=document.getElementById('f-job2').value;
  S.nb=+document.getElementById('f-nb').value;S.rank=+document.getElementById('f-rank').value;
  const fsa=document.getElementById('f-sa'), sv2=parseInt(fsa.value,10);
  if(fsa.value===''||(fsa.dataset.auto!==undefined&&fsa.value===fsa.dataset.auto))delete S.saRef; else if(fsa.value!==fsa.dataset.was&&sv2>=3&&sv2<=42)S.saRef={w:sv2,on:iso(today)};
  S.dpa=document.getElementById('f-dpa').value;S.birth=document.getElementById('f-birth').value;
  /* On ne repose « Qu'as-tu déjà fait ? » que si les dates ont vraiment changé */
  /* Plus d'écran « Qu'as-tu déjà fait ? » après une correction : les dates passées restent dans Démarches (tour du 1/12) */
  save();closeSettings();render()});
let resetArmed=false;
document.getElementById('resetAll').addEventListener('click',e=>{
  if(!resetArmed){resetArmed=true;e.target.textContent="Oui, tout effacer";document.getElementById('resetMsg').textContent='Toutes tes données seront supprimées.';return}
  S=defaults();save();onb={nb:1,dpa:'',birth:'',rank:0,born:false,job:''};closeSettings();render()});
document.addEventListener('keydown',e=>{if(e.key==='Tab'){const sb=document.getElementById('scanbox');const box=!sheet.hidden?document.getElementById('settingsForm'):sb&&!sb.hidden?sb.querySelector('.inner'):null;
    if(box){const f=[...box.querySelectorAll('button,input,select,textarea,summary,a[href]')].filter(x=>!x.disabled&&x.tabIndex>=0&&x.getClientRects().length);if(f.length){const a=f[0],z=f[f.length-1];if(e.shiftKey&&(document.activeElement===a||!box.contains(document.activeElement))){e.preventDefault();z.focus()}else if(!e.shiftKey&&(document.activeElement===z||!box.contains(document.activeElement))){e.preventDefault();a.focus()}}}}
  if(e.key==='Escape'){closeSettings();scanStop()}if(e.key==='Enter'&&e.target.id==='bc-code'){e.preventDefault();bcLookup(e.target.value)}const pt=e.target.closest&&e.target.closest('[data-pt]');if(pt&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pt.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});

render();
notifyDue();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')notifyDue()});
