import type { Entry, Group, Match, Qualifier, StandingGroup, StandingRow } from "./types";

interface ParsedSet {
  aGames: number;
  bGames: number;
}

export function calculateStandings(groups: Group[], matches: Match[], entries: Entry[]): StandingGroup[] {
  const entryById = new Map(entries.map((entry) => [entry.id, entry]));

  return groups.map((group) => {
    const rows: StandingRow[] = group.entryIds.map((entryId) => ({
      entryId,
      name: formatEntryName(entryById.get(entryId)),
      points: 0,
      played: 0,
      wins: 0,
      losses: 0,
      setsFor: 0,
      setsAgainst: 0,
      gamesFor: 0,
      gamesAgainst: 0,
      woFor: 0,
      woAgainst: 0
    }));

    const rowByEntry = new Map(rows.map((row) => [row.entryId, row]));
    const groupMatches = matches.filter((match) => match.groupId === group.id);

    groupMatches.forEach((match) => {
      if (!match.winnerId || match.status === "pending") return;

      const a = rowByEntry.get(match.aId || "");
      const b = rowByEntry.get(match.bId || "");
      if (!a || !b) return;

      a.played += 1;
      b.played += 1;

      const winner = rowByEntry.get(match.winnerId);
      const loser = match.winnerId === match.aId ? b : a;
      if (!winner) return;

      winner.wins += 1;
      loser.losses += 1;
      winner.points += 2;
      loser.points += match.status === "wo" ? 0 : 1;

      if (match.status === "wo") {
        applyAdministrativeScore(winner, loser);
        winner.woFor += 1;
        loser.woAgainst += 1;
        return;
      }

      const parsedScore = parseScore(match.score);
      if (!parsedScore) return;

      parsedScore.forEach(({ aGames, bGames }) => {
        a.gamesFor += aGames;
        a.gamesAgainst += bGames;
        b.gamesFor += bGames;
        b.gamesAgainst += aGames;

        if (aGames > bGames) {
          a.setsFor += 1;
          b.setsAgainst += 1;
        } else if (bGames > aGames) {
          b.setsFor += 1;
          a.setsAgainst += 1;
        }
      });
    });

    rows.sort(compareRows);
    return { ...group, rows };
  });
}

export function getQualifiers(standings: StandingGroup[], qualifiersPerGroup: number): Qualifier[] {
  const qualifiers: Omit<Qualifier, "rank">[] = [];

  standings.forEach((group) => {
    group.rows.slice(0, qualifiersPerGroup).forEach((row, index) => {
      qualifiers.push({
        entryId: row.entryId,
        groupId: group.id,
        groupPosition: index + 1,
        points: row.points,
        wins: row.wins,
        setDiff: row.setsFor - row.setsAgainst,
        gameDiff: row.gamesFor - row.gamesAgainst
      });
    });
  });

  qualifiers.sort((a, b) => {
    if (a.groupPosition !== b.groupPosition) return a.groupPosition - b.groupPosition;
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.setDiff !== a.setDiff) return b.setDiff - a.setDiff;
    if (b.gameDiff !== a.gameDiff) return b.gameDiff - a.gameDiff;
    return a.groupId.localeCompare(b.groupId);
  });

  return qualifiers.map((qualifier, index) => ({ ...qualifier, rank: index + 1 }));
}

export function parseScore(score: string): ParsedSet[] | null {
  if (!score || score.trim().toUpperCase() === "BYE") return null;

  const sets = score
    .trim()
    .split(/\s+/)
    .map((set) => {
      const cleanSet = set.replace(/\([^)]*\)/g, "");
      const [aGames, bGames] = cleanSet.split("-").map((value) => Number(value));
      if (!Number.isFinite(aGames) || !Number.isFinite(bGames)) return null;
      return { aGames, bGames };
    });

  if (sets.some((set) => set === null)) return null;
  return sets as ParsedSet[];
}

function applyAdministrativeScore(winner: StandingRow, loser: StandingRow) {
  winner.setsFor += 2;
  loser.setsAgainst += 2;
  winner.gamesFor += 12;
  loser.gamesAgainst += 12;
}

function compareRows(a: StandingRow, b: StandingRow) {
  const aSetDiff = a.setsFor - a.setsAgainst;
  const bSetDiff = b.setsFor - b.setsAgainst;
  const aGameDiff = a.gamesFor - a.gamesAgainst;
  const bGameDiff = b.gamesFor - b.gamesAgainst;

  if (b.points !== a.points) return b.points - a.points;
  if (b.wins !== a.wins) return b.wins - a.wins;
  if (bSetDiff !== aSetDiff) return bSetDiff - aSetDiff;
  if (bGameDiff !== aGameDiff) return bGameDiff - aGameDiff;
  if (b.gamesFor !== a.gamesFor) return b.gamesFor - a.gamesFor;
  return a.name.localeCompare(b.name);
}

function formatEntryName(entry?: Entry) {
  if (!entry) return "Sin nombre";
  return entry.playerTwo ? `${entry.playerOne} / ${entry.playerTwo}` : entry.playerOne;
}
