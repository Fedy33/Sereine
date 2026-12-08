/* ---------- Ce qui est remboursé (ameli.fr : « Maternité : déclaration, prise en charge » et « Grossesse : démarches et accompagnement », vérifiées le 6/12/2026) ---------- */
const REMB=[
 ['debut',"Dès le début de la grossesse",[
  ["Les 7 consultations de suivi","100 %","Une avant la fin du 3e mois, puis une par mois, avec ta sage-femme ou ton médecin."],
  ["Le rendez-vous pour parler de toi (entretien prénatal)","100 %","Avec une sage-femme ou un médecin, de préférence tôt dans la grossesse."],
  ["Les prises de sang obligatoires","100 %","Celles demandées pour le suivi de ta grossesse."],
  ["Les 7 séances de préparation à la naissance","100 %","Avec une sage-femme ou un médecin. Tu peux commencer quand tu veux."],
  ["L'examen chez le dentiste","100 %","Sans avancer d'argent, du 4e mois de grossesse jusqu'à 6 mois après la naissance."],
  ["La 1re et la 2e échographie","70 %","Ta mutuelle paie souvent le reste."]]],
 ['six',"À partir du 6e mois",[
  ["Tous tes soins remboursables","100 %","Même sans lien avec la grossesse, sans avancer d'argent, jusqu'à 12 jours après la naissance."],
  ["La 3e échographie","100 %",""],
  ["L'accouchement et le séjour à la maternité","100 %","Jusqu'au 12e jour après la naissance."]]],
 ['apres',"Après la naissance",[
  ["Le rendez-vous pour faire le point sur toi (entretien postnatal)","Pris en charge","Entre la 4e et la 8e semaine après la naissance, avec une sage-femme ou un médecin."],
  ["2 séances de suivi avec une sage-femme","Pris en charge","Du 8e jour à la 14e semaine après la naissance, au cabinet ou à la maison."],
  ["La consultation après l'accouchement","100 %","Dans les 8 semaines après la naissance."],
  ["La rééducation du périnée","100 %","Si ta sage-femme ou ton médecin te la prescrit."]]]
];
function vRembourse(){
  const {start,B,born}=refs(); const days=diff(today,start);
  const mois=Math.ceil(Math.max(1,days-14)/30.44); const now=born?(diff(today,B)<=12?'six':'apres'):(mois>=6?'six':'debut');
  return `<div class="panel">
    <button type="button" class="lnk" data-go="accueil" style="align-self:flex-start">‹ Accueil</button>
    ${phero('--c-sage','care','Remboursements','Ce qui est remboursé','Tes soins pendant la grossesse et après la naissance, par l\'Assurance maladie.',null)}
    ${REMB.map(([k,t,L])=>`<section class="sect"><h3 class="mo">${k===now?'En ce moment · ':''}${t}</h3><div class="list">${L.map(([n,r,x])=>`<div class="item"><div class="body"><div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline"><span class="title">${n}</span><span class="fv ${r==='70 %'?'prec':'ok'}">${r}</span></div>${x?`<span class="small muted">${x}</span>`:''}</div></div>`).join('')}</div></section>`).join('')}
    <div class="note"><b>Bon à savoir</b><span>Les dépassements d'honoraires ne sont pas remboursés par l'Assurance maladie : ta mutuelle peut les prendre en charge. Demande avant le rendez-vous.</span><span>Pense à déclarer ta grossesse avant la fin du 3e mois : c'est ce qui ouvre ces remboursements.</span></div>
    <a class="small" href="https://www.ameli.fr/assure/droits-demarches/famille/maternite-paternite-adoption/grossesse" target="_blank" rel="noopener">Tout le détail sur ameli.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>
    <p class="small muted" style="margin:0">Sereine ne remplace pas un avis médical. En cas de grossesse avec complications, d'autres soins peuvent être pris en charge : demande à ta sage-femme ou à ton médecin.</p>
  </div>`;
}

