import { useMemo, useState } from "react";
import { MatchEditor } from "../components/MatchEditor";
import { MATCH_STATUSES } from "../domain/constants";
import type { CategoryState, MatchPatch, MatchStatus } from "../domain/types";
import { groupBy } from "../utils/format";

interface MatchesViewProps {
  category: CategoryState;
  onSaveMatch: (matchId: string, patch: MatchPatch) => void;
}

export function MatchesView({ category, onSaveMatch }: MatchesViewProps) {
  const [selectedGroupId, setSelectedGroupId] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<MatchStatus | "all">("all");
  const filteredGroups = useMemo(
    () =>
      category.groups
        .map((group) => ({
          group,
          matches: category.matches.filter(
            (match) =>
              match.groupId === group.id &&
              (selectedGroupId === "all" || match.groupId === selectedGroupId) &&
              (selectedStatus === "all" || match.status === selectedStatus)
          )
        }))
        .filter(({ matches }) => matches.length),
    [category.groups, category.matches, selectedGroupId, selectedStatus]
  );
  const playedCount = category.matches.filter((match) => match.status !== "pending").length;

  if (!category.groups.length) {
    return (
      <article className="panel feature-panel">
        <div className="section-title">
          <div>
            <span className="eyebrow">Calendario</span>
            <h2>Partidos</h2>
          </div>
        </div>
        <div className="empty-state">Primero crea las zonas para generar los partidos.</div>
      </article>
    );
  }

  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Calendario</span>
          <h2>Partidos</h2>
        </div>
        <div className="match-summary">
          <span>{category.matches.length} partidos</span>
          <span>{playedCount} cargados</span>
          <span>{category.matches.length - playedCount} pendientes</span>
        </div>
      </div>

      <div className="match-filters">
        <label>
          Zona
          <select value={selectedGroupId} onChange={(event) => setSelectedGroupId(event.target.value)}>
            <option value="all">Todas las zonas</option>
            {category.groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Estado
          <select value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value as MatchStatus | "all")}>
            <option value="all">Todos los estados</option>
            {MATCH_STATUSES.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!filteredGroups.length && <div className="empty-state">No hay partidos para esos filtros.</div>}

      <div className="zones">
        {filteredGroups.map(({ group, matches }) => {
          const byRound = groupBy(matches, (match) => match.round);

          return (
            <div className="zone-block" key={group.id}>
              <h3>{group.name}</h3>
              {Object.entries(byRound).sort(([a], [b]) => Number(a) - Number(b)).map(([round, roundMatches]) => (
                <div className="round-list" key={round}>
                  <span className="round-label">Fecha {round}</span>
                  {roundMatches.map((match) => (
                    <MatchEditor
                      category={category}
                      key={match.id}
                      match={match}
                      scope="group"
                      onSaveMatch={onSaveMatch}
                    />
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </article>
  );
}
