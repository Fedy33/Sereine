"""Prépare Sereine pour l'app iPhone et Android (dossier mobile/www, lu par Capacitor).

  python3 tools/build_mobile.py [<app.html>]

Sans argument, l'app est assemblée depuis src/. Différences avec le site :
- polices, carte et lecteur de code-barres rangés dans l'app (plus de Google Fonts, Cloudflare ni jsDelivr) ;
- rappels programmés par le téléphone, même app fermée (mobile/native.js) ;
- textes « confidentialité » et « rappels » adaptés à l'app.
Les données restent sous la même clé (sereine-v1).
"""
import os, sys, shutil, glob

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RACINE, 'tools'))
import sources

MOB = os.path.join(RACINE, 'mobile')
WWW = os.path.join(MOB, 'www')
NM = os.path.join(MOB, 'node_modules')

# Textes propres à l'app. Si l'un n'est plus trouvé (texte changé sur le site), on le signale.
TEXTES = [
    ("Sur le site, tes rappels s'affichent quand tu ouvres Sereine. Dans l'app iPhone, bientôt, ils arriveront même quand l'app est fermée.",
     "Tes rappels arrivent sur ton téléphone à 9 h, même quand Sereine est fermée."),
    ("Ton téléphone ne permet pas les notifications ici. Tes rappels restent visibles dans Sereine, et ils marcheront dans l'app iPhone.",
     "Les notifications sont coupées pour Sereine. Tu peux les autoriser dans les Réglages de ton téléphone. Tes rappels restent visibles dans Sereine."),
    ("Pour s'afficher, l'app charge ses polices d'écriture chez Google Fonts. Sur le site, elle charge aussi la carte chez OpenStreetMap et un outil de carte chez Cloudflare. Ces services voient l'adresse internet de ton téléphone, comme pour n'importe quel site. Quand tu tapes ton code postal, l'app télécharge la liste des gardes de ton département : l'hébergeur du site (GitHub) voit donc le numéro du département, pas ton code postal. Si tu cherches un produit par son code-barres, seuls ses chiffres sont envoyés à Open Food Facts, et l'outil qui lit le code-barres peut être chargé depuis jsDelivr.",
     "La liste des gardes est rangée dans l'app : ton code postal ne sort pas de ton téléphone. Le fond de carte vient d'OpenStreetMap, qui voit l'adresse internet de ton téléphone. Si tu cherches un produit par son code-barres, seuls ses chiffres sont envoyés à Open Food Facts."),
    ("Rappels.</b> Si tu les actives, ils sont calculés et affichés par ton téléphone. Rien n'est envoyé ailleurs.",
     "Rappels.</b> Si tu les actives, ils sont calculés et programmés par ton téléphone. Rien n'est envoyé ailleurs."),
]

POLICES = """@font-face{font-family:"Fraunces";font-style:normal;font-display:swap;font-weight:100 900;src:url(fraunces-latin-opsz-normal.woff2) format("woff2-variations");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Fraunces";font-style:normal;font-display:swap;font-weight:100 900;src:url(fraunces-latin-ext-opsz-normal.woff2) format("woff2-variations");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:"Fraunces";font-style:italic;font-display:swap;font-weight:100 900;src:url(fraunces-latin-opsz-italic.woff2) format("woff2-variations")}
@font-face{font-family:"Atkinson Hyperlegible";font-style:normal;font-display:swap;font-weight:400;src:url(atkinson-hyperlegible-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Atkinson Hyperlegible";font-style:normal;font-display:swap;font-weight:700;src:url(atkinson-hyperlegible-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:"Atkinson Hyperlegible";font-style:italic;font-display:swap;font-weight:400;src:url(atkinson-hyperlegible-latin-400-italic.woff2) format("woff2")}
"""

ENTETE = '''<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8">
<title>Sereine</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<link rel="stylesheet" href="fonts/polices.css">
<link rel="stylesheet" href="lib/leaflet.css">
<script src="lib/leaflet.js"></script>
<script src="lib/zxing.min.js"></script>
<script>window.SEREINE_SITE=true;window.SEREINE_APP=true;</script>
<script src="native.js"></script>
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head><body>
'''


def copier(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)


def main(argv):
    if not os.path.isdir(NM):
        sys.exit("Il manque les outils de l'app : lance d'abord « npm install » dans le dossier mobile.")
    app = sources.strip_envelope(open(argv[0], newline='').read()) if argv else sources.assembler(os.path.join(RACINE, 'src'))
    corps = app
    for ligne in ('<title>Sereine</title>\n', '<meta name="claude:viewport-fit-sides" content="cover">\n',
                  '<link rel="preconnect" href="https://fonts.googleapis.com">\n'):
        corps = corps.replace(ligne, '', 1)
    corps = '\n'.join(l for l in corps.split('\n') if 'fonts.googleapis.com/css2' not in l)
    manquants = []
    for avant, apres in TEXTES:
        if avant in corps:
            corps = corps.replace(avant, apres)
        else:
            manquants.append(avant[:60])
    shutil.rmtree(WWW, ignore_errors=True)
    os.makedirs(WWW)
    with open(os.path.join(WWW, 'index.html'), 'w', newline='') as h:
        h.write(ENTETE + corps + '\n</body></html>\n')
    copier(os.path.join(MOB, 'native.js'), os.path.join(WWW, 'native.js'))
    copier(os.path.join(NM, 'leaflet/dist/leaflet.js'), os.path.join(WWW, 'lib/leaflet.js'))
    copier(os.path.join(NM, 'leaflet/dist/leaflet.css'), os.path.join(WWW, 'lib/leaflet.css'))
    copier(os.path.join(NM, '@zxing/library/umd/index.min.js'), os.path.join(WWW, 'lib/zxing.min.js'))
    fr = os.path.join(NM, '@fontsource-variable/fraunces/files')
    at = os.path.join(NM, '@fontsource/atkinson-hyperlegible/files')
    for f in ('fraunces-latin-opsz-normal.woff2', 'fraunces-latin-ext-opsz-normal.woff2', 'fraunces-latin-opsz-italic.woff2'):
        copier(os.path.join(fr, f), os.path.join(WWW, 'fonts', f))
    for f in ('atkinson-hyperlegible-latin-400-normal.woff2', 'atkinson-hyperlegible-latin-700-normal.woff2', 'atkinson-hyperlegible-latin-400-italic.woff2'):
        copier(os.path.join(at, f), os.path.join(WWW, 'fonts', f))
    with open(os.path.join(WWW, 'fonts/polices.css'), 'w') as h:
        h.write(POLICES)
    for f in glob.glob(os.path.join(RACINE, 'g', '*.json')):
        copier(f, os.path.join(WWW, 'g', os.path.basename(f)))
    for f in ('icon-192.png', 'icon-512.png'):
        copier(os.path.join(RACINE, f), os.path.join(WWW, f))
    print('app mobile prête dans mobile/www')
    for m in manquants:
        print('ATTENTION : texte à adapter pour l\'app introuvable : « ' + m + '… »')


if __name__ == '__main__':
    main(sys.argv[1:])
