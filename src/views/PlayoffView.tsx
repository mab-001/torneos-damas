import { MatchEditor } from "../components/MatchEditor";
import type { CategoryState, MatchPatch } from "../domain/types";

interface PlayoffViewProps {
  category: CategoryState;
  onGeneratePlayoff: () => void;
  onSaveMatch: (matchId: string, patch: MatchPatch) => void;
}

export function PlayoffView({ category, onGeneratePlayoff, onSaveMatch }: PlayoffViewProps) {
  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Etapa final</span>
          <h2>Playoff</h2>
        </div>
        <button type="button" onClick={onGeneratePlayoff}>
          Generar llave
        </button>
      </div>

      {!category.playoff && (
        <div className="empty-state">Cuando las zonas tengan resultados, genera una llave con las clasificadas.</div>
      )}

      {category.playoff && (
        <div className="bracket">
          {category.playoff.rounds.map((round) => (
            <div className="bracket-round" key={round.id}>
              <h3>{round.name}</h3>
              {round.matches.map((match) => (
                <MatchEditor
                  category={category}
                  key={match.id}
                  match={match}
                  scope="playoff"
                  onSaveMatch={onSaveMatch}
                />
              ))}
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
