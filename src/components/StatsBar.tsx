import { AppWindow, Download, Users } from 'lucide-react';
import { useCountUp } from '../hooks/useCountUp';
import type { PlatformStats } from '../utils/apps';
import { formatDownloadsCount } from '../utils/apps';

interface StatsBarProps {
  stats: PlatformStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  const appsCount = useCountUp(stats.appsCount, 700);
  const totalDownloads = useCountUp(stats.totalDownloads, 1200);
  const developersCount = useCountUp(stats.developersCount, 800);

  const items = [
    {
      label: 'عدد التطبيقات',
      value: formatDownloadsCount(appsCount),
      icon: AppWindow,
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
      className="nazzel-card grid grid-cols-3 divide-x divide-x-reverse divide-nazzel-border overflow-hidden border border-nazzel-green/[0.08]"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="group flex flex-col items-center justify-center px-3 py-5 text-center transition-colors hover:bg-[var(--nazzel-surface-hover)] sm:px-6 sm:py-6"
          >
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-[10px] bg-nazzel-green-soft text-nazzel-green transition-transform duration-200 group-hover:scale-105">
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>
            <span className="text-[clamp(1.3rem,3vw,2.05rem)] font-bold leading-tight text-nazzel-header tabular-nums">
              {item.value}
            </span>
            <span className="mt-0.5 text-xs font-medium text-nazzel-muted sm:text-sm">
              {item.label}
            </span>
          </div>
        );
      })}
    </section>
  );
}
