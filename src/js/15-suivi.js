/* ---------- Mon suivi : calendrier officiel des examens (service-public.fr R41832, A15640) ---------- */
const SUIVI=[
 [3,'c1',"1re consultation prénatale","Avant la fin du 3e mois : examen complet, prise de sang, et déclaration de grossesse."],
 [3,'e1',"1re échographie","L'échographie de datation. Remboursée à 70 %."],
 [4,'c2',"2e consultation prénatale",""],
 [4,'done:epp',"Rendez-vous pour parler de toi (entretien prénatal)","Obligatoire, après la déclaration de grossesse. Remboursé à 100 %. C'est le moment de parler de toi."],
 [4,'dent',"Examen bucco-dentaire","Possible dès le 4e mois, remboursé à 100 % jusqu'à 6 mois après la naissance."],
 [5,'c3',"3e consultation prénatale","Avec une prise de sang."],
 [5,'e2',"2e échographie","Elle regarde la croissance et la morphologie de bébé. Remboursée à 70 %."],
 [6,'c4',"4e consultation prénatale","Avec une prise de sang."],
 [6,'i:100',"Remboursement à 100 %","Dès le 1er jour du 6e mois, tous tes frais médicaux remboursables sont pris en charge à 100 %, jusqu'à 12 jours après la naissance."],
 [7,'c5',"5e consultation prénatale",""],
 [7,'e3',"3e échographie","Elle regarde le placenta et la position de bébé. Prise en charge à 100 %."],
 [7,'i:prep',"Préparation à la naissance","Les séances commencent souvent au 7e mois. Remboursées à 100 % avec une sage-femme ou un médecin. Tu y as droit dès la déclaration de grossesse."],
 [8,'c6',"6e consultation prénatale",""],
 [8,'anes',"Consultation avec l'anesthésiste","Obligatoire au 8e mois, même si tu ne prévois pas de péridurale."],
 [9,'c7',"7e consultation prénatale","La dernière avant la naissance."]
];
function suivRow(m,id,t,x,hot){
  if(id.startsWith('i:'))return `<div class="item${hot?' hot':''}"><div class="body"><span class="title">${t}</span><span class="small muted">${x}</span></div></div>`;
  const [k,i]=id.includes(':')?id.split(':'):['suivi',id]; const on=!!S[k][i];
  return `<div class="item ${on?'done':''}${hot&&!on?' hot':''}"><input type="checkbox" class="check" id="${k}-${i}" data-ck="${k}" data-ckid="${i}" ${on?'checked':''}><div class="body"><label class="title" for="${k}-${i}">${t}</label>${x?`<span class="small muted">${x}</span>`:''}</div></div>`;
}
function vSuivi(){
  const {start}=refs(); const days=Math.max(0,diff(today,start)); const mois=Math.min(9,Math.max(1,Math.ceil(Math.max(1,days-14)/30.44)));
  const months=[...new Set(SUIVI.map(r=>r[0]))];
  const block=(m,hot)=>`<section class="sect" style="gap:10px"><h3 class="mo">${m===mois?'Ce mois-ci · ':''}${m}e mois</h3><div class="tcards">${SUIVI.filter(r=>r[0]===m).map(r=>suivRow(...r,hot)).join('')}</div></section>`;
  const past=months.filter(m=>m<mois), next=months.filter(m=>m>=mois);
  const open=SUIVI.filter(r=>r[0]<mois&&!r[1].startsWith('i:')).filter(r=>{const [k,i]=r[1].includes(':')?r[1].split(':'):['suivi',r[1]];return !S[k][i]}).length;
  return `<div class="panel">
    <button type="button" class="lnk" data-go="accueil" style="align-self:flex-start">‹ Accueil</button>
    ${phero('--c-sand','steps','Mon suivi',mois+'e mois de grossesse','Les rendez-vous officiels, mois par mois. Coche-les quand c\'est fait.',null)}
    <button type="button" class="lnk" data-go="rembourse" style="align-self:flex-start;margin-top:-16px">Ce qui est remboursé ›</button>
    ${past.length?`<details class="more"><summary>Les mois passés${open?' · '+open+' à cocher si c\'est fait':''}</summary><div class="sect" style="gap:16px">${past.map(m=>block(m,false)).join('')}</div></details>`:''}
    ${next.map(m=>block(m,m===mois)).join('')}
    <p class="small muted" style="margin:0">Calendrier officiel du suivi de grossesse (service-public.fr). Ta sage-femme ou ton médecin peut l'adapter, par exemple pour des jumeaux : suis toujours ses rendez-vous.</p>
  </div>`;
}

