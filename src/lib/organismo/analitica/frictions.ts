import { frictionTitle } from "@/lib/methodology/v2/report-text";
import type { V2Question } from "@/lib/methodology/v2/types";
import type { AnswerCount } from "./types";

export type FrictionGroup = { title: string; items: string[] };

/** Borda sobre los rangos: el primero vale más. Solo etiquetas, nunca quién respondió. */
export function topFrictions(questions: V2Question[], answers: AnswerCount[]): FrictionGroup[] {
  return questions
    .filter((question) => question.type === "rank" && question.factors?.length)
    .flatMap((question) => {
      const rows = answers.filter((row) => row.questionId === question.id && row.rank !== null);
      if (!rows.length) return [];
      const points = new Map<string, number>();
      for (const row of rows) {
        const worth = (question.factors?.length ?? 0) - (row.rank ?? 0) + 1;
        points.set(row.value, (points.get(row.value) ?? 0) + worth * row.count);
      }
      const items = [...points.entries()]
        .sort((left, right) => right[1] - left[1])
        .slice(0, 3)
        .flatMap(([id]) => {
          const label = question.factors?.find((factor) => factor.id === id)?.label;
          return label ? [label] : [];
        });
      return items.length ? [{ title: frictionTitle(question), items }] : [];
    });
}
