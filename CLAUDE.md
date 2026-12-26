# Reservas de El Balcón de Tera

Sistema de reservas de una casa rural con 5 habitaciones.
Las reglas están en docs/especificacion.md. Léelas antes de programar.

## Comandos
- `npm ci`: instala las dependencias.
- `npm run comprobar`: revisa los tipos y ejecuta las pruebas. Necesita PostgreSQL (ver README.md).

## Dónde está cada cosa
- `supabase/migrations/`: la base de datos. No cambies una migración ya fusionada: añade otra.
- `src/`: el código. `pruebas/`: las pruebas, contra una base de datos temporal.

## Cómo trabajar
- Una tarea por rama. No empieces otra sin aprobación.
- Escribe primero la prueba de la regla (R1, R2...) y luego el código.
- El nombre de cada prueba empieza por el número de su regla.
- Antes de decir "terminado", ejecuta `npm run comprobar` y enseña el resultado.
- Si una regla falta o es ambigua, pregunta. No la inventes.
- Si una regla cambia, cambia primero docs/especificacion.md.
- Explica cada decisión técnica en lenguaje sencillo.
- Nombres del dominio en español: reserva, habitación, noche.

## Prohibido
- Usar datos reales de clientes en pruebas.
- Guardar claves en el repositorio.
- Publicar o cambiar la base de datos real sin aprobación.
- Quitar o saltarse una prueba para que pase.
- Añadir librerías sin preguntar.
