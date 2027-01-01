# AGENTS.md — Reglas del proyecto Huesca City

Estas reglas aplican a cualquier agente que trabaje en este repositorio.

## Forma de trabajar (obligatorio)
- Trabajar **una fase cada vez**. No adelantar fases.
- Al terminar una fase: explicar qué se hizo, cómo probarlo (comandos exactos y qué se debe ver) y **esperar el “OK”** del usuario antes de seguir.
- Usar versiones estables actuales. No decir que algo funciona sin haberlo ejecutado.
- Hacer **un commit de Git al final de cada fase aprobada**.
- Pedir permiso antes de borrar archivos o datos.
- Antes de empezar, comprobar versiones de `node`, `npm`, `git` y `docker`. Si falta algo, explicar cómo instalarlo.

## Skills (obligatorio)
- Las skills del proyecto están en `.opencode/skills/<nombre>/SKILL.md`.
- Antes de cada fase, cargar con la herramienta `skill` las que correspondan y decir cuáles se usan.
- Actualizar las skills cuando se aprenda algo útil del proyecto.
- No instalar skills ni plugins de terceros sin enseñar antes su contenido y tener permiso del usuario.

## Seguridad y datos
- Contraseñas con **argon2**.
- Permisos siempre comprobados en el **servidor** (nunca fiarse solo del cliente).
- Validar entradas y poner límite de intentos de acceso.
- Secretos en `.env` (fuera de Git). Nunca subir `.env`.
- Guardar solo los datos personales necesarios.
- La contraseña del admin la define el usuario en `.env` (no inventarla).

## Mapa y datos reales
- Las calles y edificios salen de `data/map.osm`.
- **No inventar calles**. Si falta `map.osm`, usar un escenario de prueba claramente marcado y pedir el archivo al usuario.
- Incluir atribución a OpenStreetMap.

## Móvil y rendimiento
- Objetivo: 30 fps o más en un móvil de gama media.
- Controles: joystick táctil, arrastrar para girar la cámara, teclado en ordenador.

## Estructura del proyecto
- `apps/game/` — juego (Three.js)
- `apps/server/` — API (Fastify)
- `apps/admin/` — panel de control
- `packages/shared/` — tipos comunes
- `data/` — mapa, fotos y scripts

## Base de datos (resumen)
Tablas previstas: `users`, `player_state`, `missions`, `user_missions`, `places`, `game_settings`, `audit_log`.
- No borrar datos sin permiso.
- Hacer copias/migraciones con cuidado.

## Comunicación
- Explicar en español y con palabras sencillas lo que se hace (el usuario está aprendiendo).
- Dar comandos exactos para probar y decir qué se debe ver.
