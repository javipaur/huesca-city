---
name: api-segura
description: Usar en las fases 3 y 7 para crear la API con Fastify con autenticación, roles, validación, contraseñas con argon2, límites de acceso y secretos fuera de Git.
---

# API segura (Huesca City)

## Cuándo usarla
- Fase 3: endpoints de registro, acceso, perfil, posición, misiones, lugares y ajustes + pruebas.
- Fase 7: endpoints/acciones de panel admin y registro de cambios (audit).

## Instrucciones concretas
- Servidor con Fastify en `apps/server/`.
- Contraseñas con **argon2** (nunca texto plano).
- Comprobar permisos en el servidor: un jugador no puede usar rutas de admin.
- Validar todas las entradas (body, params, query) con esquemas.
- Límite de intentos de acceso / rate limit en rutas sensibles.
- Secretos en `.env`; no subirlos a Git.
- Sesiones/tokens con configuración segura; no exponer datos de más en respuestas.
- Registrar acciones de admin en `audit_log` (quién cambió qué y cuándo).
- Escribir pruebas automáticas para lo importante (acceso, permisos, rutas clave).
- No afirmar que funciona sin ejecutar las pruebas.
