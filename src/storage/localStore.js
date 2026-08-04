import { createEmptyState } from "../domain/tournament.js";

const STORAGE_KEY = "torneos-damas:v1";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? migrateState(JSON.parse(raw)) : createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

function migrateState(state) {
  return {
    ...state,
    tournaments: state.tournaments.map((tournament) => ({
      ...tournament,
      name: tournament.name === "Apertura Damas San Luis" ? "Torneo" : tournament.name
    }))
  };
}
