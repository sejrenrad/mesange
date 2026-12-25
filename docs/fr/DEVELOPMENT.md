# L'essayer, la construire, la publier

[English](../DEVELOPMENT.md) · **Français**

## L'essayer dans un navigateur

```sh
python3 -m http.server 8000 --directory pwa
```

Puis ouvrir <http://localhost:8000>. Pour l'installer sur un téléphone, la page doit être servie en https.

## La construire

`agenda.html` contient toute l'appli, en un seul fichier. Les scripts l'emballent pour le web et pour Android.

```sh
./build.sh                # appli web, dans pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

L'APK demande un JDK, Python 3, `zip` et un SDK Android avec `platforms;android-34` et `build-tools;34.0.0`. La version se règle dans `android/version.sh`. La première construction crée une clé de signature dans `android/` : gardez-en une copie et ne la publiez jamais, car les mises à jour doivent être signées avec la même clé.

## Les deux langues

L'appli est en français si le téléphone est en français, et en anglais pour toutes les autres langues. Dans `agenda.html`, `tr('texte', 'text')` porte les deux versions d'un texte court. Les noms et descriptions des oiseaux, des arbres et des fruits sont dans le bloc « English texts », vers la fin du fichier. Les textes Android sont dans `android/res/values` (anglais) et `android/res/values-fr` (français).

Après l'ajout d'un oiseau, d'un arbre, d'un jour férié ou d'un texte Android, vérifier que rien ne manque en anglais :

```sh
node tools/check_english.js
```

Le workflow **Build APK** fait la même vérification.

## La publier

1. Augmenter les deux nombres de `android/version.sh`, ainsi que `CACHE` dans `pwa/sw.js` pour que les applis web installées se mettent à jour.
2. Envoyer une étiquette comme `v1.19.0`. Le workflow ne crée une version que si la clé de signature est dans les secrets du dépôt ; `.github/workflows/apk.yml` donne leurs noms.

L'appli web est publiée sur GitHub Pages par `.github/workflows/pages.yml`, seulement si le dépôt est public.

## Dossiers

| | |
|---|---|
| `agenda.html` | l'appli |
| `pwa/` | l'appli web, prête à servir |
| `android/` | la coquille Android, ses widgets et son script de construction |
| `sounds/` | les chants d'oiseaux |
| `oiseaux/`, `logo/`, `widgets/` | planches et aperçus des dessins |
| `tools/` | scripts qui dessinent les images et récupèrent les chants, et anciennes versions |
