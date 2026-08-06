import { createEmptyState } from "../domain/tournament";
import type { AppState } from "../domain/types";

const STORAGE_KEY = "torneos-damas:v1";

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? migrateState(JSON.parse(raw) as AppState) : createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

function migrateState(state: AppState): AppState {
  return {
    ...state,
    tournaments: state.tournaments.map((tournament) => ({
      ...tournament,
      name: tournament.name === "Apertura Damas San Luis" ? "Torneo" : tournament.name
    }))
  };
}
