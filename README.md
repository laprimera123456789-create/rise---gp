# Rise GP

Juego de carreras en 3D para el navegador, pensado primero para el celular. Arrancás en karting cadete y subís categoría por categoría hasta la Fórmula Mundial: calendario real, clasificación, boxes, neumáticos, lluvia, daños y escuderías que te ofrecen contrato según cómo corrés.

**Jugar:** https://laprimera123456789-create.github.io/rise---gp/

Se juega con el celular en horizontal. En la compu se juega con teclado o con joystick.

## Controles en el celular

Los modos y la sensibilidad se cambian en **Ajustes › Controles**.

| Modo | Cómo se maneja |
|---|---|
| Flechas | Tocás izquierda o derecha. El giro crece mientras mantenés, y toques cortos dan correcciones finas. |
| Volante | Arrastrás el volante en pantalla. |
| Inclinación | Inclinás el celular. |

La sensibilidad va de 1 % a 100 %. El 50 % es el punto de partida recomendado.

## Estructura

| Carpeta | Contenido |
|---|---|
| `index.html` | Página del juego, estilos e interfaz |
| `js/` | Lógica: física, pistas, carrera, clima, interfaz, sonido |
| `lib/` | Three.js r128 y sus módulos de ejemplo (copias locales sin cambios) |
| `models/` | Autos, karts, piloto y tribunas (glTF en formato compacto propio) |
| `hor/` | Entorno real de cada circuito: desnivel, relieve, bosques, agua, edificios y luces |
| `tex/`, `img/` | Texturas, logo, fotos del menú y banderas |
| `snd/` | Música del menú, sonido de motor de las ocho categorías (simulador propio con textura de grabaciones reales) y pistola neumática de boxes |
| `fonts/` | Tipografías Rise Display y Rise Text (derivadas de Saira) en formato web, con su licencia |
| `licenses/` | Textos de licencia de componentes de terceros |
| `tools/` | Herramientas de desarrollo. `tools/paisaje/` explica de dónde sale la carpeta `hor/` y trae los scripts de su primera versión. `tools/motor/` es el simulador que genera los sonidos de motor de los karts |

No hace falta compilar nada. Para probarlo en tu compu servís la carpeta con cualquier servidor estático, por ejemplo `python3 -m http.server`, y abrís `http://localhost:8000`.

## Partidas guardadas

El progreso queda en el navegador (localStorage). Desde **Ajustes › Datos** se puede exportar como código o archivo y cargarlo en otro dispositivo. Al cargar, el juego descarta cualquier texto con marcado y valida los números.

## Créditos y licencias de terceros

| Recurso | Autor | Licencia |
|---|---|---|
| Three.js r128 | three.js authors | MIT, ver `licenses/three.js-MIT.txt` |
| Personas (cuerpo, caras, cejas y pestañas): MakeHuman | Data Collection AB, Joel Palmius, Jonas Hauquier | CC0 |
| Movimientos de las personas (adaptados al esqueleto del juego) y siluetas del público de tribunas, balcones y salas: Microsoft Rocketbox | © 2020 Microsoft | MIT, ver `licenses/Microsoft-Rocketbox-MIT.txt` |
| Movimiento de arrodillarse: Universal Animation Library | Quaternius | CC0 |
| Piloto de respaldo: «Universal Base Characters» | Quaternius | CC0 |
| Casco de los mecánicos: «Racing helmet» (visera, franja y colores modificados) | mizucorp4, Sketchfab | CC BY 4.0 |
| Texturas de superficie, cielos, árboles, matas y objetos de los garajes | Poly Haven | CC0 |
| Pasto: materiales Grass004 y Grass008 | ambientCG | CC0 |
| Relieve alrededor de los circuitos: Copernicus DEM | © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, provisto en el marco de COPERNICUS por la Unión Europea y la ESA | Licencia Copernicus, ver `licenses/Copernicus-DEM.txt` |
| Bosques, agua y color del suelo: ESA WorldCover 2021 | © ESA WorldCover project, con datos Copernicus Sentinel modificados (2021) | CC BY 4.0, ver `licenses/ESA-WorldCover-CC-BY-4.0.txt` |
| Edificios, agua, muelles, calles y árboles alrededor de los circuitos | © colaboradores de OpenStreetMap, Overture Maps Foundation | ODbL, ver `licenses/Edificios-OpenStreetMap-Overture-ODbL.txt` |
| Relieve, alturas de edificios y suelo de Mónaco; relieve de Le Castellet: RGE ALTI, LiDAR HD y BD ORTHO | IGN (Francia), consultados en diciembre de 2026 y modificados | Licence Ouverte Etalab 2.0, ver `licenses/Relieve-IGN-USGS-Mapzen.txt` |
| Relieve de Austin, Miami y Las Vegas: 3DEP | U.S. Geological Survey | Dominio público |
| Relieve de las dunas de Zandvoort: Actueel Hoogtebestand Nederland (AHN), modelo de terreno de 0,5 m | AHN, distribuido por PDOK | CC0, ver `licenses/Relieve-IGN-USGS-Mapzen.txt` |
| Relieve de Montreal: Mapzen Terrain Tiles | Mapzen, Government of Canada, U.S. Geological Survey | Contiene información con licencia Open Government Licence – Canada, ver `licenses/Relieve-IGN-USGS-Mapzen.txt` |
| Música de los menús: «Gain» (álbum ESCAPE), «Focus», «What We Do», «EZDNB2» y «EZDNB3» (LOOP BOX #2), cortadas y remasterizadas | Of Far Different Nature, fardifferent.carrd.co | CC BY 4.0, ver `licenses/Musica-Of-Far-Different-Nature-CC-BY-4.0.txt` |
| Pistola neumática de boxes: «mmm pit crew 1.aif» y «Air Impact Wrench», recortadas y mezcladas | Bobby Beck y sevenbsb (freesound.org) | CC0, ver `licenses/Sonido-pistola-de-boxes-CC0.txt` |
| Motores de las ocho categorías: simulador propio combinado con tramos de cuatro grabaciones de autos de carrera reales | Ears68 y richwise (freesound.org) | CC0, ver `licenses/Sonido-motor-formulas-CC0.txt` |
| Medidas de las escapatorias, tomadas sobre fotos aéreas oficiales (las fotos no se distribuyen) | los organismos que figuran en el archivo de licencias | ver `licenses/Escapatorias-fotos-aereas.txt` |
| Trazados de los circuitos de Fórmula: bacinger/f1-circuits | Tomislav Bacinger | MIT, ver `licenses/f1-circuits-MIT.txt` |
| Trazados de kartódromos y tribunas | colaboradores de OpenStreetMap | ODbL |
| Tipografías Rise Display y Rise Text (versiones modificadas de Saira) | © 2020 The Saira Project Authors | SIL Open Font License 1.1, ver `fonts/OFL-Saira.txt`. Los cortes modificados llevan otro nombre, como pide la licencia. |
| Íconos (algunos adaptados) | Phosphor Icons | MIT, ver `img/LICENSE-Phosphor-Icons.txt` |

Los demás sonidos, los modelos de los autos y karts, el logo y el resto del código son propios del juego.

Los nombres de circuitos y categorías se usan solo como referencia. El juego no tiene relación con la FIA, la Fórmula 1 ni ninguna otra organización.

© 2026 Rise GP. Todos los derechos reservados, salvo los componentes de terceros listados arriba.
