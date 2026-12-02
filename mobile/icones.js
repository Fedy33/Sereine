/* Fabrique l'icône et l'écran d'ouverture de l'app (iPhone et Android) à partir du logo Sereine.
   Usage (dans le dossier mobile) : node icones.js */
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const FOND = '#F2E8DA', BRUN = '#8A6D4E';

// Logo : un anneau et un point, comme dans l'en-tête de l'app. part = place du logo dans le carré (0 à 1).
const svg = (taille, part, fond = FOND) => {
  const c = taille / 2, r = taille * part * 0.3125, e = taille * part * 0.043, p = taille * part * 0.113;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="0 0 ${taille} ${taille}">` +
    (fond ? `<rect width="100%" height="100%" fill="${fond}"/>` : '') +
    `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${BRUN}" stroke-width="${e}"/><circle cx="${c}" cy="${c}" r="${p}" fill="${BRUN}"/></svg>`;
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const png = async (taille, part, fichier, fond, rond) => {
    await p.setViewportSize({width: taille, height: taille});
    await p.setContent(`<html><body style="margin:0;background:transparent">${rond ? `<div style="width:${taille}px;height:${taille}px;border-radius:50%;overflow:hidden">${svg(taille, part, fond)}</div>` : svg(taille, part, fond)}</body></html>`);
    fs.mkdirSync(path.dirname(fichier), {recursive: true});
    await p.screenshot({path: fichier, omitBackground: true, clip: {x: 0, y: 0, width: taille, height: taille}});
  };
  // iPhone : une icône 1024 et l'écran d'ouverture
  await png(1024, 1, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
  for (const f of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png'])
    await png(2732, 0.22, 'ios/App/App/Assets.xcassets/Splash.imageset/' + f);
  // Android : icônes classiques, rondes et adaptatives, puis l'écran d'ouverture
  const res = 'android/app/src/main/res/';
  const D = {mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4};
  for (const [k, f] of Object.entries(D)) {
    await png(48 * f, 1, res + `mipmap-${k}/ic_launcher.png`);
    await png(48 * f, 1, res + `mipmap-${k}/ic_launcher_round.png`, FOND, true);
    await png(108 * f, 0.62, res + `mipmap-${k}/ic_launcher_foreground.png`, null);
  }
  for (const dir of fs.readdirSync(res).filter(d => d.startsWith('drawable'))) {
    const s = path.join(res, dir, 'splash.png');
    if (fs.existsSync(s)) {
      const buf = fs.readFileSync(s); const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20); const t = Math.max(w, h);
      await p.setViewportSize({width: w, height: h});
      await p.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;background:${FOND};display:grid;place-items:center">${svg(Math.round(t * 0.3), 0.8, null)}</body></html>`);
      await p.screenshot({path: s, clip: {x: 0, y: 0, width: w, height: h}});
    }
  }
  fs.writeFileSync(res + 'values/ic_launcher_background.xml', `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${FOND}</color>\n</resources>\n`);
  await b.close();
  // Apple refuse une icône avec de la transparence : on la passe en couleurs pleines
  require('child_process').execFileSync('python3', ['-c', "from PIL import Image;f='ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png';Image.open(f).convert('RGB').save(f)"]);
  console.log('icônes et écrans d\'ouverture prêts');
})();
