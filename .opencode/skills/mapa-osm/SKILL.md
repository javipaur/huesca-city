---
name: mapa-osm
description: Usar en la fase 5 para convertir data/map.osm en calles y edificios del juego, con coordenadas en metros, atribución a OpenStreetMap y sin inventar datos.
---

# Mapa OSM (Huesca City)

## Cuándo usarla
- Fase 5: leer `data/map.osm` y generar datos de calles/edificios para el juego.

## Instrucciones concretas
- Fuente de verdad: `data/map.osm`.
- **No inventar calles ni edificios.** Si falta `data/map.osm`, crear/usar un escenario de prueba claramente marcado y pedir el archivo al usuario.
- Convertir coordenadas lat/lon a coordenadas locales en **metros** (proyección/local origin consistente).
- Separar salida de datos (por ejemplo JSON) y la lógica de carga en el juego.
- Generar colisiones a partir de los edificios/calles obtenidos (formas simples).
- Incluir y mostrar atribución: "© OpenStreetMap contributors" donde corresponda.
- Guardar scripts de conversión en `data/` o lugar acordado del proyecto y documentar cómo ejecutarlos.
- Comprobar que la plaza López Allué y la catedral quedan en su sitio.
- No borrar archivos de datos sin permiso.
