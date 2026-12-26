import { describe, expect, it } from "vitest";
import { esLargaEstancia } from "../src/larga-estancia";

describe("R10: aviso de larga estancia", () => {
  it("R10: una reserva de 2 noches no avisa", () => {
    expect(esLargaEstancia(2)).toBe(false);
  });

  it("R10: una reserva de 3 noches avisa", () => {
    expect(esLargaEstancia(3)).toBe(true);
  });

  it("R10: una reserva de un mes avisa", () => {
    expect(esLargaEstancia(30)).toBe(true);
  });
});
