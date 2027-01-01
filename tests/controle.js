/* Contrôle automatique des dates et des montants de Sereine, avant chaque mise en ligne.
   Usage : node tests/controle.js <app de contrôle.html>
   (l'app de contrôle se fabrique avec : python3 tools/sources.py assembler --test <sortie.html>)
   Les résultats attendus sont recalculés ici à partir des règles officielles, sans réutiliser le code de l'app.
   Sources : service-public.fr F2265 (congé maternité), F3156 (second parent), F2550 (prime, plafonds),
   F39685 (congé de naissance), Code du travail numérique (indemnités), barème Caf au 1/4/2026. */
const {chromium} = require('playwright');
const path = require('path');

const AUJ = '2026-12-02';                       // date fixe du contrôle
const J = 864e5;
const d = s => { const [y, m, j] = s.split('-').map(Number); return new Date(y, m - 1, j); };
const plus = (s, n) => { const x = typeof s === 'string' ? d(s) : new Date(s); x.setDate(x.getDate() + n); return x; };
const iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');

/* Règles officielles, écrites indépendamment de l'app */
const CONGE = {un: [6, 10], troisieme: [8, 18], jumeaux: [12, 22], triples: [24, 22]};   // F2265
const PATERNITE = {un: 25, multiple: 32};                                                 // F3156
const PRIME = 1093.08;                                                                    // barème Caf 1/4/2026
const IJ = b => Math.min(104.02, Math.max(11.12, Math.min(b, 4005) * 3 / 91.25 * 0.79));  // Code du travail numérique

let echecs = 0, total = 0;
const ok = (cond, msg, vu) => { total++; if (!cond) { echecs++; console.log('  ÉCHEC : ' + msg + (vu !== undefined ? ' (vu : ' + JSON.stringify(vu) + ')' : '')); } };
const egal = (a, b, msg) => ok(a === b, msg + ' = ' + JSON.stringify(b), a);
const proche = (a, b, msg) => ok(Math.abs(a - b) < 0.006, msg + ' ≈ ' + b, a);

const ETAT = (o) => Object.assign({dpa: '', birth: '', nb: 1, rank: 0, job: 'sal', job2: 'sal', reviewed: true,
  done: {}, received: {}, asked: {}, garde: [], aides: {sit: '', rev: '', kids: '', brut: '', brut2: ''}}, o);

(async () => {
  const fichier = path.resolve(process.argv[2] || '');
  const b = await chromium.launch();
  const erreurs = [];

  async function ouvrir(etat, scheme = 'light') {
    const c = await b.newContext({viewport: {width: 390, height: 844}, colorScheme: scheme, timezoneId: 'Europe/Paris', locale: 'fr-FR'});
    await c.clock.setFixedTime(new Date(AUJ + 'T10:00:00'));
    if (etat) await c.addInitScript(s => { try { localStorage.setItem('sereine-v1', s); } catch (e) {} }, JSON.stringify(etat));
    const p = await c.newPage();
    p.on('pageerror', e => erreurs.push(e.message));
    await p.route(/^https?:/, r => r.abort());   // pas d'internet pendant le contrôle
    await p.goto('file://' + fichier);
    await p.waitForTimeout(150);
    return {c, p};
  }
  const T = (p, f, ...a) => p.evaluate(([f, a]) => { const r = new Function('T', 'a', 'return (' + f + ')(...a)')(window.__T, a); return r === undefined ? null : JSON.parse(JSON.stringify(r)); }, [f.toString(), a]);
  const etape = async (p, id) => (await T(p, () => window.__T.steps().map(s => ({id: s.id, d: window.__T.iso(s.d), x: s.x || ''})))).find(s => s.id === id);
  const versements = p => T(p, () => window.__T.payments().map(v => ({id: v.id, t: v.t, d: window.__T.iso(v.d)})));

  /* ---------- Les cas ---------- */
  const CAS = [
    {nom: '1 bébé', e: {dpa: '2027-04-10', nb: 1}, conge: CONGE.un, pat: PATERNITE.un},
    {nom: '1 bébé, 2e enfant', e: {dpa: '2027-04-10', nb: 1, rank: 1}, conge: CONGE.un, pat: PATERNITE.un},
    {nom: '3e enfant', e: {dpa: '2027-04-10', nb: 1, rank: 2}, conge: CONGE.troisieme, pat: PATERNITE.un},
    {nom: 'jumeaux', e: {dpa: '2027-04-10', nb: 2}, conge: CONGE.jumeaux, pat: PATERNITE.multiple},
    {nom: 'triplés', e: {dpa: '2027-04-10', nb: 3}, conge: CONGE.triples, pat: PATERNITE.multiple},
    {nom: 'jumeaux déjà nés', e: {dpa: '2026-10-25', birth: '2026-10-20', nb: 2}, conge: CONGE.jumeaux, pat: PATERNITE.multiple},
    {nom: 'bébé né au 1er semestre 2026', e: {dpa: '2026-05-12', birth: '2026-05-10', nb: 1}, conge: CONGE.un, pat: PATERNITE.un},
    {nom: 'terme dépassé, pas encore né', e: {dpa: '2026-11-25', nb: 1}, conge: CONGE.un, pat: PATERNITE.un},
    {nom: 'semaines données par la sage-femme (jumeaux)', e: {dpa: '2027-04-20', nb: 2, saRef: {w: 20, on: AUJ}}, conge: CONGE.jumeaux, pat: PATERNITE.multiple},
  ];

  for (const k of CAS) {
    console.log('Cas : ' + k.nom);
    const {c, p} = await ouvrir(ETAT(k.e));
    const [pre, post] = k.conge;
    const cg = await T(p, () => window.__T.conge());
    egal(cg.pre, pre, 'semaines avant la naissance'); egal(cg.post, post, 'semaines après la naissance');
    egal(await T(p, () => window.__T.pat()), k.pat, 'jours du congé du second parent');

    const B = k.e.birth || k.e.dpa;
    const debut = k.e.saRef ? plus(k.e.saRef.on, -k.e.saRef.w * 7) : plus(k.e.dpa, -287); /* terme à 41 semaines d'aménorrhée (sante.fr, convention française) */
    egal((await T(p, () => window.__T.iso(window.__T.refs().start))), iso(debut), 'début de grossesse');
    egal(await T(p, () => window.__T.saNow()), Math.max(0, Math.floor(Math.round((d(AUJ) - debut) / J) / 7)), 'semaines de grossesse aujourd\'hui');

    egal((await etape(p, 'conge')).d, iso(plus(k.e.dpa, -pre * 7)), 'début du congé maternité');
    egal((await etape(p, 'fin')).d, iso(plus(B, post * 7 - 1)), 'fin du congé maternité (dernier jour, comme le courrier : 16 sem. = 112 jours du début inclus)');
    egal((await etape(p, 'decl')).d, iso(plus(debut, 98)), 'déclarer la grossesse (fin du 3e mois)');
    egal((await etape(p, 'decln')).d, iso(plus(B, 5)), 'déclarer la naissance (5 jours)');
    const csn = await etape(p, 'csn');
    const bd = d(B);
    const limite = (bd >= new Date(2026, 0, 1) && bd < new Date(2026, 6, 1)) ? new Date(2027, 2, 31) : new Date(bd.getFullYear(), bd.getMonth() + 9, bd.getDate());
    ok(csn.x.includes(limite.toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'})), 'congé de naissance avant le ' + iso(limite), csn.x.slice(0, 120));
    ok(((await etape(p, 'multigarde')) !== undefined) === (k.e.nb >= 2), 'demande de plusieurs places en garde seulement pour plusieurs bébés');

    const V = await versements(p);
    const prime = V.find(v => v.id === 'p-prime');
    egal(prime && prime.d, iso(plus(k.e.dpa, -53)), 'prime de naissance attendue au 7e mois');
    ok(k.e.nb >= 2 ? prime.t.includes('×' + k.e.nb) : !prime.t.includes('×'), 'prime comptée par bébé', prime.t);
    egal(V.filter(v => /^p-ij\d+$/.test(v.id)).length, Math.ceil((pre + post) / 2), 'versements d\'indemnités tous les 14 jours');
    const ab = V.filter(v => v.id.startsWith('p-ab')).map(v => v.d);
    egal(ab.join(','), [2, 3, 4].map(m => iso(new Date(bd.getFullYear(), bd.getMonth() + m, 5))).join(','), 'allocation de base les 3 premiers mois');

    if (k.nom.startsWith('terme dépassé')) ok(await p.$('#bornForm') !== null, 'l\'accueil demande si bébé est né');
    await c.close();
  }

  /* ---------- Montants ---------- */
  console.log('Montants');
  {
    const {c, p} = await ouvrir(ETAT({dpa: '2027-04-10', nb: 2, aides: {sit: 'couple2', rev: '30000', kids: '0', brut: '2000', brut2: ''}}));
    for (const b of [100, 1500, 2000, 4005, 6000]) proche(await T(p, (x) => window.__T.ijSal(x), b), IJ(b), 'indemnité journalière pour ' + b + ' € par mois');
    /* Plafonds 2027 (revenus 2025), arrêté du 18/12/2026, JO n° 301 du 26/12/2026 : base et majoration,
       +25 % par enfant pour les 2 premiers, +30 % à partir du 3e. Recalculés ici depuis les paramètres du texte. */
    const BASE = {partiel: [29961, 12043], plein: [25077, 10079]}, COEF = [1.25, 1.5, 1.8, 2.1];
    const PL = {};
    for (const t in BASE) { const [x, mj] = BASE[t]; const bb = COEF.map(k => Math.round(x * k)); PL[t] = {b: bb, m: bb.map(v => v + mj), s: Math.round(x * 0.3)}; }
    for (const t of ['partiel', 'plein']) for (const maj of [false, true]) for (const n of [1, 2, 3, 4, 5, 6]) {
      if (t === 'plein' && maj && n > 4) continue;   // + par enfant en plus « à vérifier » dans le guide des aides
      const att = n <= 4 ? PL[t][maj ? 'm' : 'b'][n - 1] : PL[t][maj ? 'm' : 'b'][3] + (n - 4) * PL[t].s;
      egal(await T(p, (t, n, m) => window.__T.plaf0(t, n, m), t, n, maj), att, `plafond ${t}, ${n} enfant(s)${maj ? ', 2 revenus ou parent isolé' : ''}`);
    }
    const html = (await T(p, () => window.__T.aidesResults())).replace(/[  ]/g, ' ');
    const f = v => v.toLocaleString('fr-FR', {minimumFractionDigits: 2, maximumFractionDigits: 2}).replace(/[  ]/g, ' ');
    ok(html.includes(f(PRIME * 2)), 'prime de naissance pour des jumeaux : ' + f(PRIME * 2) + ' €');
    await c.close();
  }

  /* ---------- Données des mamans et urgences ---------- */
  console.log('Données et urgences');
  {
    const {c, p} = await ouvrir({dpa: '2027-04-10', nb: 2, done: {mat: true}, reviewed: true});
    ok(await T(p, () => window.__T.S.done.mat === true), 'les anciennes données (clé sereine-v1) sont relues');
    await T(p, () => window.__T.save());
    ok(await p.evaluate(() => Object.keys(localStorage).join(',') === 'sereine-v1'), 'une seule clé de stockage : sereine-v1');
    await p.click('#openHelp'); await p.waitForTimeout(100);
    const aide = await p.$eval('#view', e => e.innerHTML);
    ok(/tel:15["']/.test(aide), 'le 15 est dans l\'Aide'); ok(/tel:3114["']/.test(aide), 'le 3114 est dans l\'Aide');
    await c.close();
  }

  /* ---------- Chaque écran s'affiche, en clair et en sombre ---------- */
  console.log('Écrans');
  for (const scheme of ['light', 'dark']) {
    const {c, p} = await ouvrir(ETAT({dpa: '2027-04-10', nb: 2}), scheme);
    const onglets = await p.$$eval('#tabs button', x => x.length);
    egal(onglets, 5, 'nombre d\'onglets (' + scheme + ')');
    for (let i = 0; i < onglets; i++) {
      await p.click(`#tabs button >> nth=${i}`); await p.waitForTimeout(80);
      const largeur = await p.evaluate(() => document.documentElement.scrollWidth);
      ok(largeur <= 390, `rien ne dépasse de l'écran, onglet ${i + 1} (${scheme})`, largeur);
      ok((await p.$eval('#view', e => e.textContent.trim().length)) > 50, `l'onglet ${i + 1} n'est pas vide (${scheme})`);
    }
    await c.close();
  }

  await b.close();
  const vraies = erreurs.filter(e => !/fetch|Failed to load|net::/i.test(e));
  ok(vraies.length === 0, 'aucune erreur dans le code', vraies);
  console.log(echecs ? `\n${echecs} contrôle(s) en échec sur ${total}. Rien ne doit être mis en ligne.` : `\nTout est bon : ${total} contrôles réussis.`);
  process.exit(echecs ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
