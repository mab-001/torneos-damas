import type { CategoryState, StandingGroup } from "../domain/types";

interface StandingsViewProps {
  category: CategoryState;
  standings: StandingGroup[];
  onQualifiersChange: (value: number) => void;
}

export function StandingsView({ category, standings, onQualifiersChange }: StandingsViewProps) {
  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Ranking automatico</span>
          <h2>Tablas</h2>
        </div>
        <label className="inline-field">
          Clasifican
          <input
            max="4"
            min="1"
            type="number"
            value={category.config.qualifiersPerGroup}
            onChange={(event) => onQualifiersChange(Number(event.currentTarget.value))}
          />
        </label>
      </div>

      {!standings.length && <p className="empty">Las tablas aparecen cuando existen zonas.</p>}

      {standings.map((group) => (
        <div className="table-wrap" key={group.id}>
          <h3>{group.name}</h3>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Equipo</th>
                <th>J</th>
                <th>G</th>
                <th>P</th>
                <th>DS</th>
                <th>DG</th>
              </tr>
            </thead>
            <tbody>
              {group.rows.map((row, index) => (
                <tr key={row.entryId}>
                  <td>{index + 1}</td>
                  <td>{row.name}</td>
                  <td>{row.played}</td>
                  <td>{row.wins}</td>
                  <td>{row.losses}</td>
                  <td>{row.setsFor - row.setsAgainst}</td>
                  <td>{row.gamesFor - row.gamesAgainst}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </article>
  );
}
