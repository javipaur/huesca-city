---
name: probar-y-revisar
description: Usar en todas las fases para probar cambios, comprobar en móvil cuando toque y revisar antes de cada commit.
---

# Probar y revisar (Huesca City)

## Cuándo usarla
- En todas las fases, antes de dar una fase por terminada y antes de cada commit.

## Instrucciones concretas
- No decir que algo funciona sin haberlo ejecutado.
- Probar el caso normal y al menos un caso de error/permiso cuando aplique.
- Decir comandos exactos y qué debe ver el usuario.
- Revisar antes de commit:
  - `git status` no muestra `.env` ni secretos.
  - no hay archivos temporales/basura.
  - el cambio es pequeño y entiende la fase.
- Móvil (cuando aplique): probar en móvil real por la misma WiFi y comprobar 30 fps o más como objetivo.
- Fase de API: ejecutar `npm test`.
- Fase de BD: comprobar tablas/datos con Prisma Studio o comando real.
- Si algo falla, explicar el fallo en palabras sencillas y arreglar antes de cerrar la fase.
- Hacer commit solo al final de la fase aprobada por el usuario.
