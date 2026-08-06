import type { CategoryState, Entry, Match } from "../domain/types";

export function formatEntry(entry?: Entry) {
  if (!entry) return "Libre";
  return entry.playerTwo ? `${entry.playerOne} / ${entry.playerTwo}` : entry.playerOne;
}

export function formatSlot(entry: Entry | undefined, scope: "group" | "playoff", match: Match) {
  if (entry) return formatEntry(entry);
  if (scope === "playoff" && match.round > 1) return "Por definir";
  return "Libre";
}

export function findEntry(category: CategoryState, entryId: string | null) {
  if (!entryId) return undefined;
  return category.entries.find((entry) => entry.id === entryId);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(`${value}T12:00:00`));
}

export function groupBy<TItem, TKey extends string | number>(items: TItem[], getKey: (item: TItem) => TKey) {
  return items.reduce<Record<string, TItem[]>>((groups, item) => {
    const key = String(getKey(item));
    groups[key] = groups[key] || [];
    groups[key].push(item);
    return groups;
  }, {});
}
