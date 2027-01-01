# Estado del proyecto (memoria de trabajo)

Este archivo es una "memoria" simple para saber en qué punto está el proyecto y poder continuar aunque se arranque en otro momento.

## Última actualización
- Fecha: 2027-01-01
- Fase actual en curso: **Fase 2 (Base de datos) — migración ejecutada; falta seed y prueba con Prisma Studio por parte del usuario**

## Resumen rápido
- Proyecto: Huesca City (juego web 3D, móvil primero).
- Estructura monorepo con npm workspaces (`apps/game`, `apps/server`, `apps/admin`, `packages/shared`, `data/`).
- Repositorio Git inicializado y con commits por fase.

## Versiones comprobadas (equipo)
- Git: 2.52.0.windows.1
- Node.js: v26.15.1
- npm: 11.21.3
- Docker: 29.10.2 (Compose v5.8.1)

## Fases

### Fase 0 — Preparación (OK, commit hecho)
- `git init`, `.gitignore`, `README.md`, `AGENTS.md`, skills en `.opencode/skills/*`.
- Commit: `85fdba1` "Fase 0: preparación inicial del proyecto".

### Fase 1 — Estructura (OK, commit hecho)
- Workspaces npm + apps base (game/server/admin/shared/data).
- Probado: `npm install` y build de workspaces OK.
- Commit: `d7537d3` "Fase 1: estructura base con workspaces npm".

### Fase 2 — Base de datos (EN CURSO)
Hecho:
- `docker-compose.yml` con PostgreSQL 16 (volumen persistente).
- `.env.example` (raíz) y `apps/server/.env.example` (sin secretos).
- Prisma schema en `apps/server/prisma/schema.prisma` con tablas:
  `users`, `player_state`, `missions`, `user_missions`, `places`, `game_settings`, `audit_log`.
- Seed en `apps/server/prisma/seed.js` (crea admin con contraseña argon2 desde `ADMIN_PASSWORD`, estado, ajustes, lugares y misión inicial). No inventa contraseña.
- Script de comprobación: `apps/server/src/db-check.js`.
- Dependencias instaladas y `prisma generate` ejecutado OK.
- Docker Desktop arrancado y contenedor `huesca-city-db` en marcha (healthy).
- Migración ejecutada OK: `apps/server/prisma/migrations/20270101083231_init/migration.sql`.
- `apps/server/.env` creado localmente a partir de `.env.example` (NO está en Git). **Falta que el usuario ponga su `ADMIN_PASSWORD` real en ese archivo antes del seed.**

Pendiente para cerrar fase 2:
1. Poner `ADMIN_PASSWORD` (mínimo 8 caracteres) en `apps/server/.env`.
2. Ejecutar seed: `npm run -w @huesca-city/server db:seed`
3. Comprobar: `npm run -w @huesca-city/server db:check`
4. Abrir Prisma Studio y verificar tablas/datos: `npm run -w @huesca-city/server db:studio`
5. Cuando el usuario dé OK: hacer commit de la fase 2 (migración + ajuste package.json).

Commit ya hecho en esta fase (parte previa): `9a4a29b` "Fase 2: base de datos con Docker, Prisma y seed inicial".
Nota: falta commitear la migración generada y un ajuste menor de `apps/server/package.json` (sin BOM) cuando se cierre la fase.

## Decisiones / notas importantes
- No subir `.env` nunca. `.gitignore` ya lo ignora.
- La contraseña del admin la define el usuario en `.env` (`ADMIN_PASSWORD`).
- No inventar calles: el mapa real vendrá de `data/map.osm` en fase 6.
- Prisma fijado a 6.19.2 (CLI y client alineados) para evitar mezcla de versiones.
- Para comandos de BD se usa `apps/server/.env`.

## Cómo arrancar el proyecto (estado actual)

### Requisitos
- Node.js + npm
- Docker Desktop arrancado

### Base de datos (fase 2)
Desde la raíz `C:\ProyectosGit\huesca-city`:

```powershell
# Levantar PostgreSQL
docker compose --env-file apps/server/.env up -d

# Ver estado
docker compose ps

# (si hace falta) aplicar migraciones
npm run -w @huesca-city/server db:migrate:deploy

# Cargar datos iniciales (requiere ADMIN_PASSWORD en apps/server/.env)
npm run -w @huesca-city/server db:seed

# Comprobar conteos
npm run -w @huesca-city/server db:check

# Ver tablas en navegador
npm run -w @huesca-city/server db:studio
```

### App (fase 1, todavía sin BD conectada al juego)
```powershell
npm install
npm run dev:game   # juego (Vite)
npm run dev:admin  # admin (Vite)
npm run dev:server # server (node --watch)
```

## Próxima fase (cuando la 2 esté aprobada)
- Fase 3: primer coche jugable (Three.js) en escenario de pruebas (referencia visual, sin copiar assets/código).
