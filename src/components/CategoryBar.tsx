import { Monitor, Smartphone } from 'lucide-react';
import {
  APP_CATEGORIES,
  type CategoryFilter,
  type PlatformFilter,
} from '../types/app';

interface CategoryBarProps {
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  selectedPlatform?: PlatformFilter;
  onSelectPlatform?: (platform: PlatformFilter) => void;
  resultCount: number;
}

const PLATFORM_TABS = [
  { id: 'all' as PlatformFilter, label: 'جميع الأنظمة', icon: null },
  { id: 'windows' as PlatformFilter, label: 'ويندوز', icon: Monitor },
  { id: 'android' as PlatformFilter, label: 'أندرويد', icon: Smartphone },
];

export function CategoryBar({
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
  resultCount,
}: CategoryBarProps) {
  const showPlatforms =
    selectedPlatform !== undefined && onSelectPlatform !== undefined;

  const tabClass = (active: boolean) =>
    `inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green ${
      active
        ? 'bg-nazzel-header text-nazzel-header-text border border-transparent'
        : 'bg-nazzel-card text-nazzel-muted border border-nazzel-border hover:bg-nazzel-green-soft hover:text-nazzel-text'
    }`;

  return (
    <div className="space-y-3">
      {showPlatforms && (
        <div
          role="group"
          aria-label="تصفية حسب النظام"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
        >
          {PLATFORM_TABS.map((item) => {
            const active = selectedPlatform === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPlatform(item.id)}
                aria-pressed={active}
                className={tabClass(active)}
              >
                {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                <span>{item.label}</span>
              </button>
            );
          })}
          <span className="shrink-0 whitespace-nowrap pr-2 text-xs font-medium text-nazzel-muted">
            آيفون (قريباً)
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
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
                className={tabClass(active)}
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
    </div>
  );
}
