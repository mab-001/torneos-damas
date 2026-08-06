import type { Entry, Match, Playoff, Qualifier } from "./types";

interface RoundRobinMatch {
  round: number;
  order: number;
  aId: string;
  bId: string;
}

export function createRoundRobin(participantIds: string[]): RoundRobinMatch[][] {
  const ids: Array<string | null> = [...participantIds];
  if (ids.length < 2) return [];

  if (ids.length % 2 !== 0) {
    ids.push(null);
  }

  const rounds: RoundRobinMatch[][] = [];
  const totalRounds = ids.length - 1;
  const matchesPerRound = ids.length / 2;
  let rotation = [...ids];

  for (let round = 1; round <= totalRounds; round += 1) {
    const matches: RoundRobinMatch[] = [];

    for (let index = 0; index < matchesPerRound; index += 1) {
      const aId = rotation[index];
      const bId = rotation[rotation.length - 1 - index];

      if (aId && bId) {
        matches.push({ round, order: index + 1, aId, bId });
      }
    }

    rounds.push(matches);
    rotation = [rotation[0], rotation[rotation.length - 1], ...rotation.slice(1, -1)];
  }

  return rounds;
}

export function distributeIntoGroups(entries: Entry[], groupCount = 2) {
  if (!entries.length) return [];

  const safeGroupCount = Math.max(1, Math.min(groupCount, entries.length));
  const groups = Array.from({ length: safeGroupCount }, (_, index) => ({
    id: `Z${index + 1}`,
    name: `Zona ${index + 1}`,
    entryIds: [] as string[]
  }));

  const orderedEntries = [...entries].sort((a, b) => {
    if (a.seed && b.seed) return a.seed - b.seed;
    if (a.seed) return -1;
    if (b.seed) return 1;
    return a.createdAt.localeCompare(b.createdAt);
  });

  orderedEntries.forEach((entry, index) => {
    const cycle = Math.floor(index / safeGroupCount);
    const offset = index % safeGroupCount;
    const groupIndex = cycle % 2 === 0 ? offset : safeGroupCount - 1 - offset;
    groups[groupIndex].entryIds.push(entry.id);
  });

  return groups;
}

export function createPlayoffBracket(qualifiers: Qualifier[]): Playoff | null {
  if (qualifiers.length < 2) return null;

  const size = nextPowerOfTwo(qualifiers.length);
  const slots = seedPlayoffSlots(qualifiers, size);
  const roundCount = Math.log2(size);
  const rounds = [];

  for (let roundIndex = 0; roundIndex < roundCount; roundIndex += 1) {
    const matchCount = size / 2 ** (roundIndex + 1);
    rounds.push({
      id: `P${roundIndex + 1}`,
      name: roundIndex === roundCount - 1 ? "Final" : roundName(roundCount, roundIndex),
      matches: Array.from({ length: matchCount }, (_, matchIndex): Match => ({
        id: `P${roundIndex + 1}-M${matchIndex + 1}`,
        round: roundIndex + 1,
        order: matchIndex + 1,
        aId: roundIndex === 0 ? slots[matchIndex * 2] : null,
        bId: roundIndex === 0 ? slots[matchIndex * 2 + 1] : null,
        score: "",
        status: "pending",
        winnerId: null
      }))
    });
  }

  autoAdvanceByes(rounds);
  return { size, rounds, createdAt: new Date().toISOString() };
}

export function advancePlayoffWinner(playoff: Playoff, matchId: string, winnerId: string | null): Playoff {
  const rounds = playoff.rounds.map((round) => ({
    ...round,
    matches: round.matches.map((match) => ({ ...match }))
  }));

  const roundIndex = rounds.findIndex((round) => round.matches.some((match) => match.id === matchId));
  if (roundIndex === -1) return playoff;

  const matchIndex = rounds[roundIndex].matches.findIndex((match) => match.id === matchId);
  const match = rounds[roundIndex].matches[matchIndex];
  match.winnerId = winnerId;
  match.status = winnerId ? (match.status === "pending" ? "played" : match.status) : "pending";

  const nextRound = rounds[roundIndex + 1];
  if (nextRound) {
    const nextMatch = nextRound.matches[Math.floor(matchIndex / 2)];
    const isTopSlot = matchIndex % 2 === 0;

    if (isTopSlot) {
      nextMatch.aId = winnerId;
    } else {
      nextMatch.bId = winnerId;
    }

    nextMatch.winnerId = null;
    nextMatch.status = "pending";
    nextMatch.score = "";
    clearRoundsAfter(rounds, roundIndex + 1);
    autoAdvanceByes(rounds);
  }

  return { ...playoff, rounds };
}

function clearRoundsAfter(rounds: Playoff["rounds"], roundIndex: number) {
  rounds.slice(roundIndex + 1).forEach((round) => {
    round.matches.forEach((match) => {
      match.aId = null;
      match.bId = null;
      match.winnerId = null;
      match.status = "pending";
      match.score = "";
    });
  });
}

function autoAdvanceByes(rounds: Playoff["rounds"]) {
  rounds.forEach((round, roundIndex) => {
    round.matches.forEach((match, matchIndex) => {
      const onlyA = match.aId && !match.bId;
      const onlyB = !match.aId && match.bId;

      if (!onlyA && !onlyB) return;

      const winnerId = onlyA ? match.aId : match.bId;
      match.winnerId = winnerId;
      match.status = "played";
      match.score = "BYE";

      const nextRound = rounds[roundIndex + 1];
      if (!nextRound) return;

      const nextMatch = nextRound.matches[Math.floor(matchIndex / 2)];
      if (matchIndex % 2 === 0) {
        nextMatch.aId = winnerId;
      } else {
        nextMatch.bId = winnerId;
      }
    });
  });
}

function seedPlayoffSlots(qualifiers: Qualifier[], size: number) {
  const ordered = [...qualifiers].sort((a, b) => a.rank - b.rank);
  const slots = Array<string | null>(size).fill(null);
  const order = seedOrder(size);

  ordered.forEach((qualifier) => {
    const slotIndex = order.indexOf(qualifier.rank);
    if (slotIndex === -1) return;
    slots[slotIndex] = qualifier.entryId;
  });

  return slots;
}

function seedOrder(size: number) {
  let seeds = [1, 2];

  while (seeds.length < size) {
    const nextSize = seeds.length * 2;
    seeds = seeds.flatMap((seed) => [seed, nextSize + 1 - seed]);
  }

  return seeds;
}

function nextPowerOfTwo(value: number) {
  return 2 ** Math.ceil(Math.log2(value));
}

function roundName(roundCount: number, roundIndex: number) {
  const remaining = roundCount - roundIndex;
  if (remaining === 2) return "Semifinales";
  if (remaining === 3) return "Cuartos";
  return `Ronda ${roundIndex + 1}`;
}
