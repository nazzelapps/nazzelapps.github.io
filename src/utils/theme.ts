export type ThemeSeason = 'default' | 'ramadan' | 'eid_fitr' | 'eid_adha' | 'newyear';

export const ALLOWED_SEASONS: readonly ThemeSeason[] = [
  'default',
  'ramadan',
  'eid_fitr',
  'eid_adha',
  'newyear',
] as const;

// مفاتيح بديلة نقبلها لو اتكتبت بالإيد في Firebase Console، عشان مايحصلش لبس
const SEASON_ALIASES: Record<string, ThemeSeason> = {
  none: 'default',
  no_season: 'default',
  off: 'default',
  new_year: 'newyear',
  newyearseve: 'newyear',
  eid_alfitr: 'eid_fitr',
  eidalfitr: 'eid_fitr',
  fitr: 'eid_fitr',
  eid_aladha: 'eid_adha',
  eidadha: 'eid_adha',
  adha: 'eid_adha',
};

export const MIN_SEASON_YEAR = 2000;
export const MAX_SEASON_YEAR = 2100;

// آخر موسم معروف على الجهاز، عشان الصفحة تفتح على الثيم الصح من غير وميض
export const SEASON_STORAGE_KEY = 'nazzel:season';

export interface ThemeSettings {
  season: ThemeSeason;
  seasonYear: number | null;
  primaryColor: string;
  accentColor: string;
  bannerText: string;
  bannerLink: string;
  bannerActive: boolean;
  logoText: string;
}

export interface SeasonalPalette {
  header: string;
  headerText: string;
  bg: string;
  card: string;
  primary: string;
  primaryHover: string;
  primaryDark: string;
  primarySoft: string;
  onPrimary: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentSoft: string;
  // خلفية خفيفة عند المرور بالماوس فوق عناصر داخل الكارت
  surfaceHover: string;
  // خلفية أغمق شوية للأجزاء الداخلية (فقاعات الشات، شرائح الأيقونات)
  surfaceSunken: string;
  // لون الكتابة فوق الخلفية الداخلية
  inkSunken: string;
  // حدود أوضح من الحدود العادية
  borderStrong: string;
  // لون التحذير/الخطأ
  danger: string;
  // تدرّج البانر الكبير
  heroFrom: string;
  heroVia: string;
  heroTo: string;
  heroText: string;
}

export const SEASON_PALETTES: Record<ThemeSeason, SeasonalPalette> = {
  // الأخضر الحالي — الوضع الافتراضي زي ما هو بالظبط
  default: {
    header: '#0B3B32',
    headerText: '#FFFFFF',
    bg: '#F4F6F5',
    card: '#FFFFFF',
    primary: '#0E7C66',
    primaryHover: '#0B6654',
    primaryDark: '#0B3B32',
    primarySoft: '#E8F3F0',
    onPrimary: '#FFFFFF',
    text: '#13221E',
    muted: '#52635E',
    border: 'rgba(19, 34, 30, 0.12)',
    accent: '#E6B85C',
    accentSoft: '#FDF5E3',
    surfaceHover: '#F7FAF9',
    surfaceSunken: '#E7EEF3',
    inkSunken: '#334E68',
    borderStrong: '#B8C7D3',
    danger: '#9A3412',
    heroFrom: '#0C6B58',
    heroVia: '#0B5546',
    heroTo: '#0B3B32',
    heroText: '#FFFFFF',
  },
  // كحلي غامق + ذهبي + خلفية بنقشة فانوس خفيفة
  ramadan: {
    header: '#081224',
    headerText: '#F8F5EC',
    bg: '#0D1B33',
    card: '#142645',
    primary: '#D4AF37',
    primaryHover: '#BA9627',
    primaryDark: '#081224',
    primarySoft: 'rgba(212, 175, 55, 0.15)',
    onPrimary: '#0B1528',
    text: '#F5F1E6',
    muted: '#B7C2D6',
    border: 'rgba(212, 175, 55, 0.25)',
    accent: '#F0C95A',
    accentSoft: 'rgba(240, 201, 90, 0.14)',
    surfaceHover: 'rgba(255, 255, 255, 0.05)',
    surfaceSunken: 'rgba(255, 255, 255, 0.07)',
    inkSunken: '#CBD6E6',
    borderStrong: 'rgba(212, 175, 55, 0.38)',
    danger: '#F0A28C',
    heroFrom: '#16284C',
    heroVia: '#101E3A',
    heroTo: '#081224',
    heroText: '#F8F5EC',
  },
  // أخضر فاتح + ذهبي
  eid_fitr: {
    header: '#1A6950',
    headerText: '#FFFFFF',
    bg: '#EEF9F3',
    card: '#FFFFFF',
    primary: '#228B62',
    primaryHover: '#1A704E',
    primaryDark: '#1A6950',
    primarySoft: '#DBF2E7',
    onPrimary: '#FFFFFF',
    text: '#123326',
    muted: '#486A5C',
    border: 'rgba(34, 139, 98, 0.18)',
    accent: '#E6B83E',
    accentSoft: '#FDF6DE',
    surfaceHover: '#F5FBF8',
    surfaceSunken: '#DBF2E7',
    inkSunken: '#2A5A49',
    borderStrong: '#A7D8C2',
    danger: '#9A3412',
    heroFrom: '#1A6950',
    heroVia: '#165843',
    heroTo: '#114434',
    heroText: '#FFFFFF',
  },
  // أزرق مخضر + أبيض وذهبي
  eid_adha: {
    header: '#0D4E5A',
    headerText: '#FFFFFF',
    bg: '#F2F9FA',
    card: '#FFFFFF',
    primary: '#127482',
    primaryHover: '#0E5C68',
    primaryDark: '#0D4E5A',
    primarySoft: '#DFF1F4',
    onPrimary: '#FFFFFF',
    text: '#102E35',
    muted: '#4B6870',
    border: 'rgba(18, 116, 130, 0.18)',
    accent: '#E0B04B',
    accentSoft: '#FCF4E0',
    surfaceHover: '#F6FCFD',
    surfaceSunken: '#DFF1F4',
    inkSunken: '#275560',
    borderStrong: '#A6D2DA',
    danger: '#9A3412',
    heroFrom: '#0F6270',
    heroVia: '#0D4E5A',
    heroTo: '#0A3E48',
    heroText: '#FFFFFF',
  },
  // أسود وكحلي + فضي وذهبي
  newyear: {
    header: '#070A14',
    headerText: '#F8FAFC',
    bg: '#0C1324',
    card: '#151F36',
    primary: '#E6C25A',
    primaryHover: '#CCA640',
    primaryDark: '#070A14',
    primarySoft: 'rgba(203, 213, 225, 0.12)',
    onPrimary: '#0B1120',
    text: '#F1F5F9',
    muted: '#B4C0D3',
    border: 'rgba(203, 213, 225, 0.24)',
    accent: '#CBD5E1',
    accentSoft: 'rgba(203, 213, 225, 0.14)',
    surfaceHover: 'rgba(255, 255, 255, 0.05)',
    surfaceSunken: 'rgba(255, 255, 255, 0.08)',
    inkSunken: '#C6D2E4',
    borderStrong: 'rgba(203, 213, 225, 0.38)',
    danger: '#F0A28C',
    heroFrom: '#1B2748',
    heroVia: '#111A30',
    heroTo: '#070A14',
    heroText: '#F8FAFC',
  },
};

export const DEFAULT_THEME: ThemeSettings = {
  season: 'default',
  seasonYear: null,
  primaryColor: SEASON_PALETTES.default.primary,
  accentColor: SEASON_PALETTES.default.accent,
  bannerText: '',
  bannerLink: '',
  bannerActive: false,
  logoText: 'نزّل',
};

export const SEASON_COLOR_PRESETS: Record<
  ThemeSeason,
  { primaryColor: string; accentColor: string }
> = {
  default: {
    primaryColor: SEASON_PALETTES.default.primary,
    accentColor: SEASON_PALETTES.default.accent,
  },
  ramadan: {
    primaryColor: SEASON_PALETTES.ramadan.primary,
    accentColor: SEASON_PALETTES.ramadan.accent,
  },
  eid_fitr: {
    primaryColor: SEASON_PALETTES.eid_fitr.primary,
    accentColor: SEASON_PALETTES.eid_fitr.accent,
  },
  eid_adha: {
    primaryColor: SEASON_PALETTES.eid_adha.primary,
    accentColor: SEASON_PALETTES.eid_adha.accent,
  },
  newyear: {
    primaryColor: SEASON_PALETTES.newyear.primary,
    accentColor: SEASON_PALETTES.newyear.accent,
  },
};

const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_PATTERN.test(value.trim());
}

export function normalizeHex(hex: string): string {
  const clean = hex.trim().toUpperCase();
  if (clean.length === 4) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return clean;
}

function hexToRgb(hex: string): [number, number, number] {
  const full = normalizeHex(hex);
  const num = parseInt(full.slice(1), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((channel) => channel.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const w = Math.max(0, Math.min(1, weightB));
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(
    r1 + (r2 - r1) * w,
    g1 + (g2 - g1) * w,
    b1 + (b2 - b1) * w,
  );
}

export function sanitizeBannerLink(value: unknown): string {
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) {
    return '';
  }
  if (trimmed === '/' || /^\/[^/]/.test(trimmed)) {
    return trimmed;
  }
  if (/^https?:\/\/[a-zA-Z0-9]/.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      return '';
    }
  }
  return '';
}

export function isInternalBannerLink(link: string): boolean {
  return link === '/' || /^\/[^/]/.test(link);
}

// أي قيمة غريبة أو ناقصة بترجع للوضع الافتراضي، عشان الصفحة ماتقعش أبداً
export function normalizeSeason(value: unknown): ThemeSeason {
  if (typeof value !== 'string') {
    return 'default';
  }
  const clean = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if ((ALLOWED_SEASONS as readonly string[]).includes(clean)) {
    return clean as ThemeSeason;
  }
  return SEASON_ALIASES[clean] ?? 'default';
}

export function normalizeSeasonYear(value: unknown): number | null {
  const raw =
    typeof value === 'string' && value.trim() !== '' ? Number(value.trim()) : value;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return null;
  }
  const year = Math.trunc(raw);
  if (year < MIN_SEASON_YEAR || year > MAX_SEASON_YEAR) {
    return null;
  }
  return year;
}

export function sanitizeThemeDoc(raw: unknown): ThemeSettings {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_THEME;
  }
  const record = raw as Record<string, unknown>;

  const season = normalizeSeason(record.season);
  const seasonYear = normalizeSeasonYear(record.seasonYear);

  const preset = SEASON_COLOR_PRESETS[season];

  const primaryColor = isValidHexColor(record.primaryColor)
    ? normalizeHex(record.primaryColor)
    : preset.primaryColor;

  const accentColor = isValidHexColor(record.accentColor)
    ? normalizeHex(record.accentColor)
    : preset.accentColor;

  const bannerText =
    typeof record.bannerText === 'string'
      ? record.bannerText.trim().slice(0, 240)
      : '';

  const bannerLink = sanitizeBannerLink(record.bannerLink);

  const bannerActive = record.bannerActive === true && bannerText.length > 0;

  const logoText =
    typeof record.logoText === 'string' && record.logoText.trim().length > 0
      ? record.logoText.trim().slice(0, 60)
      : DEFAULT_THEME.logoText;

  return {
    season,
    seasonYear,
    primaryColor,
    accentColor,
    bannerText,
    bannerLink,
    bannerActive,
    logoText,
  };
}

export interface ThemeCssVariables {
  '--nazzel-header': string;
  '--nazzel-header-text': string;
  '--nazzel-bg': string;
  '--nazzel-card': string;
  '--nazzel-primary': string;
  '--nazzel-primary-hover': string;
  '--nazzel-primary-dark': string;
  '--nazzel-primary-soft': string;
  '--nazzel-on-primary': string;
  '--nazzel-text': string;
  '--nazzel-muted': string;
  '--nazzel-border': string;
  '--nazzel-accent': string;
  '--nazzel-accent-soft': string;
  '--nazzel-surface-hover': string;
  '--nazzel-surface-sunken': string;
  '--nazzel-ink-sunken': string;
  '--nazzel-border-strong': string;
  '--nazzel-danger': string;
  '--nazzel-hero-from': string;
  '--nazzel-hero-via': string;
  '--nazzel-hero-to': string;
  '--nazzel-hero-text': string;
}

export function computeThemeCssVars(theme: ThemeSettings): ThemeCssVariables {
  const safeSeason = normalizeSeason(theme.season);
  const palette = SEASON_PALETTES[safeSeason];

  return {
    '--nazzel-header': palette.header,
    '--nazzel-header-text': palette.headerText,
    '--nazzel-bg': palette.bg,
    '--nazzel-card': palette.card,
    '--nazzel-primary': palette.primary,
    '--nazzel-primary-hover': palette.primaryHover,
    '--nazzel-primary-dark': palette.primaryDark,
    '--nazzel-primary-soft': palette.primarySoft,
    '--nazzel-on-primary': palette.onPrimary,
    '--nazzel-text': palette.text,
    '--nazzel-muted': palette.muted,
    '--nazzel-border': palette.border,
    '--nazzel-accent': palette.accent,
    '--nazzel-accent-soft': palette.accentSoft,
    '--nazzel-surface-hover': palette.surfaceHover,
    '--nazzel-surface-sunken': palette.surfaceSunken,
    '--nazzel-ink-sunken': palette.inkSunken,
    '--nazzel-border-strong': palette.borderStrong,
    '--nazzel-danger': palette.danger,
    '--nazzel-hero-from': palette.heroFrom,
    '--nazzel-hero-via': palette.heroVia,
    '--nazzel-hero-to': palette.heroTo,
    '--nazzel-hero-text': palette.heroText,
  };
}

export function applyThemeToDocument(theme: ThemeSettings): void {
  if (typeof document === 'undefined' || !document.documentElement) {
    return;
  }
  const safeSeason = normalizeSeason(theme.season);
  const root = document.documentElement;
  root.setAttribute('data-season', safeSeason);

  // السنة بتتحفظ كـ attribute كمان، عشان زينة رأس السنة (المرحلة التانية) تلاقيها في CSS
  const seasonYear =
    safeSeason === 'newyear' ? normalizeSeasonYear(theme.seasonYear) : null;
  if (seasonYear === null) {
    root.removeAttribute('data-season-year');
  } else {
    root.setAttribute('data-season-year', String(seasonYear));
  }

  const vars = computeThemeCssVars({ ...theme, season: safeSeason });
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
}

export function readCachedSeason(): ThemeSeason {
  if (typeof window === 'undefined') {
    return 'default';
  }
  try {
    return normalizeSeason(window.localStorage.getItem(SEASON_STORAGE_KEY));
  } catch {
    return 'default';
  }
}

export function cacheSeason(season: ThemeSeason): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(SEASON_STORAGE_KEY, normalizeSeason(season));
  } catch {
    // التخزين المحلي مقفول (وضع التصفح الخاص مثلاً) — بنكمل عادي من غير كاش
  }
}

// الثيم اللي بنرسم بيه أول لحظة، قبل ما إعدادات Firestore توصل
export function getInitialTheme(): ThemeSettings {
  const season = readCachedSeason();
  return {
    ...DEFAULT_THEME,
    season,
    seasonYear: null,
    primaryColor: SEASON_COLOR_PRESETS[season].primaryColor,
    accentColor: SEASON_COLOR_PRESETS[season].accentColor,
  };
}
