import { AppWindow, Download, Eye, Users } from 'lucide-react';
import { useCountUp } from '../hooks/useCountUp';
import type { SiteStats } from '../types/app';
import type { PlatformStats } from '../utils/apps';
import { formatDownloadsCount } from '../utils/apps';

interface StatsBarProps {
  stats: PlatformStats;
  /** null لما عدّاد الموقع مش مقروء — بنعرض بس الأرقام الحقيقية المتاحة. */
  site: SiteStats | null;
}

export function StatsBar({ stats, site }: StatsBarProps) {
  const appsCount = useCountUp(stats.appsCount, 700);
  const totalVisits = useCountUp(site?.visits ?? 0, 1200);
  const totalDownloads = useCountUp(site?.downloads ?? 0, 1200);
  const developersCount = useCountUp(stats.developersCount, 800);

  const siteVisits = site?.visits ?? 0;
  const siteDownloads = site?.downloads ?? 0;

  // بنعرض بس أرقام حقيقية: عدد التطبيقات والمطوّرين من بيانات عامة مقروءة،
  // وزيارات/تحميلات الموقع لما العدّاد يكون مقروء فعلًا.
  const items = [
    {
      label: 'عدد التطبيقات',
      value: formatDownloadsCount(appsCount),
      icon: AppWindow,
    },
    ...(siteVisits > 0
      ? [
          {
            label: 'زيارات الموقع',
            value: formatDownloadsCount(totalVisits),
            icon: Eye,
          },
        ]
      : []),
    ...(siteDownloads > 0
      ? [
          {
            label: 'إجمالي التحميلات',
            value: formatDownloadsCount(totalDownloads),
            icon: Download,
          },
        ]
      : []),
    {
      label: 'عدد المطوّرين',
      value: formatDownloadsCount(developersCount),
      icon: Users,
    },
  ];

  const isThree = items.length === 3;
  const isTwo = items.length === 2;

  return (
    <section
      aria-label="أرقام المنصة"
      className={`nazzel-card grid overflow-hidden ${
        isTwo
          ? 'grid-cols-1 sm:grid-cols-2'
          : isThree
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-2 sm:grid-cols-4'
      }`}
    >
      {items.map((item, index) => {
        const Icon = item.icon;
        const borderClass = isTwo
          ? index === 0
            ? 'border-b border-nazzel-border sm:border-b-0'
            : 'sm:border-r sm:border-nazzel-border'
          : isThree
          ? index === 0
            ? 'border-b border-nazzel-border sm:border-b-0'
            : index === 1
              ? 'border-b border-nazzel-border sm:border-b-0 sm:border-r'
              : 'sm:border-r sm:border-nazzel-border'
          : index === 0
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
