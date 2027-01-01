import {
  doc,
  getDoc,
  increment,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { AppStats, SiteStats, StatsMap } from '../types/app';
import { formatArabicConsoleError } from '../utils/access';

const STATS_COLLECTION = 'stats';
const SITE_STAT_ID = 'site';
/** أقصى عدد تطبيقات بنقرا لها عدّاد في المرة الواحدة. */
const APP_STATS_LIMIT = 200;
const SESSION_PREFIX = 'nazzel:count:';

export interface StatsSnapshot {
  /**
   * null معناها إن العدّادات مش متاحة (قراءة مرفوضة أو فشلت).
   * ساعتها منعرضش أي رقم ومنخترعش صفر.
   */
  site: SiteStats | null;
  apps: StatsMap;
}

export const EMPTY_SITE_STATS: SiteStats = { visits: 0, downloads: 0 };

export const EMPTY_STATS_SNAPSHOT: StatsSnapshot = { site: null, apps: {} };

function readCount(value: unknown): number {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 0;
  }
  return Math.floor(numeric);
}

/** خطأ صلاحيات من Firestore — بنتعامل معاه بهدوء من غير أي طباعة في الكونسول. */
function isPermissionDenied(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const code = 'code' in error ? String((error as { code?: unknown }).code ?? '') : '';
  if (code === 'permission-denied') {
    return true;
  }
  const message = 'message' in error ? String((error as { message?: unknown }).message ?? '') : '';
  return message.toLowerCase().includes('insufficient permissions');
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

/**
 * اشتراك حي في عدّاد الموقع.
 *
 * بنقرا المستند نفسه (`stats/site`) مش بنعمل list على مجموعة `stats`:
 * قواعد Firestore بتسمح بقراءة المستند وترفض الـ list، والـ list كان بيرجع
 * permission-denied في كل صفحة فالكونسول كان بيتملّى أخطاء والعدّادات بتقف.
 * ولو القراءة اترفضت لأي سبب، بنبلّغ إن العدّاد مش متاح بدل ما نعرض أرقام غلط.
 */
export function subscribeToSiteStats(
  onChange: (site: SiteStats | null) => void,
): () => void {
  return onSnapshot(
    doc(db, STATS_COLLECTION, SITE_STAT_ID),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange({ ...EMPTY_SITE_STATS });
        return;
      }
      const data = snapshot.data() as Record<string, unknown>;
      onChange({
        visits: readCount(data.visits),
        downloads: readCount(data.downloads),
      });
    },
    () => {
      // بدون console.error بالقصد: العدّادات زيادة تجميلية، والواجهة بتعرض
      // بس الأرقام الحقيقية المتاحة بدل ما تعرض أرقام قديمة أو وهمية.
      onChange(null);
    },
  );
}

/**
 * يقرا عدّاد كل تطبيق من مستنده هو (`stats/{appId}`).
 * مستند مش موجود = صفر حقيقي (التطبيق ده لسه محدش زاره).
 * مستند مش مقروء = منرجّعش حاجة خالص للتطبيق ده، عشان مايتعرضش رقم مش مؤكد.
 */
export async function loadAppStats(appIds: string[]): Promise<StatsMap> {
  const ids = Array.from(new Set(appIds.filter((id) => Boolean(id)))).slice(
    0,
    APP_STATS_LIMIT,
  );

  const entries = await Promise.all(
    ids.map(async (id): Promise<[string, AppStats] | null> => {
      try {
        const snapshot = await getDoc(doc(db, STATS_COLLECTION, id));
        if (!snapshot.exists()) {
          return [id, { appId: id, visits: 0, downloads: 0 }];
        }
        const appStats = sanitizeAppStats(
          id,
          snapshot.data() as Record<string, unknown>,
        );
        return appStats ? [id, appStats] : null;
      } catch {
        return null;
      }
    }),
  );

  const map: StatsMap = {};
  for (const entry of entries) {
    if (entry) {
      map[entry[0]] = entry[1];
    }
  }
  return map;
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
    // رفض الصلاحيات مش خطأ يستاهل يزعّج أي حد — العدّاد مجرد رقم إحصائي.
    if (!isPermissionDenied(error)) {
      console.warn(
        formatArabicConsoleError('تعذّر تحديث عدّاد الزيارات أو التحميلات', error),
      );
    }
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
