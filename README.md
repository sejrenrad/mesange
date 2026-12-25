<p align="center"><img src="pwa/icon-192.png" width="96" alt=""></p>

<h1 align="center">Agenda Mésange</h1>

<p align="center">A calm calendar for your phone, where a different bird lands on the branch every day.</p>

**English** · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md)

The app itself is in French. It runs in a browser, installs as a web app, and exists as an Android app.

<p align="center">
  <img src="docs/screenshots/day.webp" width="24%" alt="Day view">
  <img src="docs/screenshots/month.webp" width="24%" alt="Month view">
  <img src="docs/screenshots/bird.webp" width="24%" alt="Bird of the day">
  <img src="docs/screenshots/notebook.webp" width="24%" alt="Bird notebook">
</p>

## What it does

- **Four views**: day, week, month and year, with drag to move or resize an event.
- **Quick add**: type `Dentiste mardi 14h` and the event is filled in (in French).
- **Public holidays** for ten countries, and French school holidays (zones A, B and C).
- **A bird a day**: 159 species to meet, listen to and collect in a notebook. Some are rare, and owls only come after 9 pm.
- **A herbarium** of 49 trees and plants whose leaves follow the seasons, and three quizzes: songs, birds, leaves.
- **Five colour palettes**, light and dark. Animations stop if the device asks for reduced motion.
- **On Android**: reminders with a bird song, two home screen widgets, and access to the phone's calendars.

<p align="center">
  <img src="docs/screenshots/dark.webp" width="24%" alt="Dark theme">
  <img src="docs/screenshots/week.webp" width="24%" alt="Week view">
  <img src="docs/screenshots/year.webp" width="24%" alt="Year view">
</p>

## Your data

No account, no ads, no tracking. Events stay on the device, and can be exported to a file and imported again. The Android app does not ask for internet access. The web version loads its fonts from Google Fonts.

## Try it in a browser

```sh
python3 -m http.server 8000 --directory pwa
```

Then open <http://localhost:8000>. To install it on a phone, the page has to be served over https.

## Get the Android app

Android 8.1 or later. The **Build APK** workflow builds the app on every push: open the [latest runs](../../actions/workflows/apk.yml), pick one, and download `AgendaMesange` under *Artifacts*.

Unless the signing key is set in the repository secrets, that APK is signed with a throwaway key. It is fine for a try, but it cannot replace an app signed with another key: Android asks to uninstall first, which erases its events. Export a backup before.

## Build it yourself

`agenda.html` is the whole app, in one file. The scripts wrap it for the web and for Android.

```sh
./build.sh                # web app, in pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

The APK needs a JDK, Python 3, `zip`, and an Android SDK with `platforms;android-34` and `build-tools;34.0.0`. The version is set in `android/version.sh`. The first build creates a signing key in `android/`: keep a copy of it and never publish it, as updates must be signed with the same key.

## Folders

| | |
|---|---|
| `agenda.html` | the app |
| `pwa/` | the web app, ready to serve |
| `android/` | the Android shell, its widgets and build script |
| `sounds/` | bird songs |
| `oiseaux/`, `logo/`, `widgets/` | plates and previews of the drawings |
| `tools/` | scripts that draw the images and fetch the songs, and older versions |

## Credits

Bird songs come from Wikimedia Commons, the Internet Archive and xeno-canto. They were shortened and levelled, and some were denoised. Each one keeps its own licence (CC0, CC BY, CC BY-SA or CC BY-NC-SA); authors, licences and sources are listed in the app, under *Réglages › À propos › Crédits des chants*. The five CC BY-NC-SA recordings do not allow commercial use. Fonts: Nunito Sans and Young Serif.
