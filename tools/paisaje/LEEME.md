# Entorno real de cada circuito

Estas herramientas arman la carpeta `hor/`: relieve, bosques, color del suelo, edificios y luces reales alrededor de cada pista. El juego no las usa al correr; solo lee el resultado con `js/horizonte.js`.

Cada circuito ocupa tres archivos: `ID.bin` (mallas, árboles, edificios y luces), `ID_c.webp` (color del suelo) y `ID_f.webp` (franja del horizonte lejano). Los 42 suman unos 8,3 MB.

## Qué hace falta

- Python 3 con numpy, scipy, numba, Pillow, rasterio, pyarrow, shapely y requests.
- Node con Playwright y Chromium, para el paso 1.
- El módulo `bpy` de Blender, solo si se rehacen las fotos de los árboles.

## Pasos

Todos se corren desde esta carpeta. `ID` es el identificador del circuito en `js/circuits.js` (por ejemplo `spa`).

| Paso | Comando | Resultado |
|---|---|---|
| 1. Planta de la pista, los boxes y las tribunas | `node plantas.js` (con el juego servido en el puerto 8000) | `o/ID.png`, `o/ID.json` |
| 2. Relieve, tipo de suelo y color | `python3 datos.py ID` | `d/ID.npz` |
| 3. Edificios en un radio de 6 km | `python3 edif.py 6 ID` | `b/ID.npz` |
| 4. Armado final | `python3 paisaje.py ID` | `../../hor/ID.*` |

`geo.json` guarda la latitud y la longitud del punto (0, 0) de cada pista. Salió de superponer el trazado del juego con el trazado real: el error medio es menor a 1 m en 41 circuitos y de 1,7 m en Vallelunga.

Los árboles van aparte: `arbol_baja.py` baja los modelos, `arbol_foto.py` les saca una foto de frente, `arbol_atlas.py` arma `tex/arboles.webp` y `bosque.py` arma `tex/bosque.webp` y `tex/copa.webp`.

## Qué es dato y qué es criterio propio

- **Dato:** relieve, zonas de bosque y de agua, color del suelo, posición, tamaño y altura de los edificios (cuando la fuente la trae).
- **Criterio propio:** la altura de los árboles por región (tabla `ALTO` de `paisaje.py`), el tipo de árbol, los colores de las fachadas y la altura de los edificios que no la traen.
- La pista del juego es plana. El relieve arranca en cero al borde de la pista y llega al valor real a unos 300 m.

## Fuentes y licencias

| Dato | Fuente | Licencia |
|---|---|---|
| Relieve | Copernicus DEM GLO-30 (GLO-90 en Bakú) | Licencia Copernicus, ver `licenses/Copernicus-DEM.txt` |
| Tipo de suelo y color | ESA WorldCover 2021 | CC BY 4.0, ver `licenses/ESA-WorldCover-CC-BY-4.0.txt` |
| Edificios | Overture Maps, con datos de OpenStreetMap | ODbL, ver `licenses/Edificios-OpenStreetMap-Overture-ODbL.txt` |
| Modelos de árboles | Poly Haven: fir_tree_01, tree_small_02, jacaranda_tree | CC0 |
