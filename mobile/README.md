# Sereine pour iPhone et Android

C'est la même app que le site, préparée pour l'App Store et Google Play avec
[Capacitor](https://capacitorjs.com). En plus du site, les rappels arrivent même quand l'app est fermée.
Les polices, la carte et le lecteur de code-barres sont rangés dans l'app.
Les données restent sur le téléphone, sous la même clé (`sereine-v1`).

## Ce qui est déjà prêt

- `www/` : l'app, fabriquée par `npm run preparer` à partir de `../src`. Ce dossier n'est pas gardé dans le dépôt.
- `native.js` : programme les rappels sur le téléphone, à 9 h, avec `window.SereineRappels`.
- `ios/` : le projet iPhone. Il contient l'icône, l'écran d'ouverture, la langue française et le message pour l'appareil photo.
- `android/` : le projet Android, avec l'icône, l'écran d'ouverture et l'autorisation de l'appareil photo.
- `capacitor.config.json` : le nom (Sereine) et l'identifiant `fr.sereine.app`.

## À décider avant le premier envoi à Apple

- **L'identifiant `fr.sereine.app` ne pourra plus changer** une fois l'app envoyée. Il faut le garder ou le
  remplacer (par exemple `fr.ombelle.app`) avant. Il se change dans `capacitor.config.json`, puis avec
  `npx cap sync`, et enfin dans Xcode (Signing & Capabilities).
- Le nom affiché peut encore changer plus tard, à une mise à jour.
- Une vraie adresse mail de contact doit remplacer « [adresse e-mail de contact à ajouter] » dans la page
  confidentialité, sinon Apple refusera l'app.

## Fabriquer l'app iPhone (sur un Mac)

1. Installer Xcode (gratuit sur le Mac App Store) et Node.js (nodejs.org).
2. Dans ce dossier : `npm install`.
3. `npm run ios`. Cette commande prépare l'app, la copie dans le projet iPhone et ouvre Xcode.
4. Dans Xcode, cliquer sur « App », onglet « Signing & Capabilities », puis choisir l'équipe du compte
   développeur Apple.
5. Brancher un iPhone, puis cliquer sur ▶ pour l'essayer.
6. Pour l'envoyer à Apple : menu Product > Archive, puis « Distribute App » > App Store Connect.
   L'app apparaît alors dans TestFlight pour les essais, puis peut être soumise à la validation.

## Fabriquer l'app Android

1. Installer Android Studio.
2. `npm install`, puis `npm run android`.

## Mettre l'app à jour après un changement

L'app se fabrique toujours depuis `../src`, qui reprend exactement la version de travail. Pour mettre l'app à jour :

1. `npm run preparer`
2. `npx cap sync`
3. Faire une nouvelle archive dans Xcode, en augmentant le numéro de version (General > Version et Build).

## Icônes

`node icones.js` refait l'icône et l'écran d'ouverture (iPhone et Android) à partir du logo.
