# Motores simulados

Los sonidos de motor del juego (`snd/m_CAT.mp3`) desde la versión 1.10.0 salen de la carpeta `v21`: un simulador propio pone el tono y las vueltas, y tramos cortos de grabaciones reales con licencia CC0 (`licenses/Sonido-motor-formulas-CC0.txt`) ponen la textura.

| Archivo de `v21` | Qué hace |
| --- | --- |
| `sinte.py`, `voz.py` | Motor simulado: pulsos de cada cilindro, caños, turbo |
| `real5.py CAT TRAMOS N` | Busca en las grabaciones el tramo que mejor sirve para cada régimen y lo deja en bucle |
| `arma5.py`, `mez5.py`, `elige.py` | Mezclan las dos fuentes y prueban recetas |
| `busca.py` | Nota de cada receta, con YAMNet (clasificador de sonidos de Google, Apache 2.0) como oyente. Solo mide: no va en el juego |
| `final5.py CAT COLOR`, `freg5.py COLOR` | Color y nivel final; `empaca.py` escribe el mp3 y la fila de `MOTD` |

`trabajo/` en las rutas es la carpeta de trabajo, con las grabaciones y YAMNet, que no se guardan acá.

Lo que sigue es el simulador anterior (hasta la 1.9.6), que se conserva como referencia.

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
