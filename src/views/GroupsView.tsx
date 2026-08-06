import type { CategoryState } from "../domain/types";
import { findEntry, formatEntry } from "../utils/format";

interface GroupsViewProps {
  category: CategoryState;
  onBuildGroups: () => void;
  onTargetGroupSizeChange: (value: number) => void;
}

export function GroupsView({ category, onBuildGroups, onTargetGroupSizeChange }: GroupsViewProps) {
  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Fase inicial</span>
          <h2>Zonas</h2>
        </div>
        <div className="actions">
          <label className="inline-field">
            Zona
            <input
              max="6"
              min="3"
              type="number"
              value={category.config.targetGroupSize}
              onChange={(event) => onTargetGroupSizeChange(Number(event.currentTarget.value))}
            />
          </label>
          <button type="button" onClick={onBuildGroups}>
            Crear zonas
          </button>
        </div>
      </div>

      {!category.groups.length && (
        <div className="empty-state">Carga inscriptas y crea las zonas. La app arma el todos contra todos.</div>
      )}

      {!!category.groups.length && (
        <div className="zones">
          {category.groups.map((group) => (
            <div className="zone-block" key={group.id}>
              <h3>{group.name}</h3>
              <ol>
                {group.entryIds.map((entryId) => (
                  <li key={entryId}>{formatEntry(findEntry(category, entryId))}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
