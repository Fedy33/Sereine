/* ---------- Garde ---------- */
const NEAR={}; let nearType='all', nearShown=[];
const NT={am:'Assistante maternelle',creche:'Crèche',micro:'Micro-crèche',mam:'Maison d’assistantes maternelles',domicile:'Garde à domicile',rpe:'Relais Petite Enfance',autre:'Accueil petite enfance'};
const NT2G={am:'Assistante maternelle',creche:'Crèche',micro:'Micro-crèche',mam:'Assistante maternelle',domicile:'Garde à domicile',autre:'Autre'};
const depOf=cp=>cp.startsWith('97')?cp.slice(0,3):cp.startsWith('20')?(+cp<20200?'2A':'2B'):cp.slice(0,2);
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return 6371*Math.hypot(x,y)};
const mapQ=x=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x[0]+', '+x[1]);
const mapD=x=>x[4]!=null?'https://www.google.com/maps/dir/?api=1&destination='+x[4]+','+x[5]:mapQ(x);
async function fillNear(){
  const box=document.getElementById('near-list'); if(!box)return;
  const cp=S.cp||''; if(!/^\d{5}$/.test(cp)){box.innerHTML='';return}
  loadLeaf();
  const dep=depOf(cp);
  if(!NEAR[dep]){box.innerHTML='<p class="small muted" style="margin:0">Je cherche les lieux autour de '+cp+'…</p>';
    try{const r=await fetch('g/'+dep+'.json');if(!r.ok)throw 0;NEAR[dep]=await r.json()}catch(e){if(document.getElementById('near-list'))document.getElementById('near-list').innerHTML='<p class="small muted" style="margin:0">La liste n’a pas pu se charger. Utilise « Chercher aussi ailleurs » juste en dessous. Tu as déjà fait une demande ? Touche « Ajouter une crèche ou une nounou » plus haut.</p>';return}}
  const b2=document.getElementById('near-list'); if(!b2||(S.cp||'')!==cp)return;
  const L=NEAR[dep].concat(LIVE[cp]||[]);
  const ctr=a=>a.length?[a.reduce((t,x)=>t+x[4],0)/a.length,a.reduce((t,x)=>t+x[5],0)/a.length]:null;
  const geo=NEAR[dep].filter(x=>x[4]!=null);
  const c=ctr(geo.filter(x=>x[2]===cp))||ctr(geo.filter(x=>x[2].slice(0,4)===cp.slice(0,4)))||ctr(geo.filter(x=>x[2].slice(0,3)===cp.slice(0,3)));
  if(c&&!(cp in LIVE))fetchLive(cp,dep,c);
  let A=L.map(x=>[x,c&&x[4]!=null?km(c[0],c[1],x[4],x[5]):(x[2]===cp?0:999)]);
  const counts={}; A.filter(([x,d])=>d<=12).forEach(([x])=>counts[x[6]]=(counts[x[6]]||0)+1);
  if(nearType!=='all')A=A.filter(([x])=>x[6]===nearType);
  A=A.filter(([x,d])=>d<=12).sort((a,b)=>a[1]-b[1]);
  const tot=A.length; nearShown=A.slice(0,nearMore?60:10).map(a=>a[0]); nearAll=A; nearC=c; if(nearSel>=nearAll.length)nearSel=-1; setTimeout(initLeaf,0);
  const chips=[['all','Tout']].concat(['creche','micro','mam','am','domicile','rpe'].filter(t=>counts[t]).map(t=>[t,NT[t].replace('Maison d’assistantes maternelles','Maisons d’assistantes mat.')]));
  b2.innerHTML=`<div class="btns" role="group" aria-label="Type de garde">${chips.map(([t,l])=>`<button type="button" class="${nearType===t?'btn sm':'btn ghost sm'}" id="nt-${t}" data-nt="${t}" aria-pressed="${nearType===t}">${l}</button>`).join('')}</div>
    ${tot?`<p class="small muted" style="margin:0">${tot} lieu${tot>1?'x':''} à moins de 12 km, du plus proche au plus loin.</p>
    <div id="near-map" class="sect">${nearMapHTML()}</div>
    <span class="label">Liste</span>
    <div class="list">${nearShown.map((x,i)=>nearItem(x,A[i][1],i)).join('')}</div>
    ${tot>nearShown.length?`<button class="iconbtn" style="align-self:flex-start" type="button" id="near-more" data-nearmore="1">Voir plus de lieux</button>`:''}`
    :`<p class="small muted" style="margin:0">Aucun lieu trouvé à moins de 12 km. Essaie le code postal de la ville voisine, ou « Chercher aussi ailleurs ».</p>`}
    ${LIVE[cp]===null?'<p class="small muted" style="margin:0">Je cherche d’autres crèches à jour autour de toi…</p>':''}
    <p class="small muted" style="margin:0">Sources : registre officiel des entreprises (Insee)${(LIVE[cp]||[]).some(x=>x[7]==='osm')?', OpenStreetMap (mis à jour en direct)':''}${(LIVE[cp]||[]).some(x=>x[7]==='cd53')?', liste des assistantes maternelles du Département de la Mayenne':''}. Les places libres des crèches ne sont publiées nulle part : appelle-les, ou regarde monenfant.fr. « Téléphone » ouvre la fiche du lieu sur la carte.</p>`;
}
let nearMore=false, nearR=5, nearAll=[], nearSel=-1, nearC=null;
/* Lieux à jour, cherchés en direct (tour du 3/12) : crèches d'OpenStreetMap, et en Mayenne les assistantes maternelles publiées par le Département.
   null = en cours ; [] = rien trouvé ou pas de connexion (la liste habituelle reste). */
const LIVE={};
const nrmN=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function osmType(t){const n=nrmN(t.name)+' '+nrmN(t['childcare:type']||'');return /relais|\bram\b|\brpe\b/.test(n)?'rpe':/micro/.test(n)?'micro':/\bmam\b|maison d.?assistant|maison des assistant/.test(n)?'mam':'creche'}
async function getJSON(u,ms){const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),ms||12000);try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(tm)}}
async function liveOSM(c){
  const q='[out:json][timeout:20];nwr["amenity"="childcare"]["name"](around:12000,'+c[0].toFixed(5)+','+c[1].toFixed(5)+');out center tags 400;';
  const j=await getJSON('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(q),15000);
  return (j.elements||[]).map(e=>{const t=e.tags||{},la=e.lat!=null?e.lat:e.center&&e.center.lat,lo=e.lon!=null?e.lon:e.center&&e.center.lon;if(la==null||!t.name)return null;
    const cp2=t['addr:postcode']||'',city=t['addr:city']||'';const adr=[[t['addr:housenumber'],t['addr:street']].filter(Boolean).join(' '),[cp2,city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    const info=[t.capacity&&/^\d+$/.test(t.capacity)?t.capacity+' places en tout':'',t.phone||t['contact:phone']?'Tél. '+(t.phone||t['contact:phone']):''].filter(Boolean).join(' · ');
    return [t.name,adr||'Adresse non indiquée',cp2,city,+la,+lo,osmType(t),'osm',info]}).filter(Boolean)}
/* Mayenne : les champs du fichier sont reconnus par leur nom (nom, prénom, adresse, commune, places…) */
async function liveCD53(){
  const j=await getJSON('https://data.lamayenne.fr/api/explore/v2.1/catalog/datasets/225300011_mayenne_assistants_maternels/exports/json',15000);
  if(!Array.isArray(j))return [];
  return j.map(r=>{const K=Object.keys(r),f=re=>K.find(k=>re.test(nrmN(k)));
    let la=null,lo=null;K.forEach(k=>{const v=r[k];if(la==null&&v&&typeof v==='object'&&v.lat!=null&&v.lon!=null){la=+v.lat;lo=+v.lon}else if(la==null&&v&&v.type==='Point'&&Array.isArray(v.coordinates)){lo=+v.coordinates[0];la=+v.coordinates[1]}});
    if(la==null){const a=f(/^lat/),b=f(/^lon|^lng/);if(a&&b){la=+r[a];lo=+r[b]}}
    const g=k=>k&&r[k]!=null?String(r[k]).trim():'';
    const name=[g(f(/^prenom/)),g(f(/^nom( |$)|nom de naissance|nom d usage|^nom/))].filter(Boolean).join(' ')||g(f(/denomination|libelle/));
    const cp2=g(f(/code postal|^cp$|codepostal/)),city=g(f(/commune|ville|localite/)),adr=g(f(/adresse|voie|rue/));
    const pk=f(/place|capacit|agrement|nb enfant|nombre d enfant/),dk=f(/dispon/);
    const info=[pk&&/^\d+$/.test(g(pk))?'Agréée pour '+g(pk)+' enfant'+(+g(pk)>1?'s':''):'',dk&&g(dk)?'Places libres : '+g(dk):''].filter(Boolean).join(' · ');
    if(!name||la==null||isNaN(la))return null;
    return [name,[adr,[cp2,city].filter(Boolean).join(' ')].filter(Boolean).join(', ')||city||'Mayenne',cp2,city,la,lo,'am','cd53',info]}).filter(Boolean)}
async function fetchLive(cp,dep,c){
  LIVE[cp]=null;
  const base=NEAR[dep]||[];const dup=x=>base.some(y=>y[4]!=null&&km(y[4],y[5],x[4],x[5])<0.15&&(nrmN(y[0]).slice(0,8)===nrmN(x[0]).slice(0,8)||km(y[4],y[5],x[4],x[5])<0.04));
  const R=await Promise.allSettled([liveOSM(c),dep==='53'?liveCD53():Promise.resolve([])]);
  const out=[];R.forEach(r=>{if(r.status==='fulfilled')r.value.forEach(x=>{if(!dup(x)&&!out.some(y=>km(y[4],y[5],x[4],x[5])<0.04&&nrmN(y[0])===nrmN(x[0])))out.push(x)})});
  LIVE[cp]=out; if((S.cp||'')===cp&&document.getElementById('near-list'))fillNear()}
const TC={am:'var(--t-am)',creche:'var(--accent)',micro:'var(--t-micro)',mam:'var(--t-mam)',domicile:'var(--late)',rpe:'var(--ink)',autre:'var(--t-autre)'};
function nearItem(x,d,key){const fol=S.garde.some(g=>g.name===x[0]);return `<div class="item"><div class="body">
      <span class="title">${esc(x[0])}</span>
      <div class="meta"><span>${NT[x[6]]}</span>${d<999?`<span>· ${d<1?'moins de 1 km':d.toFixed(1).replace('.',',')+' km'}</span>`:''}</div>
      <span class="small muted">${esc(x[1])}</span>${x[8]?`<span class="small">${esc(x[8])}</span>`:''}
      <div class="btns" style="margin-top:4px">
        <a class="btn ghost sm" href="${mapQ(x)}" target="_blank" rel="noopener">Téléphone <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
        <a class="btn ghost sm" href="${mapD(x)}" target="_blank" rel="noopener">Itinéraire <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
        ${x[6]==='rpe'?'':fol?'<span class="st ok" style="align-self:center">Suivie</span>':`<button class="lnk" type="button" id="nf-${key}" data-follow="${key}">+ Suivre</button>`}
      </div></div></div>`}
function followNear(f){const x=f[0]==='a'?(nearAll[+f.slice(1)]||[])[0]:nearShown[+f];if(x){S.garde.push({id:'g'+Date.now(),name:x[0],type:NT2G[x[6]],status:'À contacter',relance:iso(add(today,14))});save();render();say('Ajoutée à tes gardes')}}
let leafState=window.SEREINE_SITE?'ok':'idle';
const SITE=()=>leafState==='ok'&&!!window.L;
function loadLeaf(){if(leafState!=='idle')return;if(window.L){leafState='ok';return}leafState='loading';
  const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
  sc.onload=()=>{leafState=window.L?'ok':'fail';const m=document.getElementById('near-map');if(m){m.innerHTML=nearMapHTML();initLeaf()}};
  sc.onerror=()=>{leafState='fail'};document.head.appendChild(sc)}
let LM=null;
function initLeaf(){
  const el=document.getElementById('lmap'); if(!el||!SITE()||!nearC)return;
  if(LM){LM.remove();LM=null}
  const cs=getComputedStyle(document.documentElement), col=t=>cs.getPropertyValue(TC[t].slice(4,-1)).trim()||'#8A6D4E';
  const dark=matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light';
  LM=L.map(el,{zoomControl:true,attributionControl:true}).setView(nearC,{2:14,5:13,12:11}[nearR]||13);
  el.classList.toggle('dark-tiles',dark);
  const TL=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(LM);
  /* Si les fonds de carte ne se chargent pas (connexion, page protégée), on revient à la carte simple */
  let tOK=false;TL.on('tileload',()=>{tOK=true});
  setTimeout(()=>{if(!tOK&&LM&&document.getElementById('lmap')){leafState='fail';LM.remove();LM=null;const m=document.getElementById('near-map');if(m)m.innerHTML=nearMapHTML()}},7000);
  const order={autre:0,am:0.5,domicile:1,rpe:2,mam:3,micro:4,creche:5};
  nearAll.map((a,j)=>[a,j]).filter(([[x]])=>x[4]!=null).sort((a,b)=>order[a[0][0][6]]-order[b[0][0][6]]).forEach(([[x,d],j])=>{
    L.circleMarker([x[4],x[5]],{radius:x[6]==='autre'?6:8,color:'#fff',weight:2,fillColor:col(x[6]),fillOpacity:1,interactive:false}).addTo(LM);
    /* Zone de toucher plus grande, invisible : c'est elle qui ouvre la fiche */
    L.circleMarker([x[4],x[5]],{radius:22,opacity:0,fillOpacity:0})
     .bindPopup(`<div class="pop"><b>${esc(x[0])}</b><br><span>${NT[x[6]]} · ${d<1?'moins de 1 km':d.toFixed(1).replace('.',',')+' km'}</span><br><span>${esc(x[1])}</span>${x[8]?`<br><span>${esc(x[8])}</span>`:''}
       <div class="btns" style="margin-top:8px"><a class="btn ghost sm" href="${mapQ(x)}" target="_blank" rel="noopener">Téléphone <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a><a class="btn ghost sm" href="${mapD(x)}" target="_blank" rel="noopener">Itinéraire <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>${x[6]==='rpe'||S.garde.some(g=>g.name===x[0])?'':`<button class="lnk" type="button" data-follow="a${j}">+ Suivre</button>`}</div></div>`,{maxWidth:260}).addTo(LM);
  });
  LM.on('popupopen',e=>{const el=e.popup.getElement();if(el)el.querySelectorAll('[data-follow]').forEach(b=>b.addEventListener('click',()=>followNear(b.dataset.follow)))});
  setTimeout(()=>LM&&LM.invalidateSize(),50);
  L.circleMarker(nearC,{radius:9,color:cs.getPropertyValue('--ink').trim(),weight:3,fillColor:'#fff',fillOpacity:1,interactive:false}).addTo(LM);
  L.circle(nearC,{radius:nearR*1000,color:cs.getPropertyValue('--accent').trim(),weight:1.5,dashArray:'4 6',fill:false,interactive:false}).addTo(LM);
}
function nearMapHTML(){
  if(!nearC)return '<p class="small muted" style="margin:0">Pas de position connue pour ce code postal : la carte n’est pas disponible, la liste reste juste en dessous.</p>';
  if(SITE()){const ty0=new Set(nearAll.filter(([x])=>x[4]!=null).map(([x])=>x[6]));const types=['creche','micro','mam','am','domicile','rpe','autre'].filter(t=>ty0.has(t));
    return `<div class="choices seg" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="Zoom de la carte">${[2,5,12].map(r=>`<button type="button" id="nz-${r}" data-nz="${r}" aria-pressed="${nearR===r}">${r} km</button>`).join('')}</div>
    <div id="lmap" class="nmap" role="region" aria-label="Carte des lieux de garde"></div>
    <div class="legend"><span><i style="background:var(--surface);box-shadow:inset 0 0 0 2px var(--ink)"></i>Ton code postal</span>${types.map(t=>`<span><i style="background:${TC[t]}"></i>${NT[t]}</span>`).join('')}</div>
    <p class="small muted" style="margin:0">Touche un point pour voir le lieu. Tu peux déplacer et zoomer la carte avec tes doigts.</p>`}
  const W=340,C=170,Rp=148,sc=Rp/nearR,cos=Math.cos(nearC[0]*Math.PI/180);
  const leafNote=leafState==='loading'?'<p class="small muted" style="margin:0">La carte avec les rues se charge…</p>':leafState==='fail'?'<p class="small muted" style="margin:0">La carte avec les rues ne peut pas s\'afficher ici. Elle marche sur le site de Sereine.</p>':'';
  const order={autre:0,am:0.5,domicile:1,rpe:2,mam:3,micro:4,creche:5};
  const vis=nearAll.map((a,j)=>[a,j]).filter(([[x,d]])=>x[4]!=null&&d<=nearR).sort((a,b)=>order[a[0][0][6]]-order[b[0][0][6]]);
  const pos=x=>[C+(x[5]-nearC[1])*111.32*cos*sc,C-(x[4]-nearC[0])*110.57*sc];
  const dot=([[x,d],j],big)=>{const [px,py]=pos(x);const r=big?9:x[6]==='autre'?4.5:6;
    return `<g data-pt="${j}" tabindex="0" role="button" aria-label="${esc(x[0])}, ${d.toFixed(1).replace('.',',')} km"><circle class="hit" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="25"></circle><circle class="pt${big?' sel':''}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="${TC[x[6]]}"></circle></g>`};
  const pts=vis.filter(v=>v[1]!==nearSel).map(v=>dot(v,false)).join('')+(vis.find(v=>v[1]===nearSel)?dot(vis.find(v=>v[1]===nearSel),true):'');
  const RG={2:[0.5,1,2],5:[1,2,5],12:[3,6,12]}[nearR]||[nearR/4,nearR/2,nearR];
  const circ=RG.map(r=>`<circle class="ring" cx="${C}" cy="${C}" r="${(r*sc).toFixed(1)}"></circle>`).join('');
  const labs=RG.map(r=>`<text class="rl" x="${C}" y="${(C+r*sc+4).toFixed(1)}" text-anchor="middle" pointer-events="none">${String(r).replace('.',',')} km</text>`).join('');
  const rings=circ;
  const nIn=nearAll.filter(([x,d])=>x[4]!=null&&d<=nearR).length;
  const ty0=new Set(nearAll.filter(([x,d])=>d<=nearR).map(([x])=>x[6]));const types=['creche','micro','mam','am','domicile','rpe','autre'].filter(t=>ty0.has(t));
  const sel=nearSel>=0&&nearAll[nearSel]?nearAll[nearSel]:null;
  return `<div class="choices seg" style="grid-template-columns:repeat(3,1fr)" role="group" aria-label="Zoom de la carte">${[2,5,12].map(r=>`<button type="button" id="nz-${r}" data-nz="${r}" aria-pressed="${nearR===r}">${r} km</button>`).join('')}</div>
    <svg class="nmap" viewBox="0 0 ${W} ${W}" role="group" aria-label="Carte des ${nIn} lieux de garde à moins de ${nearR} km">${rings}${pts}
      <g pointer-events="none"><circle cx="${C}" cy="${C}" r="10" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"></circle><circle cx="${C}" cy="${C}" r="4" fill="var(--ink)"></circle></g>${labs}</svg>
    <div class="legend"><span><i style="background:var(--surface);box-shadow:inset 0 0 0 2px var(--ink)"></i>Ton code postal</span>${types.map(t=>`<span><i style="background:${TC[t]}"></i>${NT[t]}</span>`).join('')}</div>
    ${sel?`<div class="list">${nearItem(sel[0],sel[1],'a'+nearSel)}</div>`:`<p class="small muted" style="margin:0">Touche un point pour voir le lieu. ${nIn} lieu${nIn>1?'x':''} sur la carte.</p>`}${leafNote}`;
}
function nearLinks(){
  const cp=(S.cp||'').trim(); const ok=/^\d{5}$/.test(cp);
  if(!ok)return '<p class="small muted" style="margin:0">Tape tes 5 chiffres pour voir les gardes autour de toi.</p>';
  const m=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+' '+cp);
  return `<div class="btns">
    <a class="btn ghost sm" href="https://monenfant.fr" target="_blank" rel="noopener">Chercher sur monenfant.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
    <a class="btn ghost sm" href="${m('crèche')}" target="_blank" rel="noopener">Crèches sur la carte <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
    <a class="btn ghost sm" href="${m('micro-crèche')}" target="_blank" rel="noopener">Micro-crèches <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
    <a class="btn ghost sm" href="${m('relais petite enfance')}" target="_blank" rel="noopener">Relais Petite Enfance <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
  </div><p class="small muted" style="margin:8px 0 0">Sur monenfant.fr, tape ${esc(cp)} dans la recherche.</p>`;
}
/* Prix d'une crèche : barème national de la Caf 2026 (crèches publiques et associatives). Taux d'effort par heure selon les enfants à charge, ressources entre 814,62 € et 8 500 € par mois. Source : Caf, barème PSU 2026 (11/12/2025). Au 1/1/2027 : plancher 821,13 €, plafond et taux d'effort inchangés (caf.fr, documents des Caf 31 et 66, barème 2027 ; tour du 26/12). */
const PSU_MIN=today>=new Date(2027,0,1)?821.13:814.62;
const PSU=n=>n>=8?0.000206:n>=4?0.00031:n===3?0.000413:n===2?0.000516:0.000619;
function crCalc(){
  const A=S.aides, rev=(A.rev===''||A.rev==='ns')?null:+A.rev; if(rev===null)return null;
  const C=Object.assign({h:40,w:45},S.creche||{}), h=+C.h||0, w=Math.min(52,+C.w||0), k=S.nb;
  const kids=(A.kids===''?S.rank:+A.kids||0)+S.nb;
  const revM=Math.min(8500,Math.max(PSU_MIN,rev/12));
  const th=Math.round(revM*PSU(kids)*100)/100;
  const mois=th*h*w/12*k;
  const credit=Math.min(0.5*mois*12,1750*k)/12;
  return {th,mois,credit,k};
}
function crResHTML(){
  const c=crCalc();
  if(!c)return `<p class="small muted" style="margin:0">Indique les revenus de ton foyer pour voir le prix.</p>`;
  return `<div class="heroA" style="padding:20px"><span class="label">Prix estimé</span>
      <span class="bigA">≈ ${eur(c.th)}<span style="font-size:18px"> de l'heure</span></span>
      <span class="small">Soit ≈ ${eur0(c.mois)} par mois${c.k>1?' pour tes '+c.k+' bébés':''}. Et ≈ ${eur0(c.mois-c.credit)} après le crédit d'impôt, remboursé l'année suivante.</span></div>`;
}
function crecheHTML(){
  const C=S.creche||{}, A=S.aides, revOk=!(A.rev===''||A.rev==='ns');
  return `<section class="card" aria-labelledby="cr-t">
      <h3 id="cr-t">Combien coûte une crèche ?</h3>
      <p class="small muted" style="margin:0">Le prix dépend des revenus de ton foyer. Il est le même dans toutes les crèches publiques et associatives de France.</p>
      <details class="more" id="cr-det"${crOpen?' open':''}><summary>Combien ça va me coûter ? <span aria-hidden="true">›</span></summary><div class="detail" style="gap:14px">
      <label class="field">Revenus de ton foyer en 2025 (en € sur l'année)<input type="number" inputmode="numeric" id="cr-rev" min="0" step="100" placeholder="Ex. 42000" value="${revOk?esc(A.rev):''}">
        <span class="hint">Sur ton avis d'impôt 2025 : la ligne « revenu net imposable ». En couple, additionne les deux.</span></label>
      <div class="grid2">
        <label class="field">Heures par semaine<input type="number" inputmode="numeric" id="cr-h" min="1" max="60" step="1" value="${esc(C.h||40)}"></label>
        <label class="field">Semaines par an<input type="number" inputmode="numeric" id="cr-w" min="1" max="52" step="1" value="${esc(C.w||45)}"></label>
      </div>
      <div id="cr-res" aria-live="polite">${crResHTML()}</div>
      </div></details>
      <details class="more"><summary>Bon à savoir</summary><div class="detail">
        <span>Le prix est le même quel que soit l'âge de bébé. Plus tu as d'enfants à charge, plus le prix de l'heure baisse.${multi()?' Pour des jumeaux, chaque bébé paie le même prix de l\'heure.':''}</span>
        <span>Les micro-crèches et les crèches privées fixent leurs propres prix. Pour elles, la Caf aide avec « l'aide pour la garde » : regarde l'onglet Argent.</span>
        <span>Les repas et les couches sont en général compris. La crèche te donnera le prix exact.</span>
        <a href="https://monenfant.fr" target="_blank" rel="noopener">Simuler sur monenfant.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
      </div></details>
    </section>`;
}
const CAP_AM=8;
const eur=v=>v.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const capMsg=t=>t>CAP_AM?`La Caf ne prend en compte le coût de l'heure (salaire, repas et entretien compris) que jusqu'à environ 8 €. Au-dessus, la différence reste pour toi.`:`La Caf prend en compte le coût de l'heure (salaire, repas et entretien compris) jusqu'à environ 8 €. Ajoute les repas et l'entretien pour savoir si tu restes en dessous.`;
function vGarde(){
  const act=activeGarde().length; const acc=S.garde.some(g=>g.status==='Acceptée'); const rd=relanceDue().length;
  const rows=S.garde.map(g=>{
    const due=g.relance&&g.status!=='À contacter'&&parse(g.relance)<=today&&g.status!=='Refusée'&&g.status!=='Acceptée';
    const c=g.status==='Acceptée'?'ok':g.status==='Refusée'?'late':due?'soon':'idle';
    return `<div class="item${g.id===gJust?' hot':''}" id="gi-${g.id}"><div class="body">
      <div class="title">${esc(g.name)}${g.id===gJust?' <span class="st ok">Ajoutée ✓</span>':''}</div>
      <div class="meta"><span class="st ${c}">${esc(g.status)}</span><span>· ${esc(g.type)}</span>${g.status==='À contacter'?'<span>· à appeler</span>':g.relance&&c!=='ok'&&c!=='late'?`<span>· ${due?'relance à faire':'relance le '+fmt(parse(g.relance))}</span>`:''}</div>
      <div class="btns" style="margin-top:6px;align-items:center">
        <select class="inl" data-gstat="${g.id}" id="gs-${g.id}" aria-label="Statut : ${esc(g.name)}">${STATUSES.map(s=>`<option ${s===g.status?'selected':''}>${s}</option>`).join('')}</select>
        ${due?`<button class="btn sm" data-grel="${g.id}" id="gr-${g.id}" type="button">J'ai relancé</button>`:''}
        <button class="btn ghost sm" data-gdel="${g.id}" id="gd-${g.id}" type="button" aria-label="Retirer ${esc(g.name)}">Retirer</button>
      </div></div></div>`}).join('');
  const n=S.nounou; const nk=+n.k||S.nb; const monthly=n.t*n.h*Math.min(52,n.w)/12*nk;
  const summary=acc?'Une place est obtenue. Bravo !'
    :`${act===0?'Aucune garde suivie':act+' garde'+(act>1?'s':'')+' suivie'+(act>1?'s':'')}${rd?' · '+rd+' relance'+(rd>1?'s':'')+' à faire':''}. ${act===0?'Commence par ton code postal.':act<3?'Ajoute encore '+(3-act)+' lieu'+(3-act>1?'x':'')+' pour plus de chances.':'C’est bien, continue de relancer.'}`;
  const GT=[['Crèche','Crèche'],['Micro-crèche','Micro-crèche'],['Assistante maternelle','Nounou agréée'],['Garde à domicile','Nounou à la maison']];
  const form=gAdding?`<form class="card" id="gForm">
      <h3>Nouvelle garde</h3>
      <div class="field" role="group" aria-labelledby="g-type-l"><span id="g-type-l">C'est quoi ?</span>
        <div class="choices" style="grid-template-columns:1fr 1fr">${GT.map(([v,l])=>`<button type="button" id="gt-${v.replace(/\W+/g,'')}" data-gtype="${v}" aria-pressed="${gType===v}" style="min-height:52px">${l}</button>`).join('')}</div></div>
      <label class="field">Son nom<input id="g-name" required placeholder="${gType==='Assistante maternelle'||gType==='Garde à domicile'?'Ex. Sophie Martin':'Ex. Crèche Les Petits Pas'}"></label>
      <div class="field" role="group" aria-labelledby="g-sent-l"><span id="g-sent-l">Tu as déjà envoyé ta demande ?</span>
        <div class="choices" style="grid-template-columns:1fr 1fr"><button type="button" id="gs-oui" data-gsent="1" aria-pressed="${gSent}" style="min-height:52px">Oui</button><button type="button" id="gs-non" data-gsent="0" aria-pressed="${!gSent}" style="min-height:52px">Pas encore</button></div></div>
      <p class="small muted" style="margin:0">${gSent?'On te rappellera de relancer dans 2 semaines.':'Elle sera notée « À contacter ».'}</p>
      <div class="btns"><button class="btn" type="submit">Ajouter</button><button class="btn ghost" type="button" id="g-cancel" data-gcancel="1">Annuler</button></div>
    </form>`:`<button class="btn ghost wide" type="button" id="g-add" data-gadd="1">+ Ajouter une crèche ou une nounou</button>`;
  if(gView==='nounou')return vNounou();
  /* Tour du 12/12 : chercher une place d'abord, noter sa demande ensuite */
  const NEAR=`<section class="card" aria-labelledby="near-t">
      <h3 id="near-t">Près de chez toi</h3>
      <label class="field">Ton code postal<input type="text" inputmode="numeric" autocomplete="postal-code" maxlength="5" id="cp" placeholder="Ex. 33000" value="${esc(S.cp||'')}"></label>
      <a class="btn wide" id="mef-go" href="https://monenfant.fr/que-recherchez-vous" target="_blank" rel="noopener">Voir les places libres sur monenfant.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
      <p class="small muted" style="margin:-6px 0 0" id="mef-hint">Le site officiel de la Caf. Les nounous agréées y indiquent elles-mêmes leurs places libres. ${/^\d{5}$/.test(S.cp||'')?'Tape '+esc(S.cp)+' dans la recherche.':'Tape ton code postal dans la recherche.'}</p>
      <div id="near-list" aria-live="polite"></div>
      <details class="more"><summary>Chercher aussi ailleurs</summary><div id="near-links">${nearLinks()}</div></details>
      <details class="more"><summary>Comment trouver une place ?</summary><p class="detail" style="margin:0">monenfant.fr est le site officiel de la Caf : il liste les crèches, les nounous agréées (assistantes maternelles) et la garde à domicile. Le Relais Petite Enfance, un service gratuit de ta ville, connaît aussi les nounous qui ont de la place. Pour une crèche, la demande se fait à la mairie : demande la date de la prochaine commission, la réunion où les places sont attribuées.</p></details>
    </section>`;
  return `<div class="panel">
    ${phero('--c-sky','garde','Garde',acc?'Une place est trouvée':act?'Tu cherches, c\'est bien':'Trouvons une garde',summary,null)}
    ${gSeg()}
    ${form}
    ${gJust&&rows?`<section class="sect"><span class="label">Tes gardes</span><p class="sr" role="status">Garde ajoutée à ta liste.</p><div class="list">${rows}</div></section>`:''}
    ${NEAR}
    ${multi()?`<div class="note"><b>${S.nb} places en même temps</b><span>Dis-le dans chaque demande. Une nounou agréée doit avoir le droit d'accueillir ${S.nb} bébés ensemble : demande-le-lui.</span></div>`:''}
    ${rows&&!gJust?`<section class="sect"><span class="label">Tes gardes</span><div class="list">${rows}</div></section>`:''}
    ${crecheHTML()}
  </div>`;
}

