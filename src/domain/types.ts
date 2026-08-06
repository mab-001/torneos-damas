export type CategoryId = "A" | "B" | "C" | "PROMOCIONAL";
export type Modality = "singles" | "doubles";
export type MatchStatus = "pending" | "played" | "wo" | "retired";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  color: string;
}

export interface Entry {
  id: string;
  playerOne: string;
  playerTwo: string;
  phone: string;
  seed: number | null;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  entryIds: string[];
}

export interface Match {
  id: string;
  stage?: "groups";
  groupId?: string;
  round: number;
  order: number;
  aId: string | null;
  bId: string | null;
  score: string;
  status: MatchStatus;
  winnerId: string | null;
}

export interface CategoryState {
  entries: Entry[];
  groups: Group[];
  matches: Match[];
  playoff: Playoff | null;
  config: {
    groupCount: number;
    targetGroupSize: number;
    qualifiersPerGroup: number;
  };
}

export interface Tournament {
  id: string;
  name: string;
  venue: string;
  startsAt: string;
  modality: Modality;
  createdAt: string;
  updatedAt: string;
  activeCategoryId: CategoryId;
  categories: Record<CategoryId, CategoryState>;
}

export interface AppState {
  activeTournamentId: string | null;
  tournaments: Tournament[];
}

export interface EntryPayload {
  playerOne: string;
  playerTwo: string;
  phone: string;
  seed: string;
}

export interface TournamentPayload {
  name: string;
  venue: string;
  startsAt: string;
  modality: Modality;
}

export interface MatchPatch {
  score: string;
  status: MatchStatus;
  winnerId: string | null;
}

export interface StandingRow {
  entryId: string;
  name: string;
  points: number;
  played: number;
  wins: number;
  losses: number;
  setsFor: number;
  setsAgainst: number;
  gamesFor: number;
  gamesAgainst: number;
  woFor: number;
  woAgainst: number;
}

export interface StandingGroup extends Group {
  rows: StandingRow[];
}

export interface Qualifier {
  entryId: string;
  groupId: string;
  groupPosition: number;
  points: number;
  wins: number;
  setDiff: number;
  gameDiff: number;
  rank: number;
}

export interface Playoff {
  size: number;
  rounds: PlayoffRound[];
  createdAt: string;
}

export interface PlayoffRound {
  id: string;
  name: string;
  matches: Match[];
}
