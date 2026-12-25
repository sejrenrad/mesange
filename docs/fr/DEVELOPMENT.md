# L'essayer, la construire, la publier

[English](../DEVELOPMENT.md) · **Français**

## L'essayer dans un navigateur

```sh
./build.sh
python3 -m http.server 8000 --directory pwa
```

Puis ouvrir <http://localhost:8000>. Pour l'installer sur un téléphone, la page doit être servie en https.

## La construire

`agenda.html` contient toute l'appli, en un seul fichier. Les scripts l'emballent pour le web et pour Android.

```sh
./build.sh                # appli web, dans pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

La première fois, les scripts dessinent aussi les images (voir plus bas). L'APK demande un JDK, Python 3, `zip` et un SDK Android avec `platforms;android-34` et `build-tools;34.0.0`. La version se règle dans `android/version.sh`. La première construction crée une clé de signature dans `android/` : gardez-en une copie et ne la publiez jamais, car les mises à jour doivent être signées avec la même clé.

## Les deux langues

L'appli est en français si le téléphone est en français, et en anglais pour toutes les autres langues. Dans `agenda.html`, `tr('texte', 'text')` porte les deux versions d'un texte court. Les noms et descriptions des oiseaux, des arbres et des fruits sont dans le bloc « English texts », vers la fin du fichier. Les textes Android sont dans `android/res/values` (anglais) et `android/res/values-fr` (français).

Après l'ajout d'un oiseau, d'un arbre, d'un jour férié ou d'un texte Android, vérifier que rien ne manque en anglais :

```sh
node tools/check_english.js
```


Ensuite, `node tools/test_app.mjs en-GB` (ou `fr-FR`, `en-US`, `de-DE`) parcourt toute l'appli dans un navigateur et signale les erreurs et le français resté à l'écran. Dans un navigateur, `?lang=en` ou `?lang=fr` choisit la langue.

## Les images

L'icône, les oiseaux, branches et jardins des widgets et les captures ne sont pas dans le dépôt : ils sont dessinés à partir du code, donc ils lui correspondent toujours.

```sh
sh tools/images.sh           # icône et dessins
node tools/screenshots.mjs   # captures, après ./build.sh
sh tools/site.sh             # le site, dans _site/
```

Il faut Node 22, Python 3, Chrome ou Chromium, ImageMagick et pngquant. L'icône est dessinée par `logo/propositions/v5/make_v5.js`.

## La publier

À chaque envoi sur `main`, GitHub Actions ([`build.yml`](../../.github/workflows/build.yml)) teste l'appli dans les deux langues, dessine les images, construit l'APK et met le site à jour.

Pour publier une mise à jour, augmentez les deux nombres de `android/version.sh`, ainsi que `CACHE` dans `pwa/sw.js` pour que les applis web installées se mettent à jour. Le workflow publie alors la nouvelle version tout seul s'il a la clé de signature, dans deux secrets du dépôt : `SIGNING_KEY` (`base64 -w0 android/mesange.keystore`) et `SIGNING_KEY_PASSWORD` (le contenu de `android/keystore.pass`). Sans eux, il construit seulement un APK d'essai.

## Dossiers

| | |
|---|---|
| `agenda.html` | l'appli |
| `pwa/` | l'appli web, complétée par `build.sh` |
| `site/` | la page de présentation |
| `android/` | la coquille Android, ses widgets et son script de construction |
| `sounds/` | les chants d'oiseaux |
| `oiseaux/`, `logo/`, `widgets/` | planches et aperçus des dessins |
| `tools/` | scripts qui dessinent les images et récupèrent les chants, et anciennes versions |
