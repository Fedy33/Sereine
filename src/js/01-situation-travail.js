/* ---------- Ta situation de travail (sources : service-public.fr F2265, F519, F23890, F31233, F39685, F39686, F39693, F32485, F39152 ; francetravail.fr ; MSA, vérifiées le 16/11/2026) ---------- */
const JOBL=[['sal','Salariée (CDI, CDD, intérim…)'],['fp','Fonctionnaire ou contractuelle du public'],['ind','Indépendante (artisane, commerçante, libérale)'],['micro','Micro-entrepreneuse (auto-entrepreneuse)'],['agri','Agricultrice (MSA)'],['cho','Demandeuse d\'emploi (France Travail)'],['sans','Sans emploi, étudiante ou au foyer']];
const jobK=()=>JOBL.some(j=>j[0]===S.job)?S.job:'';
const job=()=>jobK()||'sal';
const jobName2=()=>{const k=job2K();return k?JOBL2[k].replace(/ \(.*\)$/,'').replace(/^Fonctionnaire ou contractuel·le du public$/,'fonctionnaire').replace(/^Sans emploi.*/,'sans emploi').replace(/^./,c=>c.toLowerCase()):''};
const jobName=()=>{const j=JOBL.find(x=>x[0]===jobK());return j?j[1].replace(/ \(.*\)$/,''):''};
const JOBS_SHORT=[['sal','Salariée'],['fp','Fonctionnaire'],['ind','Indépendante'],['micro','Micro-entrepreneuse'],['agri','Agricultrice'],['cho','Au chômage'],['sans','Sans emploi'],['','Je ne sais pas']];
/* Tour du 11/12 (3) : sur l'accueil, 3 statuts d'abord, les autres derrière « Autre… » */
const JOB_MAIN=['sal','ind','sans']; let jobMore=false;
const jobOpts=v=>`<option value="" ${v?'':'selected'}>Je ne sais pas encore</option>`+JOBL.map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${l}</option>`).join('');
/* Plafond de la Sécurité sociale : 4 005 €/mois en 2026, 4 075 €/mois dès le 1/1/2027 (arrêté du 18/11/2026, JO du 28/11/2026, Légifrance). Indemnité maximale 104,02 €/jour gardée dans les calculs tant qu'ameli.fr n'a pas publié celle de 2027 ; affichée « environ 104 € » (tour du 21/12). */
const PSS=today>=new Date(2027,0,1)?4075:4005;
/* Indépendantes (ameli.fr, page du 1/12/2026) : allocation de repos = plafond mensuel de la Sécu, indemnité par jour = 1/730 du plafond annuel, 10 % de l'allocation si revenus faibles. Agricultrices : montant MSA inchangé. */
const AFRM=PSS, IJF=Math.round(PSS*12/730*100)/100, IJF_MSA=65.84;
const JOBL2={sal:'Salarié·e (CDI, CDD, intérim…)',fp:'Fonctionnaire ou contractuel·le du public',ind:'Indépendant·e (artisan, commerçant, libéral)',micro:'Micro-entrepreneur·se (auto-entrepreneur)',agri:'Agriculteur·rice (MSA)',cho:"Demandeur·se d'emploi (France Travail)",sans:'Sans emploi, étudiant·e ou au foyer'};
const jobOpts2=v=>`<option value="" ${v?'':'selected'}>Je ne sais pas encore / pas de second parent</option>`+JOBL.map(([k])=>`<option value="${k}" ${v===k?'selected':''}>${JOBL2[k]}</option>`).join('');
/* Second parent (service-public.fr F3156, F583, F23890 ; MSA ; vérifiées le 16/11/2026) */
const job2K=()=>JOBL.some(j=>j[0]===S.job2)?S.job2:'';
const job2=()=>job2K()||'sal';
const ijSal=b=>Math.min(104.02,Math.max(11.12,Math.min(b,PSS)*3/91.25*0.79));
const pat=()=>multi()?32:25;
const SEC={
  sal:{org:"Employeur du second parent",prev:"Au moins 1 mois avant le terme, il ou elle donne la date prévue de naissance à son employeur. Un courrier recommandé évite les malentendus.",
    x:()=>"3 jours de congé payés par l'employeur, puis "+pat()+" jours payés par l'Assurance maladie (jusqu'à environ 104 € par jour). Les 4 premiers jours se prennent tout de suite après les 3 jours. Le reste dans les 6 mois, en 1 ou 2 fois d'au moins 5 jours. Il faut 6 mois d'affiliation et au moins 150 heures de travail sur les 3 derniers mois.",
    csn:"70 % de son salaire net le 1er mois, puis 60 %. Il ou elle prévient son employeur 1 mois avant (15 jours s'il l'enchaîne avec son congé de paternité et le commence dans le mois qui suit la naissance).",l:"https://www.service-public.gouv.fr/particuliers/vosdroits/F3156"},
  fp:{org:"Administration du second parent",prev:"Au moins 1 mois avant le terme, il ou elle fait sa demande à son chef de service, avec une copie du certificat de grossesse. Après la naissance, il ou elle envoie l'acte de naissance dans les 8 jours.",
    x:()=>"3 jours de congé de naissance, puis "+pat()+" jours. Son salaire complet est maintenu, primes comprises. Les 4 premiers jours se prennent tout de suite après les 3 jours. Le reste dans les 6 mois, en 1 ou 2 fois d'au moins 5 jours.",
    csn:"70 % de son traitement le 1er mois, puis 60 %. Demande écrite à son administration 1 mois avant.",l:"https://www.service-public.gouv.fr/particuliers/vosdroits/F583"},
  ind:{org:"Caisse d'assurance maladie du second parent",prev:"Il ou elle organise l'arrêt de son activité : au moins 7 jours d'arrêt pour être indemnisé·e.",
    x:()=>"Jusqu'à "+pat()+" jours, payés "+eur(IJF)+" par jour par sa caisse d'assurance maladie. Au moins 7 jours, en 3 fois au plus (d'au moins 5 jours), dans les 6 mois. Si ses revenus sont très faibles (moins de 4 582 € par an en moyenne), l'indemnité baisse à 10 %.",
    csn:"46,09 € bruts par jour le 1er mois, puis 39,50 €, en arrêtant complètement son activité. Demande en ligne à sa caisse, au plus tard la veille.",l:"https://entreprendre.service-public.gouv.fr/vosdroits/F23890"},
  micro:{org:"Caisse d'assurance maladie du second parent",prev:"Il ou elle organise l'arrêt de son activité et demande à sa caisse d'assurance maladie le montant auquel il ou elle a droit.",
    x:()=>"Jusqu'à "+pat()+" jours. Pour un micro-entrepreneur, le montant dépend de son revenu : sa caisse d'assurance maladie le lui dira.",
    csn:"Les règles des micro-entrepreneurs ne sont pas encore claires sur les sites officiels : à demander à sa caisse.",l:"https://entreprendre.service-public.gouv.fr/vosdroits/F36708"},
  agri:{org:"MSA",prev:"Au moins 20 jours avant la date prévue de naissance, il ou elle demande son remplacement à la MSA.",
    x:()=>pat()+" jours, dont 7 jours de suite à commencer dans les 15 jours après la naissance. Le reste dans les 6 mois, en 3 fois au plus. La MSA paie son remplacement sur l'exploitation, ou des indemnités si personne ne peut le ou la remplacer.",
    csn:"La MSA paie son remplacement, ou des indemnités. Demande au moins 20 jours avant.",l:"https://www.msa.fr"},
  cho:{org:"France Travail et Assurance maladie",prev:"Il ou elle reste inscrit·e à France Travail pendant le congé. Ses allocations chômage s'arrêtent pendant qu'il ou elle touche les indemnités de l'Assurance maladie.",
    x:()=>pat()+" jours, dont 4 tout de suite après la naissance. Indemnisé·e s'il ou elle a travaillé comme salarié·e dans les 12 derniers mois : calcul sur ses anciens salaires, jusqu'à environ 104 € par jour. Il ou elle envoie à l'Assurance maladie ses dates, ses derniers bulletins de salaire et l'acte de naissance.",
    csn:"Possible s'il ou elle touche l'allocation chômage : prévenir France Travail 1 mois avant, puis demander à l'Assurance maladie.",l:"https://www.service-public.gouv.fr/particuliers/vosdroits/F3156"},
  sans:{org:"Second parent",prev:"Sans emploi, il ou elle n'a pas de congé à demander.",
    x:()=>"Sans emploi depuis plus de 12 mois, pas d'indemnités de congé. S'il ou elle a travaillé comme salarié·e dans les 12 derniers mois, choisis plutôt « Demandeur·se d'emploi » pour lui ou elle.",
    csn:"Pas de congé de naissance sans travail ni allocation chômage.",l:"https://www.service-public.gouv.fr/particuliers/vosdroits/F3156"}
};


