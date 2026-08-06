import { MatchEditor } from "../components/MatchEditor";
import { getQualifiers } from "../domain/standings";
import type { CategoryState, MatchPatch, Qualifier, StandingGroup } from "../domain/types";
import { findEntry, formatEntry } from "../utils/format";

interface PlayoffViewProps {
  category: CategoryState;
  standings: StandingGroup[];
  onGeneratePlayoff: () => void;
  onSaveMatch: (matchId: string, patch: MatchPatch) => void;
}

export function PlayoffView({ category, standings, onGeneratePlayoff, onSaveMatch }: PlayoffViewProps) {
  const qualifiers = getQualifiers(standings, category.config.qualifiersPerGroup);
  const qualifierByEntryId = new Map(qualifiers.map((qualifier) => [qualifier.entryId, qualifier]));
  const groupNameById = new Map(standings.map((group) => [group.id, group.name]));
  const groupMatchCount = category.matches.length;
  const pendingGroupMatches = category.matches.filter((match) => match.status === "pending").length;
  const loadedGroupMatches = Math.max(0, groupMatchCount - pendingGroupMatches);
  const canGenerate = qualifiers.length >= 2;
  const finalMatch = category.playoff?.rounds.at(-1)?.matches[0] ?? null;
  const champion = finalMatch?.winnerId ? findEntry(category, finalMatch.winnerId) : undefined;
  const finalistId = finalMatch?.winnerId === finalMatch?.aId ? finalMatch?.bId : finalMatch?.aId;
  const finalist = finalMatch?.winnerId ? findEntry(category, finalistId || null) : undefined;

  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Etapa final</span>
          <h2>Playoff</h2>
        </div>
        <button disabled={!canGenerate} type="button" onClick={onGeneratePlayoff}>
          {category.playoff ? "Regenerar llave" : "Generar llave"}
        </button>
      </div>

      <div className="zone-summary">
        <span>{qualifiers.length} clasificadas</span>
        <span>{loadedGroupMatches} resultados cargados</span>
        <span>{pendingGroupMatches} pendientes</span>
        {category.playoff && <span>Llave de {category.playoff.size}</span>}
      </div>

      {pendingGroupMatches > 0 && (
        <p className="form-note">
          Todavia hay partidos pendientes en zonas. La llave se puede generar, pero la clasificacion sera provisoria.
        </p>
      )}

      {!canGenerate && (
        <div className="empty-state">Para generar playoff hacen falta al menos 2 clasificadas.</div>
      )}

      {!!qualifiers.length && (
        <section className="qualifier-preview">
          <div className="standings-head">
            <div>
              <span className="eyebrow">Clasificadas actuales</span>
              <h3>Orden de ingreso a la llave</h3>
            </div>
            <span className="badge">{category.config.qualifiersPerGroup} por zona</span>
          </div>

          <div className="qualifier-grid">
            {qualifiers.map((qualifier) => (
              <QualifierCard
                key={`${qualifier.groupId}-${qualifier.entryId}`}
                qualifier={qualifier}
                name={formatEntry(findEntry(category, qualifier.entryId))}
                groupName={groupNameById.get(qualifier.groupId) || "Zona"}
              />
            ))}
          </div>
        </section>
      )}

      {category.playoff && (
        <>
          {champion && (
            <div className="champion-strip">
              <div>
                <span className="eyebrow">Campeona</span>
                <strong>{formatEntry(champion)}</strong>
              </div>
              {finalist && (
                <div>
                  <span className="eyebrow">Finalista</span>
                  <strong>{formatEntry(finalist)}</strong>
                </div>
              )}
            </div>
          )}

          <div className="bracket playoff-board">
            {category.playoff.rounds.map((round) => (
              <div className="bracket-round" key={round.id}>
                <div className="round-heading">
                  <h3>{round.name}</h3>
                  <span className="badge">{round.matches.length} partidos</span>
                </div>
                {round.matches.map((match) => (
                  <div className="playoff-match-card" key={match.id}>
                    <div className="playoff-seeds">
                      <SeedLabel
                        groupNameById={groupNameById}
                        qualifier={match.aId ? qualifierByEntryId.get(match.aId) : undefined}
                      />
                      <SeedLabel
                        groupNameById={groupNameById}
                        qualifier={match.bId ? qualifierByEntryId.get(match.bId) : undefined}
                      />
                    </div>
                    <MatchEditor
                      category={category}
                      match={match}
                      scope="playoff"
                      onSaveMatch={onSaveMatch}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </article>
  );
}

interface QualifierCardProps {
  qualifier: Qualifier;
  name: string;
  groupName: string;
}

function QualifierCard({ qualifier, name, groupName }: QualifierCardProps) {
  return (
    <div className="qualifier-card">
      <span className="rank-badge qualified">{qualifier.rank}</span>
      <div>
        <strong>{name}</strong>
        <span>
          {groupName} - puesto {qualifier.groupPosition} - {qualifier.points} pts
        </span>
      </div>
    </div>
  );
}

function SeedLabel({
  groupNameById,
  qualifier
}: {
  groupNameById: Map<string, string>;
  qualifier?: Qualifier;
}) {
  if (!qualifier) return <span>Por definir</span>;

  return (
    <span>
      Seed {qualifier.rank} - puesto {qualifier.groupPosition} - {groupNameById.get(qualifier.groupId) || "Zona"}
    </span>
  );
}
