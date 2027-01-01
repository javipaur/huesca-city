---
name: juego-threejs
description: Usar en las fases 4, 5 y 8 para crear y mejorar la escena 3D con Three.js: escena, personaje, cámara, colisiones y liberar memoria.
---

# Juego Three.js (Huesca City)

## Cuándo usarla
- Fase 4: escena, personaje, cámara en tercera persona, colisiones y minimapa.
- Fase 5: integrar calles/edificios del mapa y colisiones sobre ellos.
- Fase 8: luces, fachadas/fotos y optimización para móvil.

## Instrucciones concretas
- Mantener el código del juego en `apps/game/`.
- Separar por piezas claras: escena/renderer, carga de modelos, personaje, cámara, colisiones, HUD/minimapa.
- Cámara en tercera persona: seguir al personaje con suavidad y permitir girar (ratón/táctil).
- Colisiones simples y estables primero (cajas/círculos) antes de formas complejas.
- **Liberar memoria** al quitar objetos: `geometry.dispose()`, `material.dispose()`, `texture.dispose()`, y sacar del scene.
- No cargar texturas/modelos enormes sin necesidad; medir antes de añadir detalle.
- Apuntar a 30 fps o más en móvil de gama media (menos polígonos, menos luces costosas).
- Reutilizar geometrías/materiales cuando se pueda.
- Si existe `huesca-paso-1.html`, aprovecharlo como referencia/parte inicial, pero sin romper la estructura nueva.
- No decir que funciona sin haberlo ejecutado.
