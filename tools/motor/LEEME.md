# Motores simulados

Los sonidos de motor del juego (`snd/m_CAT.mp3`) son propios: salen de este simulador, sin grabaciones de terceros. En las fórmulas, `js/audio.js` baja el volumen al soltar el acelerador y no agrega silbidos de turbo ni explosiones en cada cambio.

Orden de uso (Python con numpy, scipy, numba y Pillow; ffmpeg para el mp3):

1. `python3 genera.py [CAT…]` simula cada motor a varios regímenes, a fondo y con el pie levantado, y las explosiones del escape. Unos dos minutos y medio las ocho categorías.
2. `python3 alinea.py [CAT…]` pone en fase los tramos vecinos para que el pasaje de uno a otro no se oiga.
3. `python3 master.py [CAT…]` agrega el rebote del asfalto o de la cabina, empareja el balance de graves, medios y agudos, satura un poco y nivela el volumen.
4. `python3 arma.py [CAT…]` junta los tramos en un mp3 y escribe `motd.json`, la tabla que va en `js/audio.js` (`MOTD`).

`barre.py SALIDA.png CAT…` imita la voz del juego (de ralentí al corte y soltar) y dibuja el resultado; `CAT.1` es la cabina.

| Archivo | Qué hace |
| --- | --- |
| `sim.py` | Núcleo: cilindros, válvulas, gases en los caños (Euler 1D), turbina, cárter y lumbreras en los dos tiempos |
| `motores.py` | Ficha de cada motor: diámetro, carrera, orden de encendido, caños, presión de turbo |
| `mezcla.py` | De la presión en las bocas al micrófono, ruido del chorro y paso a 48 kHz |

Canal izquierdo: desde afuera. Canal derecho: desde la cabina.
