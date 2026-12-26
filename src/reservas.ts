import type { Pool, PoolClient } from "pg";

export type TipoHabitacion = "matrimonio" | "dos_camas";
export type Origen = "web" | "telefono" | "booking";

export type DatosReserva = {
  tipo: TipoHabitacion;
  /** Fechas como AAAA-MM-DD, sin hora, para que no dependan de la zona horaria. */
  entrada: string;
  salida: string;
  personas: number;
  origen: Origen;
  nombre: string;
  telefono?: string;
  correo?: string;
};

export type ResultadoReserva =
  | { ok: true; id: string; habitacion: number }
  | { ok: false; motivo: "sin_disponibilidad" };

/** Reserva una habitación libre del tipo pedido. La elección se hace dentro de la base de datos. */
export async function crearReserva(
  bd: Pool | PoolClient,
  datos: DatosReserva,
): Promise<ResultadoReserva> {
  const { rows } = await bd.query<{ id: string; habitacion: number }>(
    "select id, habitacion from crear_reserva($1, $2, $3, $4, $5, $6, $7, $8)",
    [
      datos.tipo,
      datos.entrada,
      datos.salida,
      datos.personas,
      datos.origen,
      datos.nombre,
      datos.telefono ?? null,
      datos.correo ?? null,
    ],
  );
  const reserva = rows[0];
  return reserva ? { ok: true, ...reserva } : { ok: false, motivo: "sin_disponibilidad" };
}

/** R7: devuelve falso si la reserva no existe o ya estaba cancelada. */
export async function cancelarReserva(bd: Pool | PoolClient, id: string): Promise<boolean> {
  const { rowCount } = await bd.query(
    "update reserva set estado = 'cancelada' where id = $1 and estado = 'confirmada'",
    [id],
  );
  return rowCount === 1;
}
