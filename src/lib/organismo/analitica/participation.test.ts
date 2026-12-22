import { describe, expect, it } from "vitest";
import { participationOf, sectorCutsOf, type ContactRow } from "./participation";

function row(overrides: Partial<ContactRow> = {}): ContactRow {
  return {
    sector: "automotriz",
    sectorName: "Automotriz",
    status: "cargado",
    registered: false,
    started: false,
    finished: false,
    note: null,
    ...overrides,
  };
}

describe("participación del organismo", () => {
  it("cuenta el embudo sin sumar el rechazo", () => {
    const result = participationOf([
      row(),
      row({ status: "contactado" }),
      row({ status: "confirmo" }),
      row({ status: "registrado", registered: true, started: true }),
      row({ status: "llego", registered: true, started: true, finished: true, note: 70 }),
      row({ status: "no" }),
    ]);
    expect(result).toEqual({
      contacts: 6,
      contacted: 4,
      confirmed: 3,
      registered: 2,
      started: 2,
      finished: 1,
      arrived: 1,
    });
  });

  it("la nota por sector espera a cinco empresas terminadas", () => {
    const rows = Array.from({ length: 5 }, () => row({ finished: true, note: 60 }));
    expect(sectorCutsOf(rows)[0].average).toBe(60);
    expect(sectorCutsOf(rows.slice(0, 4))[0].average).toBeNull();
  });

  it("separa los sectores y ordena por contactos", () => {
    const cuts = sectorCutsOf([
      row({ sector: "tics", sectorName: "Tics" }),
      row(),
      row(),
      row({ sector: "tics", sectorName: "Tics" }),
    ]);
    expect(cuts.map((cut) => [cut.slug, cut.contacts])).toEqual([
      ["automotriz", 2],
      ["tics", 2],
    ]);
  });
});
