import type { CSSProperties } from "react";
import { CATEGORIES } from "../domain/constants";
import type { CategoryId } from "../domain/types";

interface CategoryTabsProps {
  activeCategoryId: CategoryId;
  onSelectCategory: (categoryId: CategoryId) => void;
}

export function CategoryTabs({ activeCategoryId, onSelectCategory }: CategoryTabsProps) {
  return (
    <nav aria-label="Categorias" className="category-tabs">
      {CATEGORIES.map((category) => (
        <button
          className={category.id === activeCategoryId ? "active" : ""}
          key={category.id}
          style={{ "--category-color": category.color } as CSSProperties}
          type="button"
          onClick={() => onSelectCategory(category.id)}
        >
          {category.label}
        </button>
      ))}
    </nav>
  );
}
