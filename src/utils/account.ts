import type { DownloadHistoryItem } from '../types/app';

export const MAX_DOWNLOAD_HISTORY = 100;
export const MAX_DOWNLOADED_APP_IDS = 200;

export function sanitizeDownloadedAppIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') {
      continue;
    }
    const clean = item.trim().slice(0, 128);
    if (!clean || seen.has(clean)) {
      continue;
    }
    seen.add(clean);
    result.push(clean);
    if (result.length >= MAX_DOWNLOADED_APP_IDS) {
      break;
    }
  }
  return result;
}

export function sanitizeDownloadHistory(raw: unknown): DownloadHistoryItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const result: DownloadHistoryItem[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }
    const record = item as Record<string, unknown>;
    const appId = typeof record.appId === 'string' ? record.appId.trim().slice(0, 128) : '';
    const appName = typeof record.appName === 'string' ? record.appName.trim().slice(0, 120) : '';
    const downloadedAt =
      typeof record.downloadedAt === 'string' ? record.downloadedAt.trim().slice(0, 40) : '';
    if (!appId || !appName || !downloadedAt) {
      continue;
    }
    result.push({ appId, appName, downloadedAt });
    if (result.length >= MAX_DOWNLOAD_HISTORY) {
      break;
    }
  }
  return result;
}

export interface UserDownloadState {
  downloadsCount: number;
  uniqueAppsCount: number;
  downloadedAppIds: string[];
  downloadHistory: DownloadHistoryItem[];
}

export function buildNextUserDownloadState(
  current: Pick<UserDownloadState, 'downloadsCount' | 'downloadedAppIds' | 'downloadHistory'>,
  app: { id: string; nameAr: string },
  nowIso = new Date().toISOString(),
): UserDownloadState {
  const safeAppId = app.id.trim().slice(0, 128);
  const safeAppName = app.nameAr.trim().slice(0, 120);
  const safeBaseCount =
    Number.isFinite(current.downloadsCount) && current.downloadsCount >= 0
      ? Math.floor(current.downloadsCount)
      : 0;

  const existingIds = sanitizeDownloadedAppIds(current.downloadedAppIds);
  const nextIds =
    safeAppId && !existingIds.includes(safeAppId)
      ? [...existingIds, safeAppId].slice(-MAX_DOWNLOADED_APP_IDS)
      : existingIds;

  const existingHistory = sanitizeDownloadHistory(current.downloadHistory);
  const newEntry: DownloadHistoryItem = {
    appId: safeAppId,
    appName: safeAppName,
    downloadedAt: nowIso.slice(0, 40),
  };
  const nextHistory = [newEntry, ...existingHistory].slice(0, MAX_DOWNLOAD_HISTORY);

  return {
    downloadsCount: safeBaseCount + 1,
    uniqueAppsCount: nextIds.length,
    downloadedAppIds: nextIds,
    downloadHistory: nextHistory,
  };
}

export function parseDateValue(value: Date | string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatArabicDate(value: Date | string | null | undefined): string {
  const date = parseDateValue(value);
  if (!date) {
    return 'غير متاح';
  }
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      numberingSystem: 'latn',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatArabicDateTime(value: Date | string | null | undefined): string {
  const date = parseDateValue(value);
  if (!date) {
    return 'غير متاح';
  }
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      numberingSystem: 'latn',
    }).format(date);
  } catch {
    return date.toISOString().replace('T', ' ').slice(0, 16);
  }
}
