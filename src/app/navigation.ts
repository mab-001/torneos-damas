export type SectionId = "tournament" | "entries" | "groups" | "matches" | "standings" | "playoff";

export interface NavItem {
  id: SectionId;
  label: string;
  eyebrow: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "tournament", label: "Torneo", eyebrow: "Datos generales" },
  { id: "entries", label: "Inscriptas", eyebrow: "Carga por categoria" },
  { id: "groups", label: "Zonas", eyebrow: "Armado inicial" },
  { id: "matches", label: "Partidos", eyebrow: "Resultados" },
  { id: "standings", label: "Tablas", eyebrow: "Ranking automatico" },
  { id: "playoff", label: "Playoff", eyebrow: "Etapa final" }
];
