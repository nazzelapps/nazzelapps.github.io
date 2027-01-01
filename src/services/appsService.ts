import { collection, doc, getDocs, limit, query, setDoc, where } from 'firebase/firestore';
import { appsSeed } from '../data/appsSeed';
import { db } from '../firebase';
import type { AppEntry, DeveloperAppInput } from '../types/app';
import {
  formatArabicConsoleError,
  parseFeaturesText,
  sanitizeSlugFromName,
} from '../utils/access';
import { getPublishedApps, sanitizeAppDoc } from '../utils/apps';

export interface LoadAppsResult {
  apps: AppEntry[];
  source: 'firestore' | 'seed';
}

const APPS_COLLECTION = 'apps';
const APPS_QUERY_LIMIT = 50;

/** تطبيقات مدمجة جوّا الكود (مش من Firestore): بتتدمج مع نتيجة Firestore في loadPublishedApps. */
const builtInApps: readonly AppEntry[] = [
  {
    id: 'doctor-cashier-nazzel',
    nameAr: 'دكتور كاشير',
    nameEn: 'Doctor Cashier',
    taglineAr:
      'نظام كاشير كامل لمحلك — بيع ومخزون وفواتير وورديات، ويعمل من غير إنترنت.',
    descriptionAr:
      'برنامج كاشير لويندوز بيدير محلك من أول ما تفتح لحد ما تقفل. شاشة بيع سريعة بالمنتجات والأسعار، مخزون بيتخصم لوحده، فواتير مطبوعة، ورديات الموظفين، وصلاحيات لكل مستخدم. البيانات محفوظة على جهازك، والإنترنت مطلوب مرة واحدة بس وقت التفعيل. وفيه نسخة أونلاين بتزامن البيانات وتستقبل طلبات من متجر إلكتروني لمحلك.',
    features: [
      'شاشة بيع سريعة',
      'مخزون بيتخصم تلقائياً',
      'فواتير وطباعة',
      'ورديات وصلاحيات للموظفين',
      'يعمل بدون إنترنت',
      'نسخة أونلاين بمتجر إلكتروني',
    ],
    version: '1.0.0',
    sizeMb: 45,
    updatedAt: '2027-01-01',
    iconUrl: '',
    downloadUrl: '',
    isPublished: true,
    developerName: 'مطوّر عربي',
    category: 'محاسبة',
    rating: 0,
    downloadsCount: 0,
    platforms: ['windows'],
    isFeatured: false,
  },
  {
    id: 'nabta',
    nameAr: 'نبتة',
    nameEn: 'Nabta',
    taglineAr: 'تطبيق زراعي: صوّر النبات ويطلعلك تقرير بالمرض والعلاج.',
    descriptionAr:
      'نبتة تطبيق للمزارعين والمهندسين الزراعيين. تصوّر النبات المصاب، والتطبيق يحلل الصورة ويرجّعلك تقرير فيه اسم المرض وسببه وخطة العلاج. وفيه متجر مستلزمات بتوصلك لحد البيت، وتقدر تتابع كل طلباتك من مكان واحد.',
    features: ['تشخيص من صورة', 'خطة علاج مفصلة', 'متجر مستلزمات', 'متابعة الطلبات'],
    version: '1.0.0',
    sizeMb: 30,
    updatedAt: '2027-01-01',
    iconUrl: '',
    downloadUrl: '',
    isPublished: true,
    developerName: 'مطوّر عربي',
    category: 'أدوات',
    rating: 0,
    downloadsCount: 0,
    platforms: ['android'],
    isFeatured: false,
  },
];

const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;

function normalizeAppNameKey(value: string): string {
  return value
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * دمج التطبيقات المدمجة مع التطبيقات الجاية من Firestore من غير تكرار:
 * لو التطبيق له نفس الاسم (عربي أو إنجليزي) في Firestore، بنسيب نسخة Firestore.
 */
function mergeBuiltInApps(
  remoteApps: AppEntry[],
  builtIns: readonly AppEntry[] = builtInApps,
): AppEntry[] {
  const takenNames = new Set<string>();

  for (const app of remoteApps) {
    for (const name of [app.nameAr, app.nameEn]) {
      const key = normalizeAppNameKey(name);
      if (key) {
        takenNames.add(key);
      }
    }
  }

  const merged = [...remoteApps];
  for (const app of builtIns) {
    const keys = [app.nameAr, app.nameEn]
      .map(normalizeAppNameKey)
      .filter((key) => key.length > 0);
    if (keys.some((key) => takenNames.has(key))) {
      continue;
    }
    keys.forEach((key) => takenNames.add(key));
    merged.push(app);
  }

  return merged;
}

/**
 * التطبيقات اللي الموقع بيعرضها فعلاً = نتائج Firestore (أو الـ seed لو Firestore فاضي)
 * + التطبيقات المدمجة في الكود. الدمج هنا في مكان واحد عشان يتشال بسهولة.
 */
export async function loadPublishedApps(): Promise<LoadAppsResult> {
  const result = await loadRemoteApps();
  return {
    apps: mergeBuiltInApps(result.apps, builtInApps),
    source: result.source,
  };
}

async function loadRemoteApps(): Promise<LoadAppsResult> {
  try {
    const q = query(
      collection(db, APPS_COLLECTION),
      where('isPublished', '==', true),
      limit(APPS_QUERY_LIMIT),
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return {
        apps: getPublishedApps(appsSeed),
        source: 'seed',
      };
    }

    const loaded: AppEntry[] = [];
    for (const docSnap of snapshot.docs) {
      const sanitized = sanitizeAppDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>,
      );
      if (sanitized && sanitized.isPublished) {
        loaded.push(sanitized);
      }
    }

    if (loaded.length === 0) {
      return {
        apps: getPublishedApps(appsSeed),
        source: 'seed',
      };
    }

    return {
      apps: loaded,
      source: 'firestore',
    };
  } catch (error) {
    // Gracefully fall back to appsSeed when nazzel-74867 rules are not yet deployed or offline.
    console.error(
      formatArabicConsoleError(
        'تعذّر قراءة قائمة التطبيقات المنشورة من Firestore؛ تم عرض البيانات الافتراضية مؤقتاً',
        error,
      ),
    );
    return {
      apps: getPublishedApps(appsSeed),
      source: 'seed',
    };
  }
}

export async function submitDeveloperApp(
  ownerUid: string,
  input: DeveloperAppInput,
): Promise<string> {
  const uniqueSuffix = Date.now().toString(36);
  const baseSlug = sanitizeSlugFromName(input.nameEn, `app-${uniqueSuffix}`);
  const appId = `${baseSlug}-${uniqueSuffix}`.slice(0, 128);
  const updatedAt = new Date().toISOString().slice(0, 10);
  const sizeNum = Number(input.sizeMb.trim());

  const payload = {
    nameAr: input.nameAr.trim().slice(0, 120),
    nameEn: input.nameEn.trim().slice(0, 120),
    taglineAr: input.taglineAr.trim().slice(0, 220),
    descriptionAr: input.descriptionAr.trim().slice(0, 4000),
    features: parseFeaturesText(input.featuresText),
    version: input.version.trim().slice(0, 40),
    sizeMb: Number.isFinite(sizeNum) && sizeNum >= 0 ? sizeNum : 0,
    updatedAt,
    iconUrl: input.iconUrl.trim().slice(0, 500),
    downloadUrl: input.downloadUrl.trim().slice(0, 500),
    isPublished: false,
    isFeatured: false,
    developerName: input.developerName.trim().slice(0, 120),
    category: input.category,
    rating: 5,
    downloadsCount: 0,
    platforms: input.platforms.slice(0, 3),
    ownerUid,
  };

  try {
    await setDoc(doc(db, APPS_COLLECTION, appId), payload);
    return appId;
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر إرسال بيانات التطبيق للمراجعة في Firestore', error),
    );
    throw error;
  }
}
