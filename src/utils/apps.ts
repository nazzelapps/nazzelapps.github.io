import type {
  AppCategory,
  AppEntry,
  AppPlatform,
  CategoryFilter,
  PlatformFilter,
  RouteState,
} from '../types/app';

const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;

const VALID_PLATFORMS = new Set<AppPlatform>(['windows', 'android', 'ios']);

const PLATFORM_LABELS: Record<AppPlatform, string> = {
  windows: 'ويندوز',
  android: 'أندرويد',
  ios: 'آيفون',
};

export function getPlatformLabel(platform: AppPlatform): string {
  return PLATFORM_LABELS[platform];
}

export function formatPlatforms(platforms: AppPlatform[]): string {
  const list = platforms.length > 0 ? platforms : (['windows'] as AppPlatform[]);
  return list.map(getPlatformLabel).join(' · ');
}

const VALID_CATEGORIES = new Set<AppCategory>([
  'محاسبة',
  'تعليم',
  'إسلامي',
  'أدوات',
  'أخرى',
]);

const LIMITS = {
  id: 128,
  nameAr: 120,
  nameEn: 120,
  taglineAr: 220,
  descriptionAr: 4000,
  featuresMax: 20,
  featureItemMax: 240,
  version: 40,
  updatedAt: 40,
  url: 500,
  icon: 400000,
  sizeMbMax: 50000,
  developerName: 120,
} as const;

export function getPublishedApps(apps: AppEntry[]): AppEntry[] {
  return apps.filter((app) => app.isPublished === true);
}

/**
 * التطبيق يعتبر «قريباً» لو مفيش رابط تحميل حقيقي:
 * downloadUrl فاضي، أو "#"، أو أي حاجة مش رابط http(s) صالح.
 */
export function isComingSoon(app: Pick<AppEntry, 'downloadUrl'>): boolean {
  const url = typeof app.downloadUrl === 'string' ? app.downloadUrl.trim() : '';
  return !isSafeHttpUrl(url);
}

export function getFeaturedApps(apps: AppEntry[]): AppEntry[] {
  return apps
    .filter((app) => app.isPublished === true && app.isFeatured === true)
    .slice()
    .sort((a, b) => {
      const orderA =
        typeof a.featuredOrder === 'number' && Number.isFinite(a.featuredOrder)
          ? a.featuredOrder
          : Number.POSITIVE_INFINITY;
      const orderB =
        typeof b.featuredOrder === 'number' && Number.isFinite(b.featuredOrder)
          ? b.featuredOrder
          : Number.POSITIVE_INFINITY;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.nameAr.localeCompare(b.nameAr, 'ar');
    });
}

export function getFeaturedApp(apps: AppEntry[]): AppEntry | undefined {
  return getFeaturedApps(apps)[0];
}

export function filterApps(
  apps: AppEntry[],
  searchQuery: string,
  category: CategoryFilter,
  platform: PlatformFilter = 'all',
): AppEntry[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return apps.filter((app) => {
    if (category !== 'الكل' && app.category !== category) {
      return false;
    }

    if (platform !== 'all' && !app.platforms.includes(platform)) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      app.nameAr,
      app.nameEn,
      app.taglineAr,
      app.developerName,
      app.category,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export interface PlatformStats {
  appsCount: number;
  totalDownloads: number;
  developersCount: number;
}

export function computePlatformStats(apps: AppEntry[]): PlatformStats {
  const published = getPublishedApps(apps);
  const developers = new Set<string>();
  let totalDownloads = 0;

  for (const app of published) {
    const dev = app.developerName.trim();
    if (dev) {
      developers.add(dev);
    }
    if (Number.isFinite(app.downloadsCount) && app.downloadsCount > 0) {
      totalDownloads += Math.floor(app.downloadsCount);
    }
  }

  return {
    appsCount: published.length,
    totalDownloads,
    developersCount: developers.size,
  };
}

export function formatDownloadsCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) {
    return '0';
  }
  return Math.floor(count).toLocaleString('en-US');
}

export function formatDownloadsLabel(count: number): string {
  if (!Number.isFinite(count) || count <= 0) {
    return 'جديد';
  }
  const n = Math.floor(count);
  if (n === 1) {
    return 'تحميل واحد';
  }
  if (n === 2) {
    return 'تحميلان';
  }
  if (n <= 10) {
    return `${n} تحميلات`;
  }
  return `${formatDownloadsCount(n)} تحميل`;
}

export function formatVisitsLabel(count: number): string | null {
  if (!Number.isFinite(count) || count <= 0) {
    return null;
  }
  const n = Math.floor(count);
  if (n === 1) {
    return 'زيارة واحدة';
  }
  if (n === 2) {
    return 'زيارتان';
  }
  if (n <= 10) {
    return `${n} زيارات`;
  }
  return `${formatDownloadsCount(n)} زيارة`;
}

export function formatArabicDisplayName(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (!trimmed || !/[\u0600-\u06FF]/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

export function stripFeatureNumbering(feature: string): string {
  return feature.replace(/^\s*[\d\u0660-\u0669]+\s*[.\-–—):]\s*/, '').trim();
}

export function formatRating(rating: number): string {
  if (!Number.isFinite(rating) || rating <= 0) {
    return '4.5';
  }
  return Math.min(5, Math.max(1, rating)).toFixed(1);
}

export function getAppInitial(name: string): string {
  const cleaned = name.replace(ARABIC_DIACRITICS_REGEX, '').trim();
  if (!cleaned) {
    return 'ن';
  }
  const firstChar = Array.from(cleaned)[0];
  return firstChar ? firstChar.toUpperCase() : 'ن';
}

export function formatSizeMb(sizeMb: number): string {
  if (!Number.isFinite(sizeMb) || sizeMb < 0) {
    return 'غير محدد';
  }
  const formatted = Number.isInteger(sizeMb)
    ? sizeMb.toString()
    : sizeMb.toFixed(1).replace(/\.0$/, '');
  return `${formatted} ميجابايت`;
}

export interface TimestampLike {
  seconds: number;
  nanoseconds?: number;
}

function isTimestampLike(value: unknown): value is TimestampLike {
  return (
    typeof value === 'object' &&
    value !== null &&
    'seconds' in value &&
    typeof (value as TimestampLike).seconds === 'number'
  );
}

export function formatUpdatedAt(value: unknown): string {
  if (!value) {
    return 'غير محدد';
  }

  let date: Date | null = null;

  if (value instanceof Date) {
    date = value;
  } else if (isTimestampLike(value)) {
    date = new Date(value.seconds * 1000);
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'غير محدد';
    }
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (isoMatch) {
      const year = Number(isoMatch[1]);
      const month = Number(isoMatch[2]) - 1;
      const day = Number(isoMatch[3]);
      date = new Date(Date.UTC(year, month, day));
    } else {
      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime())) {
        date = parsed;
      } else {
        return trimmed.slice(0, LIMITS.updatedAt);
      }
    }
  }

  if (!date || Number.isNaN(date.getTime())) {
    return 'غير محدد';
  }

  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
      numberingSystem: 'latn',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > LIMITS.url) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}


const DATA_IMAGE_PREFIX = 'data:image/';
const SAFE_DATA_IMAGE_TYPES = ['webp', 'png', 'jpeg', 'jpg', 'gif'];
const MAX_ICON_DATA_URL_LENGTH = 400000;

/** أيقونة آمنة: إما رابط http(s) أو صورة مضمّنة صغيرة (data:image/...) */
export function isSafeImageSource(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_ICON_DATA_URL_LENGTH) {
    return false;
  }
  if (trimmed.startsWith(DATA_IMAGE_PREFIX)) {
    const head = trimmed.slice(0, 32).toLowerCase();
    return (
      trimmed.includes(';base64,') &&
      SAFE_DATA_IMAGE_TYPES.some((type) => head.startsWith(`data:image/${type}`))
    );
  }
  return isSafeHttpUrl(trimmed);
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

function normalizeUpdatedAtRaw(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim().slice(0, LIMITS.updatedAt);
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (isTimestampLike(value)) {
    const date = new Date(value.seconds * 1000);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }
  }
  return '';
}

export function sanitizeAppDoc(id: string, raw: Record<string, unknown>): AppEntry | null {
  const safeId = clampString(id, LIMITS.id);
  const nameAr = clampString(raw.nameAr, LIMITS.nameAr);
  if (!safeId || !nameAr) {
    return null;
  }

  const nameEn = clampString(raw.nameEn, LIMITS.nameEn);
  const taglineAr = clampString(raw.taglineAr, LIMITS.taglineAr);
  const descriptionAr = clampString(raw.descriptionAr, LIMITS.descriptionAr) || taglineAr;
  const rawFeatures = Array.isArray(raw.features) ? raw.features : [];
  const features = rawFeatures
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, LIMITS.featuresMax)
    .map((item) => item.trim().slice(0, LIMITS.featureItemMax));

  const version = clampString(raw.version, LIMITS.version) || '1.0.0';
  const rawSize = typeof raw.sizeMb === 'number' ? raw.sizeMb : Number(raw.sizeMb);
  const sizeMb =
    Number.isFinite(rawSize) && rawSize >= 0 && rawSize <= LIMITS.sizeMbMax ? rawSize : 0;

  const updatedAt = normalizeUpdatedAtRaw(raw.updatedAt);
  const rawIconUrl = clampString(raw.iconUrl, LIMITS.icon);
  const iconUrl = isSafeImageSource(rawIconUrl) ? rawIconUrl : '';
  const rawDownloadUrl = clampString(raw.downloadUrl, LIMITS.url);
  const downloadUrl = isSafeHttpUrl(rawDownloadUrl) ? rawDownloadUrl : '';
  const isPublished = raw.isPublished === true;

  const developerName = clampString(raw.developerName, LIMITS.developerName) || 'مطوّر عربي';
  const rawCategory = clampString(raw.category, 30) as AppCategory;
  const category: AppCategory = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'أخرى';

  const rawRating = typeof raw.rating === 'number' ? raw.rating : Number(raw.rating);
  const rating = Number.isFinite(rawRating) && rawRating >= 1 && rawRating <= 5 ? rawRating : 4.8;

  const rawDownloads =
    typeof raw.downloadsCount === 'number' ? raw.downloadsCount : Number(raw.downloadsCount);
  const downloadsCount =
    Number.isFinite(rawDownloads) && rawDownloads >= 0 ? Math.floor(rawDownloads) : 0;

  const isFeatured = raw.isFeatured === true;
  const rawFeaturedOrder =
    typeof raw.featuredOrder === 'number'
      ? raw.featuredOrder
      : typeof raw.featuredOrder === 'string' && raw.featuredOrder.trim() !== ''
        ? Number(raw.featuredOrder)
        : Number.NaN;
  const featuredOrder = Number.isFinite(rawFeaturedOrder)
    ? rawFeaturedOrder
    : undefined;
  const rawPlatforms = Array.isArray(raw.platforms) ? raw.platforms : [];
  const validPlatforms = rawPlatforms.filter(
    (item): item is AppPlatform =>
      typeof item === 'string' && VALID_PLATFORMS.has(item as AppPlatform),
  );
  const platforms: AppPlatform[] =
    validPlatforms.length > 0 ? validPlatforms : ['windows'];

  return {
    id: safeId,
    nameAr,
    nameEn,
    taglineAr,
    descriptionAr,
    features,
    version,
    sizeMb,
    updatedAt,
    iconUrl,
    downloadUrl,
    isPublished,
    developerName,
    category,
    rating,
    downloadsCount,
    platforms,
    isFeatured,
    ...(featuredOrder !== undefined ? { featuredOrder } : {}),
  };
}

export function parseRoute(pathname: string, hash = ''): RouteState {
  const hashClean = hash.replace(/^#/, '').trim();
  const candidate = (hashClean.startsWith('/') ? hashClean : pathname).trim();
  const normalized = candidate.length > 1 ? candidate.replace(/\/+$/, '') : candidate;

  if (!normalized || normalized === '/') {
    return { view: 'landing' };
  }
  if (normalized === '/apps') {
    return { view: 'apps' };
  }
  if (normalized === '/about') {
    return { view: 'about' };
  }
  if (normalized === '/contact') {
    return { view: 'contact' };
  }
  if (normalized === '/login') {
    return { view: 'login' };
  }
  if (normalized === '/account') {
    return { view: 'account' };
  }
  if (normalized === '/add-app') {
    return { view: 'add-app' };
  }
  const appMatch = /^\/app\/([a-zA-Z0-9_\-]+)$/.exec(normalized);
  if (appMatch && appMatch[1]) {
    return { view: 'app', appId: appMatch[1] };
  }
  return { view: 'landing' };
}

export function buildRoutePath(route: RouteState): string {
  switch (route.view) {
    case 'landing':
      return '/';
    case 'apps':
      return '/apps';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'login':
      return '/login';
    case 'account':
      return '/account';
    case 'add-app':
      return '/add-app';
    case 'app':
      return `/app/${encodeURIComponent(route.appId)}`;
  }
}

export function parseHashRoute(hash: string): RouteState {
  return parseRoute('/', hash);
}

export function buildHashRoute(route: RouteState): string {
  return `#${buildRoutePath(route)}`;
}
