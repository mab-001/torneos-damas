import type { CategoryState, StandingGroup } from "../domain/types";

interface StandingsViewProps {
  category: CategoryState;
  standings: StandingGroup[];
  onQualifiersChange: (value: number) => void;
}

export function StandingsView({ category, standings, onQualifiersChange }: StandingsViewProps) {
  const maxQualifiers = Math.max(1, Math.min(4, Math.max(...standings.map((group) => group.rows.length), 1)));
  const completedMatches = category.matches.filter((match) => match.status !== "pending" && match.winnerId).length;
  const pendingMatches = Math.max(0, category.matches.length - completedMatches);

  function handleQualifiersChange(value: number) {
    if (!Number.isFinite(value)) return;
    onQualifiersChange(Math.max(1, Math.min(maxQualifiers, value)));
  }

  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Ranking automatico</span>
          <h2>Tablas</h2>
        </div>
        <label className="inline-field">
          Clasifican por zona
          <input
            max={maxQualifiers}
            min="1"
            type="number"
            value={category.config.qualifiersPerGroup}
            onChange={(event) => handleQualifiersChange(Number(event.currentTarget.value))}
          />
        </label>
      </div>

      {!!standings.length && (
        <>
          <div className="zone-summary">
            <span>{standings.length} zonas</span>
            <span>{category.entries.length} inscriptas</span>
            <span>{completedMatches} resultados cargados</span>
            <span>{pendingMatches} pendientes</span>
          </div>
          <p className="standings-rule">Criterio: puntos, ganados, diferencia de sets, diferencia de games y games a favor.</p>
        </>
      )}

      {!standings.length && <p className="empty">Las tablas aparecen cuando existen zonas.</p>}

      {standings.map((group) => (
        <div className="table-wrap standings-table" key={group.id}>
          <div className="standings-head">
            <h3>{group.name}</h3>
            <span className="badge">{Math.min(category.config.qualifiersPerGroup, group.rows.length)} clasifican</span>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Equipo</th>
                <th>Pts</th>
                <th>J</th>
                <th>G</th>
                <th>P</th>
                <th>Sets</th>
                <th>DS</th>
                <th>Games</th>
                <th>DG</th>
                <th>WO</th>
              </tr>
            </thead>
            <tbody>
              {group.rows.map((row, index) => {
                const isQualified = index < category.config.qualifiersPerGroup;
                const setDiff = row.setsFor - row.setsAgainst;
                const gameDiff = row.gamesFor - row.gamesAgainst;

                return (
                  <tr className={isQualified ? "qualified-row" : undefined} key={row.entryId}>
                    <td>
                      <span className={isQualified ? "rank-badge qualified" : "rank-badge"}>{index + 1}</span>
                    </td>
                    <td>{row.name}</td>
                    <td>{row.points}</td>
                    <td>{row.played}</td>
                    <td>{row.wins}</td>
                    <td>{row.losses}</td>
                    <td>
                      {row.setsFor}-{row.setsAgainst}
                    </td>
                    <td>{formatSigned(setDiff)}</td>
                    <td>
                      {row.gamesFor}-{row.gamesAgainst}
                    </td>
                    <td>{formatSigned(gameDiff)}</td>
                    <td>{row.woFor + row.woAgainst}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </article>
  );
}

function formatSigned(value: number) {
  if (value > 0) return `+${value}`;
  return String(value);
}
