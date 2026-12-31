# Entorno real de cada circuito

La carpeta `hor/` tiene lo que rodea a cada pista: relieve, bosques, agua, color del suelo, edificios, muelles y luces reales. El juego la lee con `js/horizonte.js` (lo lejano), `js/cerca.js` (lo que se ve desde el auto) y `js/relieve.js` (el desnivel de la pista y de la banquina).

Cada circuito ocupa cinco archivos. Los 42 suman unos 16 MB.

| Archivo | Qué trae |
|---|---|
| `ID.bin` | Mallas del terreno hasta unos 5,5 km, altura de la pista, árboles, edificios lejanos y luces |
| `ID_c.webp` | Color del suelo del terreno lejano |
| `ID_f.webp` | Franja del horizonte (montañas y cielo bajo) |
| `ID_e.bin` | Edificios cercanos con su altura y su tipo de fachada, muros, muelles, barcos y, en Mónaco, el túnel |
| `ID_n.webp` | Suelo cercano: color arriba; distancia al agua, copas de los árboles y zonas de transición abajo |

## Qué hay en esta carpeta

Los scripts de acá arman la primera versión del entorno, la lejana:

| Paso | Comando | Resultado |
|---|---|---|
| 1. Planta de la pista, los boxes y las tribunas | `node plantas.js` (con el juego servido en el puerto 8000) | `o/ID.png`, `o/ID.json` |
| 2. Relieve, tipo de suelo y color | `python3 datos.py ID` | `d/ID.npz` |
| 3. Edificios en un radio de 6 km | `python3 edif.py 6 ID` | `b/ID.npz` |
| 4. Armado | `python3 paisaje.py ID` | `ID.bin`, `ID_c.webp`, `ID_f.webp` |

`paisaje.py` levanta el terreno donde hay bosque para calcular qué tapan los árboles. En los archivos del juego ese agregado ya está sacado: el terreno queda a su altura real y los árboles, las hileras y los edificios se apoyan en él.

Los pasos que hacen eso, los que agregan el desnivel de la pista y los que arman el entorno cercano (`ID_e.bin` e `ID_n.webp`) todavía no están publicados acá. Los archivos ya armados, sí: están en `hor/`.

Hacen falta Python 3 con numpy, scipy, numba, Pillow, rasterio, pyarrow, shapely y requests; Node con Playwright y Chromium para el paso 1; y el módulo `bpy` de Blender, solo si se rehacen las fotos de los árboles.

`geo.json` guarda la latitud y la longitud del punto (0, 0) de cada pista. Salió de superponer el trazado del juego con el trazado real: el error medio es menor a 1 m en 41 circuitos y de 1,7 m en Vallelunga.

Los árboles van aparte: `arbol_baja.py` baja los modelos, `arbol_foto.py` les saca una foto de frente, `arbol_atlas.py` arma `tex/arboles.webp` y `bosque.py` arma `tex/bosque.webp` y `tex/copa.webp`.

## Qué es dato y qué es criterio propio

- **Dato:** relieve y desnivel de la pista, zonas de bosque y de agua, color del suelo, posición y planta de los edificios, y su altura cuando la fuente la trae. En Mónaco, además, la altura de 573 edificios medida con láser.
- **Medido sobre fotos aéreas públicas, sin copiar imágenes:** la largada y los boxes de los kartódromos, sus tribunas y la posición de la mayoría de los barcos de Mónaco.
- **Criterio propio:** la altura de los árboles por región, el tipo de árbol, los dibujos de las fachadas y la altura de los edificios que no la traen.

## Fuentes y licencias

| Dato | Fuente | Licencia |
|---|---|---|
| Relieve | Copernicus DEM GLO-30 (GLO-90 en Bakú) | Licencia Copernicus, ver `licenses/Copernicus-DEM.txt` |
| Relieve de Mónaco y Le Castellet, alturas y suelo de Mónaco | IGN (Francia): RGE ALTI, LiDAR HD y BD ORTHO | Licence Ouverte Etalab 2.0, ver `licenses/Relieve-IGN-USGS-Mapzen.txt` |
| Relieve de Austin, Miami y Las Vegas | USGS 3DEP | Dominio público |
| Relieve cercano de Zandvoort (dunas) | Actueel Hoogtebestand Nederland (AHN), modelo de terreno de 0,5 m, servicio WCS de PDOK | CC0, ver `licenses/Relieve-IGN-USGS-Mapzen.txt` |
| Relieve de Montreal | Mapzen Terrain Tiles | Ver `licenses/Relieve-IGN-USGS-Mapzen.txt` |
| Tipo de suelo y color | ESA WorldCover 2021 | CC BY 4.0, ver `licenses/ESA-WorldCover-CC-BY-4.0.txt` |
| Edificios, agua, muelles, calles y árboles | Overture Maps, con datos de OpenStreetMap | ODbL, ver `licenses/Edificios-OpenStreetMap-Overture-ODbL.txt` |
| Modelos de árboles | Poly Haven: fir_tree_01, tree_small_02, jacaranda_tree | CC0 |
