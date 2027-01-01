---
name: base-de-datos
description: Usar en las fases 2 y 6 para diseñar y cambiar el esquema Prisma/PostgreSQL, migraciones, datos iniciales y copias de seguridad, sin borrar datos sin permiso.
---

# Base de datos (Huesca City)

## Cuándo usarla
- Fase 2: docker-compose de PostgreSQL, esquema Prisma, migración y datos iniciales.
- Fase 6: guardar posición/progreso de misión de forma segura.

## Instrucciones concretas
- Usar PostgreSQL + Prisma (versiones estables).
- Definir tablas previstas: `users`, `player_state`, `missions`, `user_missions`, `places`, `game_settings`, `audit_log`.
- Secretos (URL BD, contraseñas) en `.env`; subir solo `.env.example` (sin secretos reales).
- La contraseña del admin la pone el usuario en `.env`; no inventarla ni escribirla en el repo.
- No borrar datos ni tablas sin permiso. Preferir migraciones.
- Antes de cambios riesgosos, explicar impacto y cómo hacer copia de seguridad.
- Datos iniciales (seed) mínimos y repetibles.
- Guardar solo datos personales necesarios.
- Comprobar con Prisma Studio / consultas que las tablas y datos existen (prueba real).
