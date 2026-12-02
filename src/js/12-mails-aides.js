/* ---------- Mails des aides : un dossier « Sereine » dans la boîte mail de la maman (l'app ne lit jamais les mails) ---------- */
const MAILS='caf.fr OR ameli.fr OR assurance-maladie.fr OR urssaf.fr OR service-public.fr OR service-public.gouv.fr OR msa.fr';
function vMails(){
  const st=(t,x)=>`<li style="margin:0 0 8px">${x?`<b>${t}</b> ${x}`:t}</li>`;
  return `<section class="sect" id="mails"><span class="label">Tes mails Caf et ameli au même endroit</span>
    <div class="card" style="gap:10px">
      <p style="margin:0">Range tout seul les mails de la Caf, d'ameli, de Pajemploi et de service-public dans un dossier « Sereine ». Tu ne rates plus rien, et le reste ne t'encombre pas.</p>
      <p class="small muted" style="margin:0">Ça se règle une seule fois, dans ta boîte mail. Sereine ne lit jamais tes mails.</p>
      <details class="more"><summary>J'ai une adresse Gmail</summary><div class="detail">
        <span>À faire sur un ordinateur (l'app Gmail du téléphone ne le permet pas).</span>
        <ol style="margin:0;padding-left:20px">
          ${st('Ouvre Gmail et touche','le petit bouton de réglages, à droite de la barre de recherche en haut.')}
          ${st('Dans la case « De », colle cette liste :','')}
        </ol>
        <textarea class="tpl" id="tpl-mails-g" aria-label="Liste à coller dans la case De" style="min-height:96px">${MAILS}</textarea>
        <div class="btns" style="align-items:center"><button class="btn sm" type="button" id="cp-btn-mails-g" data-copy="tpl-mails-g">Copier la liste</button><span class="small muted" id="cp-tpl-mails-g" aria-live="polite"></span></div>
        <ol start="3" style="margin:0;padding-left:20px">
          ${st('Touche','« Créer un filtre ».')}
          ${st('Coche','« Appliquer le libellé », puis choisis « Nouveau libellé » et écris Sereine.')}
          ${st('Coche aussi','« Ne jamais envoyer dans le spam », puis touche « Créer un filtre ».')}
        </ol>
        <span>Ensuite, dans l'app Gmail de ton téléphone, ouvre le menu à gauche et touche « Sereine ».</span></div></details>
      <details class="more"><summary>J'ai une adresse Outlook ou Hotmail</summary><div class="detail">
        <span>À faire sur un ordinateur, sur outlook.com.</span>
        <ol style="margin:0;padding-left:20px">
          ${st('Crée un dossier','« Sereine » dans la colonne de gauche.')}
          ${st('Ouvre les réglages','(la roue dentée en haut à droite), puis « Courrier » et « Règles ».')}
          ${st('Ajoute une nouvelle règle','nommée Sereine. Condition : l\'adresse de l\'expéditeur contient caf.fr. Ajoute aussi ameli.fr, assurance-maladie.fr et urssaf.fr.')}
          ${st('Action :','« Déplacer vers » le dossier Sereine. Enregistre.')}
        </ol></div></details>
      <details class="more"><summary>J'utilise l'app Mail de l'iPhone</summary><div class="detail">
        <ol style="margin:0;padding-left:20px">
          ${st('Ouvre un mail','de la Caf ou d\'ameli.')}
          ${st('Touche le nom de l\'expéditeur','en haut du mail.')}
          ${st('Touche','« Ajouter aux VIP ».')}
        </ol>
        <span>Fais-le une fois pour chaque organisme. Tous leurs mails arrivent ensuite dans la boîte « VIP » de l'app Mail.</span></div></details>
    </div></section>`;
}

