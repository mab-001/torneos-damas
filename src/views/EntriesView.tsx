import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { AppIcon } from "../components/AppIcon";
import type { CategoryMeta, CategoryState, Entry, EntryPayload, Modality } from "../domain/types";
import { formatEntry } from "../utils/format";

interface EntriesViewProps {
  category: CategoryState;
  categoryMeta: CategoryMeta;
  modality: Modality;
  onAddEntry: (payload: EntryPayload) => void;
  onRemoveEntry: (entryId: string) => void;
  onUpdateEntry: (entryId: string, payload: EntryPayload) => void;
}

const EMPTY_DRAFT: EntryPayload = {
  playerOne: "",
  playerTwo: "",
  phone: "",
  seed: ""
};

export function EntriesView({
  category,
  categoryMeta,
  modality,
  onAddEntry,
  onRemoveEntry,
  onUpdateEntry
}: EntriesViewProps) {
  const isDoubles = modality === "doubles";
  const [draft, setDraft] = useState<EntryPayload>(EMPTY_DRAFT);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [formError, setFormError] = useState("");
  const hasGeneratedDraw = !!category.groups.length || !!category.matches.length || !!category.playoff;
  const filteredEntries = useMemo(
    () =>
      category.entries.filter((entry) =>
        `${formatEntry(entry)} ${entry.phone} ${entry.seed || ""}`.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [category.entries, query]
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      playerOne: draft.playerOne,
      playerTwo: draft.playerTwo,
      phone: draft.phone,
      seed: draft.seed
    };

    if (!payload.playerOne.trim() || (isDoubles && !payload.playerTwo.trim())) return;

    const duplicate = findDuplicateEntry(category.entries, payload, isDoubles, editingEntryId);
    if (duplicate) {
      setFormError(`Ya existe: ${formatEntry(duplicate)}.`);
      return;
    }

    if (editingEntryId) {
      onUpdateEntry(editingEntryId, payload);
    } else {
      onAddEntry(payload);
    }
    resetForm();
  }

  function updateDraft(field: keyof EntryPayload, value: string) {
    setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
    setFormError("");
  }

  function startEditing(entry: Entry) {
    setEditingEntryId(entry.id);
    setDraft({
      playerOne: entry.playerOne,
      playerTwo: entry.playerTwo,
      phone: entry.phone,
      seed: entry.seed ? String(entry.seed) : ""
    });
    setFormError("");
  }

  function resetForm() {
    setDraft(EMPTY_DRAFT);
    setEditingEntryId(null);
    setFormError("");
  }

  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">{categoryMeta.label}</span>
          <h2>Inscriptas</h2>
        </div>
        <span className="badge">{isDoubles ? "Parejas" : "Jugadoras"}</span>
      </div>

      <form className="entry-form" onSubmit={handleSubmit}>
        <label>
          {isDoubles ? "Jugadora 1" : "Jugadora"}
          <input
            name="playerOne"
            placeholder="Nombre y apellido"
            required
            value={draft.playerOne}
            onChange={(event) => updateDraft("playerOne", event.target.value)}
          />
        </label>
        {isDoubles && (
          <label>
            Jugadora 2
            <input
              name="playerTwo"
              placeholder="Nombre y apellido"
              required
              value={draft.playerTwo}
              onChange={(event) => updateDraft("playerTwo", event.target.value)}
            />
          </label>
        )}
        <div className="form-row">
          <label>
            Telefono
            <input
              name="phone"
              placeholder="Opcional"
              value={draft.phone}
              onChange={(event) => updateDraft("phone", event.target.value)}
            />
          </label>
          <label>
            Seed
            <input
              min="1"
              name="seed"
              placeholder="Opc."
              type="number"
              value={draft.seed}
              onChange={(event) => updateDraft("seed", event.target.value)}
            />
          </label>
        </div>
        {!!formError && <p className="form-error">{formError}</p>}
        {hasGeneratedDraw && (
          <p className="form-note">Al modificar inscriptas se reinician zonas, partidos y playoff de esta categoria.</p>
        )}
        <div className="form-actions">
          <button className="action-with-icon" type="submit">
            <AppIcon name={editingEntryId ? "check" : "plus"} />
            <span>{editingEntryId ? "Guardar cambios" : "Agregar"}</span>
          </button>
          {editingEntryId && (
            <button className="secondary" type="button" onClick={resetForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {!category.entries.length && (
        <p className="empty">Todavia no hay {isDoubles ? "parejas" : "jugadoras"} en esta categoria.</p>
      )}

      {!!category.entries.length && (
        <>
          <label className="search-field">
            Buscar inscripta
            <span>
              <AppIcon name="search" />
              <input
                placeholder="Nombre, telefono o seed"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </span>
          </label>

          <div className="entry-list compact-list">
            {filteredEntries.map((entry) => (
            <div className="entry-card" key={entry.id}>
              <div>
                <strong>{formatEntry(entry)}</strong>
                <span>
                  {entry.phone || "Sin telefono"}
                  {entry.seed ? ` - Seed ${entry.seed}` : ""}
                </span>
              </div>
              <div className="entry-actions">
                <button
                  aria-label={`Editar ${formatEntry(entry)}`}
                  className="icon-button"
                  title="Editar"
                  type="button"
                  onClick={() => startEditing(entry)}
                >
                  <AppIcon name="edit" />
                </button>
                <button
                  aria-label={`Quitar ${formatEntry(entry)}`}
                  className="icon-button danger"
                  title="Quitar"
                  type="button"
                  onClick={() => onRemoveEntry(entry.id)}
                >
                  <AppIcon name="trash" />
                </button>
              </div>
            </div>
            ))}
          </div>
          {!filteredEntries.length && <p className="empty">No hay resultados para esa busqueda.</p>}
        </>
      )}
    </article>
  );
}

function findDuplicateEntry(
  entries: Entry[],
  payload: EntryPayload,
  isDoubles: boolean,
  editingEntryId: string | null
): Entry | null {
  const candidateKey = entryKey(payload.playerOne, isDoubles ? payload.playerTwo : "");
  return (
    entries.find((entry) => entry.id !== editingEntryId && entryKey(entry.playerOne, entry.playerTwo) === candidateKey) ||
    null
  );
}

function entryKey(playerOne: string, playerTwo: string) {
  return [normalizeName(playerOne), normalizeName(playerTwo)].filter(Boolean).sort().join("|");
}

function normalizeName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}
