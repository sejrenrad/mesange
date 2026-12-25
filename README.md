<p align="center"><img src="pwa/icon-192.png" width="96" alt=""></p>

<h1 align="center">Agenda Mésange</h1>

<p align="center"><b>English</b> · <a href="README.fr.md">Français</a></p>

A calm calendar for your phone, where a different bird lands on the branch every day.

No ads, no account, no tracking. It runs in a browser, installs as a web app, and exists as an Android app. It speaks English and French and follows your phone's language.

<p align="center">
<img src="docs/screenshots/en/day.webp" width="190" alt="Day view">
<img src="docs/screenshots/en/week.webp" width="190" alt="Week view">
<img src="docs/screenshots/en/month.webp" width="190" alt="Month view">
<img src="docs/screenshots/en/year.webp" width="190" alt="Year view">
<img src="docs/screenshots/en/notebook.webp" width="190" alt="Bird notebook">
<img src="docs/screenshots/en/bird.webp" width="190" alt="Bird of the day">
<img src="docs/screenshots/en/dark.webp" width="190" alt="Dark theme">
</p>

## What it does

- **Four views**: day, week, month and year, with drag to move or resize an event.
- **Quick add**: type `Dentist Tuesday 2pm` and the event is filled in.
- **Public holidays** for ten countries, and French school holidays (zones A, B and C).
- **A bird a day**: 159 species to meet, listen to and collect in a notebook. Some are rare, and owls only come after 9 pm.
- **A herbarium** of 49 trees and plants whose leaves follow the seasons, and three quizzes: songs, birds, leaves.
- **Five colour palettes**, light and dark. Animations stop if the device asks for reduced motion.
- **On Android**: reminders with a bird song, two home screen widgets, and access to the phone's calendars.

## Your data

No account, no ads, no tracking. Events stay on the device, and can be exported to a file and imported again. The Android app does not ask for internet access. The web version loads its fonts from Google Fonts.

## Get the Android app

Android 8.1 or later. The **Build APK** workflow builds the app on every push: open the [latest runs](../../actions/workflows/apk.yml), pick one, and download `AgendaMesange` under *Artifacts*.

Unless the signing key is set in the repository secrets, that APK is signed with a throwaway key. It is fine for a try, but it cannot replace an app signed with another key: Android asks to uninstall first, which erases its events. Export a backup before.

## Read more

- [Try it, build it, release it](docs/DEVELOPMENT.md)
- [Sources and licences](docs/CREDITS.md) of the bird songs and fonts
