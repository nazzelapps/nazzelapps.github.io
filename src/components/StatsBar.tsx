import { AppWindow, Download, Eye, Users } from 'lucide-react';
import { useCountUp } from '../hooks/useCountUp';
import type { SiteStats } from '../types/app';
import type { PlatformStats } from '../utils/apps';
import { formatDownloadsCount } from '../utils/apps';

interface StatsBarProps {
  stats: PlatformStats;
  site: SiteStats;
}

export function StatsBar({ stats, site }: StatsBarProps) {
  const appsCount = useCountUp(stats.appsCount, 700);
  const totalVisits = useCountUp(site.visits, 1200);
  const totalDownloads = useCountUp(site.downloads, 1200);
  const developersCount = useCountUp(stats.developersCount, 800);

  const items = [
    {
      label: 'عدد التطبيقات',
      value: formatDownloadsCount(appsCount),
      icon: AppWindow,
    },
    {
      label: 'زيارات الموقع',
      value: formatDownloadsCount(totalVisits),
      icon: Eye,
    },
    {
      label: 'إجمالي التحميلات',
      value: formatDownloadsCount(totalDownloads),
      icon: Download,
    },
    {
      label: 'عدد المطوّرين',
      value: formatDownloadsCount(developersCount),
      icon: Users,
    },
  ];

  return (
    <section
      aria-label="أرقام المنصة"
      className="nazzel-card grid grid-cols-2 overflow-hidden sm:grid-cols-4"
    >
      {items.map((item, index) => {
        const Icon = item.icon;
        const borderClass =
          index === 0
            ? 'border-b border-nazzel-border sm:border-b-0'
            : index === 1
              ? 'border-b border-r border-nazzel-border sm:border-b-0'
              : index === 2
                ? 'sm:border-r sm:border-nazzel-border'
                : 'border-r border-nazzel-border';
        return (
          <div
            key={item.label}
            className={`flex items-center justify-center gap-3 px-4 py-6 ${borderClass}`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-nazzel-green-soft text-nazzel-green">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-col items-start">
              <span className="text-xl font-bold leading-none text-nazzel-text tabular-nums sm:text-2xl">
                {item.value}
              </span>
              <span className="mt-1 whitespace-nowrap text-xs font-medium text-nazzel-muted">
                {item.label}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
