import indexFile from "@/content/methodology/v2/index.json";
import n1File from "@/content/methodology/v2/n1.json";
import { loadSector } from "@/lib/methodology/v2/load-sector";
import { gapZone } from "@/lib/methodology/v2/readings";
import { sessionQuestions } from "@/lib/methodology/v2/sequence";
import type { V2Question } from "@/lib/methodology/v2/types";
import { mergeAnswerCounts } from "./answer-counts";
import { combineMeans } from "./combine";
import { topFrictions, type FrictionGroup } from "./frictions";
import { groupMeans, type Means } from "./means";
import { MIN_SAMPLE } from "./threshold";
import type { AnswerCount, ProfileGroup } from "./types";

export type ProfileView = {
  n: number;
  average: number | null;
  bands: Record<string, number>;
  means: Means;
  gap: string | null;
  frictions: FrictionGroup[];
};

const n1 = n1File.questions as V2Question[];

async function questionsFor(instrumentId: string) {
  const sector = await loadSector(instrumentId);
  return sector ? sessionQuestions(n1, sector.questions, indexFile.sectorQuestionId) : null;
}

function weightedNote(groups: ProfileGroup[]) {
  const rows = groups.flatMap((group) =>
    group.average === null ? [] : [{ value: group.average, n: group.finished }],
  );
  const size = rows.reduce((sum, row) => sum + row.n, 0);
  if (!size) return null;
  const total = rows.reduce((sum, row) => sum + row.value * row.n, 0);
  return Math.round((total / size) * 10) / 10;
}

function sumBands(groups: ProfileGroup[]) {
  const bands: Record<string, number> = {};
  for (const group of groups) {
    for (const [band, count] of Object.entries(group.bands)) {
      bands[band] = (bands[band] ?? 0) + count;
    }
  }
  return bands;
}

export async function profileView(groups: ProfileGroup[], min = MIN_SAMPLE): Promise<ProfileView | null> {
  const kept = groups.filter((group) => group.finished >= min);
  if (!kept.length) return null;
  const entries: { means: Means; n: number }[] = [];
  const frictions: FrictionGroup[] = [];
  for (const instrumentId of [...new Set(kept.map((group) => group.instrumentId))]) {
    const mine = kept.filter((group) => group.instrumentId === instrumentId);
    const questions = await questionsFor(instrumentId);
    if (!questions) continue;
    const merged = new Map<string, AnswerCount>();
    for (const group of mine) mergeAnswerCounts(merged, group.answers);
    const answers = [...merged.values()];
    const n = mine.reduce((sum, group) => sum + group.finished, 0);
    entries.push({ means: groupMeans(questions, answers, n), n });
    frictions.push(...topFrictions(questions, answers));
  }
  if (!entries.length) return null;
  const means = combineMeans(entries);
  return {
    n: kept.reduce((sum, group) => sum + group.finished, 0),
    average: weightedNote(kept),
    bands: sumBands(kept),
    means,
    gap: means.ib === null ? null : gapZone(means.ib),
    frictions,
  };
}
