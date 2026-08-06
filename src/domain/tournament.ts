import { CATEGORIES } from "./constants";
import { createPlayoffBracket, createRoundRobin, distributeIntoGroups } from "./scheduling";
import { calculateStandings, getQualifiers } from "./standings";
import type {
  AppState,
  CategoryId,
  CategoryState,
  EntryPayload,
  MatchPatch,
  Modality,
  Playoff,
  Tournament,
  TournamentPayload
} from "./types";

export function createEmptyState(): AppState {
  return {
    activeTournamentId: null,
    tournaments: []
  };
}

export function createTournament({ name, venue, startsAt, modality }: TournamentPayload): Tournament {
  const now = new Date().toISOString();
  const categories = CATEGORIES.reduce<Record<CategoryId, CategoryState>>((state, category) => {
    state[category.id] = {
      entries: [],
      groups: [],
      matches: [],
      playoff: null,
          config: {
            groupCount: 2,
            targetGroupSize: 4,
            qualifiersPerGroup: 2
          }
    };

    return state;
  }, {} as Record<CategoryId, CategoryState>);

  return {
    id: createId(),
    name: name || "Nuevo torneo",
    venue: venue || "San Luis",
    startsAt: startsAt || todayInputValue(),
    modality,
    createdAt: now,
    updatedAt: now,
    activeCategoryId: "A",
    categories
  };
}

export function addEntry(tournament: Tournament, categoryId: CategoryId, payload: EntryPayload): Tournament {
  const category = getCategory(tournament, categoryId);
  const entry = {
    id: createId(),
    playerOne: payload.playerOne.trim(),
    playerTwo: tournament.modality === "doubles" ? payload.playerTwo.trim() : "",
    phone: payload.phone.trim(),
    seed: payload.seed ? Number(payload.seed) : null,
    createdAt: new Date().toISOString()
  };

  return updateCategory(tournament, categoryId, {
    ...category,
    entries: [...category.entries, entry],
    groups: [],
    matches: [],
    playoff: null
  });
}

export function updateEntry(
  tournament: Tournament,
  categoryId: CategoryId,
  entryId: string,
  payload: EntryPayload
): Tournament {
  const category = getCategory(tournament, categoryId);

  return updateCategory(tournament, categoryId, {
    ...category,
    entries: category.entries.map((entry) =>
      entry.id === entryId
        ? {
            ...entry,
            playerOne: payload.playerOne.trim(),
            playerTwo: tournament.modality === "doubles" ? payload.playerTwo.trim() : "",
            phone: payload.phone.trim(),
            seed: payload.seed ? Number(payload.seed) : null
          }
        : entry
    ),
    groups: [],
    matches: [],
    playoff: null
  });
}

export function removeEntry(tournament: Tournament, categoryId: CategoryId, entryId: string): Tournament {
  const category = getCategory(tournament, categoryId);
  return updateCategory(tournament, categoryId, {
    ...category,
    entries: category.entries.filter((entry) => entry.id !== entryId),
    groups: [],
    matches: [],
    playoff: null
  });
}

export function updateCategoryConfig(
  tournament: Tournament,
  categoryId: CategoryId,
  configPatch: Partial<CategoryState["config"]>
): Tournament {
  const category = getCategory(tournament, categoryId);
  return updateCategory(tournament, categoryId, {
    ...category,
    config: { ...category.config, ...configPatch }
  });
}

export function setActiveCategory(tournament: Tournament, categoryId: CategoryId): Tournament {
  return {
    ...tournament,
    activeCategoryId: categoryId
  };
}

export function buildGroups(tournament: Tournament, categoryId: CategoryId): Tournament {
  const category = getCategory(tournament, categoryId);
  const groups = distributeIntoGroups(category.entries, category.config.groupCount);

  return updateCategory(tournament, categoryId, {
    ...category,
    groups,
    matches: createGroupMatches(groups),
    playoff: null
  });
}

export function renameGroup(
  tournament: Tournament,
  categoryId: CategoryId,
  groupId: string,
  name: string
): Tournament {
  const category = getCategory(tournament, categoryId);
  const nextName = name.trim() || category.groups.find((group) => group.id === groupId)?.name || "Zona";

  return updateCategory(tournament, categoryId, {
    ...category,
    groups: category.groups.map((group) => (group.id === groupId ? { ...group, name: nextName } : group))
  });
}

export function moveEntryToGroup(
  tournament: Tournament,
  categoryId: CategoryId,
  entryId: string,
  targetGroupId: string
): Tournament {
  const category = getCategory(tournament, categoryId);
  const entryExists = category.entries.some((entry) => entry.id === entryId);
  const targetExists = category.groups.some((group) => group.id === targetGroupId);

  if (!entryExists || !targetExists) return tournament;

  const groups = category.groups.map((group) => {
    const entryIds = group.entryIds.filter((currentEntryId) => currentEntryId !== entryId);
    return group.id === targetGroupId ? { ...group, entryIds: [...entryIds, entryId] } : { ...group, entryIds };
  });

  return updateCategory(tournament, categoryId, {
    ...category,
    groups,
    matches: createGroupMatches(groups),
    playoff: null
  });
}

export function updateGroupMatch(
  tournament: Tournament,
  categoryId: CategoryId,
  matchId: string,
  patch: MatchPatch
): Tournament {
  const category = getCategory(tournament, categoryId);
  return updateCategory(tournament, categoryId, {
    ...category,
    matches: category.matches.map((match) =>
      match.id === matchId ? { ...match, ...normalizeMatchPatch(patch) } : match
    )
  });
}

export function generatePlayoff(tournament: Tournament, categoryId: CategoryId): Tournament {
  const category = getCategory(tournament, categoryId);
  const standings = calculateStandings(category.groups, category.matches, category.entries);
  const qualifiers = getQualifiers(standings, category.config.qualifiersPerGroup);
  const playoff = createPlayoffBracket(qualifiers);

  return updateCategory(tournament, categoryId, {
    ...category,
    playoff
  });
}

export function updatePlayoffMatch(
  tournament: Tournament,
  categoryId: CategoryId,
  matchId: string,
  patch: MatchPatch,
  advanceWinner: (playoff: Playoff, matchId: string, winnerId: string) => Playoff
): Tournament {
  const category = getCategory(tournament, categoryId);
  if (!category.playoff) return tournament;

  const playoff = {
    ...category.playoff,
    rounds: category.playoff.rounds.map((round) => ({
      ...round,
      matches: round.matches.map((match) =>
        match.id === matchId ? { ...match, ...normalizeMatchPatch(patch) } : match
      )
    }))
  };

  const finalPlayoff = patch.winnerId ? advanceWinner(playoff, matchId, patch.winnerId) : playoff;
  return updateCategory(tournament, categoryId, {
    ...category,
    playoff: finalPlayoff
  });
}

export function getActiveTournament(state: AppState): Tournament | null {
  return state.tournaments.find((tournament) => tournament.id === state.activeTournamentId) || null;
}

export function upsertTournament(state: AppState, tournament: Tournament): AppState {
  const exists = state.tournaments.some((item) => item.id === tournament.id);
  const updatedTournament = { ...tournament, updatedAt: new Date().toISOString() };

  return {
    ...state,
    activeTournamentId: updatedTournament.id,
    tournaments: exists
      ? state.tournaments.map((item) => (item.id === updatedTournament.id ? updatedTournament : item))
      : [updatedTournament, ...state.tournaments]
  };
}

export function createDemoTournament(): Tournament {
  let tournament = createTournament({
    name: "Torneo",
    venue: "FSLT",
    startsAt: todayInputValue(),
    modality: "doubles"
  });

  const demoEntries = [
    ["Ana Torres", "Luz Sosa"],
    ["Mica Rios", "Paula Diaz"],
    ["Sofia Arias", "Julia Vera"],
    ["Carla Munoz", "Flor Medina"],
    ["Rocio Luna", "Ine Quiroga"],
    ["Valen Castro", "Nati Gil"],
    ["Cami Peralta", "Male Godoy"],
    ["Jose Alvarez", "Delfi Soria"]
  ];

  demoEntries.forEach(([playerOne, playerTwo], index) => {
    tournament = addEntry(tournament, "B", {
      playerOne,
      playerTwo,
      phone: "",
      seed: index < 2 ? String(index + 1) : ""
    });
  });

  tournament.activeCategoryId = "B";
  return buildGroups(tournament, "B");
}

export function createNewTournament(): Tournament {
  return createTournament({
    name: "Nuevo torneo",
    venue: "San Luis",
    startsAt: todayInputValue(),
    modality: "doubles" as Modality
  });
}

function normalizeMatchPatch(patch: MatchPatch): MatchPatch {
  const status = patch.status === "pending" && patch.winnerId ? "played" : patch.status || "pending";
  const winnerId = status === "pending" ? null : patch.winnerId || null;
  return {
    ...patch,
    status,
    winnerId
  };
}

function updateCategory(tournament: Tournament, categoryId: CategoryId, category: CategoryState): Tournament {
  return {
    ...tournament,
    categories: {
      ...tournament.categories,
      [categoryId]: category
    }
  };
}

function getCategory(tournament: Tournament, categoryId: CategoryId): CategoryState {
  return tournament.categories[categoryId];
}

function createGroupMatches(groups: CategoryState["groups"]) {
  return groups.flatMap((group) =>
    createRoundRobin(group.entryIds).flatMap((round) =>
      round.map((match) => ({
        id: createId(),
        stage: "groups" as const,
        groupId: group.id,
        round: match.round,
        order: match.order,
        aId: match.aId,
        bId: match.bId,
        score: "",
        status: "pending" as const,
        winnerId: null
      }))
    )
  );
}

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
