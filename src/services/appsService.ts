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

export async function loadPublishedApps(): Promise<LoadAppsResult> {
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
