import { useMemo, useState } from "react";
import { CategoryTabs } from "../components/CategoryTabs";
import { Sidebar } from "../components/Sidebar";
import { CATEGORIES } from "../domain/constants";
import { advancePlayoffWinner } from "../domain/scheduling";
import { calculateStandings } from "../domain/standings";
import {
  addEntry,
  buildGroups,
  createDemoTournament,
  createNewTournament,
  generatePlayoff,
  getActiveTournament,
  removeEntry,
  setActiveCategory,
  updateCategoryConfig,
  updateGroupMatch,
  updatePlayoffMatch,
  upsertTournament
} from "../domain/tournament";
import type { CategoryId, EntryPayload, MatchPatch, Tournament, TournamentPayload } from "../domain/types";
import { loadState, saveState } from "../storage/localStore";
import { formatDate } from "../utils/format";
import { EntriesView } from "../views/EntriesView";
import { GroupsView } from "../views/GroupsView";
import { MatchesView } from "../views/MatchesView";
import { PlayoffView } from "../views/PlayoffView";
import { StandingsView } from "../views/StandingsView";
import { TournamentView } from "../views/TournamentView";
import { NAV_ITEMS, type SectionId } from "./navigation";

export function App() {
  const [state, setState] = useState(() => {
    const loadedState = loadState();
    if (loadedState.tournaments.length) return loadedState;

    const demo = createDemoTournament();
    const nextState = upsertTournament(loadedState, demo);
    saveState(nextState);
    return nextState;
  });
  const [activeSectionId, setActiveSectionId] = useState<SectionId>("entries");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const tournament = getActiveTournament(state);

  const category = tournament?.categories[tournament.activeCategoryId] ?? null;
  const standings = useMemo(
    () => (category ? calculateStandings(category.groups, category.matches, category.entries) : []),
    [category]
  );

  if (!tournament || !category) {
    return (
      <button type="button" onClick={() => commitTournament(createNewTournament())}>
        Crear torneo
      </button>
    );
  }

  const activeNavItem = NAV_ITEMS.find((item) => item.id === activeSectionId) || NAV_ITEMS[0];

  function commitTournament(nextTournament: Tournament) {
    setState((currentState) => {
      const nextState = upsertTournament(currentState, nextTournament);
      saveState(nextState);
      return nextState;
    });
  }

  function selectSection(sectionId: SectionId) {
    setActiveSectionId(sectionId);
    setIsMenuOpen(false);
  }

  function selectTournament(tournamentId: string) {
    const nextState = { ...state, activeTournamentId: tournamentId };
    setState(nextState);
    saveState(nextState);
    setIsMenuOpen(false);
  }

  function saveTournament(payload: TournamentPayload) {
    commitTournament({ ...tournament, ...payload });
  }

  function selectCategory(categoryId: CategoryId) {
    commitTournament(setActiveCategory(tournament, categoryId));
  }

  function handleAddEntry(payload: EntryPayload) {
    commitTournament(addEntry(tournament, tournament.activeCategoryId, payload));
  }

  function handleRemoveEntry(entryId: string) {
    commitTournament(removeEntry(tournament, tournament.activeCategoryId, entryId));
  }

  function handleBuildGroups() {
    commitTournament(buildGroups(tournament, tournament.activeCategoryId));
  }

  function handleGroupConfigChange(targetGroupSize: number) {
    commitTournament(updateCategoryConfig(tournament, tournament.activeCategoryId, { targetGroupSize }));
  }

  function handleQualifiersChange(qualifiersPerGroup: number) {
    commitTournament(updateCategoryConfig(tournament, tournament.activeCategoryId, { qualifiersPerGroup }));
  }

  function handleGroupMatchSave(matchId: string, patch: MatchPatch) {
    commitTournament(updateGroupMatch(tournament, tournament.activeCategoryId, matchId, patch));
  }

  function handleGeneratePlayoff() {
    commitTournament(generatePlayoff(tournament, tournament.activeCategoryId));
  }

  function handlePlayoffMatchSave(matchId: string, patch: MatchPatch) {
    commitTournament(
      updatePlayoffMatch(tournament, tournament.activeCategoryId, matchId, patch, advancePlayoffWinner)
    );
  }

  return (
    <div className={`app-shell ${isMenuOpen ? "menu-open" : ""}`}>
      <button
        aria-label="Cerrar menu"
        className="menu-backdrop"
        type="button"
        onClick={() => setIsMenuOpen(false)}
      />

      <Sidebar
        activeSectionId={activeSectionId}
        activeTournamentId={tournament.id}
        onCreateTournament={() => commitTournament(createNewTournament())}
        onSelectSection={selectSection}
        onSelectTournament={selectTournament}
        tournaments={state.tournaments}
      />

      <main className="workspace">
        <header className="topbar">
          <button
            aria-label="Abrir menu"
            className="menu-button"
            type="button"
            onClick={() => setIsMenuOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>

          <div>
            <span className="eyebrow">
              {formatDate(tournament.startsAt)} - {tournament.venue}
            </span>
            <h1>{tournament.name}</h1>
            <p className="section-context">
              {activeNavItem.eyebrow} / {activeNavItem.label}
            </p>
          </div>

          <div className="status-strip">
            <span>{tournament.modality === "doubles" ? "Dobles" : "Singles"}</span>
            <span>{category.entries.length} inscriptas</span>
            <span>{category.groups.length} zonas</span>
          </div>
        </header>

        <CategoryTabs activeCategoryId={tournament.activeCategoryId} onSelectCategory={selectCategory} />

        <section className="section-stage">
          {activeSectionId === "tournament" && (
            <TournamentView onSave={saveTournament} tournament={tournament} />
          )}
          {activeSectionId === "entries" && (
            <EntriesView
              category={category}
              categoryMeta={CATEGORIES.find((item) => item.id === tournament.activeCategoryId) || CATEGORIES[0]}
              modality={tournament.modality}
              onAddEntry={handleAddEntry}
              onRemoveEntry={handleRemoveEntry}
            />
          )}
          {activeSectionId === "groups" && (
            <GroupsView
              category={category}
              onBuildGroups={handleBuildGroups}
              onTargetGroupSizeChange={handleGroupConfigChange}
            />
          )}
          {activeSectionId === "matches" && (
            <MatchesView category={category} onSaveMatch={handleGroupMatchSave} />
          )}
          {activeSectionId === "standings" && (
            <StandingsView
              category={category}
              onQualifiersChange={handleQualifiersChange}
              standings={standings}
            />
          )}
          {activeSectionId === "playoff" && (
            <PlayoffView
              category={category}
              onGeneratePlayoff={handleGeneratePlayoff}
              onSaveMatch={handlePlayoffMatchSave}
            />
          )}
        </section>
      </main>
    </div>
  );
}
