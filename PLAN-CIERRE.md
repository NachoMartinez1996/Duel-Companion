# Hoja de ruta PWA — Duel-Companion

## Revisión PWA del 13/12/2026 · 1.0.14

- [x] Se guarda el nombre de cada jugador mientras se escribe. Se preservan el estado de partida, el turno y los puntos de vida.
- [x] Pruebas locales con datos ficticios. Descarga, cancelación, rechazo, importación y recuperación del turno y los puntos de vida al recargar.
- [x] Guía común v1.1, versión visible, caché y novedades comprobadas. En Chromium se probaron los tres temas, la copia de enlace e invitación, los enlaces de contacto sin envío, teclado y foco del diálogo, reapertura sin red y actualización fallida y pospuesta.
- [ ] Instalar en Android e iOS y validar orientación, zoom, lector de pantalla, compartir y apertura de canales externos. Probar la continuidad de partida al alternar aplicaciones en un teléfono.

Los resultados corresponden a la rama de trabajo. La revisión no modifica las reglas ni los datos de producción.

## Antecedentes del 13/12/2026
- [x] Guía común, comprobación estática y versión visible corregida.
- Evidencia de código y alcance: Duelos guardados localmente y estado de conexión existentes; copia portable con normalización y confirmación incorporada en 1.0.12; validar en navegador.
