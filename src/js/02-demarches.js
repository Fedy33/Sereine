/* ---------- Démarches ---------- */
/* Droits estimés d'après « Mes aides » : true, false, ou null si inconnu / trop proche du plafond */
const PL0={partiel:{b:[37451,44942,53930,62918],m:[49494,56985,65973,74961],s:8988},plein:{b:[31346,37616,45139,52662],m:[41425,47695,55218,62741],s:7523}}; /* plafonds 2027, revenus 2025 (JO du 26/12/2026) */
const plaf0=(t,n,maj)=>{const a=PL0[t][maj?'m':'b'];return n<=4?a[n-1]:a[3]+(n-4)*PL0[t].s};
function elig(){
  const A=S.aides; if(!A||!A.sit||A.rev===''||A.rev==='ns')return {prime:null,ab:null};
  const kids=A.kids===''?S.rank:+A.kids||0; const n=kids+S.nb; const maj=A.sit!=='couple1'; const rev=+A.rev;
  const pp=plaf0('partiel',n,maj);
  const st=rev<=pp?true:rev<=pp*1.05?null:false;
  return {prime:st,ab:st};
}
function refs(){
  const dpa=parse(S.dpa); const R=S.saRef; const start=(R&&R.on&&+R.w>0)?add(parse(R.on),-Math.round(+R.w*7)):add(dpa,-287); const B=parse(S.birth)||dpa;
  return {dpa,start,B,born:!!S.birth};
}
const JOBC={sal:'',fp:" Ton administration continue de te payer pendant tout le congé.",ind:" Tu dois arrêter ton activité au moins 8 semaines, dont 6 après la naissance, pour toucher les indemnités.",micro:" Tu dois arrêter ton activité au moins 8 semaines, dont 6 après la naissance, pour toucher les indemnités.",agri:" Tu dois arrêter au moins 8 semaines, dont 6 après la naissance. La MSA paie ton remplacement sur l'exploitation.",cho:" Pendant le congé, tes allocations chômage sont mises en pause, sans être perdues.",sans:" Sans emploi, tu n'as pas d'indemnités, mais tu as droit au même repos et aux aides de la Caf."};
const CSNO={sal:"Ton employeur et celui du second parent",fp:"Ton administration",ind:"Ta caisse d'assurance maladie",micro:"Ta caisse d'assurance maladie",agri:"MSA",cho:"France Travail et Assurance maladie",sans:"Le second parent"};
const CSNX={sal:"Préviens ton employeur par écrit 1 mois avant. Pour le second parent, 15 jours suffisent s'il l'enchaîne avec son congé de paternité et le commence dans le mois qui suit la naissance. L'Assurance maladie paie 70 % du salaire net le 1er mois, puis 60 % le 2e.",
  fp:"Fais ta demande écrite à ton administration 1 mois avant (15 jours si le second parent l'enchaîne avec son congé de paternité). Tu touches 70 % de ton traitement le 1er mois, puis 60 % le 2e.",
  ind:"Il faut arrêter complètement ton activité et être affiliée depuis 6 mois. Demande-le en ligne à ta caisse d'assurance maladie, au plus tard la veille. Tu touches 46,09 € bruts par jour le 1er mois, puis 39,50 € le 2e (6,58 € par jour si tes revenus sont très faibles).",
  micro:"Les règles des micro-entrepreneuses ne sont pas encore claires sur les sites officiels : demande à ta caisse d'assurance maladie si tu y as droit.",
  agri:"Demande-le à la MSA au moins 20 jours avant : elle paie ton remplacement sur l'exploitation, ou des indemnités si personne ne peut te remplacer.",
  cho:"Si tu touches l'allocation chômage, tu y as droit. Préviens France Travail 1 mois avant, puis fais la demande à l'Assurance maladie. Ton allocation chômage est mise en pause pendant ce congé.",
  sans:"Il faut travailler ou toucher le chômage pour y avoir droit. Le second parent, s'il travaille, peut le prendre."};
function jobSteps(dpa,B,c){
  const d=add(dpa,-c.pre*7-28), j=job();
  if(j==='sal')return [{id:'emp',ph:'g',t:"Donner tes dates de congé à ton employeur",d,org:"Employeur",x:"Demande-lui d'envoyer l'attestation de salaire à l'Assurance maladie dès le début du congé : c'est elle qui déclenche tes indemnités. Garde une trace écrite. En CDD ou en intérim, tu as droit aux indemnités si tu as travaillé au moins 150 heures sur 3 mois ou 600 heures sur 12 mois."}];
  if(j==='fp')return [{id:'emp-fp',ph:'g',t:"Prévenir ton administration",d,org:"Ton administration",x:"Envoie-lui ta déclaration de grossesse et tes dates de congé. Le congé est accordé de droit. Contractuelle en CDD : ton congé s'arrête à la fin de ton contrat.",l:["service-public.fr","https://www.service-public.gouv.fr/particuliers/vosdroits/F519"]}];
  if(j==='ind'||j==='micro')return [{id:'emp-ind',ph:'g',t:"Préparer l'arrêt de ton activité",d,org:"Ta caisse d'assurance maladie",x:"Pour toucher les aides, tu dois avoir payé tes cotisations depuis au moins 6 mois à la date prévue de l'accouchement, et arrêter ton activité au moins 8 semaines. Organise tes clients et ton remplacement tôt."+(j==='micro'?" Comme micro-entrepreneuse, les montants dépendent de ton revenu : demande-les à ta caisse.":""),l:["service-public.fr","https://entreprendre.service-public.gouv.fr/vosdroits/F23890"]}];
  if(j==='agri')return [{id:'emp-agri',ph:'g',t:"Demander ton remplacement à la MSA",d:add(dpa,-c.pre*7-20),org:"MSA",x:"Au moins 20 jours avant ton arrêt, sur ton espace MSA. Le service de remplacement a 15 jours pour répondre. S'il ne peut pas, tu peux embaucher toi-même : la MSA rembourse le salaire. Si personne ne peut te remplacer, elle te verse 65,84 € bruts par jour.",l:["msa.fr","https://www.msa.fr"]}];
  if(j==='cho')return [{id:'emp-cho',ph:'g',t:"Déclarer ton congé à France Travail",d,org:"France Travail et Assurance maladie",x:"Déclare-le dans ton espace France Travail, même si tu n'as pas d'indemnités. Envoie à l'Assurance maladie tes derniers bulletins de salaire, ton certificat de travail et ta dernière attestation de paiement France Travail. Tu as droit aux indemnités maternité si tu touches l'allocation chômage, si tu l'as touchée dans les 12 derniers mois, ou si ton dernier emploi salarié s'est arrêté il y a moins de 12 mois.",l:["francetravail.fr","https://www.francetravail.fr/candidat/vos-droits-et-demarches/vos-changements-de-situation/declarer-un-conge-maternite-a-po.html"]}];
  return [{id:'emp-sans',ph:'g',t:"Vérifier tes droits",d,org:"Caf",x:"Sans emploi, tu n'as pas d'indemnités maternité. Sauf si ton dernier emploi salarié s'est arrêté il y a moins de 12 mois : choisis alors « Demandeuse d'emploi » dans Mes dates. La prime de naissance et l'allocation de base ne dépendent pas du travail. Si tu touches le RSA, il continue pendant le congé.",l:["caf.fr","https://www.caf.fr"]}];
}
function steps(){
  const {dpa,start,B}=refs(); const c=conge();
  const extra=multi()?[
    {id:'multigarde',ph:'g',t:"Demander "+S.nb+" places dans chaque garde",d:add(start,182),org:"Crèches et assistantes maternelles",x:"Précise dès la première demande qu'il faut "+S.nb+" places en même temps. Certaines crèches donnent la priorité aux fratries, d'autres non : demande leur règle."}
  ]:[];
  const n9=new Date(B.getFullYear(),B.getMonth()+9,B.getDate());
  const lim=(B>=new Date(2026,0,1)&&B<new Date(2026,6,1))?new Date(2027,2,31):n9;
  const EL=elig();
  return extra.concat([
    {id:'tisf',ph:'g',t:"Demander une aide à domicile à la Caf",d:add(dpa,-c.pre*7-14),org:"Caf",x:(multi()?"Avec "+(S.nb===2?"des jumeaux":"plusieurs bébés")+", c'est vraiment utile. ":"")+"Pendant la grossesse ou après la naissance, la Caf peut payer une partie d'une aide à la maison : une professionnelle t'aide pour le quotidien et l'organisation. Tu paies selon tes revenus. Regarde d'abord si ta mutuelle la prend en charge. Fais la demande tôt, les délais sont longs.",l:["caf.fr","https://caf.fr/allocataires/aides-et-demarches/ma-situation/vie-personnelle/je-souhaite-beneficier-d-une-aide-et-d-un-accompagnement-domicile"]},
    ...(job2()==='sans'?[]:[{id:'secondprev',ph:'g',t:{sal:"Le second parent prévient son employeur",fp:"Le second parent prévient son administration",agri:"Le second parent demande son remplacement à la MSA",cho:"Le second parent prépare son congé",ind:"Le second parent prépare son arrêt",micro:"Le second parent prépare son arrêt"}[job2()],d:add(dpa,job2()==='agri'?-20:-31),org:SEC[job2()].org,x:SEC[job2()].prev+" Son congé : "+pat()+" jours"+(job2()==='sal'||job2()==='fp'?" après 3 jours de congé de naissance":"")+".",l:["service-public.fr",SEC[job2()].l]}]),
    {id:'decl',ph:'g',t:"Déclarer ta grossesse",d:add(start,98),org:"Ton médecin ou ta sage-femme",x:"Ton médecin ou ta sage-femme la fait en ligne pendant une consultation, avant la fin du 3e mois de grossesse (14e semaine). C'est important : c'est une condition pour toucher la prime de naissance.",l:["ameli.fr","https://www.ameli.fr"]},
    {id:'mat',ph:'g',t:"T'inscrire à la maternité",d:add(start,84),org:"Maternité",x:"Dans certaines villes les places partent vite. Appelle dès que la grossesse est confirmée. Note ensuite son numéro dans Aide (en haut de l'écran) : il sera prêt à appeler."},
    {id:'caf',ph:'g',t:"Mettre à jour ton compte Caf",d:add(start,105),org:"Caf",x:"Vérifie ton RIB, ta situation et tes revenus. Un dossier incomplet retarde tous les versements.",l:["caf.fr","https://www.caf.fr"]},
    {id:'epp',ph:'g',t:"Rendez-vous pour parler de toi avec la sage-femme (entretien prénatal)",d:add(start,140),org:"Sage-femme ou médecin",x:"Remboursé à 100 %. C'est le moment de parler de toi : fatigue, organisation, inquiétudes."},
    {id:'creche',ph:'g',t:"Déposer les demandes de crèche",d:add(start,182),org:"Mairie",x:"Chaque mairie a ses propres dates. Appelle pour connaître la prochaine, puis ajoute chaque demande dans l'onglet Garde.",l:["monenfant.fr","https://monenfant.fr"]},
    {id:'rpe',ph:'g',t:"Trouver une nounou avec le service gratuit de ta ville (Relais Petite Enfance)",d:add(start,196),org:"Relais Petite Enfance (gratuit)",x:"Ce service gratuit connaît les assistantes maternelles libres près de chez toi et t'aide pour le contrat.",l:["monenfant.fr","https://monenfant.fr"]},
    ...jobSteps(dpa,B,c),
    ...(EL.prime===false?[]:[{id:'prime',ph:'g',t:"Vérifier la prime de naissance",d:add(dpa,-53),org:"Caf",x:"Versée au 7e mois si la grossesse a été déclarée à temps"+(multi()?", une prime par bébé":"")+". Signale-la dans l'onglet Argent quand elle arrive."}]),
    {id:'conge',ph:'g',t:"Début du congé maternité",d:add(dpa,-c.pre*7),org:{fp:"Ton administration",agri:"MSA",sans:"Pour toi"}[job()]||"Assurance maladie",x:"Pour toi : "+c.pre+" semaines avant le terme et "+c.post+" après, soit "+(c.pre+c.post)+" semaines."+JOBC[job()]+(S.nb===2?" Pour des jumeaux, tu peux avancer jusqu'à 4 semaines du congé d'après la naissance. Ils arrivent souvent avant le terme : prépare tout tôt.":"")},
    {id:'decln',ph:'n',t:S.nb>=2?"Déclarer les naissances":"Déclarer la naissance",d:add(B,5),org:"Mairie du lieu de naissance",x:"Dans les 5 jours. C'est souvent possible directement à la maternité : demande dès ton arrivée."},
    {id:'second',ph:'n',t:"Congé du second parent",d:add(B,7),org:SEC[job2()].org,x:SEC[job2()].x()+" Congé de naissance en plus (1 ou 2 mois) : "+SEC[job2()].csn,l:[job2()==='agri'?"msa.fr":"service-public.fr",SEC[job2()].l]},
    {id:'csn',ph:'n',t:"Prévoir le congé de naissance (1 ou 2 mois par parent)",d:add(B,c.post*7-31),org:CSNO[job()],x:"Nouveau depuis juillet 2026. Chaque parent peut prendre 1 ou 2 mois en plus, après le congé maternité ou paternité. À prendre avant le "+fmtY(lim)+". Ce délai peut être prolongé dans certains cas : "+(multi()?"naissance de jumeaux ou plus, ":"naissance multiple, ")+"bébé hospitalisé, congé maternité allongé. Demande ta date exacte "+(job()==='fp'?"à ton administration":job()==='agri'?"à la MSA":"à l'Assurance maladie")+". "+CSNX[job()]+" Il ne se cumule pas avec la PreParE"+(job()==='cho'?"":", le chômage")+" ni des indemnités journalières (arrêt maladie par exemple). Pour le même bébé, la Caf arrête aussi l'aide pour la garde pendant ce congé, sauf pour un bébé né avant juillet 2026 déjà en crèche ou chez une assistante maternelle. Déclare ses indemnités à la Caf. Avec le RSA, la prime d'activité ou l'AAH : dans ta déclaration de chaque trimestre, à la ligne « Indemnités journalières de maternité, paternité, adoption ».",l:job()==='ind'||job()==='micro'?["service-public.fr","https://entreprendre.service-public.gouv.fr/vosdroits/F39686"]:job()==='fp'?["service-public.fr","https://www.service-public.gouv.fr/particuliers/vosdroits/F39693"]:["service-public.fr","https://www.service-public.gouv.fr/particuliers/vosdroits/F39685"]},
    {id:'acte',ph:'n',t:"Envoyer l'acte de naissance à la Caf et à l'Assurance maladie",d:add(B,14),org:"Caf et Assurance maladie",x:"Sans lui, les aides et les indemnités peuvent rester bloquées. Demande plusieurs copies à la mairie."},
    {id:'vitale',ph:'n',t:"Ajouter "+bebes()+" sur ta carte Vitale et ta mutuelle",d:add(B,30),org:"Assurance maladie et mutuelle",x:"Pour que les consultations soient remboursées."},
    {id:'epn',ph:'n',t:"Rendez-vous pour faire le point sur toi après la naissance (entretien postnatal)",d:add(B,56),org:"Sage-femme ou médecin",x:"Entre la 4e et la 8e semaine après la naissance. Il sert à faire le point sur toi : sommeil, moral, douleurs, retour à la maison."},
    {id:'cmg',ph:'n',t:"Demander l'aide pour la garde",d:add(B,c.post*7),org:"Caf",x:"Le « complément mode de garde » réduit le coût de la nounou ou de la micro-crèche. Pour une assistante maternelle, il ouvre aussi ton compte Pajemploi, le site où tu déclares son salaire.",l:["caf.fr","https://www.caf.fr"]},
    {id:'malin',ph:'n',t:"T'inscrire au Programme Malin (bons de réduction)",d:add(B,150),org:"Programme Malin, avec ta Caf",x:"Des bons de réduction pour le lait 2e âge et le lait de croissance (pas le lait 1er âge), les petits pots et les courses de la famille. Tu les reçois chez toi tous les 3 mois, entre les 6 mois et les 2 ans de bébé. Pour toi si ton quotient familial Caf est sous 850 et que tu habites en France métropolitaine. Il te faut un justificatif de ressources, par exemple ton attestation de quotient familial, à télécharger dans Mon Compte sur caf.fr. Si tu n'y as pas droit, coche simplement « Fait ».",l:["programme-malin.com","https://www.programme-malin.com/"]},
    {id:'fin',ph:'n',t:"Fin du congé maternité (dernier jour)",d:add(B,c.post*7-1),org:{sal:"Employeur",fp:"Ton administration",cho:"France Travail",agri:"MSA"}[job()]||"Pour toi",x:(job()==='cho'?"Réinscris-toi à France Travail dans les 5 jours après la fin du congé : tes allocations chômage reprennent là où elles s'étaient arrêtées. ":"")+"Prévois l'adaptation chez la nounou ou en crèche dans les 2 semaines d'avant."}
  ]);
}
const URG=['decl','decln'];
/* Tour du 18/12 : avant la naissance, les démarches d'après la naissance attendent bébé (jamais « En retard » si le terme est dépassé) */
const waitBirth=s=>s.ph==='n'&&!S.birth&&!S.done[s.id]&&diff(s.d,today)<=14;
function stepState(s){
  if(S.done[s.id])return ['ok','Fait'];
  if(waitBirth(s))return ['idle','Dès la naissance'];
  const n=diff(s.d,today);
  /* Date passée depuis plus d'un mois et jamais confirmée : on demande d'abord si c'est déjà fait, sans « En retard » (tour du 4/12) */
  if(n<0&&URG.includes(s.id)&&n<-30&&!S.pasEncore[s.id])return ['ask','À faire dès que tu peux'];
  if(n<0)return URG.includes(s.id)?['late','En retard']:['soon','À faire maintenant'];
  if(n<=14)return ['soon',n===0?"Aujourd'hui":'Dans '+n+' jour'+(n>1?'s':'')];
  if(s.id==='conge'||s.id==='fin')return ['idle','Le '+fmt(s.d)];
  return ['idle','Avant le '+fmt(s.d)];
}

