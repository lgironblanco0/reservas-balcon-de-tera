import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { cancelarReserva, crearReserva, type DatosReserva } from "../src/reservas";
import { crearBaseDePrueba } from "./base-de-prueba";

let bd: Pool;
let borrar: () => Promise<void>;

beforeAll(async () => {
  ({ bd, borrar } = await crearBaseDePrueba());
});
afterAll(() => borrar?.());
beforeEach(async () => {
  await bd.query("truncate reserva");
});

/** Reserva inventada. Por defecto usa "dos camas", porque solo hay una habitación (la 4). */
function datos(cambios: Partial<DatosReserva> = {}): DatosReserva {
  return {
    tipo: "dos_camas",
    entrada: "2027-03-01",
    salida: "2027-03-05",
    personas: 2,
    origen: "web",
    nombre: "Ana Inventada",
    ...cambios,
  };
}

const SIN_SITIO = { ok: false, motivo: "sin_disponibilidad" };

async function insertarEn(habitacion: number, entrada: string, salida: string) {
  await bd.query(
    `insert into reserva (habitacion, entrada, salida, personas, origen, nombre)
     values ($1, $2, $3, 2, 'telefono', 'Pedro Inventado')`,
    [habitacion, entrada, salida],
  );
}

describe("R1: una reserva por habitación y noche", () => {
  it("R1: rechaza fechas que se pisan, aunque sea una noche", async () => {
    expect((await crearReserva(bd, datos())).ok).toBe(true);
    expect(await crearReserva(bd, datos({ entrada: "2027-03-04", salida: "2027-03-08" }))).toEqual(SIN_SITIO);
    expect(await crearReserva(bd, datos({ entrada: "2027-03-02", salida: "2027-03-03" }))).toEqual(SIN_SITIO);
    expect(await crearReserva(bd, datos({ entrada: "2027-02-01", salida: "2027-04-01" }))).toEqual(SIN_SITIO);
  });

  it("R1: diez personas piden a la vez la última habitación y solo una la consigue", async () => {
    const resultados = await Promise.all(
      Array.from({ length: 10 }, () => crearReserva(bd, datos())),
    );
    expect(resultados.filter((r) => r.ok)).toHaveLength(1);
    expect(resultados.filter((r) => !r.ok)).toHaveLength(9);
  });

  it("R1: quien llega mientras otra reserva se está guardando espera y no la duplica", async () => {
    const ana = await bd.connect();
    try {
      await ana.query("begin");
      expect((await crearReserva(ana, datos())).ok).toBe(true);

      let pedroHaTerminado = false;
      const pedro = crearReserva(bd, datos()).then((r) => {
        pedroHaTerminado = true;
        return r;
      });
      await new Promise((seguir) => setTimeout(seguir, 200));
      expect(pedroHaTerminado).toBe(false);

      await ana.query("commit");
      expect(await pedro).toEqual(SIN_SITIO);
    } finally {
      ana.release();
    }
  });

  it("R1: la base de datos rechaza el duplicado aunque el código se equivoque", async () => {
    await insertarEn(2, "2027-03-01", "2027-03-05");
    await expect(insertarEn(2, "2027-03-04", "2027-03-06")).rejects.toMatchObject({ code: "23P01" });
  });
});

describe("R2: el día de salida queda libre", () => {
  it("R2: Ana sale el 5 y Pedro entra el 5", async () => {
    expect((await crearReserva(bd, datos())).ok).toBe(true);
    expect((await crearReserva(bd, datos({ entrada: "2027-03-05", salida: "2027-03-07" }))).ok).toBe(true);
  });

  it("R2: otra persona puede salir el día que entra Ana", async () => {
    expect((await crearReserva(bd, datos())).ok).toBe(true);
    expect((await crearReserva(bd, datos({ entrada: "2027-02-27", salida: "2027-03-01" }))).ok).toBe(true);
  });
});

describe("R4: el sistema asigna una habitación del tipo pedido", () => {
  it("R4: reparte las cuatro de matrimonio y después no queda sitio", async () => {
    const habitaciones: number[] = [];
    for (let i = 0; i < 4; i++) {
      const r = await crearReserva(bd, datos({ tipo: "matrimonio" }));
      if (r.ok) habitaciones.push(r.habitacion);
    }
    expect(habitaciones.sort()).toEqual([1, 2, 3, 5]);
    expect(await crearReserva(bd, datos({ tipo: "matrimonio" }))).toEqual(SIN_SITIO);
  });

  it("R4: dos camas siempre es la 4", async () => {
    expect(await crearReserva(bd, datos())).toMatchObject({ ok: true, habitacion: 4 });
  });
});

describe("R6: hace falta una misma habitación para toda la estancia", () => {
  it("R6: con huecos sueltos en habitaciones distintas no hay disponibilidad", async () => {
    await insertarEn(1, "2027-03-02", "2027-03-03"); // la 1 queda libre la noche del 1
    await insertarEn(2, "2027-03-01", "2027-03-02"); // la 2 queda libre la noche del 2
    await insertarEn(3, "2027-03-01", "2027-03-03");
    await insertarEn(5, "2027-03-01", "2027-03-03");

    const dosNoches = datos({ tipo: "matrimonio", entrada: "2027-03-01", salida: "2027-03-03" });
    expect(await crearReserva(bd, dosNoches)).toEqual(SIN_SITIO);
    expect(await crearReserva(bd, { ...dosNoches, salida: "2027-03-02" })).toMatchObject({ habitacion: 1 });
  });
});

describe("R7: cancelar libera las noches", () => {
  it("R7: se cancela a Ana y otra persona reserva sus fechas", async () => {
    const ana = await crearReserva(bd, datos());
    if (!ana.ok) throw new Error("Ana debería tener reserva");
    expect(await cancelarReserva(bd, ana.id)).toBe(true);
    expect((await crearReserva(bd, datos({ nombre: "Pedro Inventado" }))).ok).toBe(true);
  });

  it("R7: cancelar dos veces o una reserva que no existe devuelve falso", async () => {
    const ana = await crearReserva(bd, datos());
    if (!ana.ok) throw new Error("Ana debería tener reserva");
    await cancelarReserva(bd, ana.id);
    expect(await cancelarReserva(bd, ana.id)).toBe(false);
    expect(await cancelarReserva(bd, "00000000-0000-0000-0000-000000000000")).toBe(false);
  });
});

describe("R8: cada reserva guarda su origen", () => {
  it("R8: guarda el origen y rechaza uno desconocido", async () => {
    await crearReserva(bd, datos({ origen: "booking" }));
    const { rows } = await bd.query("select origen from reserva");
    expect(rows).toEqual([{ origen: "booking" }]);
    await expect(crearReserva(bd, datos({ tipo: "matrimonio", origen: "fax" as never }))).rejects.toMatchObject({ code: "23514" });
  });
});

describe("R9: sin mínimo ni máximo de noches", () => {
  it.each([
    ["una noche", "2027-03-02"],
    ["un mes", "2027-04-01"],
    ["un año", "2028-03-01"],
  ])("R9: se puede reservar %s", async (_duracion, salida) => {
    expect((await crearReserva(bd, datos({ salida }))).ok).toBe(true);
  });

  it("R9: la salida tiene que ser posterior a la entrada", async () => {
    await expect(crearReserva(bd, datos({ salida: "2027-03-01" }))).rejects.toMatchObject({ code: "23514" });
  });
});

describe("R11: dos personas por habitación", () => {
  it("R11: entran 2 personas y no entran 3", async () => {
    expect(await crearReserva(bd, datos({ personas: 3 }))).toEqual(SIN_SITIO);
    expect((await crearReserva(bd, datos({ personas: 2 }))).ok).toBe(true);
  });
});

it("Seguridad: las tablas están cerradas a la conexión pública de Supabase", async () => {
  const { rows } = await bd.query(
    `select relname, relrowsecurity from pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`,
  );
  expect(rows).toEqual([
    { relname: "habitacion", relrowsecurity: true },
    { relname: "reserva", relrowsecurity: true },
  ]);
});
