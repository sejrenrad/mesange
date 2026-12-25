<p align="center"><img src="pwa/icon-192.png" width="96" alt=""></p>

<h1 align="center">Agenda Mésange</h1>

<p align="center">Ein ruhiger Kalender fürs Handy, in dem jeden Tag ein anderer Vogel auf dem Ast landet.</p>

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · **Deutsch**

Die App selbst ist auf Französisch. Sie läuft im Browser, lässt sich als Web-App installieren und ist auch für Android verfügbar.

<p align="center">
  <img src="docs/screenshots/day.webp" width="24%" alt="Tagesansicht">
  <img src="docs/screenshots/month.webp" width="24%" alt="Monatsansicht">
  <img src="docs/screenshots/bird.webp" width="24%" alt="Vogel des Tages">
  <img src="docs/screenshots/notebook.webp" width="24%" alt="Vogel-Notizbuch">
</p>

## Was sie kann

- **Vier Ansichten**: Tag, Woche, Monat und Jahr. Termine lassen sich durch Ziehen verschieben oder verlängern.
- **Schnelleingabe**: `Dentiste mardi 14h` eintippen, und der Termin wird ausgefüllt (auf Französisch).
- **Feiertage** für zehn Länder und die französischen Schulferien (Zonen A, B und C).
- **Jeden Tag ein Vogel**: 159 Arten zum Kennenlernen, Anhören und Sammeln im Notizbuch. Manche sind selten, und Eulen kommen erst nach 21 Uhr.
- **Ein Herbarium** mit 49 Bäumen und Pflanzen, deren Blätter den Jahreszeiten folgen, und drei Quizspiele: Gesänge, Vögel, Blätter.
- **Fünf Farbpaletten**, hell und dunkel. Animationen bleiben aus, wenn das Gerät reduzierte Bewegung verlangt.
- **Auf Android**: Erinnerungen mit Vogelgesang, zwei Widgets für den Startbildschirm und Zugriff auf die Kalender des Telefons.

<p align="center">
  <img src="docs/screenshots/dark.webp" width="24%" alt="Dunkles Design">
  <img src="docs/screenshots/week.webp" width="24%" alt="Wochenansicht">
  <img src="docs/screenshots/year.webp" width="24%" alt="Jahresansicht">
</p>

## Deine Daten

Kein Konto, keine Werbung, kein Tracking. Termine bleiben auf dem Gerät und lassen sich in eine Datei exportieren und wieder importieren. Die Android-App verlangt keinen Internetzugriff. Die Webversion lädt ihre Schriften von Google Fonts.

## Im Browser ausprobieren

```sh
python3 -m http.server 8000 --directory pwa
```

Danach <http://localhost:8000> öffnen. Für die Installation auf einem Telefon muss die Seite über https ausgeliefert werden.

## Die Android-App bekommen

Ab Android 8.1. Der Workflow **Build APK** baut die App bei jedem Push: die [letzten Läufe](../../actions/workflows/apk.yml) öffnen, einen auswählen und unter *Artifacts* `AgendaMesange` herunterladen.

Ist der Signaturschlüssel nicht in den Secrets des Repositorys hinterlegt, wird diese APK mit einem Wegwerfschlüssel signiert. Zum Ausprobieren reicht das, aber sie kann keine App ersetzen, die mit einem anderen Schlüssel signiert ist: Android verlangt dann zuerst die Deinstallation, und dabei gehen die Termine verloren. Vorher eine Sicherung exportieren.

## Selbst bauen

`agenda.html` enthält die ganze App in einer Datei. Die Skripte verpacken sie fürs Web und für Android.

```sh
./build.sh                # Web-App, in pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

Für die APK braucht es ein JDK, Python 3, `zip` und ein Android-SDK mit `platforms;android-34` und `build-tools;34.0.0`. Die Version steht in `android/version.sh`. Der erste Build legt in `android/` einen Signaturschlüssel an: eine Kopie aufbewahren und nie veröffentlichen, denn Updates müssen mit demselben Schlüssel signiert sein.

## Ordner

| | |
|---|---|
| `agenda.html` | die App |
| `pwa/` | die Web-App, fertig zum Ausliefern |
| `android/` | die Android-Hülle, ihre Widgets und das Build-Skript |
| `sounds/` | Vogelgesänge |
| `oiseaux/`, `logo/`, `widgets/` | Tafeln und Vorschauen der Zeichnungen |
| `tools/` | Skripte, die Bilder zeichnen und Gesänge laden, sowie ältere Versionen |

## Nachweise

Die Vogelgesänge stammen von Wikimedia Commons, dem Internet Archive und xeno-canto. Sie wurden gekürzt und in der Lautstärke angeglichen, einige auch entrauscht. Jede Aufnahme behält ihre Lizenz (CC0, CC BY, CC BY-SA oder CC BY-NC-SA); Urheber, Lizenzen und Quellen stehen in der App unter *Réglages › À propos › Crédits des chants*. Die fünf Aufnahmen unter CC BY-NC-SA erlauben keine kommerzielle Nutzung. Schriften: Nunito Sans und Young Serif.
