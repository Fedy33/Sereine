/* ---------- Argent ---------- */
const TPL={
  cpam:`Bonjour,\n\nJe suis en congé maternité depuis le {debut}. Je n'ai pas reçu le versement de mes indemnités journalières attendu vers le {prevu}.\n\nMon employeur a transmis l'attestation de salaire le [date]. Pouvez-vous m'indiquer ce qui bloque et la date prévue du paiement ?\n\nCette attente me met en difficulté financière avec l'arrivée de mon bébé. Si besoin, je souhaite être mise en relation avec le service social de l'Assurance maladie.\n\nMerci,\n{nom} — n° de sécurité sociale : {secu}`,
  csn:`Bonjour,\n\nJe suis en congé supplémentaire de naissance depuis le [date]. Je n'ai pas reçu les indemnités attendues vers le {prevu}.\n\nMon employeur a transmis ma demande le [date]. Pouvez-vous m'indiquer ce qui bloque et la date prévue du paiement ?\n\nMerci,\n{nom} — n° de sécurité sociale : {secu}`,
  pat:`Bonjour,\n\nJe suis en congé de paternité et d'accueil de l'enfant depuis le [date]. Je n'ai pas reçu les indemnités journalières attendues vers le {prevu}.\n\nPouvez-vous m'indiquer s'il manque une pièce et quand le versement est prévu ?\n\nMerci,\n{nom2} — n° de sécurité sociale : [son numéro]`,
  ind:`Bonjour,\n\nJe suis travailleuse indépendante, en congé maternité depuis le {debut}. J'ai arrêté mon activité le [date].\n\nJe n'ai pas reçu {moitie} moitié de l'allocation forfaitaire de repos maternel, attendue vers le {prevu}. Pouvez-vous m'indiquer s'il manque une pièce et quand le versement est prévu ?\n\nMerci,\n{nom} — n° de sécurité sociale : {secu}`,
  caf:`Bonjour,\n\nJe n'ai pas reçu {quoi} attendue vers le {prevu}.\n\nMa grossesse a été déclarée le {decl} et mon dossier est à jour. Pouvez-vous me dire s'il manque une pièce et quand le versement est prévu ?\n\nMerci,\n{nom} — n° allocataire : {caf}`
};
function payRow(p){
  const [c,l]=payState(p); const got=!!S.received[p.id]; const due=p.d<=today&&!got;
  return `<div class="item ${got?'done':''}"><div class="body">
    <span class="title">${esc(p.t)}</span>
    <div class="meta"><span class="st ${c}">${l}</span><span>· ${p.org}${c!=='idle'?' · '+fmt(p.d):''}</span>${payAmt(p)?`<span>· ${payAmt(p)}</span>`:''}</div>${p.d>today&&!got?'':''}
    ${!got&&p.d>add(today,3)?`<p class="small muted" style="margin:2px 0 0">Rien à faire d'ici là. L'argent est déjà sur ton compte ? Touche « C'est arrivé ».</p><div class="btns" style="margin-top:6px"><button class="btn ghost sm" type="button" id="pr-${p.id}" data-pay="${p.id}" aria-label="C'est arrivé : ${esc(p.t)}">C'est arrivé</button></div>`:`<div class="btns" style="margin-top:6px">${got
      ?`<button class="btn ghost sm" type="button" id="pu-${p.id}" data-unpay="${p.id}" aria-label="Annuler : ${esc(p.t)}">Annuler</button>`
      :`<button class="btn ghost sm" type="button" id="pr-${p.id}" data-pay="${p.id}" aria-label="C'est arrivé : ${esc(p.t)}">C'est arrivé</button>${due&&!S.asked[p.id]?`<button class="btn ghost sm" type="button" id="pn-${p.id}" data-ans-no="${p.id}">Pas encore</button>`:''}`}</div>`}
    ${c==='late'?`<details class="more"><summary>Que faire ?</summary><div class="detail">
      <span><b>1.</b> Regarde les messages de ton espace ${p.kind!=='caf'?'ameli':'Caf'} : il manque souvent un papier${p.kind==='pat'?" (l'attestation de salaire ou l'acte de naissance)":p.kind==='ind'?" (l'attestation d'arrêt de ton activité)":p.kind==='cpam'?" (l'attestation de salaire de ton employeur)":p.kind==='csn'?" (la demande transmise par ton employeur)":''}.</span>
      <span><b>2.</b> Envoie ce message depuis ton espace en ligne :</span>
      ${tplInner(p.id,TPL[p.kind],{debut:fmtY(add(parse(S.dpa),-conge().pre*7)),prevu:fmtY(p.d),quoi:/^p-prime/.test(p.id)?'la prime de naissance':/^p-ab/.test(p.id)?"l'allocation de base de "+p.d.toLocaleDateString('fr-FR',{month:'long'}):'',moitie:p.id==='p-afrm1'?'la 1re':p.id==='p-afrm2'?'la 2e':''},p.t)}
      <span><b>3.</b> Du mal à payer tes factures ? Demande le service social de ${p.kind!=='caf'?"l'Assurance maladie":'la Caf'}.</span>
      <span><b>4.</b> Toujours rien après ta réclamation ? Contacte le médiateur de ta caisse.</span>
    </div></details>`:''}
  </div></div>`;
}
let argView=null, aCalc=false;
/* Plafonds de ressources PAJE du 1/1 au 31/12/2027, sur les revenus de 2025 : prime et taux partiel 29 961 € (+12 043 € si 2 revenus ou parent isolé), taux plein 25 077 € (+10 079 €) ; +25 % par enfant pour les 2 premiers, +30 % ensuite (arrêté du 18/12/2026, JO n° 301 du 26/12/2026, NOR SFHS2634573A ; tour du 1/1/2027). Avant : barème Caf 2026 sur revenus 2024 (37 118 €…). */
const PL={partiel:{b:[37451,44942,53930,62918],m:[49494,56985,65973,74961],s:8988},plein:{b:[31346,37616,45139,52662],m:[41425,47695,55218,62741],s:7523}};
const plaf=(t,n,maj)=>{const a=PL[t][maj?'m':'b'];return n<=4?a[n-1]:a[3]+(n-4)*PL[t].s};
const AFP={max:[79980,86644,93308],med:[106604,113268,119932]};
const AFM={2:[152.25,76.13,38.06],3:[347.32,173.66,86.83],4:[542.38,271.19,135.60]}, AFX=[195.07,97.53,48.77];
const afPl=(tr,n)=>n<=4?AFP[tr][n-2]:AFP[tr][2]+(n-4)*6664;
const afAmt=(n,i)=>n<=4?AFM[n][i]:AFM[4][i]+(n-4)*AFX[i];
const eur0=v=>Math.round(v).toLocaleString('fr-FR')+'\u00a0€';
/* Messages tout prêts : ses infos (nom, numéros) s'ajoutent toutes seules. Gardées sur le téléphone, dans sereine-v1. */
const ME_F={nom:['Ton prénom et ton nom','Ex. Julie Martin','text'],secu:['Ton numéro de sécurité sociale','Sur ta carte Vitale','text'],caf:['Ton numéro allocataire Caf','En haut de ton espace caf.fr','text'],nom2:['Prénom et nom du second parent','Ex. Thomas Martin','text'],emp:['Nom de ton employeur','Ex. Boulangerie Durand','text'],decl:['Date de ta déclaration de grossesse','','date']};
const HOLD={nom:'Prénom Nom',secu:'numéro',caf:'numéro',nom2:'Prénom Nom',emp:'employeur',debut:'date',prevu:'date',decl:'date',quoi:'la prime de naissance / l\'allocation de base',moitie:'la 1re / la 2e'};
const fillT=(t,c)=>String(t).replace(/\{(\w+)\}/g,(m,k)=>{if(!(k in HOLD))return m;let v=((c&&c[k])||(S.me[k]||'')).toString().trim();if(ME_F[k]&&ME_F[k][2]==='date'&&/^\d{4}-\d{2}-\d{2}$/.test(v))v=fmtY(parse(v));return v||'['+HOLD[k]+']'});
const leftT=t=>/\[[^\]]+\]/.test(t)?'Il reste à compléter ce qui est entre crochets [ ].':'Tout est rempli. Tu n\'as plus qu\'à copier.';
function tplInner(id,txt,ctx,nm){
  const srn=nm?`<span class="sr"> : ${esc(nm)}</span>`:'';
  const keys=[...new Set((String(txt).match(/\{(\w+)\}/g)||[]).map(x=>x.slice(1,-1)).filter(k=>ME_F[k]))];
  const filled=fillT(txt,ctx);
  return `${keys.length?`<span class="small muted">Remplis une seule fois : tes infos s'ajoutent dans tous les messages. Elles restent sur ton téléphone.</span>`+keys.map(k=>`<label class="field">${ME_F[k][0]}<input type="${ME_F[k][2]}" data-me="${k}" autocomplete="off" placeholder="${esc(ME_F[k][1])}" value="${esc(S.me[k]||'')}"></label>`).join(''):''}
  <textarea class="tpl" id="tpl-${id}" data-raw="${esc(txt)}" data-ctx="${esc(JSON.stringify(ctx||{}))}" aria-label="Message à copier">${esc(filled)}</textarea>
  <span class="small muted" data-left="tpl-${id}">${leftT(filled)}</span>
  <div class="btns" style="align-items:center"><button class="btn sm" type="button" id="cp-btn-${id}" data-copy="tpl-${id}">Copier le message${srn}</button>${canShare()?`<button class="btn ghost sm" type="button" id="sh-btn-${id}" data-share="tpl-${id}">Envoyer…${srn}</button>`:''}<span class="small muted" id="cp-tpl-${id}" aria-live="polite"></span></div>`;
}
const canShare=()=>{try{return !!navigator.share}catch(_){return false}};
function tplBox(id,txt,ctx,sum,nm){return `<details class="more"><summary>${sum||'Préparer le message tout prêt'}${nm?`<span class="sr"> : ${esc(nm)}</span>`:''}</summary><div class="detail">${tplInner(id,txt,ctx,nm)}</div></details>`}
function refreshTpl(){document.querySelectorAll('textarea[data-raw]').forEach(t=>{if(t.dataset.edited)return;let c={};try{c=JSON.parse(t.dataset.ctx||'{}')}catch(_){}t.value=fillT(t.dataset.raw,c);const l=document.querySelector('[data-left="'+t.id+'"]');if(l)l.textContent=leftT(t.value)})}
const LT={
  prime:()=>{const {dpa}=refs();const bb=S.nb===2?'des jumeaux':S.nb>=3?'des triplés':'un bébé';return `Bonjour,\n\nJ'attends ${bb} pour le ${fmtY(dpa)}. Ma grossesse a été déclarée le {decl}.\n\nPouvez-vous me confirmer que ma demande de prestation d'accueil du jeune enfant (prime à la naissance et allocation de base) est bien enregistrée, et me dire s'il manque une pièce ?\n\nMerci,\n{nom} — n° allocataire : {caf}`},
  csn:()=>{const {dpa,B,born}=refs();return `Objet : demande de congé supplémentaire de naissance\n\nMadame, Monsieur,\n\nJe vous informe que je souhaite prendre un congé supplémentaire de naissance [d'un mois / de deux mois], à partir du [date], à la suite de mon congé de maternité.\n\n[Je le prendrai en une seule fois. / Je le prendrai en deux périodes d'un mois : du … au …, puis du … au ….]\n\nMon enfant ${born?'est né le '+fmtY(B):'doit naître le '+fmtY(dpa)}.\n\nJe vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.\n\n{nom}\n\n(À envoyer en recommandé avec accusé de réception, ou à remettre en main propre contre récépissé.)`},
  pat:()=>{const {dpa}=refs();const n=pat();return `Objet : congé de naissance et congé de paternité et d'accueil de l'enfant\n\nMadame, Monsieur,\n\nLa naissance de ${multi()?'nos enfants':'notre enfant'} est prévue le ${fmtY(dpa)}.\n\nJe prendrai les 3 jours de congé de naissance, puis mon congé de paternité et d'accueil de l'enfant de ${n} jours : 4 jours tout de suite après, puis [nombre] jours du [date] au [date].\n\nJe vous confirmerai les dates exactes après la naissance.\n\nJe vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.\n\n{nom2}`},
  emp:fp=>{const {dpa}=refs();const c=conge();const deb=add(dpa,-c.pre*7), fin=add(dpa,c.post*7-1);
    return `À l'attention de ${fp?'mon chef de service':'{emp}'}\n\nObjet : ${fp?'demande de congé de maternité':'déclaration de grossesse et dates de congé de maternité'}\n\nMadame, Monsieur,\n\nJe vous informe que je suis enceinte${S.nb===2?' de jumeaux':S.nb>=3?' de triplés':''}. La naissance est prévue le ${fmtY(dpa)}.\n\nJe prendrai mon congé de maternité du ${fmtY(deb)} au ${fmtY(fin)}, soit ${c.pre+c.post} semaines. Ces dates pourront changer selon la date réelle de la naissance.\n\n${fp?'Vous trouverez ci-joint ma déclaration de grossesse.':"Vous trouverez ci-joint mon certificat de grossesse. Merci d'envoyer mon attestation de salaire à l'Assurance maladie dès le début de mon congé."}\n\nJe vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.\n\n{nom}\n\n(À remettre en main propre contre récépissé, ou à envoyer en recommandé avec accusé de réception.)`}
};
function stepLetter(s){const j=job(),j2=job2();
  if(s.id==='emp')return [LT.emp(false),'Préparer le courrier pour ton employeur'];
  if(s.id==='emp-fp')return [LT.emp(true),'Préparer le courrier pour ton administration'];
  if(s.id==='secondprev'&&(j2==='sal'||j2==='fp'))return [LT.pat(),'Préparer le courrier du second parent'];
  if(s.id==='second'&&(j2==='sal'||j2==='fp'))return [LT.pat(),'Préparer le courrier du second parent'];
  if(s.id==='csn'&&(j==='sal'||j==='fp'))return [LT.csn(),'Préparer la demande de congé'];
  if(s.id==='prime')return [LT.prime(),'Préparer le message pour la Caf'];
  return null}
function matCard(brut,c){
  const wk=c.pre+c.post, j=job();
  if(j==='fp')return ['Ton salaire pendant le congé maternité','<span class="amt">Ton salaire complet</span><span class="small muted">Traitement, indemnité de résidence et supplément familial versés en entier</span>','Pendant tout ton congé.',"Fonctionnaire : ton administration te paie, sans passer par l'Assurance maladie. Contractuelle : tu gardes aussi ton salaire en entier, ton administration récupère les indemnités. En CDD, le congé s'arrête à la fin du contrat.",['service-public.fr','https://www.service-public.gouv.fr/particuliers/vosdroits/F519'],null];
  if(j==='ind')return ['Aides de congé maternité (indépendante)',`<span class="amt">${eur(AFRM)} + ${eur(IJF)} par jour</span><span class="small muted">Soit ≈ ${eur0(AFRM+IJF*wk*7)} pour tes ${wk} semaines, si tu arrêtes tout ce temps</span>`,"L'allocation est versée en 2 moitiés : au début du congé, puis après 8 semaines. Les indemnités, pour chaque jour d'arrêt.","Il faut avoir payé tes cotisations depuis au moins 6 mois et arrêter au moins 8 semaines, dont 6 après la naissance. Envoie ton arrêt à ta caisse d'assurance maladie. Revenus de moins de 4 582 € par an en moyenne : l'allocation baisse à "+eur(AFRM/10)+" et les indemnités aussi, demande le montant à ta caisse.",['service-public.fr','https://entreprendre.service-public.gouv.fr/vosdroits/F23890'],null];
  if(j==='micro')return ['Aides de congé maternité (micro-entreprise)','<span class="amt">Jusqu\'à '+eur(AFRM)+' + '+eur(IJF)+' par jour</span><span class="small muted">Le montant dépend de ton revenu : demande-le à ta caisse d\'assurance maladie</span>',"Une allocation de repos, puis des indemnités pour chaque jour d'arrêt.","Il faut avoir payé tes cotisations depuis au moins 6 mois et arrêter au moins 8 semaines, dont 6 après la naissance. Si ton revenu est faible, les montants baissent beaucoup : ta caisse te dira combien tu touches.",['service-public.fr','https://entreprendre.service-public.gouv.fr/vosdroits/F36708'],null];
  if(j==='agri')return ['Remplacement pendant ton congé (MSA)','<span class="amt no">La MSA paie ton remplacement</span><span class="small muted">Sinon, '+eur(IJF_MSA)+' bruts par jour si personne ne peut te remplacer</span>','Pendant ton congé, au moins 8 semaines.',"Demande-le à la MSA au moins 20 jours avant ton arrêt. Le service de remplacement est payé directement. Si tu embauches toi-même, la MSA rembourse le salaire.",['msa.fr','https://www.msa.fr'],null];
  if(j==='sans')return ['Indemnités de congé maternité','<span class="amt no">Pas pour toi, sans emploi</span><span class="small muted">Sauf si ton dernier emploi salarié s\'est arrêté il y a moins de 12 mois</span>','—',"Dans ce cas, choisis « Demandeuse d'emploi » dans ta situation. Si tu touches le RSA, il continue pendant le congé. La prime de naissance et l'allocation de base ne dépendent pas du travail.",['service-public.fr','https://www.service-public.gouv.fr/particuliers/vosdroits/F2265'],null];
  /* Tour du 27/12 : le salaire se donne depuis la carte (bouton qui ouvre la case et y met le curseur) */
  let a4='<span class="amt">Jusqu\'à environ 104 € par jour</span><button type="button" class="lnk" id="brut-go" data-brutgo="1" style="align-self:flex-start;padding:0">Calculer avec mon salaire <span aria-hidden="true">›</span></button>';
  if(brut){const d=Math.min(104.02,Math.max(11.12,Math.min(brut,PSS)*3/91.25*0.79));a4=`<span class="amt">≈ ${eur(d)} par jour</span><span class="small muted">Soit ≈ ${eur0(d*wk*7)} pour tes ${wk} semaines</span>`}
  if(j==='cho')return ['Indemnités de congé maternité',a4,'Tous les 14 jours, pendant ton congé.',"Tu y as droit si tu touches l'allocation chômage, si tu l'as touchée dans les 12 derniers mois, ou si ton dernier emploi salarié s'est arrêté il y a moins de 12 mois. Elles sont calculées sur tes salaires d'avant le chômage. Ton allocation chômage est mise en pause, sans être perdue.",['francetravail.fr','https://www.francetravail.fr/candidat/vos-droits-et-demarches/vos-changements-de-situation/declarer-un-conge-maternite-a-po.html'],null];
  return ['Indemnités de congé maternité',a4,'Tous les 14 jours, pendant ton congé.',"Ton employeur envoie ton attestation de salaire à l'Assurance maladie. Tu n'as rien à demander, mais rappelle-le-lui.",['ameli.fr','https://www.ameli.fr'],null];
}
function aidesResults(){
  const A=S.aides; const kids=A.kids===''?S.rank:+A.kids||0; const n=kids+S.nb; const maj=A.sit!=='couple1';
  const rev=(A.rev===''||A.rev==='ns')?null:+A.rev; const brut=A.brut===''?null:+A.brut;
  const {dpa,B,born}=refs(); const c=conge(); const pat=multi()?32:25;
  const bb=S.nb===2?'des jumeaux':S.nb>=3?'des triplés':'un bébé';
  const R=[];
  const need=t=>aCalc?'<span class="amt no">Choisis ta situation et indique tes revenus plus bas</span>':'<button type="button" class="lnk" data-acalc="1" style="align-self:flex-start;padding:0" aria-label="Voir mon montant : '+t+'">Voir mon montant <span aria-hidden="true">›</span></button>'; const known=!!A.sit&&rev!==null;
  /* Tour du 18/12 : sans les revenus, le montant officiel s'affiche tout de suite (barème Caf au 1/4/2026), avec un lien pour vérifier */
  const vlink=t=>aCalc?'':'<button type="button" class="lnk" data-acalc="1" style="align-self:flex-start;padding:0" aria-label="Vérifier avec mes revenus : '+t+'">Vérifier avec mes revenus <span aria-hidden="true">›</span></button>';
  /* Prime */
  let a1=`<span class="amt">${S.nb>1?eur(1093.08*S.nb):'1\u00a0093,08\u00a0€'}</span><span class="small muted">${S.nb>1?S.nb+' primes de 1\u00a0093,08\u00a0€, une par bébé, si ton foyer ne gagne pas trop':'Si ton foyer ne gagne pas trop'}</span>${vlink('prime à la naissance')}`; if(known){const pp=plaf('partiel',n,maj);a1=rev<=pp?`<span class="amt">${eur(1093.08*S.nb)}</span>${S.nb>1?`<span class="small muted">${S.nb} primes de 1 093,08 €</span>`:''}`:rev<=pp*1.05?`<span class="amt no">Juste au-dessus de la limite (${eur0(pp)} par an) : vérifie avec le simulateur de la Caf</span>`:`<span class="amt no">Pas pour toi : ton foyer gagne plus de ${eur0(pp)} par an</span>`}
  const iPr=R.length; R.push(['Prime à la naissance',a1,'Versée au 7e mois de grossesse.',"Ton médecin ou ta sage-femme déclare ta grossesse avant la fin du 3e mois. Ensuite, sur caf.fr, demande la prestation d'accueil du jeune enfant et déclare tes revenus.",['caf.fr','https://www.caf.fr'],['caf',LT.prime()]]);
  /* Allocation de base */
  let a2=`<span class="amt">Jusqu'à ${eur(198.16*S.nb)} par mois</span><span class="small muted">${S.nb>1?'198,16\u00a0€ par bébé, s':'S'}elon tes revenus</span>${vlink('allocation de base')}`; if(known){const ab1=rev<=plaf('plein',n,maj)?198.16:rev<=plaf('partiel',n,maj)?99.09:0;a2=ab1?`<span class="amt">${eur(ab1*S.nb)} par mois</span>${S.nb>1?`<span class="small muted">${S.nb} allocations de ${eur(ab1)}, une par bébé</span>`:''}`:'<span class="amt no">Pas pour toi : ton foyer gagne trop</span>'}
  const iAb=R.length; R.push(['Allocation de base',a2,'Chaque mois, du mois qui suit la naissance jusqu\'aux 3 ans de bébé.'+(multi()?' Pour des naissances multiples, une allocation par bébé.':''),"Rien de plus à faire : c'est la même demande que la prime. Envoie l'acte de naissance à la Caf.",null,null]);
  /* Allocations familiales */
  if(n>=2){let a3=need('allocations familiales'); if(known){const i=rev<=afPl('max',n)?0:rev<=afPl('med',n)?1:2;a3=`<span class="amt">${eur(afAmt(n,i))} par mois</span><span class="small muted">Pour ${n} enfants</span>`}
    R.push(['Allocations familiales',a3,'Chaque mois, dès que tu as 2 enfants à charge.',"Automatique quand la Caf a l'acte de naissance. Vérifie dans ton espace Caf.",null,null]);}
  /* Indemnités maternité */
  const iMat=R.length; R.push(matCard(brut,c));
  /* Congé de naissance */
  const CSA={sal:['<span class="amt">70 % du salaire net, puis 60 %</span><span class="small muted">Pour chaque parent, dans la limite de '+PSS.toLocaleString('fr-FR').replace(/\s/g,'&nbsp;')+'&nbsp;€ par mois</span>',"Écris à ton employeur 1 mois avant le début. Il transmet lui-même la demande à l'Assurance maladie."],
    fp:['<span class="amt">70 % de ton traitement, puis 60 %</span><span class="small muted">Ton indemnité de résidence et ton supplément familial restent payés en entier</span>',"Fais ta demande écrite à ton administration 1 mois avant le début."],
    ind:['<span class="amt">46,09 € par jour, puis 39,50 €</span><span class="small muted">Montants bruts. 6,58 € par jour si tes revenus sont très faibles (moins de 4 582 € par an en moyenne)</span>',"Arrête complètement ton activité. Fais la demande en ligne à ta caisse d'assurance maladie, au plus tard la veille du début, avec une attestation d'arrêt d'activité."],
    micro:['<span class="amt no">À vérifier avec ta caisse</span><span class="small muted">Les sites officiels ne précisent pas encore les règles des micro-entrepreneuses</span>',"Demande à ta caisse d'assurance maladie si tu y as droit et combien tu toucherais."],
    agri:['<span class="amt no">Ton remplacement payé par la MSA</span><span class="small muted">Ou des indemnités si personne ne peut te remplacer</span>',"Demande-le à la MSA au moins 20 jours avant le début."],
    cho:['<span class="amt">70 % puis 60 %</span><span class="small muted">Si tu touches l\'allocation chômage. Elle est mise en pause pendant ce congé</span>',"Préviens France Travail 1 mois avant, puis fais la demande à l'Assurance maladie."],
    sans:['<span class="amt no">Pas pour toi</span><span class="small muted">Il faut travailler ou toucher le chômage. Le second parent peut le prendre s\'il travaille</span>',"Si le second parent travaille, il prévient son employeur 1 mois avant."]}[job()];
  const iCsn=R.length; R.push(['Congé de naissance (1 ou 2 mois)',CSA[0],'À commencer dans les 9 mois après la naissance. Plus tard dans certains cas'+(multi()?', par exemple pour des jumeaux':' (naissance multiple, bébé hospitalisé)')+'.',CSA[1]+" Déclare aussi ses indemnités à la Caf. Avec le RSA, la prime d'activité ou l'AAH : dans ta déclaration de chaque trimestre. Le congé parental payé (PreParE) et, pour le même bébé, l'aide pour la garde s'arrêtent pendant ce congé (sauf bébé né avant juillet 2026 déjà gardé).",job()==='ind'||job()==='micro'?['service-public.fr','https://entreprendre.service-public.gouv.fr/vosdroits/F39686']:job()==='fp'?['service-public.fr','https://www.service-public.gouv.fr/particuliers/vosdroits/F39693']:['service-public.fr','https://www.service-public.gouv.fr/particuliers/vosdroits/F39685'],job()==='sal'||job()==='fp'?['csn',LT.csn()]:null]);
  /* Second parent */
  const j2=job2(), b2=A.brut2===''?null:+A.brut2;
  const amt2=j2==='sal'||j2==='cho'?(b2?`<span class="amt">≈ ${eur(ijSal(b2))} par jour</span><span class="small muted">Soit ≈ ${eur0(ijSal(b2)*pat)} pour ses ${pat} jours${j2==='sal'?', plus 3 jours payés par son employeur':''}</span>`:`<span class="amt">${pat} jours${j2==='sal'?' + 3 jours':''}</span><span class="small muted">Jusqu'à environ 104 € par jour. Indique son salaire brut plus haut pour une estimation</span>`)
    :j2==='fp'?`<span class="amt">${pat} jours + 3 jours</span><span class="small muted">Son salaire complet est maintenu</span>`
    :j2==='ind'?`<span class="amt">${eur(IJF)} par jour</span><span class="small muted">Soit ${eur0(IJF*pat)} pour ses ${pat} jours</span>`
    :j2==='micro'?`<span class="amt">Jusqu'à ${pat} jours</span><span class="small muted">Le montant dépend de son revenu : à demander à sa caisse</span>`
    :j2==='agri'?`<span class="amt">${pat} jours</span><span class="small muted">Son remplacement payé par la MSA</span>`
    :`<span class="amt no">Pas de congé payé</span><span class="small muted">Sans emploi depuis plus de 12 mois</span>`;
  R.push(['Congé du second parent'+(job2K()?' ('+jobName2()+')':''),amt2,'Dans les 6 mois après la naissance.',SEC[j2].x()+" Congé de naissance : "+SEC[j2].csn,[j2==='agri'?'msa.fr':'service-public.fr',SEC[j2].l],j2==='sal'||j2==='fp'?['pat',LT.pat()]:null]);
  /* PreParE */
  const dur=A.sit==='seule'?(n<=1?"jusqu'au 1er anniversaire de bébé":"jusqu'aux 3 ans du plus jeune"):(n<=1?"6 mois par parent, avant le 1er anniversaire":"jusqu'à 24 mois par parent, avant les 3 ans du plus jeune");
  R.push(['Si tu arrêtes de travailler pour bébé (PreParE)','<span class="amt">459,69 € par mois</span><span class="small muted">Payé par la Caf si tu arrêtes de travailler. 297,17 € à mi-temps</span>',dur.charAt(0).toUpperCase()+dur.slice(1)+', moins les mois de congé maternité indemnisés.'+(job()==='cho'?' Pour un 1er enfant, les mois de chômage indemnisé ne comptent pas dans ces trimestres. Tes allocations chômage sont mises en pause pendant la PreParE.':job()==='sans'?' Sans emploi depuis longtemps, tu n\'y as en général pas droit.':''),"Il faut avoir cotisé 8 trimestres sur les 2, 4 ou 5 dernières années selon ton nombre d'enfants. Après la fin du congé maternité, envoie à la Caf le formulaire de demande du congé parental (sur caf.fr, n° 12324). Pas encore allocataire ? Ajoute la déclaration de situation (n° 11423).",['service-public.fr','https://www.service-public.gouv.fr/particuliers/vosdroits/F32485'],null]);
  /* Garde */
  const iGa=R.length; R.push(["Aide de la Caf pour payer la garde",'<span class="amt no">Selon les heures et tes revenus</span><span class="small muted">La Caf prend en compte jusqu\'à environ 8 € de l\'heure pour une assistante maternelle (repas et entretien compris)</span>','Chaque mois, pendant la garde.',"Demande-la sur caf.fr dès que la garde commence. Pour une assistante maternelle, ça ouvre ton compte Pajemploi."+(job()==='cho'?" Le chômage indemnisé compte comme un travail pour y avoir droit.":job()==='sans'?" Il faut en principe travailler. Exceptions : étudiante, RSA avec inscription à France Travail, AAH ou ASS. Vérifie ta situation sur service-public.fr.":""),job()==='sans'?['service-public.fr','https://www.service-public.gouv.fr/particuliers/vosdroits/F39152']:['caf.fr','https://www.caf.fr'],null]);
  R.push(["Crédit d'impôt pour la garde",'<span class="amt">Jusqu\'à 1 750 € par enfant et par an</span><span class="small muted">50 % des frais de crèche ou d\'assistante maternelle, avant ses 6 ans</span>','Au moment de ta déclaration de revenus.',"Dans ta déclaration de revenus, indique ce que tu as payé pour la garde, moins l'aide de la Caf (cases 7GA à 7GC).",['impots.gouv.fr','https://www.impots.gouv.fr'],null]);
  R.push(["Aide à domicile de la Caf",'<span class="amt no">Tu paies selon tes revenus</span>','Pendant la grossesse ou après la naissance.',"Regarde d'abord ta mutuelle, puis contacte un service d'aide à domicile qui travaille avec la Caf.",['caf.fr','https://caf.fr/allocataires/aides-et-demarches/ma-situation/vie-personnelle/je-souhaite-beneficier-d-une-aide-et-d-un-accompagnement-domicile'],null]);
  let sum='';
  if(known){const pp=plaf('partiel',n,maj); const pr=rev<=pp?1093.08*S.nb:0;
    const ab=(rev<=plaf('plein',n,maj)?198.16:rev<=pp?99.09:0)*S.nb;
    const af=n>=2?afAmt(n,rev<=afPl('max',n)?0:rev<=afPl('med',n)?1:2):0;
    const L=[];
    if(pr)L.push(`<b>${eur0(pr)}</b> à la naissance (prime)`);
    if(ab||af)L.push(`<b>${eur0(ab+af)} par mois</b> environ après la naissance${ab&&af?' (allocation de base et allocations familiales)':ab?' (allocation de base)':' (allocations familiales)'}`);
    const j=job(); const wk=c.pre+c.post;
    if((j==='sal'||j==='cho')&&brut){const d=Math.min(104.02,Math.max(11.12,Math.min(brut,PSS)*3/91.25*0.79));L.push(`<b>≈ ${eur0(d*wk*7)}</b> d'indemnités pendant ton congé maternité`)}
    if(j==='ind')L.push(`<b>≈ ${eur0(AFRM+IJF*wk*7)}</b> pendant ton congé maternité (allocation et indemnités), si tu arrêtes toute la durée`);
    if(j==='fp')L.push('<b>Ton salaire complet</b> pendant ton congé maternité');
    if(j!=='sans'&&j!=='micro')L.push('<b>1 ou 2 mois</b> de congé de naissance par parent'+(j==='sal'||j==='fp'||j==='cho'?', payés 70 % puis 60 %':''));
    {const j2=job2(),b2=A.brut2===''?null:+A.brut2;
     if((j2==='sal'||j2==='cho')&&b2)L.push(`<b>≈ ${eur0(ijSal(b2)*pat)}</b> pour le congé du second parent (${pat} jours)`);
     else if(j2==='ind')L.push(`<b>≈ ${eur0(IJF*pat)}</b> pour le congé du second parent (${pat} jours)`);
     else if(j2==='fp')L.push(`<b>${pat} jours + 3</b> de congé pour le second parent, salaire maintenu`);}
    const first=L.shift();
    sum=`<div class="heroA" aria-live="polite"><span class="label">Pour toi</span>${first?`<span class="midA">${first}</span>`:''}${L.map(x=>`<p style="margin:0">${x}</p>`).join('')}</div>`;
  } else if(A.rev==='ns'){const pp=plaf('partiel',n,maj), pl=plaf('plein',n,maj);
    sum=`<div class="heroA"><span class="label">Pour toi, selon tes revenus 2025</span>
      <p style="margin:0">Moins de <b>${eur0(pl)}</b> par an : prime de <b>${eur(1093.08*S.nb)}</b> et allocation de base de <b>${eur(198.16*S.nb)}</b> par mois.</p>
      <p style="margin:0">Entre <b>${eur0(pl)}</b> et <b>${eur0(pp)}</b> : prime de <b>${eur(1093.08*S.nb)}</b> et allocation de base de <b>${eur(99.09*S.nb)}</b> par mois.</p>
      <p style="margin:0">Plus de ${eur0(pp)} : pas de prime ni d'allocation de base.</p>
      <span class="hint">L'allocation de base est versée chaque mois par la Caf.</span>
      <span class="hint">Le chiffre à regarder : « revenu net imposable » sur ton avis d'impôt 2025. En couple, additionne les deux.</span></div>`;
  } else if(!aCalc){sum=`<div class="note"><b>Voici les aides les plus utiles pour toi maintenant</b><span>Pour chacune, touche « Comment la demander » juste en dessous. Pour savoir combien tu toucherais, réponds à 2 questions.</span><button type="button" class="btn" id="a-calc" data-acalc="1" style="align-self:flex-start;margin-top:6px">Calculer combien pour moi</button></div>`;
  } else sum=`<div class="note"><b>Combien pour toi ?</b><span>Réponds à 2 questions juste en dessous pour voir combien tu peux toucher.</span></div>`;
  const listOpen=!known&&A.rev!=='ns'&&!aCalc;
  /* Tour du 21/12 : 3 aides d'abord, selon le moment (avant ou après la naissance), les autres derrière « Voir les autres » */
  const top=(born?[iAb,iCsn,iGa]:[iPr,iMat,iAb]).filter((x,i,a)=>x!=null&&a.indexOf(x)===i);
  const RT=top.map(i=>R[i]), RO=R.filter((x,i)=>!top.includes(i));
  const aRow=([t,amt,when,how,l,tp])=>`<div class="item"><div class="body">
    <h3 class="title">${t}</h3>${amt}
    <span class="small muted">${esc(when)}</span>
    <details class="more"><summary>Comment la demander<span class="sr"> : ${esc(t)}</span></summary><div class="detail">
    <p class="how">${esc(how)}</p>
    ${l?`<a class="small" href="${l[1]}" target="_blank" rel="noopener">Aller sur ${l[0]} <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>`:''}
    ${tp?tplBox('a-'+tp[0],tp[1],null,null,t):''}
    </div></details>
  </div></div>`;
  return sum+`<details class="more"${listOpen?' open':''}><summary class="ttl">${listOpen?'Les aides utiles maintenant':'Toutes les aides et comment les demander ('+R.length+')'}</summary><div class="list">${RT.map(aRow).join('')}</div>${RO.length?`<details class="more"><summary>Voir les ${RO.length} autres aides</summary><div class="list">${RO.map(aRow).join('')}</div></details>`:''}</details>`;
}
let aT=0;
function toAides(){if(!S.aides.sit||S.aides.rev==='')return;setTimeout(()=>{const r=document.getElementById('a-res');if(r){r.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});say('Tes aides sont affichées en haut')}},120)}
function updAides(){const r=document.getElementById('a-res');if(!r)return;r.innerHTML=aidesResults();clearTimeout(aT);aT=setTimeout(()=>{const h=r.querySelector('.heroA'),sy=document.getElementById('a-say');if(h&&sy)sy.textContent=Array.from(h.children).map(c=>c.textContent.replace(/\s+/g,' ').trim()).join('. ')},800)}
function vAides(){
  const A=S.aides; const ns=A.rev==='ns';
  return `<p class="sr" aria-live="polite" id="a-say"></p><div id="a-res" class="sect">${aidesResults()}</div>
    <form class="card" id="aForm" onsubmit="return false"${!A.sit&&A.rev===''&&!aCalc?' hidden':''}>
      <div class="field" role="group" aria-labelledby="a-sit-l"><span id="a-sit-l">1. Ta situation</span>
        <div class="choices" style="grid-template-columns:1fr">${[['couple2','En couple, on travaille tous les deux'],['couple1','En couple, un seul de nous travaille'],['seule','Seule avec mon ou mes enfants']].map(([v,l])=>`<button type="button" id="as-${v}" data-asit="${v}" aria-pressed="${A.sit===v}" style="min-height:52px">${l}</button>`).join('')}</div>
        <details class="more"><summary>Comment savoir ?</summary><span class="hint">« Tous les deux » : chacun a gagné au moins 6 306 € dans l'année (chiffre de la Caf).</span></details></div>
      <label class="field">2. Les revenus de ton foyer en 2025 (en € sur l'année)<input type="number" inputmode="numeric" id="a-rev" min="0" step="100" placeholder="${ns?'Je ne sais pas':'Ex. 42000'}" value="${ns?'':esc(A.rev)}"></label>
      <details class="more" style="margin-top:-10px"><summary>Où trouver ce chiffre ?</summary><span class="hint">Sur ton avis d'impôt 2025, à la ligne « revenu net imposable ». En couple, additionne les deux.</span></details>
      <button type="button" class="btn ghost sm" style="align-self:flex-start" id="a-ns" data-ans-ns="1" aria-pressed="${ns}">${ns?'✓ Je ne sais pas : on te montre les cas possibles':'Je ne sais pas'}</button>
      <details class="more"><summary>${jobK()?'Ton travail : '+esc(jobName().toLowerCase())+' · changer':'Ton travail (facultatif)'}</summary><div class="detail" style="gap:14px">
        <label class="field">Ton travail<select id="a-job">${jobOpts(jobK())}</select>
          <span class="hint">Les congés et les indemnités changent selon ton statut.</span></label>
        <label class="field">Le travail du second parent<select id="a-job2">${jobOpts2(job2K())}</select>
          <span class="hint">Pour calculer son congé et ses indemnités.</span></label></div></details>
      ${job()==='sal'||job()==='cho'?`<details class="more"><summary>Plus de précisions (facultatif)</summary><div class="detail">
        <label class="field">${job()==='cho'?'Ton dernier salaire brut par mois, avant le chômage':'Ton salaire brut par mois (le montant brut, en haut de ta fiche de paie)'}<input type="number" inputmode="numeric" id="a-brut" min="0" step="50" placeholder="Ex. 2500" value="${esc(A.brut)}">
          <span class="hint">Pour estimer tes indemnités de congé maternité.</span></label></div></details>`:''}
      ${job2()==='sal'||job2()==='cho'?`<details class="more"${A.brut2?' open':''}><summary>Salaire du second parent (facultatif)</summary><div class="detail">
        <label class="field">${job2()==='cho'?'Son dernier salaire brut par mois, avant le chômage':'Son salaire brut par mois'}<input type="number" inputmode="numeric" id="a-brut2" min="0" step="50" placeholder="Ex. 2500" value="${esc(A.brut2||'')}">
          <span class="hint">Pour estimer ses indemnités de congé.</span></label></div></details>`:''}
      <button type="button" class="btn wide" id="a-see" data-scroll="a-res">Voir mes aides</button>
    </form>
    <p class="small muted" style="margin:0">Estimation faite avec les barèmes de la Caf au 1er avril 2026. C'est la Caf qui décide : vérifie avec son simulateur sur caf.fr. Sereine ne peut pas envoyer les demandes à ta place, mais chaque message est prêt : tu n'as qu'à le copier, le compléter et l'envoyer.</p>`;
}
function vArgent(){
  const all0=payments(); const pend0=all0.filter(p=>!S.received[p.id]&&p.d<=today).length;
  const v=argView||(pend0?'versements':'aides');
  const seg=`<div class="choices seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Afficher"><button type="button" id="av-aides" data-av="aides" aria-pressed="${v==='aides'}" style="min-height:48px">Mes aides</button><button type="button" id="av-vers" data-av="versements" aria-pressed="${v==='versements'}" style="min-height:48px">Mes versements</button></div>`;
  if(v==='aides')return `<div class="panel">${phero('--c-sage','money','Argent','Ton argent','Ce que tu peux toucher, et comment le demander.',null)}${seg}${vAides()}<button type="button" class="newrow" data-go="rembourse"><span class="wt"><b>Ce qui est remboursé</b><span>Tes soins pendant la grossesse et après la naissance</span></span><span class="chev muted" aria-hidden="true">›</span></button></div>`;
  return vVersements(seg);
}
let showAllPend=false, bulk=false;
/* Tour du 6/12 (3) : les versements d'une même aide tiennent sur une ligne (indemnités tous les 14 jours, allocation de base chaque mois) */
const PGRP=[['ij',/^p-ij/,'Indemnités maternité'],['ab',/^p-ab/,'Allocation de base']];
function payLines(L){
  const out=[], used=new Set();
  PGRP.forEach(([g,re,t])=>{const M=L.filter(p=>re.test(p.id)&&payState(p)[0]!=='late');if(M.length>1){M.forEach(p=>used.add(p.id));out.push({grp:g,t:t+(g==='ab'?xN():''),org:M[0].org,L:M,d:M[0].d})}});
  L.forEach(p=>{if(!used.has(p.id))out.push(p)});
  return out.sort((a,b)=>a.d-b.d);
}
function grpRow(G){
  return `<div class="item"><div class="body">
    <span class="title">${esc(G.t)} · ${G.L.length} versements</span>
    <div class="meta"><span class="st soon">Regarde ton compte</span><span>· ${G.org} · du ${fmt(G.L[0].d)} au ${fmt(G.L[G.L.length-1].d)}</span></div>
    <div class="btns" style="margin-top:6px"><button class="btn ghost sm" type="button" id="pg-${G.grp}" data-paygrp="${G.grp}" aria-label="Tout est arrivé : ${esc(G.t)}, ${G.L.length} versements">Tout est arrivé</button>${G.L.every(p=>!S.asked[p.id]&&diff(today,p.d)<=p.grace)?`<button class="btn ghost sm" type="button" id="pgn-${G.grp}" data-paygrpno="${G.grp}" aria-label="Pas encore : ${esc(G.t)}">Pas encore</button>`:''}</div>
    <details class="more"><summary>Voir le détail<span class="sr"> : ${esc(G.t)}</span></summary><div class="list">${G.L.map(payRow).join('')}</div></details>
  </div></div>`;
}
function vVersements(seg){
  const all=payments();
  const pending=all.filter(p=>!S.received[p.id]&&p.d<=today);
  const next=all.filter(p=>!S.received[p.id]&&p.d>today).slice(0,3);
  const got=all.filter(p=>S.received[p.id]);
  return `<div class="panel">
    ${phero('--c-sage','money','Argent',pending.length?'C\'est arrivé ?':'Rien à vérifier aujourd\'hui',pending.length?pending.length+' versement'+(pending.length>1?'s':'')+' prévu'+(pending.length>1?'s':'')+' : regarde ton compte':(got.length?got.length+' versement'+(got.length>1?'s':'')+' reçu'+(got.length>1?'s':''):'')+(got.length&&next.length?' · ':'')+(next.length?'Prochain vers le '+fmt(next[0].d):''),null)}${seg}
    <div class="sect"><p class="muted" style="margin:0">Touche « C'est arrivé » quand l'argent est sur ton compte. S'il tarde, on t'aide à le réclamer.${multi()?' Prime et allocation de base sont versées pour chaque bébé.':''}</p></div>
    ${pending.length?(bulk?`<section class="sect"><span class="label">Coche ce que tu as reçu</span>
      <div class="list">${pending.map(p=>`<div class="item"><input type="checkbox" class="check" id="bk-${p.id}" data-bk="${p.id}" checked><div class="body"><label class="title" for="bk-${p.id}">${esc(p.t)}</label><span class="small muted">${p.org} · ${fmt(p.d)}</span></div></div>`).join('')}</div>
      <div class="btns"><button class="btn" type="button" id="bk-ok" data-bkok="1">Valider</button><button class="btn ghost" type="button" id="bk-cancel" data-bkcancel="1">Annuler</button></div></section>`
    :`<section class="sect"><div class="sect-head"><span class="label">C'est arrivé ? · ${pending.length} versement${pending.length>1?'s':''}</span></div>
      ${pending.length>1?`<button class="btn sm" style="align-self:flex-start" type="button" id="pend-all" data-pendall="1">Tout est arrivé (${pending.length} versements)</button>`:''}
      <div class="list">${(showAllPend||payLines(pending).length<=4?payLines(pending):payLines(pending).slice(0,3)).map(x=>x.grp?grpRow(x):payRow(x)).join('')}</div>
      ${payLines(pending).length>4&&!showAllPend?`<button class="iconbtn" style="align-self:flex-start" type="button" id="pend-more" data-pendmore="1">${(payLines(pending).length-3)===1?"Voir l'autre":"Voir les "+(payLines(pending).length-3)+" autres"}</button>`:''}
</section>`):''}
    <section class="sect"><span class="label">Prochains versements</span><div class="list">${next.map(payRow).join('')||'<div class="item muted">Plus aucun versement prévu.</div>'}</div></section>
    <details class="more"><summary>Tu prends le congé de naissance ?</summary><div class="detail">    <div class="field" role="group" aria-labelledby="csn-l"><span id="csn-l">Tu prends le congé de naissance ?</span>
      <div class="choices seg" style="grid-template-columns:1fr 1fr"><button type="button" id="csn-y" data-csn="1" aria-pressed="${!!S.csn}" style="min-height:48px">Oui</button><button type="button" id="csn-n" data-csn="0" aria-pressed="${!S.csn}" style="min-height:48px">Pas pour l'instant</button></div></div>
<span class="hint">Si oui, on ajoute ses indemnités à tes versements.</span></div></details>
    ${got.length?`<details class="more"><summary>Déjà reçus (${got.length})</summary><div class="list">${got.map(payRow).join('')}</div></details>`:''}
    <p class="small muted" style="margin:0">Dates estimées : indemnités tous les 14 jours, aides Caf vers le 5 du mois. Les montants dépendent de tes revenus : simule-les sur caf.fr.</p>
  </div>`;
}

