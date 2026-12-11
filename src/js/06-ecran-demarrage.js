/* ---------- Écran de démarrage ---------- */
let onb={nb:1,dpa:'',birth:'',rank:0,born:false};
function keepOnb(){const g=id=>document.getElementById(id);if(g('o-rank'))onb.rank=+g('o-rank').value;if(g('o-birth'))onb.birth2=g('o-birth').value;if(g('o-sa'))onb.sa=g('o-sa').value;if(g('o-dpa'))onb.dpa=g('o-dpa').value;if(g('o-ddr'))onb.ddr=g('o-ddr').value;if(g('o-unk'))onb.open=g('o-unk').open;if(g('o-ddr-d'))onb.ddrOpen=g('o-ddr-d').open;if(g('o-more'))onb.more=g('o-more').open}
function saField(){return `<label class="field">Tu en es à combien de semaines ?${onb.nb>=2?'':' (facultatif)'}<input type="number" inputmode="numeric" id="o-sa" min="3" max="42" step="1" placeholder="Ex. 13" value="${esc(onb.sa||'')}">
          <span class="hint">Le nombre de semaines donné par ta sage-femme ou ton médecin.${onb.nb>=2?' Avec des jumeaux, la date prévue est souvent plus tôt : ce chiffre rend le calcul juste.':''}</span></label>`}
/* Tour du 11/12 (3) : « Agrandir le texte » à portée de doigt, dès le premier écran et en bas de l'accueil */
const bigBtn=id=>`<button type="button" class="lnk bigbtn" id="${id}" data-bigtext="1" aria-pressed="${!!S.big}"><span class="bigic" aria-hidden="true">A</span>${S.big?'Revenir au texte normal':'Agrandir le texte'}</button>`;
function vOnboarding(){
  return `<div class="panel" style="padding-top:20px">
    <div class="sect"><span class="label">Bienvenue</span>
      <h1>${onb.born?(onb.nb>=2?'Quand sont nés tes bébés ?':'Quand est né ton bébé ?'):(onb.nb>=2?'Quand doivent naître tes bébés ?':'Quand doit naître ton bébé ?')}</h1>
      <p class="muted" style="margin:0">On prépare ton calendrier de démarches, d'aides et de garde à partir de cette date.</p></div>
    <form class="card" id="onbForm">
      <div class="choices seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="Ta situation"><button type="button" id="o-born-0" data-onb-born="0" aria-pressed="${!onb.born}">${onb.nb>=2?'J\'attends des bébés':'J\'attends un bébé'}</button><button type="button" id="o-born-1" data-onb-born="1" aria-pressed="${onb.born}">${onb.nb>=2?'Ils sont nés':'Mon bébé est né'}</button></div>
      <label class="field">${onb.born?'Date de naissance':'Date prévue d\'accouchement'}<input type="date" id="o-dpa" value="${onb.dpa}"${onb.born?` max="${iso(today)}"`:''}${onb.err?' aria-invalid="true" aria-describedby="o-err"':''}></label>
      ${!onb.born&&onb.nb>=2?saField():''}
      ${onb.born?'':`<details class="more" id="o-unk" ${onb.open?'open':''}><summary>Je ne connais pas ma date</summary>
        <div class="detail" style="gap:14px">
          <div class="field" role="group" aria-labelledby="o-m-l"><span id="o-m-l">Tu es enceinte de combien de mois ?</span>
            <div class="choices" style="grid-template-columns:repeat(5,1fr)">${[1,2,3,4,5,6,7,8,9].map(m=>`<button type="button" id="o-m-${m}" data-onb-m="${m}" aria-pressed="${onb.m===m}" style="min-height:48px">${m}</button>`).join('')}</div></div>
          <details class="more" id="o-ddr-d" ${onb.ddrOpen||onb.ddr?'open':''}><summary>Je connais la date de mes dernières règles</summary>
            <label class="field">Premier jour de tes dernières règles<input type="date" id="o-ddr" value="${onb.ddr||''}"></label></details>
          <span class="hint">On calcule une date approximative. Tu pourras la corriger dans « Mes dates » après ta prochaine échographie.</span>
        </div></details>`}
      ${onb.past?`<div class="note" role="alert"><b>Ta date est déjà passée</b><span>Le ${fmtL(parse(onb.past))}, c'est avant aujourd'hui. ${onb.nb>=2?'Tes bébés sont déjà nés\u00a0?':'Ton bébé est déjà né\u00a0?'}</span><div class="btns"><button class="btn sm" type="button" id="o-past-y" data-onb-past="y">${onb.nb>=2?'Oui, ils sont nés':'Oui, mon bébé est né'}</button><button class="btn ghost sm" type="button" id="o-past-n" data-onb-past="n">Non, ma date est bonne</button></div></div>`:''}
      ${onb.err?`<p class="small" id="o-err" role="alert" style="margin:0;color:var(--late);font-weight:700">${onb.born?'Indique la date de naissance.':'Indique ta date, ou ouvre « Je ne connais pas ma date ».'}</p>`:''}
      <div class="field" role="group" aria-labelledby="o-nb-l"><span id="o-nb-l">Combien de bébés ?</span>
        <div class="choices">${[[1,'1 bébé'],[2,'Jumeaux'],[3,'Triplés ou plus']].map(([v,l])=>`<button type="button" id="o-nb-${v}" data-onb-nb="${v}" aria-pressed="${onb.nb===v}">${l}</button>`).join('')}</div></div>
      <details class="more" id="o-more" ${onb.more?'open':''}><summary>Plus de précisions (facultatif)</summary>
        <div class="detail" style="gap:14px">
          <div class="field" role="group" aria-labelledby="o-job-l"><span id="o-job-l">Ton travail ?</span>
            <div class="choices jobs">${JOBS_SHORT.map(([v,l])=>`<button type="button" id="o-job-${v||'ns'}" data-onb-job="${v}" aria-pressed="${(onb.job||'')===v}">${l}</button>`).join('')}</div>
            <span class="hint">Tes congés et tes aides en dépendent. Tu pourras le changer plus tard.</span></div>
          <label class="field">Enfants déjà à la maison<select id="o-rank">${[['0','Aucun'],['1','1'],['2','2 ou plus']].map(([v,l])=>`<option value="${v}" ${String(onb.rank||0)===v?'selected':''}>${l}</option>`).join('')}</select></label>
          ${!onb.born&&onb.nb<2?saField():''}
          ${onb.born?'':`<label class="field">Bébé déjà né ? Date de naissance<input type="date" id="o-birth" value="${esc(onb.birth2||'')}"></label>`}
        </div></details>
      <button class="btn wide" type="submit">Commencer</button>
      <p class="small muted" style="margin:0">Tes informations restent sur ton téléphone.</p>
      ${bigBtn('o-big')}
    </form>
  </div>`;
}

