/* ---------- Événements ---------- */
const view=document.getElementById('view');
view.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.step){const id=t.dataset.step,on=t.checked,i=[...view.querySelectorAll('[data-step]')].indexOf(t);S.done[id]=on;save();render();stayNear('[data-step]',t.id,i);if(on)toast('Noté : c\'est fait.',()=>{S.done[id]=false;save();render()});else say('Remis à faire')}
  else if(t.dataset.nc){S.nounouCheck[t.dataset.nc]=t.checked;save();render()}
  else if(t.dataset.ck){S[t.dataset.ck][t.dataset.ckid]=t.checked;save();render()}
  else if(t.id==='nn-start'){S.nn.start=t.value;save();render()}
  else if(t.dataset.nf){S.notif[t.dataset.nf]=t.checked;save();render()}
  else if(t.dataset.gstat){const g=S.garde.find(x=>x.id===t.dataset.gstat);if(t.value==='Dossier envoyé'&&g.status!==t.value)g.relance=iso(add(today,14));g.status=t.value;save();render()}
  else if(t.id==='o-dpa'){onb.dpa=t.value;onb.pastOk=false}
  else if(t.id==='bc-photo'){bcFromPhoto(t.files&&t.files[0]);t.value=''}
  else if(t.id==='a-sit'){S.aides.sit=t.value;save();updAides();toAides()}
  else if(t.id==='a-rev'){toAides()}
  else if(t.id==='a-job2'){S.job2=t.value;save();render();const x=document.getElementById('a-job2');if(x)x.focus({preventScroll:true});say('Enregistré')}
  else if(t.id==='a-job'||t.id==='o-job'){if(t.id==='a-job'){S.job=t.value;save();render();const x=document.getElementById('a-job');if(x)x.focus({preventScroll:true});say('Situation enregistrée')}else onb.job=t.value}
});
view.addEventListener('input',e=>{
  if(e.target.dataset.me){const k=e.target.dataset.me;S.me[k]=e.target.value;save();document.querySelectorAll('[data-me="'+k+'"]').forEach(x=>{if(x!==e.target)x.value=e.target.value});refreshTpl();return}
  if(e.target.dataset.raw!==undefined&&e.target.tagName==='TEXTAREA'){e.target.dataset.edited='1';return}
  if(['n-h','n-w','n-t','n-k'].includes(e.target.id)){
    const h=+document.getElementById('n-h').value||0,w=+document.getElementById('n-w').value||0,t=+document.getElementById('n-t').value||0,k=+document.getElementById('n-k').value||1;
    S.nounou={h,w,t,k};save();
    {const r=document.getElementById('nr-res');if(r&&!document.getElementById('nr-rev'))r.innerHTML=nnResteHTML()}
    document.getElementById('n-res').textContent=(t*h*Math.min(52,w)/12*k).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
    const cap=document.getElementById('n-cap'); if(cap)cap.textContent=capMsg(t);
  }
  if(e.target.id==='nr-rev'&&e.target.value!==''){S.aides.rev=e.target.value;save();clearTimeout(aT);aT=setTimeout(()=>{const r=document.getElementById('nr-res');if(r){r.innerHTML=nnResteHTML()}},900)}
  if(e.target.id==='cr-rev'||e.target.id==='cr-h'||e.target.id==='cr-w'){
    if(e.target.id==='cr-rev')S.aides.rev=e.target.value;
    else{S.creche=Object.assign({h:40,w:45},S.creche||{});S.creche[e.target.id.slice(3)]=e.target.value}
    save();const r=document.getElementById('cr-res');if(r)r.innerHTML=crResHTML();clearTimeout(aT);aT=setTimeout(()=>{const c=crCalc();if(c)say('Environ '+eur0(c.mois)+' par mois')},900);return}
  if(e.target.id==='nh-plus'||e.target.id==='nh-abs'){const mk=iso(today).slice(0,7);S.nnH[mk]=S.nnH[mk]||{plus:'',abs:''};S.nnH[mk][e.target.id.slice(3)]=e.target.value;save();
    const f=document.getElementById('nhForm');const r=document.getElementById('nh-res');const tmp=document.createElement('div');tmp.innerHTML=nnMoisHTML();r.textContent=tmp.querySelector('#nh-res').textContent;f.lastElementChild.textContent=tmp.lastElementChild.textContent}
  if(e.target.id==='st-q'){stepQ=e.target.value;const r=document.getElementById('st-list');if(r)r.innerHTML=stepListHTML();clearTimeout(aT);aT=setTimeout(()=>{const c=document.querySelector('#st-list > p, #st-list h3');if(c&&nrm(stepQ).length>=2)say(c.textContent)},700);return}
  if(e.target.id==='food-q'){foodQ=e.target.value;const r=document.getElementById('food-res');if(r)r.innerHTML=foodResHTML()}
  if(e.target.id==='nn-name'||e.target.id==='nn-tel'){S.nn[e.target.id.slice(3)]=e.target.value;save()}
  if(e.target.id==='cp'){S.cp=e.target.value.replace(/\D/g,'').slice(0,5);save();{const h=document.getElementById('mef-hint');if(h)h.textContent='Le site officiel de la Caf. Les nounous agréées y indiquent elles-mêmes leurs places libres. '+(/^\d{5}$/.test(S.cp)?'Tape '+S.cp+' dans la recherche.':'Tape ton code postal dans la recherche.')}nearMore=false;nearType='all';nearSel=-1;const n=document.getElementById('near-links');if(n)n.innerHTML=nearLinks();fillNear()}
  const AK={'a-rev':'rev','a-kids':'kids','a-brut':'brut','a-brut2':'brut2'}[e.target.id];
  if(AK){S.aides[AK]=e.target.value;save();updAides()}
});
view.addEventListener('click',e=>{
  const pt=e.target.closest('[data-pt]'); if(pt){nearSel=+pt.dataset.pt;const m=document.getElementById('near-map');if(m){m.innerHTML=nearMapHTML();const q=m.querySelector('[data-pt="'+nearSel+'"]');if(q)q.focus({preventScroll:true})}return}
  const b=e.target.closest('button'); if(!b)return;
  if(b.dataset.opensettings){openSettings()}
  else if(b.dataset.go){if(b.id==='tile-argent')argView='versements';const addG=b.id==='tile-garde'&&b.dataset.empty;/* Tour du 15/12 (2) : « Chercher » ouvre la recherche par code postal */if(addG){gView='find';gAdding=false}go(b.dataset.go);if(addG){const i=document.getElementById('cp');if(i&&!i.value)i.focus({preventScroll:true})}}
  else if(b.dataset.fq){foodQ=b.dataset.fq;const i=document.getElementById('food-q');if(i){i.value=foodQ;i.focus({preventScroll:true})}const r=document.getElementById('food-res');if(r)r.innerHTML=foodResHTML()}
  else if(b.dataset.bcgo){bcLookup(document.getElementById('bc-code').value)}
  else if(b.dataset.bcphoto){scanStop();const f=document.getElementById('bc-photo');if(f)f.click()}
  else if(b.dataset.bcscan){scanStart()}
  else if(b.dataset.onbJob!==undefined){keepOnb();onb.job=b.dataset.onbJob;render();const x=document.getElementById('o-job-'+(onb.job||'ns'));if(x)x.focus({preventScroll:true})}
  else if(b.dataset.setjob!==undefined){S.job=b.dataset.setjob;save();render();say('Statut enregistré : '+((JOBS_SHORT.find(j=>j[0]===S.job)||[])[1]||'').toLowerCase())}
  else if(b.dataset.jobmore){jobMore=true;render();const x=document.getElementById('hj-fp');if(x)x.focus({preventScroll:true});say('Autres choix affichés')}
  else if(b.dataset.bigtext){keepOnb();S.big=!S.big;save();render();const x=document.getElementById(b.id);if(x)x.focus({preventScroll:true});say(S.big?'Texte plus grand':'Texte normal')}
  else if(b.dataset.jobskip){S.jobAsk=true;save();render();say('D\'accord. Tu pourras le dire plus tard dans Mes dates')}
  else if(b.dataset.onbNb){onb.nb=+b.dataset.onbNb;keepOnb();render()}
  else if(b.dataset.onbM){keepOnb();onb.m=+b.dataset.onbM;onb.dpa='';onb.err=false;render();const f=document.getElementById('o-m-'+onb.m);if(f)f.focus()}
  else if(b.dataset.jobfix){openSettings();document.getElementById('f-more').open=true;const f=document.getElementById('f-job');if(f)f.focus()}
  else if(b.dataset.fixsa){openSettings();const f=document.getElementById('f-sa');if(f){f.focus();f.select&&f.select()}}
  else if(b.dataset.onbPast){keepOnb();if(b.dataset.onbPast==='y'){onb.born=true;onb.dpa=onb.past}else onb.pastOk=true;onb.past=null;render();const f=document.getElementById('onbForm');if(f)f.requestSubmit()}
  else if(b.dataset.onbBorn){keepOnb();onb.born=b.dataset.onbBorn==='1';onb.err=false;render()}
  else if(b.dataset.bornopen){bornOpen=true;bornOther=false;render();const x=document.getElementById('bf-today');if(x)x.focus({preventScroll:true});const f=document.getElementById('bornForm');if(f)f.scrollIntoView({block:'center'})}
  else if(b.dataset.bornday!==undefined){setBirth(iso(add(today,-(+b.dataset.bornday))))}
  else if(b.dataset.bornother){bornOther=true;render();const x=document.getElementById('bf-date');if(x)x.focus({preventScroll:true})}
  else if(b.dataset.bornwait){if(!bornOpen)S.bornLater=iso(today);bornOpen=false;bornOther=false;save();render();say('D\'accord. On te reposera la question dans 2 jours.')}
  else if(b.dataset.welcomeundo){const u=welcome&&welcome.undo;welcome=null;if(u)u();else render();say('Annulé')}
  else if(b.dataset.welcomeok){welcome=null;render();const h=document.querySelector('#view h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
  else if(b.dataset.gadd){gAdding=true;gSent=false;gJust=null;render();const fb=document.querySelector('#gForm .btns');const i0=document.getElementById('g-name');if(i0)i0.addEventListener('focus',()=>setTimeout(()=>{const a=document.querySelector('#gForm [type=submit]');if(a)a.scrollIntoView({block:'center',behavior:'smooth'})},300),{once:true});const i=document.getElementById('g-name');if(i)i.focus()}
  else if(b.dataset.gcancel){gAdding=false;render()}
  else if(b.dataset.gsent){gSent=b.dataset.gsent==='1';const v=document.getElementById('g-name').value;render();const i=document.getElementById('g-name');i.value=v;document.getElementById(gSent?'gs-oui':'gs-non').focus()}
  else if(b.dataset.gtype){gType=b.dataset.gtype;const v=document.getElementById('g-name').value;render();const i=document.getElementById('g-name');i.value=v;i.focus()}
  else if(b.dataset.pasencore){S.pasEncore[b.dataset.pasencore]=iso(today);save();justPas=b.dataset.pasencore;render();justPas=null;say('D\'accord, on la garde. Voici comment faire');const h=document.querySelector('.focus h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
  else if(b.dataset.done){const id=b.dataset.done;S.done[id]=true;save();render();const n=view.querySelector('[data-done]')||view.querySelector('.focus h3');if(n){if(n.tagName==='H3')n.tabIndex=-1;n.focus({preventScroll:true})}toast('Noté : c\'est fait.',()=>{delete S.done[id];save();render()})}
  else if(b.dataset.sf){stepFilter=b.dataset.sf;stepMore=false;render()}
  else if(b.dataset.stmore){stepMore=true;render();const h=document.querySelector('#view h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
  else if(b.dataset.av){argView=b.dataset.av;render()}
  else if(b.dataset.brutgo){aCalc=true;render();const d=document.getElementById('a-brut');if(d){const det=d.closest('details');if(det)det.open=true;d.scrollIntoView({behavior:'auto',block:'center'});d.focus({preventScroll:true})}say('Tape ton salaire brut par mois')}
  else if(b.dataset.acalc){aCalc=true;render();const f=document.getElementById('as-couple2');if(f)f.focus({preventScroll:false});say('Deux questions : ta situation, puis tes revenus')}
  else if(b.dataset.asit){S.aides.sit=b.dataset.asit;save();view.querySelectorAll('[data-asit]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.asit===S.aides.sit)));updAides();say('Situation enregistrée');toAides()}
  else if(b.dataset.scroll){const el=document.getElementById(b.dataset.scroll);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});if(b.dataset.scroll==='a-res')say('Tes aides sont affichées en haut')}}
  else if(b.dataset.nt){nearType=b.dataset.nt;nearMore=false;nearSel=-1;fillNear()}
  else if(b.dataset.nearmore){nearMore=true;fillNear()}
  else if(b.dataset.nz){nearR=+b.dataset.nz;nearSel=-1;const m=document.getElementById('near-map');if(m){m.innerHTML=nearMapHTML();initLeaf()}}
  else if(b.dataset.follow!==undefined)followNear(b.dataset.follow);
  else if(b.dataset.cadd){const f=document.getElementById('nc-from').value,t=document.getElementById('nc-to').value;if(!f||!t||t<f)return;S.nnC.push({id:'c'+Date.now(),from:f,to:t});save();render();say('Congé ajouté')}
  else if(b.dataset.cdel){S.nnC=S.nnC.filter(c=>c.id!==b.dataset.cdel);save();render()}
  else if(b.dataset.gv){gView=b.dataset.gv;gAdding=false;render()}
  else if(b.dataset.ansNs){S.aides.rev=S.aides.rev==='ns'?'':'ns';save();render();toAides()}
  else if(b.dataset.csnhide){S.csnHide=true;save();render()}
  else if(b.dataset.pendmore){showAllPend=true;render()}
  else if(b.dataset.pendall){const L=payments().filter(p=>!S.received[p.id]&&p.d<=today);L.forEach(p=>{S.received[p.id]=true});argView='versements';save();render();toast('Noté : '+L.length+' versements arrivés.',()=>{L.forEach(p=>{delete S.received[p.id]});save();render()})}
  else if(b.dataset.bkstart){bulk=true;render()}
  else if(b.dataset.bkcancel){bulk=false;render()}
  else if(b.dataset.bkok){view.querySelectorAll('[data-bk]').forEach(x=>{if(x.checked)S.received[x.dataset.bk]=true});bulk=false;argView='versements';save();render()}
  else if(b.dataset.csn!==undefined){S.csn=b.dataset.csn==='1';save();render()}
  else if(b.dataset.rvsteps){rvSteps=b.dataset.rvsteps;const one=rvSingle();render();const x=document.getElementById(rvSteps==='all'?'rvs-all':'rvs-one');if(x)x.focus({preventScroll:true});
    if(rvSteps==='all'&&(one||!newPays().length||rvPay)){const f=document.getElementById('rvForm');if(f)f.requestSubmit()}}
  else if(b.dataset.rvpay){rvPay=b.dataset.rvpay;
    view.querySelectorAll('[data-rvpay]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.rvpay===rvPay)));
    const m=document.getElementById('rv-msg');if(m)m.textContent='';
    const sb=document.getElementById('rv-submit');if(sb)sb.textContent='C\'est bon';
    if(rvSingle()||(rvStepsL().length&&rvSteps==='all')){const f=document.getElementById('rvForm');if(f)f.requestSubmit()}}
  else if(b.dataset.rvopen){rvOpen=true;rvPayOnly=false;render();window.scrollTo(0,0);const h=document.querySelector('#view h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
  else if(b.dataset.helpback){helpPre=false;render();window.scrollTo(0,0);document.getElementById('openHelp').focus({preventScroll:true})}
  else if(b.dataset.grel){const g=S.garde.find(x=>x.id===b.dataset.grel);g.relance=iso(add(today,14));save();render()}
  else if(b.dataset.gdel){S.garde=S.garde.filter(x=>x.id!==b.dataset.gdel);save();render()}
  else if(b.dataset.pay){const id=b.dataset.pay,pp=payments().find(x=>x.id===id);S.received[id]=true;save();render();toast('Noté, c\'est arrivé : '+(pp?pp.t:'ton versement')+'.',()=>{delete S.received[id];save();render()})}
  else if(b.dataset.paygrp){const G=payLines(payments().filter(p=>!S.received[p.id]&&p.d<=today)).find(x=>x.grp===b.dataset.paygrp);if(G){G.L.forEach(p=>{S.received[p.id]=true});argView='versements';save();render();toast('Noté : '+G.L.length+' versements arrivés.',()=>{G.L.forEach(p=>{delete S.received[p.id]});save();render()})}}
  else if(b.dataset.unpay){delete S.received[b.dataset.unpay];save();render()}
  else if(b.dataset.ansYes){S.received[b.dataset.ansYes]=true;save();render()}
  else if(b.dataset.ansAll){const L=toAsk();L.forEach(p=>{S.received[p.id]=true});save();render();say(L.length+' versements notés comme reçus')}
  else if(b.dataset.paygrpno){const G=payLines(payments().filter(p=>!S.received[p.id]&&p.d<=today)).find(x=>x.grp===b.dataset.paygrpno);if(G){G.L.forEach(p=>{S.asked[p.id]=iso(today);if(S.rvLater)delete S.rvLater[p.id]});save();render();toast("D'accord. On te reposera la question dans quelques jours.")}}
  else if(b.dataset.ansNo){const id=b.dataset.ansNo;S.asked[id]=iso(today);if(S.rvLater)delete S.rvLater[id];save();render();
    /* Tour du 6/12 : « Pas encore » répond toujours. En retard : on ouvre « Que faire ? » ; sinon un petit mot. */
    const pp=payments().find(x=>x.id===id), late=pp&&payState(pp)[0]==='late';
    const btn=document.getElementById('pr-'+id), it=btn&&btn.closest('.item'), det=it&&it.querySelector('details.more');
    if(late&&det){det.open=true;det.scrollIntoView({block:'start'});det.querySelector('summary').focus({preventScroll:true});say('Noté. Voici comment le réclamer.')}
    else toast(late?"Noté. Pour le réclamer : onglet Argent, puis Mes versements.":"D'accord, il reste dans ta liste. On t'en reparle dans quelques jours.")}
  else if(b.dataset.matedit){matEdit=true;render();const i=document.getElementById('mat-tel');if(i)i.focus()}
  else if(b.dataset.matcancel){matEdit=false;render()}
  else if(b.dataset.mood){S.mood[iso(today)]=b.dataset.mood;save();render();const mn=document.getElementById('mood-note');if(mn){mn.scrollIntoView({block:'center'});mn.focus({preventScroll:true})}}
  else if(b.dataset.nftoggle){
    if(S.notif.on){S.notif.on=false;notifMsg='Rappels coupés.';save();render();return}
    S.notif.on=true;save();
    let fired=false;const done=st=>{if(fired)return;fired=true;notifMsg=st==='granted'?"C'est activé. Tu seras prévenue avant chaque date.":"Ton téléphone ne permet pas les notifications ici. Tes rappels restent visibles dans Sereine, et ils marcheront dans l'app iPhone.";save();render();notifyDue();const f=document.getElementById('nf-toggle');if(f)f.focus({preventScroll:true})};
    try{if(!('Notification' in window))return done('none');if(Notification.permission!=='default')return done(Notification.permission);const r=Notification.requestPermission(done);if(r&&r.then)r.then(done,()=>done('denied'))}catch(_){done('denied')}
  }
  else if(b.dataset.nd){S.notif.days=+b.dataset.nd;save();render()}
  else if(b.dataset.share){const ta=document.getElementById(b.dataset.share);try{navigator.share({text:ta.value}).catch(()=>{})}catch(_){}}
  else if(b.dataset.copy){
    const ta=document.getElementById(b.dataset.copy), msg=document.getElementById('cp-'+b.dataset.copy);
    const fallback=()=>{ta.focus();ta.select();msg.textContent='Texte sélectionné : copie-le avec ton téléphone.'};
    try{navigator.clipboard.writeText(ta.value).then(()=>{msg.textContent='Copié. Colle-le dans ta messagerie en ligne.'},fallback)}catch(_){fallback()}
  }
});
view.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='gForm'){
    const name=document.getElementById('g-name').value.trim(); if(!name)return;
    /* Tour du 15/12 (2) : une demande notée est un dossier envoyé, la relance dans 2 semaines arrive bien */
    /* Tour du 26/12 : « Pas encore » donne le statut « À contacter » */
    const nid='g'+Date.now();
    S.garde.push({id:nid,name,type:gType,status:gSent?'Dossier envoyé':'À contacter',relance:iso(add(today,14))});
    /* Tour du 29/12 : la garde ajoutée s'affiche tout de suite en haut, marquée « Ajoutée ✓ » */
    gAdding=false;gSent=false;gJust=nid;save();render();
    const ni=document.getElementById('gi-'+nid);if(ni)ni.scrollIntoView({block:'center'});
  } else if(e.target.id==='onbForm'){
    keepOnb(); let d=onb.dpa;
    if(!d&&!onb.born&&onb.ddr)d=iso(add(parse(onb.ddr),287));
    const saV=onb.born?NaN:parseInt(onb.sa,10); const saOk=saV>=3&&saV<=42;
    if(!d&&saOk)d=iso(add(today,(41-saV)*7));
    if(!d&&!onb.born&&onb.m)d=iso(add(today,Math.round((9-onb.m)*30.44+15)));
    if(!d){onb.err=true;render();const od=document.getElementById('o-dpa');if(od)od.focus();return}
    /* Date de terme passée de plus de 2 semaines : on demande si bébé est déjà né */
    if(!onb.born&&!onb.pastOk&&parse(d)<add(today,-14)){onb.err=false;onb.past=d;render();const y=document.getElementById('o-past-y');if(y)y.focus();return}
    onb.past=null; onb.pastOk=false;
    const ob=document.getElementById('o-birth');
    onb.err=false; S.dpa=d; S.nb=onb.nb; S.rank=+document.getElementById('o-rank').value; S.job=onb.job||''; S.birth=onb.born?d:(ob&&ob.value||''); if(saOk)S.saRef={w:saV,on:iso(today)}; else delete S.saRef;
    /* Tour du 15/12 : plus de questionnaire au démarrage. Les démarches passées depuis plus de 4 semaines (ou de grossesse, bébé déjà né) sont cochées pour elle, avec « Annuler ». */
    autoG=[]; {const lim=add(today,-28);/* Tour du 27/12 (3) : la crèche (et, pendant la grossesse, la Caf et l'entretien prénatal) ne sont jamais cochées à sa place */const keepOpen=s=>s.id==='creche'||(!onb.born&&(s.id==='caf'||s.id==='epp'));steps().filter(s=>!stillOpen(s)&&!keepOpen(s)&&!S.done[s.id]&&((onb.born&&s.ph==='g'&&s.d<parse(d))||s.d<lim)).forEach(s=>{S.done[s.id]=true;autoG.push(s.id)})}
    /* Tour du 21/12 : les anciens versements ne sont plus notés reçus à sa place : on lui demande (écran « Qu'as-tu déjà fait ? » ou carte « C'est arrivé ? ») */
    const autoP=[];
    /* Seuls les versements récents peuvent encore être demandés (s'il y en a plus de 2) */
    S.rvSeen={}; rvOpen=false; rvPayOnly=true; S.reviewed=newPays().length<=2; save(); tab='accueil'; render(); window.scrollTo(0,0);
    {const A=S.reviewed?autoG.slice():[]; if(S.reviewed)autoG=[]; const pl=(n,w)=>n+' '+w+(n>1?'s':'');
     const parts=[]; if(A.length)parts.push(pl(A.length,'démarche')+' déjà passée'+(A.length>1?'s':'')); if(autoP.length)parts.push(autoP.length>1?autoP.length+' anciens versements notés reçus':'1 ancien versement noté reçu');
     if(parts.length){const nm=A.map(id=>steps().find(x=>x.id===id)).filter(Boolean).map(x=>x.t);const lst=nm.length>4?nm.slice(0,3).join(', ')+' et '+(nm.length-3)+' autres':nm.join(', ');welcome={undoL:A.length>1?'Je ne les ai pas faites':'Je ne l\'ai pas faite',t:A.length?'On a coché pour toi : '+lst+'.'+(autoP.length?' '+parts.slice(1).join(''):''):'On a coché pour toi '+parts.join(' et ')+'.',undo:()=>{A.forEach(id=>{delete S.done[id]});autoP.forEach(id=>{delete S.received[id]});save();render()}};render();window.scrollTo(0,0)}}
  } else if(e.target.id==='matForm'){
    const tel=document.getElementById('mat-tel').value.trim(), name=document.getElementById('mat-name').value.trim();
    if(!telOk(tel)){document.getElementById('mat-msg').textContent='Indique un numéro à 10 chiffres.';document.getElementById('mat-tel').focus();return}
    S.mat={tel,name};matEdit=false;save();render();say('Numéro de ta maternité enregistré');const c=document.querySelector('#view a.call[href^="tel:0"],#view a.call[href^="tel:+"]');if(c)c.focus({preventScroll:true});
  } else if(e.target.id==='bornForm'){
    const v=document.getElementById('bf-date').value; if(!v){document.getElementById('bf-date').focus();return}
    setBirth(v);
  } else if(e.target.id==='rvForm'){
    const ps=rvStepsL(), pp=newPays();
    if(rvSteps==='all')ps.forEach(s=>{S.done[s.id]=true});
    else view.querySelectorAll('[data-rv]').forEach(x=>{if(x.checked)S.done[x.dataset.rv]=true});
    view.querySelectorAll('[data-rvg]').forEach(x=>{if(!x.checked)delete S.done[x.dataset.rvg]});
    if(rvPay==='all')pp.forEach(p=>{S.received[p.id]=true});
    else pp.forEach(p=>{S.rvLater[p.id]=iso(today)});
    ps.forEach(s=>{seen()[s.id]=1}); pp.forEach(p=>{seen()[p.id]=1});
    S.reviewed=true; rvOpen=false; rvPayOnly=false; rvPay=null; rvSteps=null; autoG=[]; save(); tab='accueil'; render(); window.scrollTo(0,0);
  }
});

