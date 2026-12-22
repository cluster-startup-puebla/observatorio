import { describe, expect, it } from "vitest";
import { loadSector } from "@/lib/methodology/v2/load-sector";
import { profileView } from "./profile";
import type { AnswerCount, ProfileGroup } from "./types";

async function sample(finished = 5): Promise<ProfileGroup[]> {
  const sector = await loadSector("automotriz");
  if (!sector) throw new Error("sin paquete del sector");
  const answers: AnswerCount[] = [];
  const count = (questionId: string, value: string, rank: number | null = null) =>
    answers.push({ questionId, value, rank, count: finished });
  for (const id of ["ED-01", "ED-02", "ED-03", "ED-04", "ED-05"]) count(id, "opt3");
  for (const id of ["INO-01", "INO-02", "INO-03", "INO-04", "COM-01", "COM-02", "COM-03"]) count(id, "opt2");
  for (const question of sector.questions) {
    if (question.id.includes("TECH")) count(question.id, question.options?.[0]?.value ?? "opt1");
    if (question.type === "rank" && question.factors) {
      question.factors.forEach((factor, index) => count(question.id, factor.id, index + 1));
    }
  }
  return [{ sector: "automotriz", instrumentId: "automotriz", finished, average: 64.2, bands: { plata: 3, oro: 2 }, answers }];
}

describe("perfil tecnológico agregado", () => {
  it("no muestra nada con menos de cinco empresas", async () => {
    expect(await profileView([])).toBeNull();
    expect(await profileView(await sample(4))).toBeNull();
  });

  it("agrega nota, bandas, dimensiones y fricciones", async () => {
    const view = await profileView(await sample());
    expect(view?.n).toBe(5);
    expect(view?.average).toBe(64.2);
    expect(view?.bands).toEqual({ plata: 3, oro: 2 });
    for (const key of ["estadoDerecho", "innovacion", "comercial", "satisfaction", "ismsNivel2"] as const) {
      const value = view?.means[key] as number;
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
    const ib = view?.means.ib as number;
    expect(ib).toBeGreaterThanOrEqual(-100);
    expect(ib).toBeLessThanOrEqual(100);
    expect(view?.gap).toBeTruthy();
    expect(view?.frictions.length).toBeGreaterThan(0);
    expect(view?.frictions[0].items.length).toBeGreaterThan(0);
  });
});
