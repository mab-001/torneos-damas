import type { FormEvent } from "react";
import { MODALITIES } from "../domain/constants";
import type { Modality, Tournament, TournamentPayload } from "../domain/types";

interface TournamentViewProps {
  tournament: Tournament;
  onSave: (payload: TournamentPayload) => void;
}

export function TournamentView({ tournament, onSave }: TournamentViewProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave({
      name: String(formData.get("name") || "").trim(),
      venue: String(formData.get("venue") || "").trim(),
      startsAt: String(formData.get("startsAt") || ""),
      modality: String(formData.get("modality") || "doubles") as Modality
    });
  }

  return (
    <article className="panel feature-panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Configuracion</span>
          <h2>Torneo</h2>
        </div>
      </div>

      <form className="tournament-form" onSubmit={handleSubmit}>
        <label>
          Nombre del torneo
          <input defaultValue={tournament.name} name="name" />
        </label>
        <label>
          Sede
          <input defaultValue={tournament.venue} name="venue" />
        </label>
        <label>
          Fecha
          <input defaultValue={tournament.startsAt} name="startsAt" type="date" />
        </label>
        <label>
          Modalidad
          <select defaultValue={tournament.modality} name="modality">
            {MODALITIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Guardar torneo</button>
      </form>
    </article>
  );
}
