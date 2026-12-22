import { beforeEach, describe, expect, it, vi } from "vitest";
import { memoryRuns } from "@/lib/methodology/v2/memory-runs";
import { resetDirectory } from "@/lib/memory-directory";
import { memoryStore } from "@/lib/memory/store";
import { loadMemoryAnalytics } from "./load-memory";

vi.mock("server-only", () => ({}));

beforeEach(() => {
  resetDirectory();
  memoryRuns().clear();
});

describe("analítica en memoria", () => {
  it("cruza contacto, cuenta y corrida del organismo", () => {
    const state = memoryStore();
    state.people.push(
      { id: "org", email: "dir@camara.mx", role: "director", onboarded: true, name: "CANACINTRA", orgSlug: "canacintra", status: null },
      { id: "p1", email: "ana@norte.mx", role: "empresario", onboarded: true, sectorSlug: "automotriz", status: null },
      { id: "c1", email: "ana@norte.mx", role: "empresario", onboarded: false, orgId: "org", sectorSlug: "automotriz", status: "registrado" },
    );
    memoryRuns().set("p1", {
      instrument_id: "automotriz",
      answers: { "ED-01": { kind: "single", optionValue: "opt3" } },
      cursor: 0,
      phase: "done",
      started_at: "2026-12-01T10:00:00.000Z",
      finished_at: "2026-12-01T11:00:00.000Z",
      score: { ismsNivel2: 61, band: "plata" },
      updated_at: "2026-12-01T11:00:00.000Z",
    });
    const result = loadMemoryAnalytics("org");
    expect(result.participation).toMatchObject({ contacts: 1, registered: 1, started: 1, finished: 1 });
    expect(result.sectors[0]).toMatchObject({ slug: "automotriz", contacts: 1, finished: 1 });
    expect(result.groups[0]).toMatchObject({
      instrumentId: "automotriz",
      finished: 1,
      average: 61,
      bands: { plata: 1 },
    });
  });
});
