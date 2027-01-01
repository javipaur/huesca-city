---
name: controles-movil
description: Usar en las fases 4 y 8 para implementar controles táctiles (joystick y giro de cámara), adaptar teclado en ordenador y cuidar rendimiento/área segura en móvil.
---

# Controles móvil (Huesca City)

## Cuándo usarla
- Fase 4: joystick táctil, arrastrar para girar cámara y teclado en ordenador.
- Fase 8: pulir controles y rendimiento en móvil real.

## Instrucciones concretas
- Soportar dos formas de control:
  - **Móvil:** joystick táctil para mover + arrastrar para girar la cámara.
  - **Ordenador:** teclado (WASD/flechas) y ratón para girar.
- El joystick debe dar dirección y magnitud (caminar/correr según intensidad, si aplica).
- Respetar el área segura de pantalla (no poner controles pegados a bordes peligrosos).
- Evitar scroll/zoom accidental del navegador durante el juego (touch-action adecuado).
- No bloquear la UI: escuchar eventos táctiles con opciones correctas y actualizar el movimiento en el bucle.
- Probar en móvil por la misma WiFi (no fiarse solo del emulador de escritorio).
- Priorizar respuesta suave y simple sobre efectos que bajen FPS.
- Objetivo: 30 fps o más en móvil de gama media.
