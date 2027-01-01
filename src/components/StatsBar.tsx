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
      className="nazzel-card grid grid-cols-2 divide-x divide-x-reverse divide-y divide-nazzel-border overflow-hidden border border-nazzel-green/[0.08] sm:grid-cols-4 sm:divide-y-0"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="group flex items-center justify-center gap-2.5 px-2.5 py-3 text-center transition-colors hover:bg-[var(--nazzel-surface-hover)] sm:px-3"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-nazzel-green-soft text-nazzel-green transition-transform duration-200 group-hover:scale-105">
              <Icon className="h-[15px] w-[15px]" aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-col items-start leading-none">
              <span className="text-[clamp(0.95rem,1.5vw,1.15rem)] font-bold leading-tight text-nazzel-header tabular-nums">
                {item.value}
              </span>
              <span className="mt-1 whitespace-nowrap text-[10px] font-medium text-nazzel-muted sm:text-[11px]">
                {item.label}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
