import type { CategoryMeta, MatchStatus, Modality } from "./types";

export const CATEGORIES: CategoryMeta[] = [
  { id: "A", label: "Damas A", color: "#bf3958" },
  { id: "B", label: "Damas B", color: "#2f6f73" },
  { id: "C", label: "Damas C", color: "#6d5fd3" },
  { id: "PROMOCIONAL", label: "Promocional", color: "#e36b2c" }
];

export const MODALITIES: Array<{ id: Modality; label: string }> = [
  { id: "singles", label: "Singles" },
  { id: "doubles", label: "Dobles" }
];

export const MATCH_STATUSES: Array<{ id: MatchStatus; label: string }> = [
  { id: "pending", label: "Pendiente" },
  { id: "played", label: "Jugado" },
  { id: "wo", label: "WO" },
  { id: "retired", label: "Retiro" }
];
