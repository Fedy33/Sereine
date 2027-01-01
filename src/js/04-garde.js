/* ---------- Garde ---------- */
const STATUSES=['À contacter','Dossier envoyé','Visite prévue',"Liste d'attente",'Acceptée','Refusée'];
const TYPES=['Crèche','Micro-crèche','Assistante maternelle','Garde à domicile','Autre'];
const activeGarde=()=>S.garde.filter(g=>g.status!=='Refusée'&&g.status!=='Acceptée');
let crOpen=false;
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='cr-det')crOpen=e.target.open},true);
let justPas=null;
let gAdding=false, gType='Crèche', gView='find', gSent=false, gJust=null;
const gSeg=()=>`<div class="choices seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Section"><button type="button" id="gv-find" data-gv="find" aria-pressed="${gView==='find'}">Trouver une garde</button><button type="button" id="gv-nounou" data-gv="nounou" aria-pressed="${gView==='nounou'}">Ma nounou</button></div>`;
const ckRow=(key,id,t,x)=>`<div class="item ${S[key][id]?'done':''}"><input type="checkbox" class="check" id="${key}-${id}" data-ck="${key}" data-ckid="${id}" ${S[key][id]?'checked':''}><div class="body"><label class="title" for="${key}-${id}">${t}</label>${x?`<span class="small muted">${x}</span>`:''}</div></div>`;
/* Aide de la Caf (CMG) depuis le 1er sept. 2025 : coût × (1 − revenus mensuels × taux d'effort ÷ 4,91 €), coût horaire retenu jusqu'à 8 €, revenus entre 814,02 € et 8 500 € par mois. Frais d'entretien minimum au 1er juin 2026 : 0,435 € par heure, au moins 2,65 € par jour. */
const TEFF=n=>n>=8?0.000206:n>=4?0.00031:n===3?0.000413:n===2?0.000516:0.000619;
function nnCalc(){
  const n=S.nounou, k=+n.k||S.nb, w=Math.min(52,+n.w||0), hm=(+n.h||0)*w/12;
  const sal=(+n.t||0)*hm*k, base=Math.min(+n.t||0,8)*hm*k;
  const ent=Math.max(2.65,0.435*(+n.h||0)/5)*5*w/12*k;
  const A=S.aides, revA=(A.rev===''||A.rev==='ns')?null:+A.rev;
  if(revA===null)return {sal,ent,cmg:null};
  const kids=(A.kids===''?S.rank:+A.kids||0)+S.nb;
  const revM=Math.min(8500,Math.max(814.02,revA/12));
  const part=Math.min(1,revM*TEFF(kids)/4.91);
  const cmg=base*(1-part); const reste=sal+ent-cmg;
  const credit=Math.min(0.5*Math.max(0,reste),1750*k/12);
  return {sal,ent,cmg,reste,credit};
}
function nnResteHTML(){
  const c=nnCalc();
  if(c.cmg===null)return `<label class="field">Combien ton foyer a gagné en 2025 ? (en €, sur l'année)<input type="number" inputmode="numeric" id="nr-rev" min="0" step="100" placeholder="Ex. 42000">
    <span class="hint">Sur ton avis d'impôt 2025 : la ligne « revenu net imposable ». En couple, additionne les deux.</span></label>
    <p class="small muted" style="margin:0">Salaire ≈ ${eur0(c.sal)} et frais d'entretien ≈ ${eur0(c.ent)} par mois. Indique tes revenus pour voir l'aide de la Caf.</p>`;
  return `<div class="heroA" style="padding:20px"><span class="label">Ce qu'elle te coûte vraiment</span>
      <span class="bigA">≈ ${eur0(c.reste)}<span style="font-size:18px"> par mois</span></span>
      <span class="small">Et ≈ ${eur0(c.reste-c.credit)} après le crédit d'impôt, remboursé l'année suivante.</span></div>
    <div class="list">
      <div class="item"><div class="body" style="flex-direction:row;justify-content:space-between"><span>Son salaire</span><b>${eur0(c.sal)}</b></div></div>
      <div class="item"><div class="body" style="flex-direction:row;justify-content:space-between"><span>Frais d'entretien</span><b>+ ${eur0(c.ent)}</b></div></div>
      <div class="item"><div class="body" style="flex-direction:row;justify-content:space-between"><span>Aide de la Caf</span><b>− ${eur0(c.cmg)}</b></div></div>
    </div>
    <p class="small muted" style="margin:0">Estimation avec les règles de la Caf depuis septembre 2025 : la Caf retient le prix de l'heure jusqu'à 8 €. Frais d'entretien au minimum légal, pour 5 jours par semaine. Repas et couches en plus si c'est elle qui les fournit. Vérifie avec le simulateur de monenfant.fr.</p>`;
}
const wdays=d=>{let c=0;const y=d.getFullYear(),m=d.getMonth();for(let i=1;i<=31;i++){const x=new Date(y,m,i);if(x.getMonth()!==m)break;const g=x.getDay();if(g&&g<6)c++}return c};
function nnMoisHTML(){
  const n=S.nounou, k=+n.k||S.nb, mk=iso(today).slice(0,7), H=S.nnH[mk]||{plus:'',abs:''};
  const mens=(+n.t||0)*(+n.h||0)*Math.min(52,+n.w||0)/12*k;
  const prevues=(+n.h||0)*wdays(today)/5;
  const plus=+H.plus||0, abs=+H.abs||0;
  const tot=mens+plus*(+n.t||0)*k-(prevues?mens*abs/prevues:0);
  return `<div class="grid2">
      <label class="field">Heures en plus<input type="number" inputmode="decimal" id="nh-plus" min="0" step="0.5" placeholder="0" value="${esc(H.plus)}"></label>
      <label class="field">Heures où elle était absente<input type="number" inputmode="decimal" id="nh-abs" min="0" step="0.5" placeholder="0" value="${esc(H.abs)}"></label>
    </div>
    <div><span class="label">Salaire net de ${today.toLocaleDateString('fr-FR',{month:'long'})} à déclarer</span><div class="result" id="nh-res">≈ ${eur(Math.max(0,tot))}</div></div>
    <p class="small muted" style="margin:0">Salaire habituel ${eur(mens)}${plus?`, + ${plus} h en plus`:''}${abs?`, − ${abs} h d'absence de sa part`:''}.${k>1?' Heures comptées pour chaque bébé.':''} Si c'est toi qui gardes bébé à la maison, le salaire reste dû. Au-delà de 45 h dans la semaine, les heures sont payées plus cher (au moins 10 % de plus).</p>`;
}
function nnCongesHTML(){
  const L=S.nnC.slice().sort((a,b)=>a.from<b.from?-1:1);
  const wk=L.reduce((t,c)=>t+Math.max(0,diff(parse(c.to),parse(c.from))+1),0)/7;
  const sans=Math.max(0,52-Math.min(52,+S.nounou.w||0));
  const next=L.find(c=>parse(c.to)>=today);
  return `${next&&diff(parse(next.from),today)<=30?`<div class="note"><b>${parse(next.from)<=today?'Elle est en congé':'Congé dans '+diff(parse(next.from),today)+' jours'}</b><span>Du ${fmtL(parse(next.from))} au ${fmtL(parse(next.to))}. Prévois une solution : famille, autre nounou du Relais Petite Enfance, ou tes propres congés.</span></div>`:''}
    ${L.length?`<div class="list">${L.map(c=>`<div class="item"><div class="body"><span class="title">Du ${fmt(parse(c.from))} au ${fmt(parse(c.to))}</span><span class="small muted">${Math.round((diff(parse(c.to),parse(c.from))+1)/7*10)/10} semaine(s)</span></div><button class="lnk" type="button" id="cd-${c.id}" data-cdel="${c.id}" aria-label="Retirer ce congé">Retirer</button></div>`).join('')}</div>`:''}
    <div class="grid2">
      <label class="field">Du<input type="date" id="nc-from"></label>
      <label class="field">Au<input type="date" id="nc-to"></label>
    </div>
    <button class="btn ghost sm" type="button" id="nc-add" data-cadd="1" style="align-self:flex-start">Ajouter ce congé</button>
    <p class="small muted" style="margin:0">${Math.round(wk*10)/10} semaine(s) notée(s). Ton contrat prévoit ${sans} semaine(s) sans accueil par an (52 − ${Math.min(52,+S.nounou.w||0)} semaines d'accueil).</p>`;
}
function vNounou(){
  const n=S.nounou; const nk=+n.k||S.nb; const monthly=n.t*n.h*Math.min(52,n.w)/12*nk; const N=S.nn;
  const mk=iso(today).slice(0,7); const prev=new Date(today.getFullYear(),today.getMonth()-1,1); const pk=iso(prev).slice(0,7);
  const mName=d=>d.toLocaleDateString('fr-FR',{month:'long'});
  const started=N.start&&parse(N.start)<=today;
  const Q=[['h',"Ses horaires, et si elle peut dépasser un peu"],['cg',"Ses semaines de congés, et qui la remplace"],['mal',"Ce qui se passe si bébé est malade"],['rep',"Qui fournit les repas, le lait et les couches"],['sort',"Les sorties : parc, relais, promenades"],['dodo',"Où bébé fait la sieste"],['news',"Comment elle te donne des nouvelles dans la journée"]].concat(multi()?[['jum',"Si elle a déjà gardé des jumeaux"]]:[]);
  const B=[['agr',"Vérifier son agrément",multi()?"Demande son attestation d'agrément et vérifie qu'elle couvre "+S.nb+" bébés du même âge.":"Demande-lui son attestation d'agrément, délivrée par la PMI de ton département."],['ctr',"Signer un contrat écrit","En 2 exemplaires. Le Relais Petite Enfance donne des modèles gratuits et relit avec toi."],['cg',"Écrire comment sont payés ses congés","C'est la première source de désaccords : mets-le noir sur blanc dans le contrat."],['cmgn',"Demander l'aide pour la garde à la Caf","Elle réduit beaucoup ce qui reste à payer et ouvre ton compte Pajemploi."]];
  return `<div class="panel">
    ${phero('--c-sky','garde','Garde',N.name?esc(N.name.split(' ')[0])+', ta nounou':'Ma nounou','Son salaire, les questions à lui poser, le contrat et la déclaration chaque mois.',null)}
    ${gSeg()}
    <form class="card" id="nnForm" onsubmit="return false">
      <span class="label">Ses informations</span>
      <label class="field">Son prénom et nom<input id="nn-name" autocomplete="off" placeholder="Ex. Sophie Martin" value="${esc(N.name||'')}"></label>
      <div class="grid2">
        <label class="field">Son téléphone<input id="nn-tel" type="tel" autocomplete="off" placeholder="06 12 34 56 78" value="${esc(N.tel||'')}"></label>
        <label class="field">Début de la garde<input id="nn-start" type="date" value="${esc(N.start||'')}"></label>
      </div>
      <span class="hint">Ces informations restent sur ton téléphone.</span>
    </form>
    ${started?`<section class="sect"><span class="label">Chaque mois</span><div class="list">
      ${ckRow('pjm',pk,"Salaire de "+mName(prev)+" déclaré sur Pajemploi","À faire au début du mois suivant. Une déclaration en retard retarde l'aide de la Caf.")}
      ${ckRow('pjm',mk,"Salaire de "+mName(today)+" déclaré sur Pajemploi","Au début du mois prochain.")}
    </div><a class="small" href="https://www.pajemploi.urssaf.fr" target="_blank" rel="noopener">Aller sur pajemploi.urssaf.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a></section>`:''}
    <section class="sect"><span class="label">Estimer son salaire</span>
      <form class="card" id="nForm" onsubmit="return false">
        <div class="grid2">
          <label class="field">Heures par semaine<input type="number" id="n-h" min="1" max="60" step="1" value="${n.h}"></label>
          <label class="field">Semaines par an<input type="number" id="n-w" min="1" max="52" step="1" value="${n.w}"></label>
        </div>
        <div class="grid2">
          <label class="field">Prix de l'heure, net (€)<input type="number" id="n-t" min="0" step="0.05" value="${n.t}"></label>
          <label class="field">Enfants gardés<input type="number" id="n-k" min="1" max="4" step="1" value="${nk}"></label>
        </div>
        <div><span class="label">Salaire net par mois</span><div class="result" id="n-res">${monthly.toLocaleString('fr-FR',{style:'currency',currency:'EUR'})}</div>
        <p class="small muted" style="margin:4px 0 0">Prix de l'heure × heures × semaines ÷ 12, pour chaque enfant gardé.${multi()?' Pour des jumeaux, chaque bébé a en général son propre tarif : demande-lui si elle fait un prix.':''} Sans les frais de repas et d'entretien, et avant l'aide de la Caf qui réduit ce coût.</p>
        <p class="small" style="margin:8px 0 0" id="n-cap" aria-live="polite">${capMsg(n.t)}</p></div>
      </form></section>
    <section class="sect"><span class="label">Reste à payer</span><div class="sect" id="nr-res">${nnResteHTML()}</div></section>
    ${started?`<section class="sect"><span class="label">Les heures de ce mois</span><form class="card" id="nhForm" onsubmit="return false">${nnMoisHTML()}</form></section>`:''}
    <section class="sect"><span class="label">Ses congés</span><div class="card" id="ncBox">${nnCongesHTML()}</div></section>
    <section class="sect"><span class="label">Questions à lui poser au premier rendez-vous</span><div class="list">${Q.map(([id,t])=>ckRow('nnQ',id,t,'')).join('')}</div></section>
    <section class="sect"><span class="label">Avant de signer</span><div class="list">${B.map(([id,t,x])=>`<div class="item ${S.nounouCheck[id]?'done':''}"><input type="checkbox" class="check" id="nc-${id}" data-nc="${id}" ${S.nounouCheck[id]?'checked':''}><div class="body"><label class="title" for="nc-${id}">${t}</label><span class="small muted">${x}</span></div></div>`).join('')}</div></section>
    <p class="small muted" style="margin:0">Une question sur le contrat ou le salaire ? Le Relais Petite Enfance de ta ville répond gratuitement.</p>
  </div>`;
}
const relanceDue=()=>S.garde.filter(g=>g.relance&&g.status!=='À contacter'&&g.status!=='Refusée'&&g.status!=='Acceptée'&&parse(g.relance)<=today);

