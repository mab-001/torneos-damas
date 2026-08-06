import type { IconName } from "../components/AppIcon";

export type SectionId = "tournament" | "entries" | "groups" | "matches" | "standings" | "playoff";

export interface NavItem {
  id: SectionId;
  label: string;
  eyebrow: string;
  icon: IconName;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "tournament", label: "Torneo", eyebrow: "Datos generales", icon: "calendar" },
  { id: "entries", label: "Inscriptas", eyebrow: "Carga por categoria", icon: "users" },
  { id: "groups", label: "Zonas", eyebrow: "Armado inicial", icon: "grid" },
  { id: "matches", label: "Partidos", eyebrow: "Resultados", icon: "score" },
  { id: "standings", label: "Tablas", eyebrow: "Ranking automatico", icon: "chart" },
  { id: "playoff", label: "Playoff", eyebrow: "Etapa final", icon: "bracket" }
];
