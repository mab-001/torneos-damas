import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { AppIcon } from "./AppIcon";
import { MATCH_STATUSES } from "../domain/constants";
import type { CategoryState, Match, MatchPatch, MatchStatus } from "../domain/types";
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
  const [score, setScore] = useState(match.score);
  const [status, setStatus] = useState<MatchStatus>(match.status);
  const [winnerId, setWinnerId] = useState(match.winnerId || "");
  const [error, setError] = useState("");

  useEffect(() => {
    setScore(match.score);
    setStatus(match.status);
    setWinnerId(match.winnerId || "");
    setError("");
  }, [match.id, match.score, match.status, match.winnerId]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status !== "pending" && !winnerId) {
      setError("Elegi una ganadora para guardar el partido.");
      return;
    }

    onSaveMatch(match.id, {
      score: status === "pending" ? "" : normalizeScore(score, status),
      status,
      winnerId: status === "pending" ? null : winnerId || null
    });
    setError("");
  }

  function handleStatusChange(nextStatus: MatchStatus) {
    setStatus(nextStatus);
    setError("");

    if (nextStatus === "pending") {
      setScore("");
      setWinnerId("");
    }

    if (nextStatus === "wo" && !score.trim()) {
      setScore("WO");
    }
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
        disabled={!canEdit}
        name="score"
        placeholder={status === "wo" ? "WO" : "6-4 6-3"}
        value={score}
        onChange={(event) => setScore(event.target.value)}
      />

      <select disabled={!canEdit} name="status" value={status} onChange={(event) => handleStatusChange(event.target.value as MatchStatus)}>
        {MATCH_STATUSES.map((status) => (
          <option key={status.id} value={status.id}>
            {status.label}
          </option>
        ))}
      </select>

      <select disabled={!canEdit || status === "pending"} name="winnerId" value={winnerId} onChange={(event) => setWinnerId(event.target.value)}>
        <option value="">Ganadora</option>
        {match.aId && <option value={match.aId}>{aLabel}</option>}
        {match.bId && <option value={match.bId}>{bLabel}</option>}
      </select>

      <div className="match-actions">
        <button className="secondary action-with-icon" disabled={!canEdit} type="submit">
          <AppIcon name="check" />
          <span>Guardar</span>
        </button>
        {error && <span className="field-error">{error}</span>}
      </div>
    </form>
  );
}

function normalizeScore(score: string, status: MatchStatus) {
  const cleanScore = score.trim();
  if (status === "wo") return cleanScore || "WO";
  if (status === "retired") return cleanScore || "Retiro";
  return cleanScore;
}
