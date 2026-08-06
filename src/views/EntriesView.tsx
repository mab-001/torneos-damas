import type { FormEvent } from "react";
import type { CategoryMeta, CategoryState, EntryPayload, Modality } from "../domain/types";
import { formatEntry } from "../utils/format";

interface EntriesViewProps {
  category: CategoryState;
  categoryMeta: CategoryMeta;
  modality: Modality;
  onAddEntry: (payload: EntryPayload) => void;
  onRemoveEntry: (entryId: string) => void;
}

export function EntriesView({ category, categoryMeta, modality, onAddEntry, onRemoveEntry }: EntriesViewProps) {
  const isDoubles = modality === "doubles";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const playerOne = String(formData.get("playerOne") || "");
    const playerTwo = String(formData.get("playerTwo") || "");

    if (!playerOne.trim() || (isDoubles && !playerTwo.trim())) return;

    onAddEntry({
      playerOne,
      playerTwo,
      phone: String(formData.get("phone") || ""),
      seed: String(formData.get("seed") || "")
    });
    form.reset();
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
          <input name="playerOne" placeholder="Nombre y apellido" required />
        </label>
        {isDoubles && (
          <label>
            Jugadora 2
            <input name="playerTwo" placeholder="Nombre y apellido" required />
          </label>
        )}
        <div className="form-row">
          <label>
            Telefono
            <input name="phone" placeholder="Opcional" />
          </label>
          <label>
            Seed
            <input min="1" name="seed" placeholder="Opc." type="number" />
          </label>
        </div>
        <button type="submit">Agregar</button>
      </form>

      {!category.entries.length && (
        <p className="empty">Todavia no hay {isDoubles ? "parejas" : "jugadoras"} en esta categoria.</p>
      )}

      {!!category.entries.length && (
        <div className="entry-list">
          {category.entries.map((entry) => (
            <div className="entry-card" key={entry.id}>
              <div>
                <strong>{formatEntry(entry)}</strong>
                <span>
                  {entry.phone || "Sin telefono"}
                  {entry.seed ? ` - Seed ${entry.seed}` : ""}
                </span>
              </div>
              <button
                aria-label={`Quitar ${formatEntry(entry)}`}
                className="icon-button"
                type="button"
                onClick={() => onRemoveEntry(entry.id)}
              >
                x
              </button>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
