import { ArrowLeft, Moon, Sparkles, X } from 'lucide-react';
import type { RouteState } from '../types/app';
import { parseRoute } from '../utils/apps';
import { isInternalBannerLink, type ThemeSettings } from '../utils/theme';

interface SeasonBannerProps {
  theme: ThemeSettings;
  onDismiss: () => void;
  onNavigate: (route: RouteState) => void;
}

export function SeasonBanner({
  theme,
  onDismiss,
  onNavigate,
}: SeasonBannerProps) {
  if (!theme.bannerActive || !theme.bannerText) {
    return null;
  }

  const Icon = theme.season === 'ramadan' ? Moon : Sparkles;
  const hasLink = Boolean(theme.bannerLink);
  const isInternal = hasLink && isInternalBannerLink(theme.bannerLink);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isInternal) {
      return;
    }
    event.preventDefault();
    onNavigate(parseRoute(theme.bannerLink, ''));
  };

  return (
    <div
      role="region"
      aria-label="إعلان الموسم"
      data-testid="season-banner"
      className="relative z-40 w-full border-b border-[var(--nazzel-border-strong)] bg-[var(--nazzel-primary)] text-[var(--nazzel-on-primary)]"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-xs font-semibold sm:px-6 sm:text-sm lg:px-8">
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
          <Icon
            className="h-4 w-4 shrink-0 text-[var(--nazzel-accent)]"
            aria-hidden="true"
          />
          {hasLink ? (
            <a
              href={theme.bannerLink}
              onClick={handleLinkClick}
              target={isInternal ? undefined : '_blank'}
              rel={isInternal ? undefined : 'noopener noreferrer'}
              className="group inline-flex min-w-0 items-center gap-1.5 underline-offset-4 hover:underline"
            >
              <span className="truncate sm:whitespace-normal">{theme.bannerText}</span>
              <ArrowLeft
                className="h-3.5 w-3.5 shrink-0 text-[var(--nazzel-accent)] transition-transform group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          ) : (
            <span className="truncate sm:whitespace-normal">{theme.bannerText}</span>
          )}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="إغلاق إعلان الموسم"
          className="shrink-0 rounded-md p-1 text-[var(--nazzel-on-primary)]/75 transition-colors hover:bg-[var(--nazzel-on-primary)]/10 hover:text-[var(--nazzel-on-primary)] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
