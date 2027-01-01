import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { AppStats, SiteStats, StatsMap } from '../types/app';
import { formatArabicConsoleError } from '../utils/access';

const STATS_COLLECTION = 'stats';
const SITE_STAT_ID = 'site';
const STATS_SCAN_LIMIT = 500;
const SESSION_PREFIX = 'nazzel:count:';

export interface StatsSnapshot {
  site: SiteStats;
  apps: StatsMap;
}

export const EMPTY_SITE_STATS: SiteStats = { visits: 0, downloads: 0 };

export const EMPTY_STATS_SNAPSHOT: StatsSnapshot = {
  site: EMPTY_SITE_STATS,
  apps: {},
};

function readCount(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 0;
  }
  return Math.floor(numeric);
}

/** يقرأ مستند عدّاد لتطبيق ويتحقق من قيمته قبل عرضه. */
export function sanitizeAppStats(
  statId: string,
  data: Record<string, unknown>,
): AppStats | null {
  if (!statId || statId === SITE_STAT_ID) {
    return null;
  }
  return {
    appId: statId,
    visits: readCount(data.visits),
    downloads: readCount(data.downloads),
  };
}

/** يبني لقطة كاملة (الموقع + كل التطبيقات) من مستندات العدّادات. */
export function buildStatsSnapshot(
  docs: Array<{ id: string; data: Record<string, unknown> }>,
): StatsSnapshot {
  const apps: StatsMap = {};
  let site: SiteStats = { ...EMPTY_SITE_STATS };

  for (const item of docs) {
    if (item.id === SITE_STAT_ID) {
      site = {
        visits: readCount(item.data.visits),
        downloads: readCount(item.data.downloads),
      };
      continue;
    }
    const appStats = sanitizeAppStats(item.id, item.data);
    if (appStats) {
      apps[item.id] = appStats;
    }
  }

  return { site, apps };
}

/** يحمّل العدّادات مرة واحدة. */
export async function loadStats(): Promise<StatsSnapshot> {
  try {
    const snapshot = await getDocs(
      query(collection(db, STATS_COLLECTION), limit(STATS_SCAN_LIMIT)),
    );
    const docs: Array<{ id: string; data: Record<string, unknown> }> = [];
    snapshot.forEach((docSnap) => {
      docs.push({
        id: docSnap.id,
        data: docSnap.data() as Record<string, unknown>,
      });
    });
    return buildStatsSnapshot(docs);
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر تحميل عدّادات الزيارات والتحميلات', error),
    );
    return EMPTY_STATS_SNAPSHOT;
  }
}

/** اشتراك حي في العدّادات: أي زيادة تظهر فورًا من غير تحديث الصفحة. */
export function subscribeToStats(
  onChange: (snapshot: StatsSnapshot) => void,
  onError?: (error: unknown) => void,
): () => void {
  return onSnapshot(
    query(collection(db, STATS_COLLECTION), limit(STATS_SCAN_LIMIT)),
    (snapshot) => {
      const docs: Array<{ id: string; data: Record<string, unknown> }> = [];
      snapshot.forEach((docSnap) => {
        docs.push({
          id: docSnap.id,
          data: docSnap.data() as Record<string, unknown>,
        });
      });
      onChange(buildStatsSnapshot(docs));
    },
    (error) => {
      console.error(
        formatArabicConsoleError('تعذّر متابعة عدّادات الموقع', error),
      );
      onError?.(error);
    },
  );
}

/** يرجّع true أول مرة بس في نفس الجلسة — عشان الزيارة تتحسب مرة واحدة. */
function oncePerSession(key: string): boolean {
  try {
    const storageKey = SESSION_PREFIX + key;
    if (window.sessionStorage.getItem(storageKey) === '1') {
      return false;
    }
    window.sessionStorage.setItem(storageKey, '1');
    return true;
  } catch {
    return true;
  }
}

async function bumpCounter(
  statId: string,
  field: 'visits' | 'downloads',
): Promise<void> {
  try {
    await setDoc(
      doc(db, STATS_COLLECTION, statId),
      { [field]: increment(1), updatedAt: serverTimestamp() },
      { merge: true },
    );
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر تحديث عدّاد الزيارات أو التحميلات', error),
    );
  }
}

/** زيارة الموقع: مرة واحدة لكل جلسة متصفح. */
export function recordSiteVisit(): void {
  if (oncePerSession('site')) {
    void bumpCounter(SITE_STAT_ID, 'visits');
  }
}

/** زيارة صفحة تطبيق: مرة واحدة لكل تطبيق في الجلسة. */
export function recordAppVisit(appId: string): void {
  if (!appId) {
    return;
  }
  if (oncePerSession(`app:${appId}`)) {
    void bumpCounter(appId, 'visits');
  }
}

/** تحميل حقيقي: كل ضغطة تحميل فعلية بتتعد (للتطبيق وللموقع). */
export function recordDownload(appId: string): void {
  if (appId) {
    void bumpCounter(appId, 'downloads');
  }
  void bumpCounter(SITE_STAT_ID, 'downloads');
}
