import { APP_CATEGORIES, type CategoryFilter } from '../types/app';

interface CategoryBarProps {
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  resultCount: number;
}

export function CategoryBar({
  selectedCategory,
  onSelectCategory,
  resultCount,
}: CategoryBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="tablist"
        aria-label="تصنيفات التطبيقات"
        className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
      >
        {APP_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCategory(category)}
              className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-[11px] px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green ${
                active
                  ? 'bg-nazzel-header text-nazzel-header-text shadow-[0_4px_12px_rgba(0,0,0,0.18)] border border-transparent'
                  : 'bg-nazzel-card text-nazzel-muted border border-nazzel-border hover:bg-nazzel-green-soft hover:text-nazzel-text'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <p className="shrink-0 text-sm text-nazzel-muted tabular-nums">
        {resultCount === 1
          ? 'تطبيق واحد'
          : resultCount === 2
            ? 'تطبيقان'
            : `${resultCount} تطبيقات`}
      </p>
    </div>
  );
}
