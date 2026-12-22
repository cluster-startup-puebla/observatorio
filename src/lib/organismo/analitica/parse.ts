import type { AnswerCount, OrgAnalytics, Participation, ProfileGroup, SectorCut } from "./types";

type Raw = Record<string, unknown>;

function num(value: unknown) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function nullable(value: unknown) {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function text(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function list(value: unknown): Raw[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Raw => Boolean(item) && typeof item === "object");
}

function participationOf(raw: unknown): Participation {
  const row = (raw ?? {}) as Raw;
  return {
    contacts: num(row.contacts),
    contacted: num(row.contacted),
    confirmed: num(row.confirmed),
    registered: num(row.registered),
    started: num(row.started),
    finished: num(row.finished),
    arrived: num(row.arrived),
  };
}

function sectorOf(raw: Raw): SectorCut {
  const slug = text(raw.slug, "sin-sector");
  return {
    slug,
    name: text(raw.name, slug),
    contacts: num(raw.contacts),
    registered: num(raw.registered),
    started: num(raw.started),
    finished: num(raw.finished),
    arrived: num(raw.arrived),
    average: nullable(raw.average),
  };
}

function answerOf(raw: Raw): AnswerCount {
  return {
    questionId: text(raw.questionId, ""),
    value: text(raw.value, ""),
    rank: nullable(raw.rank),
    count: num(raw.count),
  };
}

function groupOf(raw: Raw): ProfileGroup {
  const bands = (raw.bands ?? {}) as Record<string, unknown>;
  return {
    sector: text(raw.sector, "sin-sector"),
    instrumentId: text(raw.instrumentId, ""),
    finished: num(raw.finished),
    average: nullable(raw.average),
    bands: Object.fromEntries(Object.entries(bands).map(([band, count]) => [band, num(count)])),
    answers: list(raw.answers).map(answerOf),
  };
}

export function parseAnalytics(raw: unknown): OrgAnalytics {
  const data = (raw ?? {}) as Raw;
  return {
    participation: participationOf(data.participation),
    sectors: list(data.sectors).map(sectorOf),
    groups: list(data.groups).map(groupOf),
  };
}
