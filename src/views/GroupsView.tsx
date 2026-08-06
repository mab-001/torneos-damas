import type { CategoryState } from "../domain/types";
import { findEntry, formatEntry } from "../utils/format";

interface GroupsViewProps {
  category: CategoryState;
  onBuildGroups: () => void;
  onGroupCountChange: (value: number) => void;
  onMoveEntry: (entryId: string, targetGroupId: string) => void;
  onRenameGroup: (groupId: string, name: string) => void;
}

export function GroupsView({
  category,
  onBuildGroups,
  onGroupCountChange,
  onMoveEntry,
  onRenameGroup
}: GroupsViewProps) {
  const hasDraw = !!category.groups.length;
  const hasPlayedMatches = category.matches.some((match) => match.status !== "pending" || match.score || match.winnerId);
  const unassignedEntries = category.entries.filter(
    (entry) => !category.groups.some((group) => group.entryIds.includes(entry.id))
  );
  const maxGroupCount = Math.max(1, category.entries.length);
  const groupCount = Math.min(category.config.groupCount || 2, maxGroupCount);

  function handleBuildGroups() {
    if (
      (hasDraw || hasPlayedMatches) &&
      !window.confirm("Crear zonas de nuevo reinicia zonas, partidos y playoff de esta categoria. Continuar?")
    ) {
      return;
    }

    onBuildGroups();
  }

  function handleMoveEntry(entryId: string, targetGroupId: string) {
    if (
      hasPlayedMatches &&
      !window.confirm("Mover una inscripta reinicia partidos y playoff de esta categoria. Continuar?")
    ) {
      return;
    }

    onMoveEntry(entryId, targetGroupId);
  }

  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Fase inicial</span>
          <h2>Zonas</h2>
        </div>
        <div className="actions">
          <label className="inline-field">
            Cantidad de zonas
            <input
              max={maxGroupCount}
              min="1"
              type="number"
              value={groupCount}
              onChange={(event) => onGroupCountChange(Number(event.currentTarget.value))}
            />
          </label>
          <button disabled={!category.entries.length} type="button" onClick={handleBuildGroups}>
            {hasDraw ? "Regenerar zonas" : "Crear zonas"}
          </button>
        </div>
      </div>

      {!category.groups.length && (
        <div className="empty-state">
          Carga inscriptas y crea las zonas. La app arma el todos contra todos automaticamente.
        </div>
      )}

      {!!category.groups.length && (
        <>
          <div className="zone-summary">
            <span>{category.groups.length} zonas</span>
            <span>{category.entries.length} inscriptas</span>
            <span>{category.matches.length} partidos</span>
          </div>

          {hasPlayedMatches && (
            <p className="form-note">Mover inscriptas entre zonas reinicia partidos cargados y playoff.</p>
          )}

          <div className="zones">
          {category.groups.map((group) => (
            <div className="zone-block" key={group.id}>
              <div className="zone-heading">
                <label>
                  Nombre de zona
                  <input value={group.name} onChange={(event) => onRenameGroup(group.id, event.target.value)} />
                </label>
                <span className="badge">{group.entryIds.length} inscriptas</span>
              </div>

              <div className="zone-entry-list">
                {group.entryIds.map((entryId) => (
                  <div className="zone-entry" key={entryId}>
                    <strong>{formatEntry(findEntry(category, entryId))}</strong>
                    <label>
                      Mover a
                      <select value={group.id} onChange={(event) => handleMoveEntry(entryId, event.target.value)}>
                        {category.groups.map((targetGroup) => (
                          <option key={targetGroup.id} value={targetGroup.id}>
                            {targetGroup.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ))}
          </div>

          {!!unassignedEntries.length && (
            <div className="zone-block">
              <div className="zone-heading">
                <h3>Sin zona</h3>
                <span className="badge">{unassignedEntries.length} inscriptas</span>
              </div>
              <div className="zone-entry-list">
                {unassignedEntries.map((entry) => (
                  <div className="zone-entry" key={entry.id}>
                    <strong>{formatEntry(entry)}</strong>
                    <label>
                      Mover a
                      <select defaultValue="" onChange={(event) => handleMoveEntry(entry.id, event.target.value)}>
                        <option disabled value="">
                          Elegir zona
                        </option>
                        {category.groups.map((targetGroup) => (
                          <option key={targetGroup.id} value={targetGroup.id}>
                            {targetGroup.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </article>
  );
}
