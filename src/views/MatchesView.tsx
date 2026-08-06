import { MatchEditor } from "../components/MatchEditor";
import type { CategoryState, MatchPatch } from "../domain/types";
import { groupBy } from "../utils/format";

interface MatchesViewProps {
  category: CategoryState;
  onSaveMatch: (matchId: string, patch: MatchPatch) => void;
}

export function MatchesView({ category, onSaveMatch }: MatchesViewProps) {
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
      </div>

      <div className="zones">
        {category.groups.map((group) => {
          const matches = category.matches.filter((match) => match.groupId === group.id);
          const byRound = groupBy(matches, (match) => match.round);

          return (
            <div className="zone-block" key={group.id}>
              <h3>{group.name}</h3>
              {Object.entries(byRound).map(([round, roundMatches]) => (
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
