# Rise GP para Android

La app es el mismo juego de la carpeta de arriba, empaquetado con Capacitor: todos los archivos van adentro, así que funciona sin internet.

## Qué agrega la app
- Siempre horizontal y a pantalla completa, respetando el notch.
- Botón Atrás de Android: pausa en carrera, vuelve una pantalla en los menús y en el menú principal deja la app en segundo plano.
- Al salir de la app pausa la carrera y corta el sonido.
- La pantalla no se apaga sola mientras el juego está adelante.
- Ícono y pantalla de arranque propios.

El código que hace esto está en `../js/app.js` (en el navegador no hace nada) y `android/app/src/main/java/com/risegp/game/MainActivity.java`.

## Compilar
Hace falta Node 24, JDK 21 y el Android SDK (plataforma 37).

```bash
npm install
npm run sync
cd android && ./gradlew assembleDebug
```

`npm run sync` copia el juego a `www/` (sin `app/` ni `tools/`) y lo pasa al proyecto Android.
El instalable de prueba queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

Las claves para firmar la versión de la tienda nunca van al repositorio.

## Versión para Google Play
La versión de la tienda se firma con la clave de subida, que vive fuera del repositorio. Gradle lee sus datos de un archivo `keystore.properties` (ignorado por git) en `android/`, o de la ruta que indique la variable `RISEGP_KEYSTORE_PROPS`:

```properties
storeFile=/ruta/a/upload.jks
storePassword=...
keyAlias=risegp-upload
keyPassword=...
```

```bash
npm run sync
cd android && ./gradlew bundleRelease
```

El paquete queda en `android/app/build/outputs/bundle/release/app-release.aab`. Sin `keystore.properties` el AAB sale sin firmar y Play lo rechaza.
Antes de cada subida hay que aumentar `versionCode` en `android/app/build.gradle`.
