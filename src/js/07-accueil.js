/* ---------- Accueil ---------- */
/* Tour du 18/12 : carte « Bébé né ? » ouverte à la demande ; message d'accueil posé dans la page (il ne cache plus la première question) */
let bornOpen=false, bornOther=false, welcome=null;
function ring(pct,big,lab){
  const r=52, C=2*Math.PI*r;
  return `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="bgc" cx="60" cy="60" r="${r}"/><circle class="fg" cx="60" cy="60" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-pct/100)).toFixed(1)}"/><text x="60" y="64">${big}</text><text class="rl" x="60" y="82">${lab}</text></svg>`;
}
function vAccueil(){
  const {dpa,start,born,B}=refs();
  let pill, sub, big, pct, rN, rL, cgl='', earlyBorn=false;
  if(!born){
    const days=Math.max(0,diff(today,start)); const sa=Math.floor(days/7);
    const mois=Math.min(9,Math.max(1,Math.ceil(Math.max(1,days-14)/30.44)));
    /* Tour du 18/12 : « Bébé déjà né ? » dès le 8e mois (dès 32 semaines pour des jumeaux ou plus) */
    earlyBorn=multi()?sa>=32:mois>=8;
    const left=Math.max(0,diff(dpa,today));
    pill=(S.nb===2?'Jumeaux · ':S.nb>=3?'Triplés · ':'')+mois+'e mois · '+sa+' semaine'+(sa>1?'s':'');
    sub='Naissance prévue le '+fmtL(dpa);
    if(job()!=='sans'){const cd=add(dpa,-conge().pre*7), cf=add(dpa,conge().post*7-1), nd=diff(cd,today);
      const dm=d=>d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
      cgl=nd>14?'Congé maternité du '+dm(cd)+' au '+dm(cf):nd>0?'Ton congé maternité commence le '+fmtL(cd):nd===0?"Ton congé maternité commence aujourd'hui":'En congé maternité jusqu\'au '+fmtL(cf)+' (à adapter selon la naissance)';}
    big=left>0?'Encore '+left+' jour'+(left>1?'s':''):'C\'est le moment';
    pct=Math.min(100,days/Math.max(1,diff(dpa,start))*100); rN=sa; rL='SEMAINES';
    pill=(S.nb===2?'Jumeaux · ':S.nb>=3?'Triplés · ':'')+mois+'e mois';
  } else {
    const d=Math.max(0,diff(today,B)); const w=Math.floor(d/7);
    pill=(S.nb>=2?'Tes bébés ont ':'Bébé a ')+(w?w+' semaine'+(w>1?'s':''):d+' jour'+(d>1?'s':''));
    const e=add(B,conge().post*7-1);
    sub=(S.nb>=2?'Nés':'Né·e')+' le '+fmtL(B)+' · '+(e<today?'congé maternité terminé le '+fmtL(e):'fin du congé le '+fmtL(e));
    big=pill; pill=S.nb>=2?'Tes bébés':'Ton bébé';
    pct=Math.min(100,d/365*100); rN=w||d; rL=w?'SEMAINES':'JOURS';
  }
  const todo=steps().filter(s=>!S.done[s.id]&&!waitBirth(s)).sort((a,b)=>(stepState(b)[0]==='late')-(stepState(a)[0]==='late')||a.d-b.d);
  const first=todo[0];
  const focus=first?(()=>{const [c,l]=stepState(first);
    /* Date passée : on demande d'abord si c'est déjà fait, sans affoler */
    if(first.d<today&&!S.pasEncore[first.id])return `<section class="sect">
    <div class="focus"><span class="label">${first.d<=today?"Aujourd'hui, une seule chose":"Ta prochaine démarche"}</span><h3>${esc(first.t)}</h3>
      <div class="meta"><span class="st ${c}">${l}</span><span>· ${esc(first.org)}</span></div>
      <details class="more"><summary>Comment faire<span class="sr"> : ${esc(first.t)}</span></summary><div class="detail"><span>${esc(first.x)}</span>${first.l?`<a href="${first.l[1]}" target="_blank" rel="noopener">Aller sur ${first.l[0]} <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>`:''}</div></details>
      ${(L=>L?tplBox('f-'+first.id,L[0],null,L[1],first.t):'')(stepLetter(first))}
      <div class="btns"><button class="btn" type="button" id="done-${first.id}" data-done="${first.id}" style="flex:1" aria-label="C'est fait : ${esc(first.t)}">C'est fait</button><button class="btn ghost" type="button" data-pasencore="${first.id}" style="flex:1" aria-label="Pas encore : ${esc(first.t)}">Pas encore</button></div></div></section>`;
    return `<section class="sect">
    <div class="focus"><span class="label">${first.d<=today?"Aujourd'hui, une seule chose":"Ta prochaine démarche"}</span><h3>${esc(first.t)}</h3>
      <div class="meta"><span class="st ${c}">${l}</span>${c!=='idle'&&first.d>today?`<span>· ${fmt(first.d)}</span>`:''}<span>· ${esc(first.org)}</span></div>
      ${justPas===first.id?`<p class="pasok" role="status">D'accord, on la garde. Voici comment faire :</p>`:''}<details class="more"${justPas===first.id?' open':''}><summary>Comment faire<span class="sr"> : ${esc(first.t)}</span></summary><div class="detail"><span>${esc(first.x)}</span>${first.l?`<a href="${first.l[1]}" target="_blank" rel="noopener">Aller sur ${first.l[0]} <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>`:''}</div></details>
      ${(L=>L?tplBox('f-'+first.id,L[0],null,L[1],first.t):'')(stepLetter(first))}
      <button class="btn wide" type="button" id="done-${first.id}" data-done="${first.id}">C'est fait</button></div></section>`})()
    :`<section class="sect"><div class="focus"><h3>Tout est fait. Bravo.</h3><p class="muted" style="margin:0">Repose-toi, l'app te préviendra s'il y a du nouveau.</p></div></section>`;
  /* Tour du 18/12 : la naissance en un geste (Aujourd'hui, Hier, Une autre date), et « Pas encore, j'attends » met la question en pause 2 jours */
  const bornLater=S.bornLater&&diff(today,parse(S.bornLater))<2;
  const showBorn=!born&&(bornOpen||(diff(today,dpa)>3&&!bornLater));
  const bornAsk=showBorn?`<section class="sect"><form class="focus" id="bornForm"><h3>${S.nb>=2?'Tes bébés sont nés ?':'Ton bébé est né ?'}</h3>
      <p class="muted" style="margin:0">Touche le jour de la naissance : ton calendrier se met à jour.</p>
      <div class="choices" style="grid-template-columns:repeat(2,minmax(0,1fr))" role="group" aria-label="Jour de la naissance"><button type="button" id="bf-today" data-bornday="0">Aujourd'hui</button><button type="button" id="bf-yest" data-bornday="1">Hier</button><button type="button" id="bf-other" data-bornother="1" aria-pressed="${bornOther}" style="grid-column:1/-1;min-height:52px">Une autre date</button></div>
      ${bornOther?`<label class="field">Date de naissance<input type="date" id="bf-date" max="${iso(today)}" value=""></label>
      <button class="btn wide" type="submit">Enregistrer cette date</button>`:''}
      <button class="btn ghost wide" type="button" id="bf-wait" data-bornwait="1">Pas encore, j'attends</button></form></section>`:'';
  /* Statut de travail demandé dès l'accueil, en une touche (tour du 5/12) */
  /* Tour du 20/12 : une seule demande à la fois sur l'accueil (la question du travail attend que les autres soient réglées) */
  const jobCard=!jobK()&&!S.jobAsk&&!welcome&&!showBorn&&!toAsk().length?`<section class="sect"><div class="focus" id="job-card"><span class="label">Une seule question</span><h3>Tu travailles comment ?</h3>
      <span class="small muted">Tes congés, tes aides et tes démarches en dépendent. Une touche suffit.</span>
      <div class="chips">${JOBS_SHORT.filter(([v])=>jobMore||JOB_MAIN.includes(v)).map(([v,l])=>v?`<button type="button" id="hj-${v}" data-setjob="${v}">${l}</button>`:`<button type="button" id="hj-ns" data-jobskip="1">${l}</button>`).join('')}${jobMore?'':'<button type="button" id="hj-more" data-jobmore="1" aria-expanded="false">Autre…</button>'}</div></div></section>`:'';
  const asks=toAsk(); const ask1=asks[0]||(!showBorn?lateAsk()[0]:null);
  const askBlock=ask1?`<section class="sect">${askCard(ask1)}</section>`:'';
  /* La phrase du haut : combien de choses à faire aujourd'hui */
  const od=todo.filter(s=>diff(s.d,today)<=0).length;
  const nowN=od+asks.length;
  const hello=!first&&!asks.length?'Bonjour. Tout est fait.'
    :nowN===0?'Bonjour. Rien ne presse aujourd\'hui. Voici ta prochaine étape.'
    :nowN>3?'Bonjour. On avance une chose à la fois.'
    :'Bonjour. Aujourd\'hui, tu as <b>'+nowN+' chose'+(nowN>1?'s':'')+'</b> à faire.';
  /* Les 4 cases : l'essentiel de chaque onglet */
  const lateSteps=todo.filter(s=>stepState(s)[0]==='late').length;
  const P=payments(); const latePay=P.filter(p=>payState(p)[0]==='late').length;
  const pend=P.filter(p=>!S.received[p.id]&&p.d<=today).length; const nextP=P.find(p=>!S.received[p.id]&&p.d>today);
  const rel=relanceDue().length; const act=activeGarde().length; const acc=S.garde.some(g=>g.status==='Acceptée');
  const nc=S.nnC.find(c=>parse(c.to)>=today&&diff(parse(c.from),today)<=21);
  const pl=(n,w)=>n+' '+w+(n>1?'s':'');
  const fmtS=d=>d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
  const V={demarches:!todo.length?'✓':od?String(od):fmtS(first.d),argent:latePay?String(latePay):pend?String(pend):nextP?fmtS(nextP.d):'—',garde:act?String(act):'',manger:'',bonsplans:''};
  const VA={garde:'Chercher ›',manger:'Chercher ›',bonsplans:'Voir ›'};
  const T=[
    ['demarches','steps','Démarches',!todo.length?'Tout est fait':(od?od+' à faire maintenant. ':'')+'Prochaine : '+first.t,lateSteps?'late':od?'soon':''],
    ['argent','money','Argent',latePay?pl(latePay,'versement')+' en retard':pend?(pend>1?pend+' versements à vérifier':"1 versement : c'est arrivé ?"):nextP?'Prochain : vers le '+fmt(nextP.d):'Aucun versement prévu',latePay?'late':pend?'soon':''],
    ['garde','garde','Garde',nc?'Nounou en congé le '+fmt(parse(nc.from)):rel?pl(rel,'relance')+' à faire':acc?'Une place est obtenue':act===0?'Aucune garde suivie':act+' garde'+(act>1?'s':'')+' suivie'+(act>1?'s':''),nc||rel?'soon':''],
    ['manger','plate','Manger ?','Manger, beauté : oui ou non ?',''],
    ['bonsplans','gift','Bons plans','Échantillons, coffrets et bons de réduction gratuits','']
  ];
  const TBG={demarches:'--surface',argent:'--surface',garde:'--surface',manger:'--surface',bonsplans:'--accent-soft'};
  const TX={demarches:!todo.length?'Tout est fait':od?'À faire maintenant':'Prochaine : '+first.t,argent:latePay?(latePay>1?'Versements en retard':'Versement en retard'):pend?"C'est arrivé\u00a0?":nextP?'Prochain versement':'Aucun versement prévu',garde:nc?'Nounou en congé le '+fmt(parse(nc.from)):rel?pl(rel,'relance')+' à faire':acc?'Une place est obtenue':act>1?'Gardes suivies':act?'Garde suivie':'Trouve une crèche près de chez toi',manger:'Je peux manger ça\u00a0?',bonsplans:'Échantillons gratuits'};
  const tiles=`<section class="sect" aria-label="Tout ton dossier"><div class="tiles big">${T.map(([g,ic,t,x,dot])=>`<button type="button" class="tile" id="tile-${g}" data-go="${g}"${g==='garde'&&!V.garde?' data-empty="1"':''} style="background:var(${TBG[g]})"><span class="ic">${ICONS[ic]}</span><b>${t}</b><span class="tx">${dot?`<i class="${dot}" aria-hidden="true"></i>`:''}${esc(TX[g])}</span><span class="tv${V[g]?'':' tva'}" aria-hidden="true">${esc(V[g]||VA[g]||'')}</span><span class="sr">${esc(x)}</span></button>`).join('')}</div></section>`;
  const endMat=add(B,conge().post*7);
  const csnCard=(!S.csnHide&&!S.done.csn&&today>=add(endMat,-60)&&diff(today,B)<270)?`<button type="button" class="newrow" id="csn-see" data-go="demarches"><span class="tagn">Nouveau</span><span class="wt"><b>Congé de naissance : 1 ou 2 mois en plus</b><span>À demander à ton employeur 1 mois avant</span></span><span class="chev muted" aria-hidden="true">›</span></button>`:'';
  return `<div class="panel">
    <section class="sect" style="gap:8px" aria-label="${born?'Ton bébé':'Ta grossesse'}">
      <div class="heroH">${ring(pct,rN,rL)}<div class="txt"><span class="label">${pill}</span><h1>${big}</h1>${born?`<span class="muted small">${sub}</span>`:`<span class="sr">${sub}</span>${cgl?`<span class="muted small">${cgl}</span>`:''}`}${!born?'<button type="button" class="lnk" id="suivi-open" data-go="suivi" style="align-self:flex-start;padding:0">Voir mon suivi ›</button>':''}${earlyBorn&&!showBorn?`<button type="button" class="lnk" id="born-open" data-bornopen="1" style="align-self:flex-start;padding:0">${S.nb>=2?'Bébés déjà nés ?':'Bébé déjà né ?'} ›</button>`:''}</div></div>
    </section>
    ${bornAsk}${askBlock}${first?(ask1?focus.replace(/<span class="label">[^<]*<\/span>/,'<span class="label">Ensuite</span>'):focus):''}
    ${welcome&&!ask1?`<section class="sect"><div class="note" role="status" id="welcome-note"><span>${esc(welcome.t)}</span><div class="btns"><button class="lnk" type="button" id="welcome-undo" data-welcomeundo="1">${esc(welcome.undoL||'Annuler')}</button><button class="lnk" type="button" id="welcome-ok" data-welcomeok="1">D'accord</button></div></div></section>`:''}${jobCard}
    ${tiles}${csnCard}<button type="button" class="newrow" id="remb-see" data-go="rembourse"><span class="wt"><b>Ce qui est remboursé</b><span>Sage-femme, échographies, préparation, après la naissance</span></span><span class="chev muted" aria-hidden="true">›</span></button>${bigBtn('h-big')}</div>`;
}

