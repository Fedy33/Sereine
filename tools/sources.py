"""Découpe l'app Sereine (un seul fichier HTML) en fichiers sources lisibles, et la reconstruit.

La version de travail reste la page publiée dans Claude (un seul fichier). Ce module la range dans
src/ pour qu'un développeur s'y retrouve, et sait refaire exactement le même fichier à partir de src/.

  python3 tools/sources.py decouper <app.html> [<dossier src>]    -> range l'app dans src/
  python3 tools/sources.py assembler [<dossier src>] <sortie.html> -> refait l'app depuis src/
  python3 tools/sources.py assembler --test [<dossier src>] <sortie.html>
        -> même chose, plus window.__T pour les contrôles automatiques (jamais publié)

Garantie : assembler(decouper(x)) == x, octet pour octet (vérifié à chaque découpe).
"""
import os, re, sys, unicodedata, shutil

STYLE_OPEN = '<style>\n'
STYLE_CLOSE = '</style>\n'
SCRIPT_OPEN = '<script>\n(function(){\n'
SCRIPT_END = '})();\n</script>'
JS_MARK = '/* ---------- '
CSS_LEAFLET = '/* Leaflet 1.9.4'
# Ce que la version de contrôle expose (fonctions de calcul, jamais dans la version publiée)
TEST_HOOK = ("window.__T={get S(){return S},today,iso,parse,add,diff,conge,pat,refs,saNow,steps,payments,"
             "stepState,elig,plaf0,plaf,ijSal,aidesResults,reminders,save,render};\n")


def strip_envelope(src):
    """Retire l'enveloppe <!doctype…><body> … </body></html> ajoutée par la lecture de l'artifact."""
    if src.lstrip().lower().startswith('<!doctype'):
        lines = src.split('\n')
        src = '\n'.join(lines[1:-1] if lines[-1].strip() == '</body></html>' else lines[1:])
    return src


def slug(t):
    t = unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode().lower()
    t = re.split(r'[:(,.;]| -{3,}', t)[0]
    words = re.findall(r'[a-z0-9]+', t)
    words = [w for w in words if w not in ('de', 'du', 'des', 'la', 'le', 'les', 'ta', 'ton', 'tes', 'mon', 'mes', 'je', 'ca', 'a')]
    return '-'.join(words[:3]) or 'partie'


def split_lines_at(text, is_mark):
    """Coupe un texte en morceaux qui commencent chacun par une ligne repère (le 1er morceau peut ne pas en avoir)."""
    parts, cur = [], []
    for line in text.splitlines(keepends=True):
        if is_mark(line) and cur:
            parts.append(''.join(cur)); cur = []
        cur.append(line)
    if cur:
        parts.append(''.join(cur))
    return parts


def decouper(src):
    """Renvoie la liste ordonnée [(chemin relatif, contenu)] dont la concaténation redonne src."""
    a = src.index(STYLE_OPEN) + len(STYLE_OPEN)
    b = src.index(STYLE_CLOSE, a)
    c = src.index(SCRIPT_OPEN, b) + len(SCRIPT_OPEN)
    d = src.rindex(SCRIPT_END)
    out = [('entete.html', src[:a])]
    css = src[a:b]
    i = css.find('\n' + CSS_LEAFLET)
    if i >= 0:
        j = css.index('\n', css.index('\n', i + 1) + 1) + 1  # la ligne repère + la ligne Leaflet
        out += [('styles/1-ecrans.css', css[:i + 1]), ('styles/2-leaflet.css', css[i + 1:j]), ('styles/3-retouches.css', css[j:])]
    else:
        out.append(('styles/1-ecrans.css', css))
    out.append(('page.html', src[b:c]))
    js = src[c:d]
    vus = set()
    for n, part in enumerate(split_lines_at(js, lambda l: l.startswith(JS_MARK))):
        name = 'socle' if not part.startswith(JS_MARK) else slug(part[len(JS_MARK):part.index('\n')])
        if name in vus:
            name += '-ecran'  # 2e section du même nom : les données d'abord, puis l'écran
        vus.add(name)
        out.append((f'js/{n:02d}-{name}.js', part))
    out.append(('fin.html', src[d:]))
    out = [(p, t) for p, t in out if t != '']
    assert ''.join(t for _, t in out) == src
    return out


def ecrire(parts, dossier):
    for sub in ('js', 'styles'):
        shutil.rmtree(os.path.join(dossier, sub), ignore_errors=True)
    os.makedirs(dossier, exist_ok=True)
    for p, t in parts:
        f = os.path.join(dossier, p)
        os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, 'w', newline='') as h:
            h.write(t)
    with open(os.path.join(dossier, 'ordre.txt'), 'w') as h:
        h.write('# Ordre d\'assemblage de l\'app (tools/sources.py). Ne pas modifier à la main.\n')
        h.write(''.join(p + '\n' for p, _ in parts))


def assembler(dossier, test=False):
    noms = [l.strip() for l in open(os.path.join(dossier, 'ordre.txt')) if l.strip() and not l.startswith('#')]
    src = ''.join(open(os.path.join(dossier, n), newline='').read() for n in noms)
    if test:
        d = src.rindex(SCRIPT_END)
        src = src[:d] + TEST_HOOK + src[d:]
    return src


def main(argv):
    racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if len(argv) >= 2 and argv[0] == 'decouper':
        src = strip_envelope(open(argv[1], newline='').read())
        dossier = argv[2] if len(argv) > 2 else os.path.join(racine, 'src')
        parts = decouper(src)
        ecrire(parts, dossier)
        assert assembler(dossier) == src, 'la reconstruction ne redonne pas le même fichier'
        print(f'sources ok : {len(parts)} fichiers dans {dossier}')
    elif len(argv) >= 2 and argv[0] == 'assembler':
        test = '--test' in argv
        rest = [a for a in argv[1:] if a != '--test']
        dossier, sortie = (rest[0], rest[1]) if len(rest) > 1 else (os.path.join(racine, 'src'), rest[0])
        with open(sortie, 'w', newline='') as h:
            h.write(assembler(dossier, test))
        print(f'app assemblée : {sortie}' + (' (version de contrôle)' if test else ''))
    else:
        print(__doc__); sys.exit(2)


if __name__ == '__main__':
    main(sys.argv[1:])
