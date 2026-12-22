import "server-only";

import type { RunRow } from "@/lib/methodology/v2/apply-run";
import { memoryRuns } from "@/lib/methodology/v2/memory-runs";
import { memoryStore, type Person } from "@/lib/memory/store";
import { sectors } from "@/lib/sectors";
import { answerCounts, mergeAnswerCounts } from "./answer-counts";
import { analyticsFromRows, type ContactRow } from "./participation";
import type { AnswerCount, OrgAnalytics, ProfileGroup } from "./types";

type Draft = {
  sector: string;
  instrumentId: string;
  finished: number;
  noteTotal: number;
  bands: Record<string, number>;
  answers: Map<string, AnswerCount>;
};

function accountFor(people: Person[], email: string) {
  const wanted = email.trim().toLowerCase();
  return people.find((person) => !person.orgId && person.email.trim().toLowerCase() === wanted);
}

function addRun(drafts: Map<string, Draft>, sector: string, run: RunRow) {
  const key = `${sector}|${run.instrument_id}`;
  const draft: Draft = drafts.get(key) ?? {
    sector,
    instrumentId: run.instrument_id,
    finished: 0,
    noteTotal: 0,
    bands: {},
    answers: new Map(),
  };
  draft.finished += 1;
  if (typeof run.score?.ismsNivel2 === "number") draft.noteTotal += run.score.ismsNivel2;
  if (run.score?.band) draft.bands[run.score.band] = (draft.bands[run.score.band] ?? 0) + 1;
  mergeAnswerCounts(draft.answers, answerCounts(run.answers));
  drafts.set(key, draft);
}

function finishDraft(draft: Draft): ProfileGroup {
  return {
    sector: draft.sector,
    instrumentId: draft.instrumentId,
    finished: draft.finished,
    average: draft.finished ? Math.round((draft.noteTotal / draft.finished) * 10) / 10 : null,
    bands: draft.bands,
    answers: [...draft.answers.values()],
  };
}

export function loadMemoryAnalytics(orgId: string): OrgAnalytics {
  const state = memoryStore();
  const names = new Map(sectors.map((sector) => [sector.slug, sector.name]));
  const rows: ContactRow[] = [];
  const drafts = new Map<string, Draft>();
  for (const contact of state.people.filter((person) => person.orgId === orgId)) {
    const account = accountFor(state.people, contact.email);
    const run = account ? memoryRuns().get(account.id) : undefined;
    const sector = contact.sectorSlug ?? account?.sectorSlug ?? "sin-sector";
    const finished = Boolean(run && run.phase === "done" && run.finished_at);
    rows.push({
      sector,
      sectorName: names.get(sector) ?? "Sin sector",
      status: contact.status,
      registered: Boolean(account) || contact.status === "registrado" || contact.status === "llego",
      started: Boolean(run),
      finished,
      note: typeof run?.score?.ismsNivel2 === "number" ? run.score.ismsNivel2 : null,
    });
    if (finished && run) addRun(drafts, sector, run);
  }
  return analyticsFromRows(rows, [...drafts.values()].map(finishDraft));
}
