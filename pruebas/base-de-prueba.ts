import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Client, Pool } from "pg";

const SERVIDOR =
  process.env.BD_PRUEBAS_URL ?? "postgres://postgres:postgres@localhost:5432/postgres";
const MIGRACIONES = join(import.meta.dirname, "../supabase/migrations");

async function enServidor(sql: string): Promise<void> {
  const cliente = new Client({ connectionString: SERVIDOR });
  await cliente.connect();
  try {
    await cliente.query(sql);
  } finally {
    await cliente.end();
  }
}

/** Crea una base de datos nueva y vacía. Nunca toca una que ya exista. */
export async function crearBaseDePrueba(): Promise<{ bd: Pool; borrar: () => Promise<void> }> {
  const nombre = `reservas_prueba_${randomUUID().replaceAll("-", "")}`;
  await enServidor(`create database ${nombre}`);

  const direccion = new URL(SERVIDOR);
  direccion.pathname = `/${nombre}`;
  const bd = new Pool({ connectionString: direccion.href, max: 12 });
  const borrar = async () => {
    await bd.end();
    await enServidor(`drop database ${nombre}`);
  };

  try {
    for (const archivo of readdirSync(MIGRACIONES).sort()) {
      await bd.query(readFileSync(join(MIGRACIONES, archivo), "utf8"));
    }
  } catch (error) {
    await borrar();
    throw error;
  }
  return { bd, borrar };
}
