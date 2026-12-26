# Especificación de la primera versión

Aprobada por Luis el 26 de diciembre de 2026.

## Qué hace el cliente
1. Abre un calendario que muestra qué días quedan habitaciones libres.
2. Elige entrada, salida y número de personas, y ve los tipos libres (matrimonio o dos camas) con el precio total.
3. Deja nombre, teléfono y correo.
4. Recibe la confirmación al momento, en pantalla y por correo.

## Qué hace el hotel
1. Entra en un panel con contraseña.
2. Ve un calendario con las cinco habitaciones en filas y los días en columnas. Cada reserva es un bloque que ocupa lo que dura la estancia.
3. Apunta las reservas de teléfono y de Booking.
4. Mueve un bloque a otra habitación para encajar el rompecabezas.
5. Cancela reservas y bloquea habitaciones, por ejemplo por una avería.
6. Recibe los avisos por correo y también en el panel.

## Habitaciones
- Matrimonio: 1, 2, 3 y 5.
- Dos camas: 4.

## Reglas

| N.º | Regla | Ejemplo para comprobarla |
| --- | --- | --- |
| R1 | Una habitación tiene como máximo una reserva por noche. La reserva la bloquea desde la entrada hasta la salida. | Dos personas piden a la vez la última libre: una la consigue y la otra ve "ya no está disponible". |
| R2 | El día de salida queda libre para otra entrada. Ese día y los siguientes se pueden reservar desde ya. | Ana sale el día 5 y Pedro puede entrar el 5. |
| R3 | El cliente elige el tipo, no la habitación concreta. | Ana reserva "matrimonio" y no ve el número. |
| R4 | El sistema asigna una habitación provisional al reservar. | Ana queda en la 2 sin que nadie intervenga. |
| R5 | El hotel puede cambiar la habitación si la nueva está libre todas las noches. | Mover a Ana a la 3 funciona. Moverla a una ocupada se rechaza. |
| R6 | Si ninguna habitación del tipo está libre toda la estancia, la web pide que llamen. | La 1 está libre el lunes y la 2 el martes: quien pide las dos noches ve el teléfono. |
| R7 | Una reserva cancelada libera sus noches al instante. | Se cancela a Ana y sus fechas vuelven a salir libres. |
| R8 | Cada reserva indica su origen: web, teléfono o Booking. | El panel permite ver solo las de Booking. |
| R9 | No hay mínimo ni máximo de noches. | Se puede reservar una noche, un mes o un año si la habitación está libre todo ese tiempo. |
| R10 | Una reserva de 3 noches o más se confirma sola y avisa al hotel como larga estancia, por correo y en el panel. | Una reserva de 2 noches no genera ese aviso. Una de 3 noches sí, en los dos sitios. |
| R11 | Una habitación admite 2 personas como máximo, sin camas supletorias. Provisional, hasta que lo confirme el hotel. | Una reserva de 2 personas entra. Una de 3 personas en la misma habitación se rechaza. |

## Fuera de esta versión
- Pagos por internet y señal.
- Conexión automática con Booking.
- Cambios o cancelaciones hechos por el propio cliente.
- Envío automático de datos a SES.Hospedajes.

## Preguntas abiertas
- Capacidad real de cada habitación y camas supletorias (ahora se suponen 2 personas, R11).
- Cómo están dadas de alta las habitaciones en Booking.
- Precios por tipo y temporada, antelación y cancelación (antes de la entrega 4).
- Contrato y precio de las estancias de meses, con la gestoría.
