#!/bin/sh
# Construit AgendaMesange.apk à partir de ../agenda.html (même page que l'artifact).
# Prérequis : Android SDK (build-tools + une plateforme), JDK, python3, zip ; et ceux de tools/images.sh la première fois.
set -e
cd "$(dirname "$0")"
SDK=${ANDROID_HOME:-$HOME/Android/Sdk}
BT=$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)
JAR=$(ls -d "$SDK"/platforms/* | sort -V | tail -1)/android.jar
. ./version.sh
[ -d res/drawable-nodpi ] && [ -f res/mipmap-xxxhdpi/ic_fg.png ] || sh ../tools/images.sh

rm -rf build && mkdir -p build/gen build/classes build/assets/fonts

# 1. Page : vrai <head>, polices locales (hors ligne)
python3 - <<'PY'
import re
head = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n</head>\n<body>\n')
for src, out in (('../agenda.html', 'index.html'),):
    s = open(src, encoding='utf-8').read()
    s = re.sub(r'<link rel="preconnect"[^>]*>\n?', '', s)
    s = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>', '<link rel="stylesheet" href="fonts/fonts.css">', s)
    open('build/assets/' + out, 'w', encoding='utf-8').write(head + s + '\n</body>\n</html>\n')
PY
cp fonts/* build/assets/fonts/
cp -r ../sounds build/assets/sounds

# 2. Ressources + manifeste
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$JAR" --manifest AndroidManifest.xml --java build/gen \
  -A build/assets --min-sdk-version 27 --target-sdk-version 34 \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" build/res.zip

# 3. Code
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$JAR" -classpath "$JAR" \
  -d build/classes $(find src build/gen -name '*.java')
"$BT/d8" --min-api 27 --lib "$JAR" --output build $(find build/classes -name '*.class')
(cd build && zip -q base.apk classes.dex)

# 4. Alignement + signature
if [ ! -f mesange.keystore ]; then
  head -c 24 /dev/urandom | base64 | tr -d '/+=' > keystore.pass
  keytool -genkeypair -keystore mesange.keystore -alias mesange -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$(cat keystore.pass)" -keypass "$(cat keystore.pass)" -dname "CN=Agenda Mesange" >/dev/null 2>&1
fi
"$BT/zipalign" -f -p 4 build/base.apk build/aligned.apk
"$BT/apksigner" sign --ks mesange.keystore --ks-pass file:keystore.pass --out ../AgendaMesange.apk build/aligned.apk
"$BT/apksigner" verify ../AgendaMesange.apk && rm -f ../AgendaMesange.apk.idsig
echo "OK : $(cd .. && pwd)/AgendaMesange.apk"
