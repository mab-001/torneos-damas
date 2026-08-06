import { useMemo, useState } from "react";
import { CategoryTabs } from "../components/CategoryTabs";
import { AppIcon } from "../components/AppIcon";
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
  moveEntryToGroup,
  removeEntry,
  renameGroup,
  setActiveCategory,
  updateCategoryConfig,
  updateEntry,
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

  const activeTournament = tournament;
  const activeCategory = category;
  const activeNavItem = NAV_ITEMS.find((item) => item.id === activeSectionId) || NAV_ITEMS[0];
  const isCategorySection = activeSectionId !== "tournament";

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
    commitTournament({ ...activeTournament, ...payload });
  }

  function selectCategory(categoryId: CategoryId) {
    commitTournament(setActiveCategory(activeTournament, categoryId));
  }

  function handleAddEntry(payload: EntryPayload) {
    commitTournament(addEntry(activeTournament, activeTournament.activeCategoryId, payload));
  }

  function handleRemoveEntry(entryId: string) {
    commitTournament(removeEntry(activeTournament, activeTournament.activeCategoryId, entryId));
  }

  function handleUpdateEntry(entryId: string, payload: EntryPayload) {
    commitTournament(updateEntry(activeTournament, activeTournament.activeCategoryId, entryId, payload));
  }

  function handleBuildGroups() {
    commitTournament(buildGroups(activeTournament, activeTournament.activeCategoryId));
  }

  function handleGroupCountChange(groupCount: number) {
    commitTournament(updateCategoryConfig(activeTournament, activeTournament.activeCategoryId, { groupCount }));
  }

  function handleRenameGroup(groupId: string, name: string) {
    commitTournament(renameGroup(activeTournament, activeTournament.activeCategoryId, groupId, name));
  }

  function handleMoveGroupEntry(entryId: string, targetGroupId: string) {
    commitTournament(moveEntryToGroup(activeTournament, activeTournament.activeCategoryId, entryId, targetGroupId));
  }

  function handleQualifiersChange(qualifiersPerGroup: number) {
    commitTournament(updateCategoryConfig(activeTournament, activeTournament.activeCategoryId, { qualifiersPerGroup }));
  }

  function handleGroupMatchSave(matchId: string, patch: MatchPatch) {
    commitTournament(updateGroupMatch(activeTournament, activeTournament.activeCategoryId, matchId, patch));
  }

  function handleGeneratePlayoff() {
    commitTournament(generatePlayoff(activeTournament, activeTournament.activeCategoryId));
  }

  function handlePlayoffMatchSave(matchId: string, patch: MatchPatch) {
    commitTournament(
      updatePlayoffMatch(activeTournament, activeTournament.activeCategoryId, matchId, patch, advancePlayoffWinner)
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
        activeTournamentId={activeTournament.id}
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
            <AppIcon name="menu" />
          </button>

          <div>
            <span className="eyebrow">
              {formatDate(activeTournament.startsAt)} - {activeTournament.venue}
            </span>
            <h1>{activeTournament.name}</h1>
            <p className="section-context">
              {activeNavItem.eyebrow} / {activeNavItem.label}
            </p>
          </div>

          <div className="status-strip">
            <span>{activeTournament.modality === "doubles" ? "Dobles" : "Singles"}</span>
            {isCategorySection ? (
              <>
                <span>{activeCategory.entries.length} inscriptas</span>
                <span>{activeCategory.groups.length} zonas</span>
              </>
            ) : (
              <span>{CATEGORIES.length} categorias</span>
            )}
          </div>
        </header>

        {isCategorySection && (
          <CategoryTabs activeCategoryId={activeTournament.activeCategoryId} onSelectCategory={selectCategory} />
        )}

        <section className="section-stage">
          {activeSectionId === "tournament" && (
            <TournamentView onSave={saveTournament} tournament={activeTournament} />
          )}
          {activeSectionId === "entries" && (
            <EntriesView
              category={activeCategory}
              categoryMeta={CATEGORIES.find((item) => item.id === activeTournament.activeCategoryId) || CATEGORIES[0]}
              modality={activeTournament.modality}
              onAddEntry={handleAddEntry}
              onRemoveEntry={handleRemoveEntry}
              onUpdateEntry={handleUpdateEntry}
            />
          )}
          {activeSectionId === "groups" && (
            <GroupsView
              category={activeCategory}
              onBuildGroups={handleBuildGroups}
              onGroupCountChange={handleGroupCountChange}
              onMoveEntry={handleMoveGroupEntry}
              onRenameGroup={handleRenameGroup}
            />
          )}
          {activeSectionId === "matches" && (
            <MatchesView category={activeCategory} onSaveMatch={handleGroupMatchSave} />
          )}
          {activeSectionId === "standings" && (
            <StandingsView
              category={activeCategory}
              onQualifiersChange={handleQualifiersChange}
              standings={standings}
            />
          )}
          {activeSectionId === "playoff" && (
            <PlayoffView
              category={activeCategory}
              onGeneratePlayoff={handleGeneratePlayoff}
              onSaveMatch={handlePlayoffMatchSave}
              standings={standings}
            />
          )}
        </section>
      </main>
    </div>
  );
}
