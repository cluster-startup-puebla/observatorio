import type { V2Answers } from "@/lib/methodology/v2/types";
import type { AnswerCount } from "./types";

export function answerCounts(answers: V2Answers): AnswerCount[] {
  const rows: AnswerCount[] = [];
  for (const [questionId, answer] of Object.entries(answers)) {
    if (answer.kind === "single" || answer.kind === "text") {
      rows.push({ questionId, value: answer.optionValue, rank: null, count: 1 });
    } else if (answer.kind === "checks") {
      for (const value of answer.selected) rows.push({ questionId, value, rank: null, count: 1 });
    } else {
      for (const [value, rank] of Object.entries(answer.ranks)) {
        rows.push({ questionId, value, rank, count: 1 });
      }
    }
  }
  return rows;
}

export function mergeAnswerCounts(target: Map<string, AnswerCount>, rows: AnswerCount[]) {
  for (const row of rows) {
    const key = `${row.questionId}|${row.value}|${row.rank ?? ""}`;
    const current = target.get(key);
    if (current) current.count += row.count;
    else target.set(key, { ...row });
  }
}
