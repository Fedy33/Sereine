/* ---------- Versements ---------- */
function payments(){
  const {dpa,B}=refs(); const out=[];
  const EL=elig();
  if(EL.prime!==false)out.push({id:'p-prime',t:'Prime de naissance'+xN(),org:'Caf',d:add(dpa,-53),grace:10,kind:'caf'});
  const c=conge(); const startIJ=add(dpa,-c.pre*7); const nIJ=Math.ceil((c.pre+c.post)/2); const j=job();
  if(j==='sal'||j==='cho')for(let k=1;k<=nIJ;k++) out.push({id:'p-ij'+k,t:'Indemnités maternité',org:'Assurance maladie',d:add(startIJ,14*k+5),grace:10,kind:'cpam'});
  if(j==='ind'||j==='micro'){out.push({id:'p-afrm1',t:'Allocation de repos maternel · 1re moitié',org:'Assurance maladie',d:add(startIJ,14),grace:10,kind:'ind'});out.push({id:'p-afrm2',t:'Allocation de repos maternel · 2e moitié',org:'Assurance maladie',d:add(startIJ,56+14),grace:10,kind:'ind'})}
  {const j2=job2(); if(j2==='sal'||j2==='cho'||j2==='ind')out.push({id:'p-pat',t:'Indemnités du second parent (congé de paternité)',org:'Assurance maladie',d:add(B,7+28),grace:14,kind:'pat'});}
  if(S.csn&&j!=='sans')out.push({id:'p-csn',t:'Indemnités congé de naissance (si tu le prends)',org:j==='fp'?'Ton administration':j==='agri'?'MSA':'Assurance maladie',d:add(B,c.post*7+19),grace:14,kind:'csn'});
  if(EL.ab!==false)for(let k=0;k<3;k++){const d=new Date(B.getFullYear(),B.getMonth()+2+k,5);out.push({id:'p-ab'+k,t:'Allocation de base'+xN()+' · '+d.toLocaleDateString('fr-FR',{month:'long'}),org:'Caf',d,grace:7,kind:'caf'})}
  return out.sort((a,b)=>a.d-b.d);
}
/* Tour du 27/12 : un versement en retard passe avant les démarches sur l'accueil, même après « Je verrai plus tard » (une question à la fois, la prime d'abord) */
function lateAsk(){return payments().filter(p=>!S.received[p.id]&&diff(today,p.d)>p.grace&&!(S.asked[p.id]&&diff(today,parse(S.asked[p.id]))<3)).sort((a,b)=>(b.id==='p-prime')-(a.id==='p-prime')||a.d-b.d)}
function toAsk(){return payments().filter(p=>!S.received[p.id]&&p.d<=today&&!(S.asked[p.id]&&diff(today,parse(S.asked[p.id]))<3)&&!(S.rvLater&&S.rvLater[p.id]&&diff(today,parse(S.rvLater[p.id]))<7))}
function payState(p){
  if(S.received[p.id])return ['ok','Reçu'];
  const n=diff(today,p.d);
  /* « Je vérifierai plus tard » : 7 jours de répit, ensuite on peut dire « Pas encore » et réclamer (tour du 5/12) */
  if(S.asked[p.id]&&n>p.grace)return ['late','En retard'];
  if(S.rvLater&&S.rvLater[p.id]&&diff(today,parse(S.rvLater[p.id]))<7)return ['soon','Regarde ton compte'];
  if(n>p.grace)return S.asked[p.id]?['late','En retard']:['soon','Regarde ton compte'];
  if(S.asked[p.id])return ['soon','Pas encore reçu'];
  if(n>=0)return ['soon',"Devrait être arrivé"];
  if(n>=-14)return ['soon','Bientôt'];
  return ['idle','Vers le '+fmt(p.d)];
}
/* Tour du 26/12 : montant attendu, pour savoir quoi chercher sur le relevé */
function payAmt(p){
  const A=S.aides, rev=(A.rev===''||A.rev==='ns')?null:+A.rev, brut=A.brut===''?null:+A.brut;
  if(p.id==='p-prime')return eur(1093.08*S.nb);
  if(p.id.startsWith('p-ab')){if(rev!==null){const kids=A.kids===''?S.rank:+A.kids||0;return eur((rev<=plaf0('plein',kids+S.nb,A.sit!=='couple1')?198.16:99.09)*S.nb)}return eur(198.16*S.nb)+' ou '+eur(99.09*S.nb)+' selon tes revenus'}
  if(p.kind==='cpam'&&brut)return 'environ '+eur0(ijSal(brut)*14);
  if(p.kind==='ind')return "jusqu'à "+eur0(AFRM/2);
  return null;
}
function askCard(p){
  const n=diff(today,p.d);
  return `<div class="focus"><span class="label">Rappel · ${p.org}</span>
    <h3>${esc(p.t)} : c'est arrivé ?</h3>
    ${payAmt(p)?`<span class="amt">${payAmt(p)}</span>`:''}<span class="small muted">${n===0?"Prévu aujourd'hui":"Prévu le "+fmtL(p.d)}. Versé par : ${p.org}. Regarde ton compte bancaire.</span>
    <div class="btns"><button class="btn" type="button" id="ay-${p.id}" data-ans-yes="${p.id}">C'est arrivé</button><button class="btn ghost" type="button" id="an-${p.id}" data-ans-no="${p.id}">Pas encore</button></div>
    ${toAsk().length>1?`<button class="lnk" type="button" id="ans-all" data-ans-all="1" style="align-self:flex-start">Tout est arrivé (${toAsk().length} versements)</button>`:''}</div>`;
}

