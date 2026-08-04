import { CATEGORIES } from "./constants.js";
import { createPlayoffBracket, createRoundRobin, distributeIntoGroups } from "./scheduling.js";
import { calculateStandings, getQualifiers } from "./standings.js";

export function createEmptyState() {
  return {
    activeTournamentId: null,
    tournaments: []
  };
}

export function createTournament({ name, venue, startsAt, modality }) {
  const now = new Date().toISOString();

  return {
    id: createId(),
    name: name || "Nuevo torneo",
    venue: venue || "San Luis",
    startsAt: startsAt || todayInputValue(),
    modality,
    createdAt: now,
    updatedAt: now,
    activeCategoryId: "A",
    categories: Object.fromEntries(
      CATEGORIES.map((category) => [
        category.id,
        {
          entries: [],
          groups: [],
          matches: [],
          playoff: null,
          config: {
            targetGroupSize: 4,
            qualifiersPerGroup: 2
          }
        }
      ])
    )
  };
}

export function addEntry(tournament, categoryId, payload) {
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
    entries: [...category.entries, entry]
  });
}

export function removeEntry(tournament, categoryId, entryId) {
  const category = getCategory(tournament, categoryId);
  return updateCategory(tournament, categoryId, {
    ...category,
    entries: category.entries.filter((entry) => entry.id !== entryId),
    groups: [],
    matches: [],
    playoff: null
  });
}

export function updateCategoryConfig(tournament, categoryId, configPatch) {
  const category = getCategory(tournament, categoryId);
  return updateCategory(tournament, categoryId, {
    ...category,
    config: { ...category.config, ...configPatch }
  });
}

export function buildGroups(tournament, categoryId) {
  const category = getCategory(tournament, categoryId);
  const groups = distributeIntoGroups(category.entries, category.config.targetGroupSize);
  const matches = groups.flatMap((group) =>
    createRoundRobin(group.entryIds).flatMap((round) =>
      round.map((match) => ({
        id: createId(),
        stage: "groups",
        groupId: group.id,
        round: match.round,
        order: match.order,
        aId: match.aId,
        bId: match.bId,
        score: "",
        status: "pending",
        winnerId: null
      }))
    )
  );

  return updateCategory(tournament, categoryId, {
    ...category,
    groups,
    matches,
    playoff: null
  });
}

export function updateGroupMatch(tournament, categoryId, matchId, patch) {
  const category = getCategory(tournament, categoryId);
  return updateCategory(tournament, categoryId, {
    ...category,
    matches: category.matches.map((match) =>
      match.id === matchId ? { ...match, ...normalizeMatchPatch(patch) } : match
    )
  });
}

export function generatePlayoff(tournament, categoryId) {
  const category = getCategory(tournament, categoryId);
  const standings = calculateStandings(category.groups, category.matches, category.entries);
  const qualifiers = getQualifiers(standings, category.config.qualifiersPerGroup);
  const playoff = createPlayoffBracket(qualifiers);

  return updateCategory(tournament, categoryId, {
    ...category,
    playoff
  });
}

export function updatePlayoffMatch(tournament, categoryId, matchId, patch, advanceWinner) {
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

export function getActiveTournament(state) {
  return state.tournaments.find((tournament) => tournament.id === state.activeTournamentId) || null;
}

export function upsertTournament(state, tournament) {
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

export function createDemoTournament() {
  let tournament = createTournament({
    name: "Apertura Damas San Luis",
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

function normalizeMatchPatch(patch) {
  const status = patch.status === "pending" && patch.winnerId ? "played" : patch.status || "pending";
  const winnerId = status === "pending" ? null : patch.winnerId || null;
  return {
    ...patch,
    status,
    winnerId
  };
}

function updateCategory(tournament, categoryId, category) {
  return {
    ...tournament,
    categories: {
      ...tournament.categories,
      [categoryId]: category
    }
  };
}

function getCategory(tournament, categoryId) {
  return tournament.categories[categoryId];
}

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
