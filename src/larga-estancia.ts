/** R10: desde cuántas noches, incluidas, se avisa al hotel. */
export const NOCHES_LARGA_ESTANCIA = 3;

export function esLargaEstancia(noches: number): boolean {
  return noches >= NOCHES_LARGA_ESTANCIA;
}
