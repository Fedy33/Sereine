/* ---------- Démarches ---------- */
const phero=(bg,ic,kick,title,sub,pct)=>`<div class="phero" style="background:linear-gradient(160deg,var(${bg}),color-mix(in srgb,var(${bg}) 70%,var(--hero-b)))"><div class="txt"><span class="label">${kick}</span><h2>${title}</h2>${sub?`<span class="muted">${sub}</span>`:''}${pct!=null?`<div class="pbar" aria-hidden="true"><i style="width:${Math.max(3,Math.round(pct))}%"></i></div>`:''}</div><span class="pi" aria-hidden="true">${ICONS[ic]}</span></div>`;
function stepRow(s){
  const [c,l]=stepState(s);
  const hot=!S.done[s.id]&&diff(s.d,today)<=7;
  return `<div class="item ${S.done[s.id]?'done':''}${hot?' hot':''}${hot&&c==='late'?' urg':''}">
    <input type="checkbox" class="check" id="st-${s.id}" data-step="${s.id}" ${S.done[s.id]?'checked':''} aria-label="C'est fait : ${esc(s.t)}">
    <div class="body"><span class="title">${esc(s.t)}</span>
      <div class="meta"><span class="st ${c}">${l}</span><span>· ${esc(s.org)}</span>${s.ph==='n'&&!S.birth&&!S.done[s.id]?'<span>· date estimée</span>':''}</div>
      <details class="more"><summary>Comment faire<span class="sr"> : ${esc(s.t)}</span></summary><div class="detail"><span>${esc(s.x)}</span>${s.l?`<a href="${s.l[1]}" target="_blank" rel="noopener">Aller sur ${s.l[0]} <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>`:''}</div></details>
      ${c==='ask'?`<div class="btns" style="margin-top:4px"><button class="btn sm" type="button" id="sd-${s.id}" data-done="${s.id}" aria-label="C'est fait : ${esc(s.t)}">C'est fait</button><button class="btn ghost sm" type="button" id="sp-${s.id}" data-pasencore="${s.id}" aria-label="Pas encore : ${esc(s.t)}">Pas encore</button></div>`:''}
      ${(L=>L?tplBox('s-'+s.id,L[0],null,L[1],s.t):'')(stepLetter(s))}
    </div></div>`;
}
let stepQ='';
const stepHit=(s,q)=>{const t=' '+nrm(s.t+' '+s.x+' '+s.org)+' ';return nrm(q).split(' ').filter(w=>w.length>1).every(w=>t.includes(' '+w)||t.includes(w))};
function stepListHTML(){
  const all=steps();
  if(nrm(stepQ).length>=2){const L=all.filter(s=>stepHit(s,stepQ)).sort((a,b)=>a.d-b.d);
    return L.length?`<p class="small muted" style="margin:0">${L.length} démarche${L.length>1?'s':''} pour « ${esc(stepQ)} »</p><div class="tcards">${L.map(stepRow).join('')}</div>`:`<div class="focus"><h3>Rien trouvé pour « ${esc(stepQ)} »</h3><p class="muted" style="margin:0">Essaie un autre mot, par exemple : crèche, congé, Caf, naissance.</p></div>`}
  return stepGroupsHTML(all);
}
function stepGroupsHTML(all){
  let list=(stepFilter==='todo'?all.filter(s=>!S.done[s.id]):all).slice().sort((a,b)=>a.d-b.d);
  const todoAll=all.filter(s=>!S.done[s.id]).sort((a,b)=>a.d-b.d);
  const dueN=todoAll.filter(s=>!waitBirth(s)&&diff(s.d,today)<=0).length, showN=3; /* 3 à la fois, le reste derrière « Voir les autres » (tour du 4/12) */
  const short=stepFilter==='todo'&&!stepMore&&todoAll.length>showN;
  if(short)list=todoAll.slice(0,showN);
  const doneN=all.filter(s=>S.done[s.id]).length;
  const title=doneN===all.length?'Tout est fait. Bravo':doneN?'Tu avances bien':dueN>1?'Une chose à la fois':'On commence doucement';
  /* Chronologie : maintenant, cette semaine, ce mois-ci, puis mois par mois */
  const grp=s=>{if(S.done[s.id])return ['zdone','Déjà fait'];if(waitBirth(s))return ['b2','Dès la naissance'];const n=diff(s.d,today);if(n<0)return ['a','À faire maintenant'];if(n<=7)return ['b','Cette semaine'];
    if(s.d.getMonth()===today.getMonth()&&s.d.getFullYear()===today.getFullYear())return ['c','Ce mois-ci'];
    return ['d'+iso(s.d).slice(0,7),'En '+s.d.toLocaleDateString('fr-FR',Object.assign({month:'long'},yr(s.d)))]};
  const G=[];list.forEach(s=>{const [k,l]=grp(s);let g=G.find(x=>x.k===k);if(!g){g={k,l,a:[]};G.push(g)}g.a.push(s)});
  G.sort((a,b)=>a.k<b.k?-1:1);
  return `${G.length?G.map(g=>`<section class="sect" style="gap:10px"><h3 class="mo">${g.l}</h3><div class="tcards">${g.a.map(stepRow).join('')}</div></section>`).join(''):'<div class="focus"><h3>Tout est fait. Bravo.</h3></div>'}
    ${short?`<button class="btn ghost wide" type="button" id="st-more" data-stmore="1">Voir toutes mes démarches</button>`:''}`;
}
function vDemarches(){
  const all=steps();
  const todoAll=all.filter(s=>!S.done[s.id]);
  const dueN=todoAll.filter(s=>!waitBirth(s)&&diff(s.d,today)<=0).length, showN=3;
  const short=stepFilter==='todo'&&!stepMore&&todoAll.length>showN;
  const doneN=all.filter(s=>S.done[s.id]).length;
  const title=doneN===all.length?'Tout est fait. Bravo':doneN?'Tu avances bien':dueN>1?'Une chose à la fois':'On commence doucement';
  return `<div class="panel">
    ${phero('--c-sand','steps','Démarches',title,dueN?(short&&dueN>showN?'Commence par ces '+showN+' (sur '+dueN+' à faire maintenant)':dueN+' à faire maintenant'):doneN?doneN+' sur '+all.length+' faites':'Rien ne presse aujourd\'hui',doneN/all.length*100)}
    <div class="choices seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Afficher"><button type="button" id="sf-todo" data-sf="todo" aria-pressed="${stepFilter==='todo'}" style="min-height:48px">À faire</button><button type="button" id="sf-all" data-sf="all" aria-pressed="${stepFilter==='all'}" style="min-height:48px">Toutes</button></div>
    <label class="sr" for="st-q">Chercher une démarche</label>
    <input type="search" class="fq st-q" id="st-q" placeholder="Ex. carte Vitale, crèche, congé" autocomplete="off" enterkeyhint="search" value="${esc(stepQ)}">
    <div class="sect" id="st-list" style="gap:28px">${stepListHTML()}</div>
    ${rvLink()}
    ${jobK()?'':`<div class="note"><b>Tu travailles comment ?</b><span>Pour l'instant, on compte comme pour une salariée. Ce n'est pas ton cas ? Touche ton statut :</span><div class="chips">${JOBS_SHORT.filter(j=>j[0]).map(([v,l])=>`<button type="button" id="sj-${v}" data-setjob="${v}">${l}</button>`).join('')}</div></div>`}
    ${jobK()?`<p class="small muted" style="margin:0">Démarches prévues pour : ${esc(jobName().toLowerCase())}. Congé de ${conge().pre} semaines avant la naissance et ${conge().post} après.</p><button type="button" class="lnk" data-jobfix="1" style="align-self:flex-start;margin-top:-20px">Changer mon statut</button>`:''}
  </div>`;
}

