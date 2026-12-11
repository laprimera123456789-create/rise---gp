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

`npm run sync` copia el juego a `www/` (sin `app/`, `tools/` ni los modelos sin comprimir) y lo pasa al proyecto Android.
El instalable de prueba queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

Las claves para firmar la versión de la tienda nunca van al repositorio.
