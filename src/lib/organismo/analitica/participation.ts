import { enough } from "./threshold";
import type { OrgAnalytics, Participation, ProfileGroup, SectorCut } from "./types";

export type ContactRow = {
  sector: string;
  sectorName: string;
  status: string | null;
  registered: boolean;
  started: boolean;
  finished: boolean;
  note: number | null;
};

const contacted = new Set(["contactado", "confirmo", "registrado", "llego"]);
const confirmed = new Set(["confirmo", "registrado", "llego"]);

export function participationOf(rows: ContactRow[]): Participation {
  return {
    contacts: rows.length,
    contacted: rows.filter((row) => row.status !== null && contacted.has(row.status)).length,
    confirmed: rows.filter((row) => row.status !== null && confirmed.has(row.status)).length,
    registered: rows.filter((row) => row.registered).length,
    started: rows.filter((row) => row.started).length,
    finished: rows.filter((row) => row.finished).length,
    arrived: rows.filter((row) => row.status === "llego").length,
  };
}

function average(values: number[]) {
  if (!values.length) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}

export function sectorCutsOf(rows: ContactRow[]): SectorCut[] {
  const bySector = new Map<string, ContactRow[]>();
  for (const row of rows) {
    const list = bySector.get(row.sector) ?? [];
    list.push(row);
    bySector.set(row.sector, list);
  }
  return [...bySector.entries()]
    .map(([slug, list]) => ({
      slug,
      name: list[0]?.sectorName ?? slug,
      contacts: list.length,
      registered: list.filter((row) => row.registered).length,
      started: list.filter((row) => row.started).length,
      finished: list.filter((row) => row.finished).length,
      arrived: list.filter((row) => row.status === "llego").length,
      average: enough(list.filter((row) => row.finished).length)
        ? average(list.flatMap((row) => (row.note === null ? [] : [row.note])))
        : null,
    }))
    .sort((left, right) => right.contacts - left.contacts || left.name.localeCompare(right.name, "es"));
}

export function analyticsFromRows(rows: ContactRow[], groups: ProfileGroup[]): OrgAnalytics {
  return { participation: participationOf(rows), sectors: sectorCutsOf(rows), groups };
}
