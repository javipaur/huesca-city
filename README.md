# Huesca City

Juego web 3D (móvil primero) para caminar y correr en tercera persona por el casco antiguo de Huesca.

## Objetivo de la fase 1 (jugabilidad inicial)
- Recorrer la plaza López Allué, San Pedro el Viejo, Ayuntamiento y Catedral.
- Misión: recoger un paquete en la plaza y subirlo a la catedral.
- Sin coches, sin peatones y sin multijugador (por ahora).

## Tecnologías
- **Cliente (juego):** TypeScript, Vite, Three.js
- **Servidor (API):** Node.js, Fastify
- **Base de datos:** PostgreSQL con Prisma
- **Entorno:** Docker Compose

## Estructura prevista
- `apps/game/` — juego (escena, personaje, cámara, controles, colisiones, minimapa, misiones)
- `apps/server/` — API
- `apps/admin/` — panel de control
- `packages/shared/` — tipos comunes
- `data/` — `map.osm`, fotos y scripts que convierten el mapa a datos del juego

## Estado actual
Fase 0 (preparación): repositorio inicial, reglas del proyecto y skills de trabajo.

## Cómo arrancar (se irá completando por fases)
Por ahora solo está la preparación del proyecto.

1. Requisitos: Node.js, npm, Git y Docker (Docker se usará desde la fase 2).
2. Más adelante: `npm install` y `npm run dev` (cuando exista la estructura de la fase 1).

## Nota sobre el mapa
Las calles y edificios se generarán a partir de `data/map.osm`.
- Si falta el archivo, se usará un escenario de prueba claramente marcado (nunca se inventarán calles reales).
- Se indicará la atribución a OpenStreetMap.
