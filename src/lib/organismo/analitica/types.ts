export type AnswerCount = {
  questionId: string;
  value: string;
  rank: number | null;
  count: number;
};

export type ProfileGroup = {
  sector: string;
  instrumentId: string;
  finished: number;
  average: number | null;
  bands: Record<string, number>;
  answers: AnswerCount[];
};

export type Participation = {
  contacts: number;
  contacted: number;
  confirmed: number;
  registered: number;
  started: number;
  finished: number;
  arrived: number;
};

export type SectorCut = {
  slug: string;
  name: string;
  contacts: number;
  registered: number;
  started: number;
  finished: number;
  arrived: number;
  average: number | null;
};

export type OrgAnalytics = {
  participation: Participation;
  sectors: SectorCut[];
  groups: ProfileGroup[];
};

export const emptyParticipation: Participation = {
  contacts: 0,
  contacted: 0,
  confirmed: 0,
  registered: 0,
  started: 0,
  finished: 0,
  arrived: 0,
};

export function emptyAnalytics(): OrgAnalytics {
  return { participation: emptyParticipation, sectors: [], groups: [] };
}
