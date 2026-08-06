import type { SVGProps } from "react";

export type IconName =
  | "bracket"
  | "calendar"
  | "chart"
  | "check"
  | "edit"
  | "grid"
  | "menu"
  | "plus"
  | "score"
  | "search"
  | "tennis"
  | "trash"
  | "x"
  | "users";

interface AppIconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
}

const ICON_PATHS: Record<IconName, string[]> = {
  bracket: ["M7 5h6v5H7z", "M13 7.5h4v9h-4", "M7 14h6v5H7z"],
  calendar: ["M7 4v3", "M17 4v3", "M5 8h14", "M6 6h12v14H6z", "M9 12h3", "M9 16h6"],
  chart: ["M5 19h14", "M8 16v-5", "M12 16V7", "M16 16v-8"],
  check: ["m5 12 4 4L19 6"],
  edit: ["M5 19h14", "M7 15.5V17h1.5L17 8.5 15.5 7 7 15.5z", "M14.5 7.5 16.5 9.5"],
  grid: ["M5 5h6v6H5z", "M13 5h6v6h-6z", "M5 13h6v6H5z", "M13 13h6v6h-6z"],
  menu: ["M5 7h14", "M5 12h14", "M5 17h14"],
  plus: ["M12 5v14", "M5 12h14"],
  score: ["M6 6h12v12H6z", "M9 9h6", "M9 12h6", "M9 15h3"],
  search: ["M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z", "m16 16 4 4"],
  tennis: ["M6.5 17.5 17.5 6.5", "M8 19c2.5 0 5.5-1.2 7.8-3.5S19 10.2 19 8", "M5 16c0-3 1.2-5.7 3.5-8S13.8 5 16 5"],
  trash: ["M6 7h12", "M9 7V5h6v2", "M8 10v9", "M12 10v9", "M16 10v9", "M7 7l1 14h8l1-14"],
  x: ["M6 6l12 12", "M18 6 6 18"],
  users: ["M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M3.5 19a5 5 0 0 1 10 0", "M16 11a2.5 2.5 0 1 0 0-5", "M14.5 15.5A4.5 4.5 0 0 1 20.5 19"]
};

export function AppIcon({ name, ...props }: AppIconProps) {
  return (
    <svg aria-hidden="true" className="app-icon" fill="none" viewBox="0 0 24 24" {...props}>
      {ICON_PATHS[name].map((path) => (
        <path d={path} key={path} />
      ))}
    </svg>
  );
}
