import { LogOut, Search, User, X } from 'lucide-react';
import type { RouteState } from '../types/app';

interface HeaderProps {
  logoText?: string;
  userEmail?: string | null;
  onSignOut?: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigate: (route: RouteState) => void;
  onSearchSubmit: () => void;
}

export function BrandMark({
  size = 30,
  inverted = true,
}: {
  size?: number;
  inverted?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="32"
        height="32"
        rx="9"
        fill={inverted ? 'var(--nazzel-primary)' : 'var(--nazzel-primary-dark)'}
      />
      <path
        d="M16 9.5V19.5M16 19.5L11.75 15.25M16 19.5L20.25 15.25"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 23H21.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
    </svg>
  );
}

export function Header({
  logoText = 'نزّل',
  userEmail = null,
  onSignOut,
  searchQuery,
  onSearchChange,
  onNavigate,
  onSearchSubmit,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-nazzel-header text-white shadow-[0_2px_16px_rgba(11,59,50,0.2)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:gap-6 sm:px-6 lg:px-8">
        <a
          href="#/"
          onClick={(event) => {
            event.preventDefault();
            onNavigate({ view: 'landing' });
          }}
          aria-label={`${logoText} — الصفحة الرئيسية`}
          className="inline-flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-tight text-white whitespace-nowrap rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-2xl"
        >
          <BrandMark size={32} inverted />
          <span>{logoText}</span>
        </a>

        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearchSubmit();
          }}
          className="relative hidden flex-1 max-w-xl md:block"
        >
          <label htmlFor="nazzel-search-desktop" className="sr-only">
            ابحث عن تطبيق
          </label>
          <Search
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/65"
            aria-hidden="true"
          />
          <input
            id="nazzel-search-desktop"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="دوّر على تطبيق…"
            className="h-11 w-full rounded-[11px] bg-white/[0.11] pr-10 pl-10 text-sm text-white placeholder:text-white/60 transition-colors focus:bg-white/[0.17] focus:outline-2 focus:outline-offset-0 focus:outline-[var(--nazzel-accent)]/60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/70 transition-colors hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </form>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'add-app' })}
            className="hidden h-10 items-center justify-center rounded-[10px] border border-white/25 bg-white/[0.06] px-3 text-xs font-semibold text-white/95 whitespace-nowrap shrink-0 transition-colors hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer sm:inline-flex sm:px-4 sm:text-sm"
          >
            أضف تطبيقك
          </button>

          {userEmail ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate({ view: 'account' })}
                title={userEmail}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-white/20 bg-white/[0.1] px-3 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/[0.18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer sm:px-3.5 sm:text-sm"
              >
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>حسابي</span>
              </button>
              <span
                title={userEmail}
                dir="ltr"
                className="hidden max-w-[170px] truncate rounded-[9px] bg-white/[0.08] px-2.5 py-1.5 text-xs font-medium text-white/90 lg:inline-block"
              >
                {userEmail}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="تسجيل الخروج"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] bg-nazzel-green px-3 text-xs font-semibold text-nazzel-on-primary whitespace-nowrap shrink-0 transition-colors hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer sm:px-4 sm:text-sm"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>خروج</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate({ view: 'login' })}
              className="inline-flex h-10 items-center justify-center rounded-[10px] bg-nazzel-green px-3.5 text-xs font-semibold text-nazzel-on-primary whitespace-nowrap shrink-0 transition-colors hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer sm:h-10 sm:px-5 sm:text-sm"
            >
              دخول
            </button>
          )}
        </div>
      </div>

      <div className="border-t border-white/[0.08] px-4 py-2 md:hidden">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearchSubmit();
          }}
          className="relative"
        >
          <label htmlFor="nazzel-search-mobile" className="sr-only">
            ابحث عن تطبيق
          </label>
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/65"
            aria-hidden="true"
          />
          <input
            id="nazzel-search-mobile"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="دوّر على تطبيق…"
            className="h-9 w-full rounded-[10px] bg-white/[0.12] pr-9 pl-9 text-sm text-white placeholder:text-nazzel-on-primary/65 focus:bg-white/[0.18] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/70 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </form>
      </div>
    </header>
  );
}
