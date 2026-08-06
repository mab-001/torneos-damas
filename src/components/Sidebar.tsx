import logoUrl from "../../assets/comision-femenina-fslt.webp";
import type { Tournament } from "../domain/types";
import { NAV_ITEMS, type SectionId } from "../app/navigation";
import { AppIcon } from "./AppIcon";

interface SidebarProps {
  activeSectionId: SectionId;
  activeTournamentId: string;
  tournaments: Tournament[];
  onCreateTournament: () => void;
  onSelectSection: (sectionId: SectionId) => void;
  onSelectTournament: (tournamentId: string) => void;
}

export function Sidebar({
  activeSectionId,
  activeTournamentId,
  tournaments,
  onCreateTournament,
  onSelectSection,
  onSelectTournament
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <img alt="Comision Femenina FSLT" src={logoUrl} />
        <div>
          <strong>Torneos Damas</strong>
          <span>San Luis Tenis</span>
        </div>
      </div>

      <nav aria-label="Secciones del torneo" className="section-nav">
        <span className="eyebrow">Menu</span>
        {NAV_ITEMS.map((item) => (
          <button
            className={`nav-item ${item.id === activeSectionId ? "active" : ""}`}
            key={item.id}
            type="button"
            onClick={() => onSelectSection(item.id)}
          >
            <span className="nav-icon">
              <AppIcon name={item.icon} />
            </span>
            <span className="nav-copy">
              <span>{item.label}</span>
              <small>{item.eyebrow}</small>
            </span>
          </button>
        ))}
      </nav>

      <div className="panel compact">
        <span className="eyebrow">Torneos guardados</span>
        <div className="saved-list">
          {tournaments.map((tournament) => (
            <button
              className={`ghost ${tournament.id === activeTournamentId ? "active" : ""}`}
              key={tournament.id}
              type="button"
              onClick={() => onSelectTournament(tournament.id)}
            >
              {tournament.name}
            </button>
          ))}
        </div>
        <button className="secondary action-with-icon" type="button" onClick={onCreateTournament}>
          <AppIcon name="plus" />
          <span>Nuevo torneo</span>
        </button>
      </div>
    </aside>
  );
}
