# Try it, build it, release it

**English** · [Français](fr/DEVELOPMENT.md)

## Try it in a browser

```sh
./build.sh
python3 -m http.server 8000 --directory pwa
```

Then open <http://localhost:8000>. To install it on a phone, the page has to be served over https.

## Build it

`agenda.html` is the whole app, in one file. The scripts wrap it for the web and for Android.

```sh
./build.sh                # web app, in pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

The first time, the scripts also draw the pictures (see below). The APK needs a JDK, Python 3, `zip`, and an Android SDK with `platforms;android-34` and `build-tools;34.0.0`. The version is set in `android/version.sh`. The first build creates a signing key in `android/`: keep a copy of it and never publish it, as updates must be signed with the same key.

## The two languages

The app is in French when the phone is in French, and in English for every other language. In `agenda.html`, `tr('texte', 'text')` holds both versions of a short text. The names and descriptions of birds, trees and fruits are in the "English texts" block near the end of the file. The Android texts are in `android/res/values` (English) and `android/res/values-fr` (French).

After adding a bird, a tree, a public holiday or an Android text, check that nothing is missing in English:

```sh
node tools/check_english.js
```


Then `node tools/test_app.mjs en-GB` (or `fr-FR`, `en-US`, `de-DE`) goes through the whole app in a browser and reports errors and any French left on screen. In a browser, `?lang=en` or `?lang=fr` picks the language.

## The pictures

The icon, the birds, branches and gardens of the widgets, and the screenshots are not in the repository: they are drawn from the code, so they always match it.

```sh
sh tools/images.sh           # icon and drawings
node tools/screenshots.mjs   # screenshots, after ./build.sh
sh tools/site.sh             # the website, in _site/
```

They need Node 22, Python 3, Chrome or Chromium, ImageMagick and pngquant. The icon is drawn by `logo/propositions/v5/make_v5.js`.

## Release it

On every push to `main`, GitHub Actions ([`build.yml`](../.github/workflows/build.yml)) tests the app in both languages, draws the pictures, builds the APK and updates the website.

To release an update, raise both numbers in `android/version.sh`, and `CACHE` in `pwa/sw.js` so that installed web apps update. The workflow publishes the new version by itself if it has the signing key, in two repository secrets: `SIGNING_KEY` (`base64 -w0 android/mesange.keystore`) and `SIGNING_KEY_PASSWORD` (the content of `android/keystore.pass`). Without them, it only builds a test APK.

## Folders

| | |
|---|---|
| `agenda.html` | the app |
| `pwa/` | the web app, completed by `build.sh` |
| `site/` | the presentation page |
| `android/` | the Android shell, its widgets and build script |
| `sounds/` | bird songs |
| `oiseaux/`, `logo/`, `widgets/` | plates and previews of the drawings |
| `tools/` | scripts that draw the images and fetch the songs, and older versions |
