<p align="center"><img src="pwa/icon-192.png" width="96" alt=""></p>

<h1 align="center">Agenda Mésange</h1>

<p align="center">Un agenda tranquille pour le téléphone, où un oiseau différent se pose chaque jour sur la branche.</p>

[English](README.md) · **Français** · [Español](README.es.md) · [Deutsch](README.de.md)

L'appli est en français. Elle s'ouvre dans un navigateur, s'installe comme appli web et existe aussi pour Android.

<p align="center">
  <img src="docs/screenshots/day.webp" width="24%" alt="Vue jour">
  <img src="docs/screenshots/month.webp" width="24%" alt="Vue mois">
  <img src="docs/screenshots/bird.webp" width="24%" alt="Oiseau du jour">
  <img src="docs/screenshots/notebook.webp" width="24%" alt="Carnet d'oiseaux">
</p>

## Ce qu'elle fait

- **Quatre vues** : jour, semaine, mois et année. On fait glisser un événement pour le déplacer ou changer sa durée.
- **Ajout rapide** : on écrit `Dentiste mardi 14h` et l'événement se remplit.
- **Jours fériés** de dix pays, et vacances scolaires françaises (zones A, B et C).
- **Un oiseau par jour** : 159 espèces à rencontrer, à écouter et à garder dans un carnet. Certaines sont rares, et les rapaces nocturnes ne viennent qu'après 21 h.
- **Un herbier** de 49 arbres et plantes, dont les feuilles suivent les saisons, et trois quiz : chants, oiseaux, feuilles.
- **Cinq palettes de couleurs**, en clair et en sombre. Les animations s'arrêtent si l'appareil demande de les réduire.
- **Sur Android** : rappels avec un chant d'oiseau, deux widgets d'écran d'accueil et accès aux calendriers du téléphone.

<p align="center">
  <img src="docs/screenshots/dark.webp" width="24%" alt="Thème sombre">
  <img src="docs/screenshots/week.webp" width="24%" alt="Vue semaine">
  <img src="docs/screenshots/year.webp" width="24%" alt="Vue année">
</p>

## Vos données

Pas de compte, pas de publicité, pas de pistage. Les événements restent sur l'appareil ; on peut les exporter dans un fichier et les réimporter. L'appli Android ne demande pas l'accès à internet. La version web charge ses polices depuis Google Fonts.

## L'essayer dans un navigateur

```sh
python3 -m http.server 8000 --directory pwa
```

Puis ouvrir <http://localhost:8000>. Pour l'installer sur un téléphone, la page doit être servie en https.

## Obtenir l'appli Android

Android 8.1 ou plus récent. Le workflow **Build APK** construit l'appli à chaque envoi : ouvrir les [dernières exécutions](../../actions/workflows/apk.yml), en choisir une et télécharger `AgendaMesange` sous *Artifacts*.

Si la clé de signature n'est pas dans les secrets du dépôt, cet APK est signé avec une clé jetable. Il convient pour un essai, mais ne peut pas remplacer une appli signée avec une autre clé : Android demande de la désinstaller d'abord, ce qui efface ses événements. Exportez une sauvegarde avant.

## La construire soi-même

`agenda.html` contient toute l'appli, en un seul fichier. Les scripts l'emballent pour le web et pour Android.

```sh
./build.sh                # appli web, dans pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

L'APK demande un JDK, Python 3, `zip` et un SDK Android avec `platforms;android-34` et `build-tools;34.0.0`. La version se règle dans `android/version.sh`. La première construction crée une clé de signature dans `android/` : gardez-en une copie et ne la publiez jamais, car les mises à jour doivent être signées avec la même clé.

## Dossiers

| | |
|---|---|
| `agenda.html` | l'appli |
| `pwa/` | l'appli web, prête à servir |
| `android/` | la coquille Android, ses widgets et son script de construction |
| `sounds/` | les chants d'oiseaux |
| `oiseaux/`, `logo/`, `widgets/` | planches et aperçus des dessins |
| `tools/` | scripts qui dessinent les images et récupèrent les chants, et anciennes versions |

## Crédits

Les chants viennent de Wikimedia Commons, d'Internet Archive et de xeno-canto. Ils ont été raccourcis et mis au même volume, et certains ont été débruités. Chacun garde sa licence (CC0, CC BY, CC BY-SA ou CC BY-NC-SA) ; auteurs, licences et sources sont dans l'appli, sous *Réglages › À propos › Crédits des chants*. Les cinq enregistrements CC BY-NC-SA interdisent l'usage commercial. Polices : Nunito Sans et Young Serif.
