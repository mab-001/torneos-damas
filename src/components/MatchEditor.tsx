import type { FormEvent } from "react";
import { MATCH_STATUSES } from "../domain/constants";
import type { CategoryState, Match, MatchPatch } from "../domain/types";
import { findEntry, formatSlot } from "../utils/format";

interface MatchEditorProps {
  category: CategoryState;
  match: Match;
  scope: "group" | "playoff";
  onSaveMatch: (matchId: string, patch: MatchPatch) => void;
}

export function MatchEditor({ category, match, scope, onSaveMatch }: MatchEditorProps) {
  const a = findEntry(category, match.aId);
  const b = findEntry(category, match.bId);
  const aLabel = formatSlot(a, scope, match);
  const bLabel = formatSlot(b, scope, match);
  const canEdit = Boolean(match.aId && match.bId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSaveMatch(match.id, {
      score: String(formData.get("score") || "").trim(),
      status: String(formData.get("status") || "pending") as MatchPatch["status"],
      winnerId: String(formData.get("winnerId") || "") || null
    });
  }

  return (
    <form className="match" onSubmit={handleSubmit}>
      <div className="match-names">
        <span className={match.winnerId === match.aId ? "winner" : ""}>{aLabel}</span>
        <small>vs</small>
        <span className={match.winnerId === match.bId ? "winner" : ""}>{bLabel}</span>
      </div>

      <input
        className="score-input"
        defaultValue={match.score}
        disabled={!canEdit}
        name="score"
        placeholder="6-4 6-3"
      />

      <select defaultValue={match.status} disabled={!canEdit} name="status">
        {MATCH_STATUSES.map((status) => (
          <option key={status.id} value={status.id}>
            {status.label}
          </option>
        ))}
      </select>

      <select defaultValue={match.winnerId || ""} disabled={!canEdit} name="winnerId">
        <option value="">Ganadora</option>
        {match.aId && <option value={match.aId}>{aLabel}</option>}
        {match.bId && <option value={match.bId}>{bLabel}</option>}
      </select>

      <button className="secondary" disabled={!canEdit} type="submit">
        Guardar
      </button>
    </form>
  );
}
