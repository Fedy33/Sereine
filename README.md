# Sereine

App web pour futures et jeunes mamans : démarches, aides, garde (avec carte des lieux proches), ma nounou, soutien.

Site : https://fedy33.github.io/Sereine/

- `index.html` : l'app (générée par `tools/build_site.py` à partir de la page publiée dans Claude).
- `src/` : le code de l'app rangé en fichiers lisibles (styles, écrans, calculs). Il est refait à chaque mise à jour du site. `python3 tools/sources.py assembler <app.html>` redonne exactement la page publiée.
- `tests/controle.js` : contrôle automatique des dates et des montants (1 bébé, jumeaux, triplés, 3e enfant, bébé né, terme dépassé, semaines données par la sage-femme), des données (`sereine-v1`), des numéros d'urgence et de chaque écran en clair et en sombre. `tools/build_site.py` le lance à chaque mise à jour : si un seul contrôle échoue, le site n'est pas mis à jour.
- `mobile/` : l'app iPhone et Android (voir `mobile/README.md`).
- `g/*.json` : lieux d'accueil du jeune enfant par département, tirés du registre officiel des entreprises (recherche-entreprises.api.gouv.fr), sans les personnes travaillant seules.
- Fond de carte : © OpenStreetMap, 
