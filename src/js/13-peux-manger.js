/* ---------- Je peux manger ça ? (repères officiels Santé publique France, sante.fr) ---------- */
const FSRC={a:['sante.fr','https://www.sante.fr/node/7070507'],b:['sante.fr','https://www.sante.fr/listeriose-pendant-la-grossesse-quels-aliments-eviter'],c:['sante.fr','https://www.sante.fr/node/800433'],d:['1000-premiers-jours.fr','https://www.1000-premiers-jours.fr/fr/substances-chimiques-et-habitudes-de-consommation'],e:['ameli.fr','https://www.ameli.fr/assure/sante/devenir-parent/grossesse/grossesse-en-bonne-sante/grossesse-environnement/grossesse-environnement'],f:['ameli.fr','https://www.ameli.fr/assure/sante/themes/acne/traitement']};
const FOOD=[
 ['Comté, emmental, gruyère, beaufort, parmesan','comte emmental gruyere beaufort parmesan pate pressee cuite','ok',"Oui : ce sont des fromages à pâte pressée cuite. Enlève la croûte.",'a'],
 ['Camembert, brie, munster, pont-l\'évêque','camembert brie munster pont l eveque pate molle','non',"À éviter pendant la grossesse : fromage à pâte molle, risque de listériose. Même pasteurisé.",'a'],
 ['Reblochon, morbier','reblochon morbier','non',"À éviter : pâte pressée non cuite à affinage court, risque de listériose. Même pasteurisé.",'a'],
 ['Fromage au lait cru','lait cru fromage au lait cru','non',"À éviter pendant 9 mois : risque de listériose.",'a'],
 ['Lait cru','lait cru','non',"À éviter, ainsi que les produits faits avec : risque de listériose.",'a'],
 ['Fromage râpé en sachet','rape sachet fromage rape','prec',"À éviter en sachet. Achète le fromage en morceau et râpe-le toi-même.",'a'],
 ['Croûte de fromage','croute','prec',"Enlève la croûte de tous les fromages : elle peut être contaminée.",'a'],
 ['« Fromage » végétal','fromage vegetal vegan substitut','non',"Déconseillé : risque de listériose.",'a'],
 ['Jambon blanc, jambon cuit','jambon blanc jambon cuit jambon de paris','non',"À éviter : charcuterie vendue déjà cuite et gardée au froid, risque de listériose.",'a'],
 ['Rillettes, pâtés, mousses, foie gras, produits en gelée','rillettes pate terrine foie gras gelee','non',"À éviter : risque de listériose. Les mousses de canard, de foie ou de volaille sont des pâtés.",'b'],
 ['Saucisson sec, jambon sec','saucisson sec jambon sec jambon cru','non',"À éviter : charcuterie sèche, risque de salmonellose.",'a'],
 ['Saucisses, boudin noir','saucisse saucisses boudin','prec',"Oui s'ils sont bien cuits par toi : préfère les charcuteries à cuire soi-même.",'a'],
 ['Viande bien cuite','viande bien cuite poulet porc veau agneau boeuf steak roti','ok',"Oui, si elle est bien cuite : plus de rouge à cœur.",'a'],
 ['Steak saignant, tartare, carpaccio','saignant tartare carpaccio viande crue','non',"À éviter : viande crue ou pas assez cuite, risque de toxoplasmose.",'a'],
 ['Gibier fumé ou mariné','gibier fume marine','non',"À éviter, sauf s'il est bien cuit : risque de toxoplasmose.",'a'],
 ['Foie et produits à base de foie','foie de veau foie de volaille foie','prec',"À limiter autant que possible : très riche en vitamine A.",'c'],
 ['Sushi, sashimi, poisson cru','sushi sashimi maki poisson cru','non',"À éviter : poisson cru, risque de listériose. La congélation ne suffit pas.",'a'],
 ['Tarama','tarama','non',"À éviter : risque de listériose.",'a'],
 ['Saumon fumé, poisson fumé ou mariné','saumon fume poisson fume truite fumee poisson marine','non',"À éviter : risque de listériose.",'a'],
 ['Huîtres, coquillages crus','huitre huitres coquillages crus','non',"À éviter crus : risque de listériose.",'a'],
 ['Crevettes décortiquées déjà cuites','crevettes decortiquees crustaces cuits','non',"À éviter quand elles sont vendues déjà cuites et décortiquées. Achète-les crues et cuis-les toi-même.",'a'],
 ['Crustacés cuits à la maison','crevettes crues crustaces','ok',"Oui, achetés crus et bien cuits chez toi.",'a'],
 ['Thon (même en boîte)','thon conserve de thon','prec',"À limiter : il peut contenir des polluants.",'a'],
 ['Bar, dorade, lotte, raie, anguille','bar dorade lotte raie anguille','prec',"À limiter : ils peuvent contenir des polluants.",'a'],
 ['Espadon, marlin, requin, lamproie, saumonette','espadon marlin requin lamproie saumonette siki','non',"À éviter : trop de polluants.",'a'],
 ['Saumon, cabillaud, sardine… bien cuits','saumon cuit cabillaud morue colin merlu lieu sardine maquereau hareng truite merlan anchois sole poisson cuit','ok',"Oui, bien cuits et non fumés.",'a'],
 ['Œuf à la coque, mollet, au plat','oeuf a la coque oeuf mollet oeuf au plat oeuf cru','non',"À éviter : œuf pas assez cuit, risque de salmonellose.",'a'],
 ['Mayonnaise, mousse au chocolat, tiramisu faits maison','mayonnaise maison mousse au chocolat tiramisu oeufs crus','non',"À éviter faits maison avec des œufs crus : risque de salmonellose. Les versions industrielles sont a priori sans risque.",'a'],
 ['Crudités, salade, herbes fraîches','salade crudites legumes crus fruits fraise pomme poire raisin tomate carotte concombre herbes','prec',"Oui, bien lavées pour enlever toute la terre. Si tu ne sais pas comment elles ont été lavées (au restaurant par exemple), préfère-les cuites.",'a'],
 ['Graines germées','graines germees graines de soja','non',"À éviter : risque de listériose.",'b'],
 ['Lait de soja, tofu, desserts au soja','soja lait de soja tofu boisson soja','non',"À éviter pendant la grossesse et l'allaitement : contient des phytoestrogènes.",'a'],
 ['Sauce soja','sauce soja','ok',"Oui, de temps en temps : elle en contient peu.",'a'],
 ['Alcool','alcool vin biere champagne cidre aperitif cocktail','non',"À éviter totalement, comme toutes les boissons alcoolisées.",'a'],
 ['Plats et desserts à l\'alcool','plat a l alcool dessert a l alcool boeuf bourguignon coq au vin baba au rhum','non',"À éviter, même cuits longtemps.",'a'],
 ['Café','cafe expresso cappuccino','prec',"Pas plus de 3 tasses par jour.",'c'],
 ['Thé','the','prec',"Il contient de la caféine, deux fois moins que le café : à compter avec le café.",'c'],
 ['Sodas, boissons énergisantes','coca cola soda boisson energisante','prec',"Ils contiennent de la caféine : à compter avec le café.",'c'],
 ['Produits enrichis en phytostérols','phytosterols margarine','non',"Déconseillés pendant la grossesse.",'c'],
 ['Compléments alimentaires','complement alimentaire complements vitamines','prec',"Pas sans en parler à ton médecin ou ta sage-femme.",'c'],
 ['Restes et plats cuisinés','restes plat cuisine','prec',"Réchauffe-les bien, mange-les tout de suite, et pas plus de 3 jours au frigo.",'a'],
 /* Beauté et soins : conseils de Santé publique France (1000-premiers-jours.fr) et de l'Assurance Maladie, vérifiés le 2/12/2026 */
 ['Coloration, teinture, défrisage','coloration teinture cheveux meches balayage henne defrisage lissage decoloration','non',"À éviter pendant la grossesse : les produits de coloration et de défrisage sont déconseillés.",'d'],
 ['Laque, spray coiffant, produits pour les cheveux','laque spray coiffant gel cheveux mousse coiffante shampoing sec produit capillaire','prec',"Mieux vaut les éviter, surtout en spray ou en aérosol.",'d'],
 ['Parfum, eau de toilette','parfum eau de toilette eau de parfum brume parfumee','non',"Déconseillé pendant la grossesse.",'e'],
 ['Huiles essentielles','huile essentielle huiles essentielles diffuseur aromatherapie','non',"Déconseillées pendant la grossesse, même naturelles : en diffuseur, en massage ou dans le bain.",'e'],
 ['Maquillage','maquillage fond de teint mascara rouge a levres fard poudre anticernes','prec',"Possible, mais limite-le : moins de produits, une composition simple ou un logo environnemental.",'d'],
 ['Vernis à ongles','vernis ongles dissolvant faux ongles gel semi permanent','prec',"Limite les produits sur les ongles pendant la grossesse.",'d'],
 ['Crème hydratante, crème pour les vergetures','creme hydratante vergetures lait corps soin visage creme de jour huile corps','prec',"Oui, en restant simple : peu de produits, une composition courte ou un logo environnemental, sans huiles essentielles.",'d'],
 ['Savon, gel douche, shampoing','savon gel douche shampoing shampooing apres shampoing dentifrice','ok',"Oui. Les produits qu'on rince sont préférables. Choisis une composition simple ou un logo environnemental.",'d'],
 ['Déodorant','deodorant anti transpirant','prec',"Oui, avec une composition simple ou un logo environnemental. Évite les sprays.",'d'],
 ['Lingettes, eau micellaire, lait démaquillant','lingette lingettes eau micellaire demaquillant lait demaquillant sans rincage','prec',"Évite les produits sans rinçage quand tu peux : préfère ceux qu'on rince.",'d'],
 ['Produits « naturels » ou bio','naturel naturelle bio produit naturel cosmetique bio','prec',"Naturel ne veut pas dire sans risque : les huiles essentielles naturelles, par exemple, sont déconseillées. Regarde surtout une composition courte.",'e'],
 ['Crème ou gel contre l\'acné aux rétinoïdes','acne bouton creme acne retinoide retinoides tretinoine adapalene tazarotene','non',"Contre-indiqués pendant la grossesse. Si tu en utilises, parles-en à ton médecin.",'f']
];
const nrm=t=>String(t||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const FIDX=FOOD.map(f=>[' '+nrm(f[0]+' '+f[1])+' ',f]);
const FSTOP=new Set(['de','du','des','la','le','les','au','aux','un','une','et','a','en','avec','sans','ou','fait','faite','maison','bio']);
/* Plats dont le nom trompe la recherche mot à mot : on renvoie directement la bonne fiche */
const FALIAS=[['mousse de canard',9],['mousse de foie',9],['mousse de volaille',9],['mousse de foie gras',9]];
function foodFind(q,max){q=nrm(q);if(q.length<2)return [];
  const al=FALIAS.filter(([p])=>(' '+q+' ').includes(' '+p+' ')); if(al.length)return [...new Set(al.map(a=>FOOD[a[1]]))];const w=q.split(' ').filter(x=>x.length>2&&!FSTOP.has(x));
  const ex=(t,x)=>t.includes(' '+x+' ')||t.includes(' '+x+'s ')||(x.endsWith('s')&&t.includes(' '+x.slice(0,-1)+' '));
  let sc=FIDX.map(([t,f])=>{let n=0,e=false;if(t.includes(' '+q+' '))n+=10;w.forEach(x=>{if(ex(t,x)){n+=4;e=true}else if(x.length>3&&t.includes(' '+x))n+=3});return [n,f,e]}).filter(a=>a[0]>=3);
  if(sc.some(a=>a[2]))sc=sc.filter(a=>a[2]);
  return sc.sort((a,b)=>b[0]-a[0]).slice(0,max||5).map(a=>a[1])}
/* Vrai si un aliment de la liste contient tous les mots tapés : sinon on dit « pas trouvé » avant de montrer les aliments proches */
function foodExact(q){q=nrm(q);if(FALIAS.some(([p])=>(' '+q+' ').includes(' '+p+' ')))return true;
  const w=q.split(' ').filter(x=>x.length>2&&!FSTOP.has(x));
  const ex=(t,x)=>t.includes(' '+x+' ')||t.includes(' '+x+'s ')||(x.endsWith('s')&&t.includes(' '+x.slice(0,-1)+' '));
  return FIDX.some(([t])=>t.includes(' '+q+' ')||(w.length>0&&w.every(x=>ex(t,x))))}
const FV={ok:'Oui',prec:'Avec précaution',non:'À éviter',info:'À vérifier'};
const fCard=f=>`<div class="fcard"><div class="fh"><b>${esc(f[0])}</b><span class="fv ${f[2]}">${FV[f[2]]}</span></div><span>${esc(f[3])}</span>${f[4]?`<a class="small" href="${FSRC[f[4]][1]}" target="_blank" rel="noopener">Source : ${FSRC[f[4]][0]} <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a>`:''}</div>`;
let foodQ='', bcHTML='';
function foodResHTML(){
  if(nrm(foodQ).length<2)return `<span class="label">Souvent demandés</span><div class="chips">${['Café','Camembert','Sushi','Saumon fumé','Jambon blanc','Thon','Coloration','Huiles essentielles','Vernis à ongles','Crème vergetures'].map(x=>`<button type="button" data-fq="${x}">${x}</button>`).join('')}</div>`;
  const r=foodFind(foodQ,4);
  if(r.length&&!foodExact(foodQ))return `<div class="fcard"><div class="fh"><b>${esc(foodQ)}</b><span class="fv info">${FV.info}</span></div><span>Je ne l'ai pas trouvé exactement dans ma liste. Demande à ta sage-femme, ton médecin ou ton pharmacien.</span></div><span class="label">Aliments proches</span>`+r.map(fCard).join('');
  if(!r.length)return `<div class="fcard"><div class="fh"><b>${esc(foodQ)}</b><span class="fv info">${FV.info}</span></div><span>Je ne l'ai pas dans ma liste. Demande à ta sage-femme, ton médecin ou ton pharmacien.</span><span class="small muted">Les grands repères : viande et poisson bien cuits, pas de lait cru, pas d'alcool. Côté beauté : peu de produits, ni parfum ni huiles essentielles.</span></div>`;
  return r.map(fCard).join('');
}
/* Code-barres : lu sur la photo, dans le téléphone. Seuls les chiffres partent vers Open Food Facts. */
const ALC=['alcool','biere','rhum','liqueur','cognac','calvados','kirsch','armagnac','whisky','vodka','porto','marsala','cidre','champagne','amaretto'];
function bcAnalyse(P){
  const name=P.product_name_fr||P.product_name||'Ce produit';
  const ing=nrm(P.ingredients_text_fr||P.ingredients_text||''), meta=(P.categories_tags||[]).concat(P.labels_tags||[]).join(' ');
  const out=[]; const has=w=>(' '+ing+' ').includes(' '+w+' ');
  if(has('lait cru')||/raw-milk/.test(meta))out.push(['Lait cru','non',"Fait avec du lait cru : risque de listériose."]);
  const al=ALC.filter(has); if(/ vins? (?!de$)/.test(' '+ing.replace(/vinaigre de vin/g,'')+' ')&&!al.length)al.push('vin');
  if(al.length)out.push(['Alcool','non',"Contient de l'alcool ("+al[0]+") : à éviter, même cuit."]);
  if(/soy-milk|soy-yogurt|tofu|soy-dessert|soy-drink|soy-based/.test(meta))out.push(['Soja','non',"Produit au soja : contient des phytoestrogènes."]);
  if(has('phytosterols')||has('phytosterol'))out.push(['Phytostérols','non',"Enrichi en phytostérols : déconseillé."]);
  if(/(saumon|truite|haddock|hareng|poisson)s? fumes?/.test(ing+' '+nrm(name)))out.push(['Poisson fumé','non',"Poisson fumé : risque de listériose."]);
  ['espadon','requin','marlin'].forEach(w=>{if(has(w))out.push([w,'non',"Trop de polluants : à éviter."])});
  foodFind(name,2).forEach(f=>{if(f[2]!=='ok'&&!/maison/.test(f[0])&&!out.some(o=>o[0]===f[0]))out.push([f[0],f[2],f[3]])});
  const worst=out.some(o=>o[1]==='non')?'non':out.length?'prec':'info';
  return `<div class="fcard"><div class="fh"><b>${esc(name)}</b><span class="fv ${worst}">${FV[worst]}</span></div>
    ${out.length?out.map(o=>`<span><b style="font-size:15px">${esc(o[0])}</b> · ${esc(o[2])}</span>`).join(''):`<span>Je n'ai rien trouvé dans ses ingrédients qui soit sur la liste des aliments à éviter.</span><span class="small muted">Vérifie quand même l'étiquette : lait cru, cuisson, date limite. Pour un fromage ou une charcuterie, cherche aussi son nom plus haut.</span>`}
    ${ing?'':'<span class="small muted">Ses ingrédients ne sont pas connus : cherche son nom plus haut.</span>'}
    <span class="small muted">Produit : Open Food Facts. Repères : <a href="${FSRC.a[1]}" target="_blank" rel="noopener">sante.fr <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a></span></div>`;
}
function bcShow(h){bcHTML=h;const b=document.getElementById('bc-res');if(b)b.innerHTML=h}
async function bcLookup(code){
  code=String(code||'').replace(/\D/g,'');
  if(code.length<8){bcShow('<p class="small" role="alert" style="margin:0">Un code-barres a 8 ou 13 chiffres. Vérifie-le.</p>');return}
  bcShow('<p class="small muted" style="margin:0">Je cherche le produit '+code+'…</p>');
  try{const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,product_name_fr,ingredients_text_fr,ingredients_text,categories_tags,labels_tags');
    const j=await r.json();
    if(!j||j.status!==1||!j.product){bcShow(`<div class="fcard"><b>Produit inconnu (${code})</b><span>Je ne le trouve pas. Tape plutôt son nom dans la recherche.</span></div>`);return}
    bcShow(bcAnalyse(j.product));say('Résultat affiché')
  }catch(e){bcShow(window.SEREINE_SITE?'<div class="fcard"><b>Recherche impossible</b><span>Je n\'arrive pas à chercher ce produit. Vérifie ta connexion, ou tape son nom dans la recherche.</span></div>'
    :`<div class="fcard"><b>Code ${code} bien lu</b><span>Ici, la recherche du produit est bloquée. Elle marche sur le site de Sereine, ou tape le nom du produit dans la recherche.</span><a class="small" href="https://fedy33.github.io/sereine/#manger" target="_blank" rel="noopener">Ouvrir le site de Sereine <span aria-hidden="true">↗</span><span class="sr"> (nouvel onglet)</span></a></div>`)}
}
let ZX=null;
function loadZX(){if(ZX)return ZX;ZX=new Promise((ok,ko)=>{if(window.ZXing)return ok(window.ZXing);const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';s.onload=()=>ok(window.ZXing);s.onerror=()=>{ZX=null;ko()};document.head.appendChild(s)});return ZX}
async function bcFromPhoto(file){
  if(!file)return; bcShow('<p class="small muted" style="margin:0">Je lis le code-barres…</p>');
  let code=null;
  try{if('BarcodeDetector' in window){const img=await createImageBitmap(file);const r=await new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']}).detect(img);if(r[0])code=r[0].rawValue}}catch(_){}
  if(!code){const url=URL.createObjectURL(file);try{const Z=await loadZX();const h=new Map();h.set(Z.DecodeHintType.TRY_HARDER,true);const res=await new Z.BrowserMultiFormatReader(h).decodeFromImageUrl(url);code=res&&res.getText()}catch(_){}URL.revokeObjectURL(url)}
  if(!code){bcShow('<div class="fcard"><b>Je n\'arrive pas à lire le code-barres</b><span>Reprends la photo de plus près, bien à plat, avec de la lumière. Ou tape ses chiffres juste au-dessus.</span></div>');return}
  const i=document.getElementById('bc-code');if(i)i.value=code; bcLookup(code);
}

/* Scan en direct : la caméra filme, le code est lu sur le téléphone. Rien n'est enregistré. */
let SCN=null;
function scanUI(msg){
  let el=document.getElementById('scanbox');
  if(!el){el=document.createElement('div');el.id='scanbox';el.className='sheet';el.innerHTML=`<div class="inner" role="dialog" aria-modal="true" aria-labelledby="scan-t" style="gap:12px">
    <h2 id="scan-t" style="font-size:22px">Vise le code-barres</h2>
    <div style="position:relative;border-radius:18px;overflow:hidden;background:#000;aspect-ratio:4/3"><video id="scan-v" playsinline muted style="width:100%;height:100%;object-fit:cover"></video>
      <div aria-hidden="true" style="position:absolute;left:12%;right:12%;top:38%;bottom:38%;border:3px solid rgba(255,255,255,.9);box-shadow:0 0 0 2px rgba(0,0,0,.35);border-radius:12px"></div></div>
    <p class="small muted" id="scan-msg" style="margin:0" aria-live="polite"></p>
    <div class="btns"><button type="button" class="btn ghost" id="scan-photo" data-bcphoto="1">Prendre une photo</button><button type="button" class="btn ghost" id="scan-x">Annuler</button></div></div>`;
    document.body.appendChild(el);
    el.querySelector('#scan-x').addEventListener('click',scanStop);
    el.querySelector('#scan-photo').addEventListener('click',()=>{scanStop();const f=document.getElementById('bc-photo');if(f)f.click()});
    el.addEventListener('click',e=>{if(e.target===el)scanStop()});
  }
  el.hidden=false;document.getElementById('app').inert=true;document.getElementById('tabbar').inert=true;
  document.getElementById('scan-msg').textContent=msg||'Tiens le téléphone à 10 cm, le code bien à plat dans le cadre.';
  return el;
}
async function scanStart(){
  const el=scanUI(); el.querySelector('#scan-x').focus();
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){scanUI("La caméra n'est pas disponible ici. Prends plutôt une photo du code-barres.");return}
  try{
    const Z=await loadZX(); const rd=new Z.BrowserMultiFormatReader(); SCN=rd;
    const res=await rd.decodeOnceFromConstraints({video:{facingMode:{ideal:'environment'}}},document.getElementById('scan-v'));
    if(res&&SCN===rd){const code=res.getText();scanStop();try{navigator.vibrate&&navigator.vibrate(60)}catch(_){}
      const i=document.getElementById('bc-code');if(i)i.value=code;bcLookup(code)}
  }catch(e){const box=document.getElementById('scanbox');if(box&&!box.hidden){
    try{SCN&&SCN.reset()}catch(_){}SCN=null;
    scanUI(e&&e.name==='NotAllowedError'?"Tu n'as pas autorisé la caméra. Prends plutôt une photo, ou autorise la caméra dans les réglages.":"La caméra n'est pas disponible ici. Prends plutôt une photo du code-barres.")}}
}
function scanStop(){const rd=SCN;SCN=null;try{rd&&rd.reset()}catch(_){}
  const v=document.getElementById('scan-v');if(v&&v.srcObject){try{v.srcObject.getTracks().forEach(t=>t.stop())}catch(_){}v.srcObject=null}
  const el=document.getElementById('scanbox');if(el&&!el.hidden){el.hidden=true;document.getElementById('app').inert=false;document.getElementById('tabbar').inert=false;const b=document.getElementById('bc-scan');if(b)b.focus({preventScroll:true})}}

const SRCH=sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>');
function vManger(){
  return `<div class="panel">
    ${phero('--c-rose','plate','Au quotidien','Je peux manger ou utiliser ça ?','Tape un aliment, un plat ou un produit de beauté. Réponses tirées des conseils officiels de Santé publique France et de l\'Assurance Maladie.',null)}
    <label class="sr" for="food-q">Aliment, plat ou produit de beauté</label>
    <input type="search" class="fq" id="food-q" placeholder="Ex. sushi, café, coloration" autocomplete="off" enterkeyhint="search" value="${esc(foodQ)}">
    <div class="fres" id="food-res" aria-live="polite">${foodResHTML()}</div>
    <section class="card" aria-labelledby="bc-t" style="gap:12px">
      <h3 id="bc-t">Un aliment du magasin ?</h3>
      <p class="small muted" style="margin:0">Vise son code-barres avec la caméra : l'app lit ses ingrédients et te signale ceux à éviter.</p>
      <button type="button" class="btn wide" id="bc-scan" data-bcscan="1">Scanner le code-barres</button>
      <button type="button" class="lnk" id="bc-snap" data-bcphoto="1" style="align-self:center">Ou prendre une photo</button><input type="file" accept="image/*" capture="environment" id="bc-photo" class="photo-in" tabindex="-1" aria-hidden="true">
      <div class="grid2" style="align-items:end;grid-template-columns:minmax(0,1fr) auto"><label class="field">Ou tape ses chiffres<input type="text" inputmode="numeric" id="bc-code" autocomplete="off" placeholder="Ex. 3017620422003"></label><button type="button" class="btn ghost" id="bc-go" data-bcgo="1">Chercher</button></div>
      <div class="fres" id="bc-res" aria-live="polite">${bcHTML}</div>
      <p class="small muted" style="margin:0">La photo reste sur ton téléphone. Seuls les chiffres du code-barres sont envoyés à Open Food Facts, une base de produits libre.</p>
    </section>
    <p class="small muted" style="margin:0">Sereine ne remplace pas un avis médical. Pour une question sur ta situation, demande à ta sage-femme ou à ton médecin.</p>
  </div>`;
}


