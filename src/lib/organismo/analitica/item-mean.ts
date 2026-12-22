import { satSlot } from "@/lib/methodology/v2/sat";
import type { V2Question } from "@/lib/methodology/v2/types";
import { optionScore } from "./option-score";
import type { AnswerCount } from "./types";

export function itemMean(question: V2Question, rows: AnswerCount[], runs: number): number | null {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  if (!total) return null;
  const slot = satSlot(question.id);
  if (slot === 1 && question.type === "multi_select") {
    return Math.min(100, (total / Math.max(runs, 1)) * 20);
  }
  if (question.type === "multi_select") return null;
  let sum = 0;
  for (const row of rows) {
    const score = optionScore(question, row.value);
    if (score !== null) sum += score * row.count;
  }
  return sum / total;
}

export function indexAnswers(answers: AnswerCount[]) {
  const map = new Map<string, AnswerCount[]>();
  for (const row of answers) map.set(row.questionId, [...(map.get(row.questionId) ?? []), row]);
  return map;
}
