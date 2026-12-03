/* ---------- Rappels : calculés sur le téléphone. Le site les montre à l'ouverture ; l'app iPhone pourra les programmer avec window.SereineRappels. ---------- */
function reminders(){
  const N=S.notif, dB=+N.days||3, out=[];
  if(N.steps)steps().filter(s=>!S.done[s.id]&&s.d>=today).forEach(s=>{const w=add(s.d,-dB);out.push({id:'s-'+s.id+'-'+iso(s.d),when:w<today?today:w,title:s.t,body:(diff(s.d,today)===0?"C'est aujourd'hui":"À faire avant le "+fmtL(s.d))+' · '+s.org})});
  if(N.pay)payments().filter(p=>!S.received[p.id]&&add(p.d,1)>=today).forEach(p=>out.push({id:'p-'+p.id,when:add(p.d,1),title:p.t+" : c'est arrivé ?",body:'Prévu le '+fmtL(p.d)+'. Regarde ton compte, puis note-le dans Sereine.'}));
  if(N.garde)S.garde.filter(g=>g.relance&&g.status!=='À contacter'&&g.status!=='Refusée'&&g.status!=='Acceptée'&&parse(g.relance)>=today).forEach(g=>out.push({id:'g-'+g.id+'-'+g.relance,when:parse(g.relance),title:'Relancer '+g.name,body:"Un petit appel ou un mail pour garder ta demande en tête de liste."}));
  return out.sort((a,b)=>a.when-b.when);
}
const notifOK=()=>{try{return 'Notification' in window&&Notification.permission==='granted'}catch(_){return false}};
function notifyDue(){
  if(!S.notif.on||!notifOK())return;
  const due=reminders().filter(r=>r.when<=today&&!S.notifSeen[r.id]).slice(0,3);
  due.forEach(r=>{S.notifSeen[r.id]=iso(today);
    const o={body:r.body,tag:r.id,icon:'icon-192.png'};
    try{const sw=navigator.serviceWorker;(sw?sw.getRegistration():Promise.resolve(null)).then(g=>g?g.showNotification(r.title,o):new Notification(r.title,o)).catch(()=>{})}catch(_){}});
  if(due.length)save();
}
window.SereineRappels={actifs:()=>!!S.notif.on,liste:()=>reminders().map(r=>({id:r.id,date:iso(r.when),heure:'09:00',titre:r.title,texte:r.body}))};
let notifMsg='';
function vRappels(){
  const N=S.notif, next=reminders().slice(0,3);
  const ck=(k,t)=>`<div class="item"><input type="checkbox" class="check" id="nf-${k}" data-nf="${k}" ${N[k]?'checked':''}><div class="body"><label class="title" for="nf-${k}">${t}</label></div></div>`;
  return `<section class="sect" id="rappels"><span class="label">Mes rappels</span>
    <div class="card" style="gap:12px">
      <p style="margin:0">Sereine te prévient avant chaque date importante, pour que tu n'aies pas à y penser.</p>
      <button class="btn ${N.on?'ghost ':''}wide" type="button" id="nf-toggle" data-nftoggle="1" aria-pressed="${N.on}">${N.on?'Rappels activés · les couper':'Activer mes rappels'}</button>
      <p class="small" id="nf-msg" aria-live="polite" style="margin:0">${notifMsg}</p>
      ${N.on?`<div class="list">${ck('steps','Mes démarches')}${ck('pay','Mes versements')}${ck('garde','Mes relances de garde')}</div>
      <div class="field" role="group" aria-labelledby="nd-l"><span id="nd-l">Me prévenir pour les démarches</span>
        <div class="choices seg" style="grid-template-columns:repeat(3,1fr)">${[[1,'1 jour avant'],[3,'3 jours avant'],[7,'7 jours avant']].map(([d,l])=>`<button type="button" id="nd-${d}" data-nd="${d}" aria-pressed="${(+N.days||3)===d}">${l}</button>`).join('')}</div></div>
      ${next.length?`<span class="label" style="margin-top:4px">Tes prochains rappels</span><div class="list">${next.map(r=>`<div class="item"><div class="body"><span class="title">${esc(r.title)}</span><span class="small muted">${diff(r.when,today)===0?"Aujourd'hui":'Le '+fmtL(r.when)}</span></div></div>`).join('')}</div>`:'<p class="small muted" style="margin:0">Aucun rappel prévu pour l\'instant.</p>'}`:''}
      <p class="small muted" style="margin:0">Sur le site, tes rappels s'affichent quand tu ouvres Sereine. Dans l'app iPhone, bientôt, ils arriveront même quand l'app est fermée.</p>
    </div></section>`;
}
function vConfid(){
  return `<details class="more" id="confidentialite"><summary>Confidentialité de tes données</summary><div class="detail">
    <p style="margin:0"><b>Tes données restent sur ton téléphone.</b> Tes dates, tes démarches cochées, tes versements, ta garde, ta nounou, ton humeur, tes revenus et ton nom ou tes numéros si tu les indiques pour les messages sont gardés uniquement sur ton téléphone. Sereine n'a pas de serveur qui les reçoit. Personne d'autre ne les voit.</p>
    <p style="margin:0"><b>Pas de publicité, pas de pistage, pas de revente.</b> Sereine ne crée pas de compte et ne mesure pas ce que tu fais dans l'app.</p>
    <p style="margin:0"><b>Ce qui passe par internet.</b> Pour s'afficher, l'app charge ses polices d'écriture chez Google Fonts. Sur le site, elle charge aussi la carte chez OpenStreetMap et un outil de carte chez Cloudflare. Ces services voient l'adresse internet de ton téléphone, comme pour n'importe quel site. Quand tu tapes ton code postal, l'app télécharge la liste des gardes de ton département : l'hébergeur du site (GitHub) voit donc le numéro du département, pas ton code postal. Pour trouver des crèches à jour, l'app envoie aussi à OpenStreetMap la position du centre de ta ville (pas ton adresse). En Mayenne, elle télécharge en plus la liste des assistantes maternelles publiée par le Département. Si tu cherches un produit par son code-barres, seuls ses chiffres sont envoyés à Open Food Facts, et l'outil qui lit le code-barres peut être chargé depuis jsDelivr. La photo reste sur ton téléphone. Les liens vers caf.fr, ameli.fr ou service-public.fr ouvrent ces sites, qui ont leurs propres règles.</p>
    <p style="margin:0"><b>Rappels.</b> Si tu les actives, ils sont calculés et affichés par ton téléphone. Rien n'est envoyé ailleurs.</p>
    <p style="margin:0"><b>Tout effacer.</b> Dans « Mes dates », le bouton « Tout effacer » supprime toutes tes données, tout de suite. Supprimer l'app ou les données du site le fait aussi.</p>
    <p style="margin:0"><b>Contact.</b> Une question sur tes données : [adresse e-mail de contact à ajouter].</p>
    <p class="small muted" style="margin:0">Mise à jour le 3 décembre 2026.</p>
  </div></details>`;
}

