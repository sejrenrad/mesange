# Try it, build it, release it

**English** · [Français](fr/DEVELOPMENT.md)

## Try it in a browser

```sh
python3 -m http.server 8000 --directory pwa
```

Then open <http://localhost:8000>. To install it on a phone, the page has to be served over https.

## Build it

`agenda.html` is the whole app, in one file. The scripts wrap it for the web and for Android.

```sh
./build.sh                # web app, in pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

The APK needs a JDK, Python 3, `zip`, and an Android SDK with `platforms;android-34` and `build-tools;34.0.0`. The version is set in `android/version.sh`. The first build creates a signing key in `android/`: keep a copy of it and never publish it, as updates must be signed with the same key.

## The two languages

The app is in French when the phone is in French, and in English for every other language. In `agenda.html`, `tr('texte', 'text')` holds both versions of a short text. The names and descriptions of birds, trees and fruits are in the "English texts" block near the end of the file. The Android texts are in `android/res/values` (English) and `android/res/values-fr` (French).

After adding a bird, a tree, a public holiday or an Android text, check that nothing is missing in English:

```sh
node tools/check_english.js
```

The **Build APK** workflow runs the same check.

## Release it

1. Raise both numbers in `android/version.sh`, and `CACHE` in `pwa/sw.js` so that installed web apps update.
2. Push a tag such as `v1.19.0`. The workflow creates a release only if the signing key is set in the repository secrets; `.github/workflows/apk.yml` names them.

The web app is published on GitHub Pages by `.github/workflows/pages.yml`, only when the repository is public.

## Folders

| | |
|---|---|
| `agenda.html` | the app |
| `pwa/` | the web app, ready to serve |
| `android/` | the Android shell, its widgets and build script |
| `sounds/` | bird songs |
| `oiseaux/`, `logo/`, `widgets/` | plates and previews of the drawings |
| `tools/` | scripts that draw the images and fetch the songs, and older versions |
