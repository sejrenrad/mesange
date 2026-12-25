<p align="center"><img src="pwa/icon-192.png" width="96" alt=""></p>

<h1 align="center">Agenda Mésange</h1>

<p align="center">Una agenda tranquila para el móvil, donde cada día se posa en la rama un pájaro distinto.</p>

[English](README.md) · [Français](README.fr.md) · **Español** · [Deutsch](README.de.md)

La aplicación está en francés. Funciona en el navegador, se instala como aplicación web y también existe para Android.

<p align="center">
  <img src="docs/screenshots/day.webp" width="24%" alt="Vista de día">
  <img src="docs/screenshots/month.webp" width="24%" alt="Vista de mes">
  <img src="docs/screenshots/bird.webp" width="24%" alt="Pájaro del día">
  <img src="docs/screenshots/notebook.webp" width="24%" alt="Cuaderno de pájaros">
</p>

## Qué hace

- **Cuatro vistas**: día, semana, mes y año. Los eventos se arrastran para moverlos o cambiar su duración.
- **Entrada rápida**: se escribe `Dentiste mardi 14h` y el evento se rellena solo (en francés).
- **Días festivos** de diez países y vacaciones escolares francesas (zonas A, B y C).
- **Un pájaro al día**: 159 especies para conocer, escuchar y guardar en un cuaderno. Algunas son raras, y las rapaces nocturnas solo vienen después de las 21 h.
- **Un herbario** de 49 árboles y plantas cuyas hojas siguen las estaciones, y tres juegos de preguntas: cantos, pájaros y hojas.
- **Cinco paletas de colores**, en claro y en oscuro. Las animaciones se detienen si el dispositivo pide reducirlas.
- **En Android**: recordatorios con el canto de un pájaro, dos widgets y acceso a los calendarios del teléfono.

<p align="center">
  <img src="docs/screenshots/dark.webp" width="24%" alt="Tema oscuro">
  <img src="docs/screenshots/week.webp" width="24%" alt="Vista de semana">
  <img src="docs/screenshots/year.webp" width="24%" alt="Vista de año">
</p>

## Tus datos

Sin cuenta, sin publicidad y sin rastreo. Los eventos se quedan en el dispositivo; se pueden exportar a un archivo y volver a importar. La aplicación de Android no pide acceso a internet. La versión web carga sus fuentes desde Google Fonts.

## Probarla en el navegador

```sh
python3 -m http.server 8000 --directory pwa
```

Después, abre <http://localhost:8000>. Para instalarla en un teléfono, la página debe servirse por https.

## Obtener la aplicación de Android

Android 8.1 o posterior. El workflow **Build APK** construye la aplicación con cada envío: abre las [últimas ejecuciones](../../actions/workflows/apk.yml), elige una y descarga `AgendaMesange` en *Artifacts*.

Si la clave de firma no está en los secretos del repositorio, ese APK se firma con una clave desechable. Sirve para probar, pero no puede sustituir a una aplicación firmada con otra clave: Android pide desinstalarla antes, y eso borra sus eventos. Exporta antes una copia de seguridad.

## Construirla

`agenda.html` contiene toda la aplicación en un solo archivo. Los scripts la empaquetan para la web y para Android.

```sh
./build.sh                # aplicación web, en pwa/
./android/build-apk.sh    # AgendaMesange.apk
```

El APK necesita un JDK, Python 3, `zip` y un SDK de Android con `platforms;android-34` y `build-tools;34.0.0`. La versión se define en `android/version.sh`. La primera construcción crea una clave de firma en `android/`: guarda una copia y no la publiques nunca, porque las actualizaciones deben firmarse con la misma clave.

## Carpetas

| | |
|---|---|
| `agenda.html` | la aplicación |
| `pwa/` | la aplicación web, lista para servir |
| `android/` | la parte de Android, sus widgets y su script de construcción |
| `sounds/` | los cantos de los pájaros |
| `oiseaux/`, `logo/`, `widgets/` | láminas y vistas previas de los dibujos |
| `tools/` | scripts que dibujan las imágenes y descargan los cantos, y versiones antiguas |

## Créditos

Los cantos proceden de Wikimedia Commons, Internet Archive y xeno-canto. Se han acortado e igualado de volumen, y en algunos se ha reducido el ruido. Cada uno conserva su licencia (CC0, CC BY, CC BY-SA o CC BY-NC-SA); los autores, las licencias y las fuentes figuran en la aplicación, en *Réglages › À propos › Crédits des chants*. Las cinco grabaciones CC BY-NC-SA no permiten el uso comercial. Fuentes: Nunito Sans y Young Serif.
