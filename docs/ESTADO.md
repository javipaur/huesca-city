# Estado del proyecto (memoria de trabajo)

Este archivo es una "memoria" simple para saber en qué punto está el proyecto y poder continuar aunque se arranque en otro momento.

## Última actualización
- Fecha: 2027-01-01
- Estado: **Fase 2 aprobada por el usuario (OK). Lista para empezar Fase 3 cuando el usuario lo pida.**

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

### Fase 0 - Preparación (OK, commit hecho)
- `git init`, `.gitignore`, `README.md`, `AGENTS.md`, skills en `.opencode/skills/*`.
- Commit: `85fdba1` "Fase 0: preparación inicial del proyecto".

### Fase 1 - Estructura (OK, commit hecho)
- Workspaces npm + apps base (game/server/admin/shared/data).
- Probado: `npm install` y build de workspaces OK.
- Commit: `d7537d3` "Fase 1: estructura base con workspaces npm".

### Fase 2 - Base de datos (OK aprobada por el usuario)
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
- Conexión comprobada: `npm run -w @huesca-city/server db:check` -> "Conexión OK".
- `apps/server/.env` creado localmente a partir de `.env.example` (NO está en Git).

Nota importante:
- El **seed no lo ejecutó el agente** porque la contraseña del admin la define el usuario en `apps/server/.env` (`ADMIN_PASSWORD`). El usuario debe ejecutar el seed cuando ponga su contraseña.

Commits fase 2:
- `9a4a29b` "Fase 2: base de datos con Docker, Prisma y seed inicial"
- `4971b97` "Fase 2: migracion inicial y memoria de estado del proyecto"

## Decisiones / notas importantes
- No subir `.env` nunca. `.gitignore` ya lo ignora.
- La contraseña del admin la define el usuario en `.env` (`ADMIN_PASSWORD`).
- No inventar calles: el mapa real vendrá de `data/map.osm` en fase 6.
- Prisma fijado a 6.19.2 (CLI y client alineados) para evitar mezcla de versiones.
- Para comandos de BD se usa `apps/server/.env`.
- Trabajar una fase cada vez y esperar "OK" antes de seguir.

## Cómo arrancar el proyecto (donde nos quedamos)

### Requisitos
- Node.js + npm
- Docker Desktop arrancado

### 1) Base de datos (lo que ya existe)
Desde la raíz `C:\ProyectosGit\huesca-city`:

```powershell
# Levantar PostgreSQL
docker compose --env-file apps/server/.env up -d

# Ver estado (debe salir healthy)
docker compose ps

# Comprobar conexión
npm run -w @huesca-city/server db:check

# (solo la primera vez, después de poner ADMIN_PASSWORD en apps/server/.env)
npm run -w @huesca-city/server db:seed

# Ver tablas/datos en navegador
npm run -w @huesca-city/server db:studio
```

### 2) Apps (fase 1, todavía base)
```powershell
npm install
npm run dev:game   # juego (Vite)
npm run dev:admin  # admin (Vite)
npm run dev:server # server (node --watch)
```

## Próxima fase (pendiente de tu OK para empezar)
- **Fase 3: Primer coche jugable** (Three.js) en escenario de pruebas.
  - Referencia visual: https://urbanrace.ignaciodapena.dev/ (solo inspiración, NO copiar código/modelos/texturas/nombre/diseño).
  - Coche en tercera persona: acelerar, frenar, marcha atrás, girar y derrape suave.
  - Choques, cámara que sigue, velocímetro, botón de reiniciar, teclado y botones táctiles.
  - Funcionar en vertical y horizontal. Probar desde móvil.
  - Skills a cargar antes de empezar: `juego-threejs`, `controles-movil`, `probar-y-revisar`.
