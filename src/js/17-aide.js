/* ---------- Aide ---------- */
/* Tour du 26/12 : une réponse visible juste sous l'humeur choisie */
const MOODMSG={fatigue:"Merci de l'avoir dit. Repose-toi dès que tu peux : le reste peut attendre.",deborde:"Merci de l'avoir dit. La Caf peut t'aider à la maison, et la PMI peut venir chez toi, gratuitement.",triste:"Merci de l'avoir dit. Si ça dure plusieurs jours, parles-en à ta sage-femme, ton médecin ou la PMI."};
const MOODS=[['bien','Ça va','var(--m-ok)'],['fatigue','Fatiguée','var(--m-tired)'],['deborde','Débordée','var(--m-over)'],['triste','Triste','var(--m-sad)'],['bout','À bout','var(--m-out)']];
const PH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
const callRow=(t,num,tel,s)=>`<a class="call" href="tel:${tel}" aria-label="Appeler le ${num}, ${t}"><span class="body"><span class="title" style="font-weight:700">${t}</span><span class="num">${num}</span><span class="small muted">${s}</span></span><span class="callbtn" aria-hidden="true">${PH}</span></a>`;
/* Tour du 6/12 (3) : le numéro de sa maternité, noté une seule fois, gardé sur le téléphone */
let matEdit=false;
const telOk=v=>String(v||'').replace(/[^\d+]/g,'').replace(/^\+33/,'0').length>=10;
const telFmt=v=>{const d=String(v).replace(/[^\d+]/g,'').replace(/^\+33/,'0');return /^\d{10}$/.test(d)?d.replace(/(\d{2})(?=\d)/g,'$1\u00a0'):String(v).trim()};
function matHTML(){
  const M=S.mat||{};
  if(M.tel&&!matEdit)return `<section class="sect"><span class="label">Ma maternité</span><div class="list">${callRow(M.name?esc(M.name):'Ma maternité',esc(telFmt(M.tel)),esc(String(M.tel).replace(/[^\d+]/g,'')),'Pour une question pendant la grossesse ou le jour J')}</div>
      <button type="button" class="lnk" id="mat-edit" data-matedit="1" style="align-self:flex-start">Changer le numéro</button></section>`;
  return `<section class="sect"><span class="label">Ma maternité</span><form class="card" id="matForm" style="gap:12px">
      <p class="small muted" style="margin:0">Note son numéro une seule fois : il sera ici, prêt à appeler. Il est sur ton dossier de maternité ou sur son site.</p>
      <label class="field">Nom de ta maternité (facultatif)<input id="mat-name" autocomplete="off" placeholder="Ex. Maternité du CHU" value="${esc(M.name||'')}"></label>
      <label class="field">Son numéro de téléphone<input id="mat-tel" type="tel" autocomplete="off" placeholder="Ex. 05 56 79 56 79" value="${esc(M.tel||'')}"></label>
      <p class="small" id="mat-msg" role="alert" style="margin:0;color:var(--late);font-weight:700"></p>
      <div class="btns two"><button class="btn" type="submit">Enregistrer</button>${M.tel?'<button class="btn ghost" type="button" data-matcancel="1">Annuler</button>':''}</div></form></section>`;
}
function vAide(){
  const k=iso(today); const m=S.mood[k];
  const last=Object.keys(S.mood).sort().slice(-7).map(d=>S.mood[d]);
  const heavy=last.filter(x=>x==='triste'||x==='bout').length;
  return `<div class="panel">
    ${helpPre&&!isFull()?'<button type="button" class="lnk" id="help-back" data-helpback="1" style="align-self:flex-start">‹ Retour</button>':''}
    ${phero('--c-rose','care','Aide','Tu n\'es pas seule','Des personnes sont là pour t\'écouter et t\'aider.',null)}
    <section class="sect"><span class="label">Urgence</span><div class="list">
      ${callRow('Urgence médicale','15','15','ou 112 depuis un portable')}
      ${callRow('Prévention du suicide','3114','3114','24 h/24, 7 j/7, gratuit')}
      ${callRow('Violences conjugales','3919','3919','24 h/24, 7 j/7, gratuit et anonyme')}
    </div></section>
    ${matHTML()}
    <section class="sect"><span class="label">Une question sur tes droits</span><div class="list">
      ${callRow('Caf','3230','3230','Aides, prime, allocation de base')}
      ${callRow('Assurance maladie','36 46','3646','Congé maternité, indemnités, carte Vitale')}
      ${callRow('Allô Parents Bébé','0 800 00 34 56','0800003456','Gratuit · lun.–ven., 10\u00a0h–13\u00a0h et 14\u00a0h–18\u00a0h')}
    </div></section>
    <section class="sect"><span class="label">Et toi, comment ça va aujourd'hui ?</span>
      <div class="moods" role="group" aria-label="Mon humeur du jour">${MOODS.map(([id,l,c])=>`<button type="button" id="mood-${id}" data-mood="${id}" aria-pressed="${m===id}"><span class="dot" style="background:${c}"></span>${l}</button>`).join('')}</div>
      ${m==='bout'?`<div class="note bad" id="mood-note" tabindex="-1"><b>Tu n'as pas à tenir seule.</b><span>Si tu as des idées noires, appelle le 3114, jour et nuit, gratuit. En danger immédiat : le 15.</span><div class="btns"><a class="btn" id="mood-call" href="tel:3114">Appeler le 3114</a></div></div>`:MOODMSG[m]?`<div class="note" id="mood-note" tabindex="-1"><span>${MOODMSG[m]}</span></div>`:''}
      ${heavy>=2&&m!=='bout'?`<div class="note"><b>Plusieurs jours difficiles</b><span>Parles-en cette semaine à ta sage-femme, ton médecin ou la PMI. Après une naissance, c'est fréquent et ça se soigne.</span></div>`:''}
    </section>
    <section class="sect"><span class="label">Près de chez toi</span><div class="list">
      <div class="item"><div class="body"><span class="title">PMI de ton département</span><span class="small muted">Puéricultrices et sages-femmes gratuites, visites à la maison possibles. Le numéro est dans ton carnet de santé ou sur le site de ton département.</span></div></div>
      ${multi()?`<div class="item"><div class="body"><span class="title">Jumeaux et Plus</span><span class="small muted">Associations de parents de jumeaux et plus : entraide, prêt de matériel, conseils.</span><a class="small" href="https://www.jumeaux-et-plus.fr" target="_blank" rel="noopener">jumeaux-et-plus.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a></div></div>`:''}
      <div class="item"><div class="body"><span class="title">Maman Blues</span><span class="small muted">Association de soutien aux mères en difficulté après la naissance.</span><a class="small" href="https://www.maman-blues.fr" target="_blank" rel="noopener">maman-blues.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a></div></div>
    </div></section>
    ${isFull()?'<button type="button" class="lnk" id="aide-regl" data-go="reglages" style="align-self:flex-start">Mes rappels, mes mails et mes données <span aria-hidden="true">›</span></button>':vConfid()}
    <p class="small muted" style="margin:0">Sereine ne remplace pas un avis médical. Tes réponses restent sur ton téléphone.</p>
  </div>`;
}

let rvPay=null, rvSteps=null, autoG=[], rvPayOnly=false; /* rvPayOnly : au démarrage, seule la question des versements est posée (tour du 15/12) */
const stillOpen=s=>['csn','cmg','epn','tisf'].includes(s.id)||(s.id==='second'&&diff(today,refs().B)<183);
const pastSteps=()=>steps().filter(s=>!S.done[s.id]&&s.d<today).sort((a,b)=>a.d-b.d);
const pastPays=()=>payments().filter(p=>!S.received[p.id]&&p.d<=today);
/* Ce qui a déjà été présenté dans « Qu'as-tu déjà fait ? » n'est plus redemandé */
const seen=()=>S.rvSeen||(S.rvSeen={});
const newSteps=()=>pastSteps().filter(s=>!seen()[s.id]);
const rvStepsL=()=>rvPayOnly?[]:newSteps();
const newPays=()=>pastPays().filter(p=>!seen()[p.id]);
/* Au démarrage, on ne montre plus cet écran : l'accueil pose les questions une par une. Il reste ouvrable avec « Tout cocher d'un coup ». */
let rvOpen=false;
const needsReview=()=>(rvOpen||!S.reviewed)&&(rvStepsL().length>0||newPays().length>0);
const rvLink=()=>{const n=newSteps().length+newPays().length;return n>1?`<button type="button" class="lnk" id="rv-open" data-rvopen="1" style="align-self:flex-start">Tout cocher d'un coup (${n} dates déjà passées)</button>`:''};
/* Anciennes données : déjà passée par le questionnaire, on considère comme vu ce qui est passé aujourd'hui */
if(!S.rvSeen){S.rvSeen={};if(S.reviewed&&ready()){try{pastSteps().forEach(s=>{S.rvSeen[s.id]=1});pastPays().forEach(p=>{S.rvSeen[p.id]=1})}catch(_){}save()}}
let helpPre=false;
const isFull=()=>ready()&&!needsReview();
const rvSingle=()=>(rvStepsL().length>0)!==(newPays().length>0)&&!autoG.length;
/* Liste courte sous chaque question : 3 lignes, le reste se déplie */
const rvUl=L=>`<ul class="small" style="font-weight:400;margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px">${L.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const rvList=L=>L.length>4?rvUl(L.slice(0,3))+`<details class="more"><summary>${(L.length-3)===1?"Voir l'autre":"Voir les "+(L.length-3)+" autres"}</summary>${rvUl(L.slice(3))}</details>`:rvUl(L);
function vReview(){
  const ps=rvStepsL(), pp=newPays();
  return `<form class="panel" id="rvForm" style="padding-top:20px;padding-bottom:90px">
    <div class="sect"><span class="label">Avant de commencer</span><h1>Qu'as-tu déjà fait ?</h1>
      <p class="muted" style="margin:0">Certaines démarches avaient une date déjà passée. Réponds si tu veux, ou passe pour l'instant.</p></div>
    ${pp.length?`<div class="field" role="group" aria-labelledby="rvp-l"><span id="rvp-l">${pp.length>1?'Les '+pp.length+' versements prévus avant aujourd\'hui, tu les as reçus ?':'Ce versement prévu avant aujourd\'hui, tu l\'as reçu ?'}</span>
      ${rvList(payLines(pp).map(p=>p.grp?`${esc(p.t)} · ${p.L.length} versements <span class="muted">· ${p.org}, du ${fmt(p.L[0].d)} au ${fmt(p.L[p.L.length-1].d)}</span>`:`${esc(p.t)} <span class="muted">· ${p.org}, prévu le ${fmt(p.d)}</span>`))}
      <div class="choices" style="grid-template-columns:1fr 1fr"><button type="button" id="rvp-all" data-rvpay="all" aria-pressed="${rvPay==='all'}">Tout est arrivé</button><button type="button" id="rvp-one" data-rvpay="one" aria-pressed="${rvPay==='one'}">Pas encore</button></div></div>`:''}
    ${ps.length?`<div class="field" role="group" aria-labelledby="rvs-l"><span id="rvs-l">${ps.length>1?'Ces '+ps.length+' démarches, tu les as déjà faites ?':'Cette démarche, tu l\'as déjà faite ?'}</span>
      <div class="choices" style="grid-template-columns:1fr 1fr"><button type="button" id="rvs-all" data-rvsteps="all" aria-pressed="${rvSteps==='all'}">Oui, j'ai fait tout ça</button><button type="button" id="rvs-one" data-rvsteps="one" aria-pressed="${rvSteps==='one'}">Je coche une par une</button></div>
      ${rvSteps!=='one'?rvList(ps.map(s=>esc(s.t))):''}
      ${rvSteps==='all'?'<span class="hint">Tu pourras en remettre une à faire dans l\'onglet Démarches.</span>':''}</div>`:''}
    ${ps.length&&rvSteps==='one'?`<p class="small muted" style="margin:0">Coche celles que tu as faites. Les autres resteront dans ta liste.</p><div class="list">${ps.map(s=>`<div class="item"><input type="checkbox" class="check" id="rv-${s.id}" data-rv="${s.id}"><div class="body"><label class="title" for="rv-${s.id}">${esc(s.t)}</label><span class="small muted">${esc(s.org)}</span></div></div>`).join('')}</div>`:''}
    ${autoG.length?`<details class="more"><summary>Démarches de grossesse, déjà cochées pour toi (${autoG.length})</summary><p class="small muted" style="margin:0">Décoche celles que tu n'as pas faites : elles resteront dans ta liste.</p><div class="list">${autoG.map(id=>steps().find(s=>s.id===id)).filter(Boolean).map(s=>`<div class="item"><input type="checkbox" class="check" id="rvg-${s.id}" data-rvg="${s.id}" checked><div class="body"><label class="title" for="rvg-${s.id}">${esc(s.t)}</label><span class="small muted">${esc(s.org)}</span></div></div>`).join('')}</div></details>`:''}
    <div style="position:sticky;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:3;display:flex;flex-direction:column;gap:8px"><p class="small" id="rv-msg" aria-live="polite" style="margin:0;color:var(--late);font-weight:700;background:var(--bg);border-radius:8px"></p><button class="btn wide" type="submit" id="rv-submit" style="box-shadow:0 6px 18px color-mix(in srgb,#000 18%,transparent)">${rvSteps||rvPay?'C\'est bon':'Je verrai plus tard'}</button></div>
  </form>`;
}
/* Réglages : rappels, mails et données, sortis de la page Aide (tour du 5/12) */
function vReglages(){
  return `<div class="panel">
    <button type="button" class="lnk" id="regl-back" data-go="accueil" style="align-self:flex-start">‹ Accueil</button>
    ${phero('--c-sky','steps','Réglages','Mes réglages','Tes rappels, tes mails et tes données.',null)}
    ${vRappels()}
    ${vMails()}
    ${vConfid()}
  </div>`;
}
const VIEWS={rembourse:vRembourse,reglages:vReglages,bonsplans:vBonsPlans,suivi:vSuivi,accueil:vAccueil,demarches:vDemarches,garde:vGarde,argent:vArgent,aide:vAide,manger:vManger};
/* Tour du 27/12 (3) : photos choisies par le fondateur (Unsplash : Olivia Anne Snyder, Arabella Futcher), rangées avec l'app dans photos/. La photo ne s'affiche qu'une fois chargée. Triplés : fond beige, en attendant une photo choisie */
const PHOTOS={1:['photos/bebe-1.jpg'],2:['photos/jumeaux-couverture.jpg']};
let phKey=null;
/* En haut de l'accueil la photo est nette ; dès qu'on descend, le voile revient pour garder le texte lisible */
const phTop=()=>document.documentElement.classList.toggle('phtop',window.scrollY<90);phTop();window.addEventListener('scroll',phTop,{passive:true});
function setPhoto(n){if(phKey===n)return;phKey=n;const r=document.documentElement;
  const tries=PHOTOS[n];let i=0;
  const t=()=>{if(phKey!==n)return;if(i>=tries.length){r.classList.remove('photo');return}const u=tries[i++],im=new Image();im.onload=()=>{if(phKey!==n)return;if(!document.getElementById('bgph'))document.body.insertAdjacentHTML('afterbegin','<div id="bgph" aria-hidden="true"></div>');r.style.setProperty('--photo','url("'+new URL(u,document.baseURI).href+'")');r.classList.add('photo')};im.onerror=t;im.src=u};t()}
function render(){
  document.documentElement.classList.toggle('big',!!S.big);
  /* Photo de fond selon le nombre de bébés (Unsplash, libres de droits). Seulement sur le site : le prototype n'affiche pas les images externes. */
  if(ready()&&PHOTOS[S.nb||1])setPhoto(S.nb||1);else{document.documentElement.classList.remove('photo');phKey=null}
  tsSync();
  const a=document.activeElement; const inView=!!(a&&a!==document.body&&document.getElementById('view').contains(a)); const fid=inView&&a.id?a.id:null;
  const on=ready(); const rv=on&&needsReview(); const full=on&&!rv;
  document.getElementById('app').classList.toggle('onb',!full);
  document.body.classList.toggle('is-home',full&&tab==='accueil');
  document.getElementById('tabbar').hidden=!full;
  document.getElementById('openSettings').hidden=!full;
  if(full)helpPre=false;
  document.getElementById('openHelp').setAttribute('aria-current',(tab==='aide'&&full)||(helpPre&&!full)?'page':'false');
  const srT={reglages:'Mes réglages',aide:'Aide et numéros d\'urgence',suivi:'Mon suivi',rembourse:'Ce qui est remboursé',bonsplans:'Bons plans'};
  document.getElementById('view').innerHTML=helpPre&&!full?'<h1 class="sr">'+srT.aide+'</h1>'+vAide():!on?vOnboarding():rv?vReview():(tab!=='accueil'&&tab!=='aide'&&tab!=='suivi'&&tab!=='rembourse'&&tab!=='bonsplans'&&tab!=='reglages'?`<h1 class="sr">${(TABS.find(x=>x[0]===tab)||[])[1]||''}</h1>`:srT[tab]?`<h1 class="sr">${srT[tab]}</h1>`:'')+VIEWS[tab]();
  if(full)renderTabs();
  /* Tour du 27/12 : « Besoin d'aide ? » en bas de chaque écran, à portée du pouce (le bouton du haut reste) */
  if(full&&tab!=='aide')document.getElementById('view').insertAdjacentHTML('beforeend','<button type="button" class="btn ghost wide helpfoot" id="helpFoot" data-go="aide"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 4h3l1.5 4-2 1.2a10 10 0 0 0 5.8 5.8L16 13l4 1.5v3A2 2 0 0 1 18 19.5 15.5 15.5 0 0 1 4.5 6 2 2 0 0 1 6.5 4z"/></svg>Besoin d\'aide ? Numéros utiles</button>');
  /* Tour du 29/12 (choix du fondateur) : la bulle « Aide » revient en bas à droite, sous le pouce, sauf sur l'écran Aide. La page garde assez de place en bas pour qu'elle ne cache rien. */document.getElementById('fabHelp').hidden=!(full&&tab!=='aide');
  if(full&&tab==='garde'&&gView==='find')fillNear();
  if(fid||inView){const el=fid&&document.getElementById(fid);if(el)el.focus({preventScroll:true});else{const h=document.querySelector('#view h1,#view h2,#view h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
}
let toastT=null,toastUndo=null;
function toast(t,undo){const el=document.getElementById('toast');document.getElementById('toast-t').textContent=t;toastUndo=undo||null;document.getElementById('toast-undo').hidden=!undo;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true;toastUndo=null},undo?10000:6000)}
/* Le message reste tant qu'on le touche ou qu'on y est avec le clavier */
{const tEl=document.getElementById('toast');['focusin','mouseenter','touchstart'].forEach(ev=>tEl.addEventListener(ev,()=>clearTimeout(toastT),{passive:true}));['focusout','mouseleave'].forEach(ev=>tEl.addEventListener(ev,()=>{if(tEl.hidden)return;clearTimeout(toastT);toastT=setTimeout(()=>{tEl.hidden=true;toastUndo=null},4000)}))}
document.getElementById('toast-undo').addEventListener('click',()=>{const u=toastUndo;document.getElementById('toast').hidden=true;clearTimeout(toastT);toastUndo=null;if(u){u();say('Annulé')}});
/* Après « C'est fait » : on reste au même endroit de la liste (tour du 3/12) */
function stayNear(sel,id,i){if(id&&document.getElementById(id))return;const M=[...view.querySelectorAll(sel)];const n=M[Math.min(Math.max(i,0),M.length-1)];if(n)n.focus({preventScroll:true})}
/* Naissance notée : avec « Annuler » si on s'est trompée de jour */
function setBirth(v){const was=S.birth||'';S.birth=v;delete S.bornLater;bornOpen=false;bornOther=false;welcome={t:'Noté : '+(S.nb>=2?'nés':'né')+' le '+fmtL(parse(v))+'. Ton calendrier est à jour.',undo:()=>{S.birth=was;save();render()}};save();render();window.scrollTo(0,0);say(welcome.t)}
function say(t){const el=document.getElementById('sr-status');el.textContent='';setTimeout(()=>{el.textContent=t},50)}

