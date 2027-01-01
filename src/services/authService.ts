import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { UserProfile } from '../types/app';
import { formatArabicConsoleError } from '../utils/access';
import {
  buildNextUserDownloadState,
  parseDateValue,
  sanitizeDownloadedAppIds,
  sanitizeDownloadHistory,
} from '../utils/account';
import { deriveDisplayName, isBootstrapAdminUser } from '../utils/auth';

function toProfileDate(value: unknown, fallbackIso?: string): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as Timestamp).toDate === 'function'
  ) {
    try {
      const converted = (value as Timestamp).toDate();
      if (!Number.isNaN(converted.getTime())) {
        return converted;
      }
    } catch {
      // Fallback below
    }
  }
  return parseDateValue(fallbackIso);
}

async function ensureLocalPersistence(): Promise<void> {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch (error) {
    console.error(formatArabicConsoleError('تعذّر تفعيل حفظ جلسة تسجيل الدخول', error));
  }
}

async function ensureUserProfileDoc(user: User, fallbackEmail: string): Promise<void> {
  try {
    const profileRef = doc(db, 'users', user.uid);
    const existingSnap = await getDoc(profileRef);
    if (existingSnap.exists()) {
      return;
    }

    const email = (user.email ?? fallbackEmail).trim();
    const displayName = (user.displayName ?? deriveDisplayName(email)).trim().slice(0, 60);

    await setDoc(profileRef, {
      email,
      displayName: displayName || deriveDisplayName(email),
      createdAt: serverTimestamp(),
      downloadsCount: 0,
      uniqueAppsCount: 0,
      downloadedAppIds: [],
      downloadHistory: [],
    });
  } catch (error) {
    // Do not fail registration or show a generic error if Firestore profile creation fails.
    console.error(formatArabicConsoleError('تعذّر إنشاء مستند المستخدم في Firestore', error));
  }
}

export async function loadUserProfile(user: User): Promise<UserProfile> {
  const fallbackEmail = (user.email ?? '').trim();
  const fallbackName = (user.displayName ?? deriveDisplayName(fallbackEmail)).trim();
  const fallbackCreatedAt = parseDateValue(user.metadata?.creationTime);

  const emptyProfile: UserProfile = {
    email: fallbackEmail,
    displayName: fallbackName || 'مستخدم نزّل',
    isDeveloper: false,
    createdAt: fallbackCreatedAt,
    downloadsCount: 0,
    uniqueAppsCount: 0,
    downloadedAppIds: [],
    downloadHistory: [],
  };

  try {
    const profileRef = doc(db, 'users', user.uid);
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      return emptyProfile;
    }

    const data = snap.data() as Record<string, unknown>;
    const downloadedAppIds = sanitizeDownloadedAppIds(data.downloadedAppIds);
    const downloadHistory = sanitizeDownloadHistory(data.downloadHistory);

    const rawDownloadsCount =
      typeof data.downloadsCount === 'number' && Number.isFinite(data.downloadsCount) && data.downloadsCount >= 0
        ? Math.floor(data.downloadsCount)
        : downloadHistory.length;

    const rawUniqueAppsCount =
      typeof data.uniqueAppsCount === 'number' && Number.isFinite(data.uniqueAppsCount) && data.uniqueAppsCount >= 0
        ? Math.floor(data.uniqueAppsCount)
        : downloadedAppIds.length > 0
          ? downloadedAppIds.length
          : new Set(downloadHistory.map((item) => item.appId)).size;

    const derivedIds =
      downloadedAppIds.length > 0
        ? downloadedAppIds
        : Array.from(new Set(downloadHistory.map((item) => item.appId)));

    return {
      email: typeof data.email === 'string' && data.email.trim() ? data.email.trim() : fallbackEmail,
      displayName:
        typeof data.displayName === 'string' && data.displayName.trim()
          ? data.displayName.trim()
          : fallbackName || 'مستخدم نزّل',
      isDeveloper: data.isDeveloper === true,
      createdAt: toProfileDate(data.createdAt, user.metadata?.creationTime),
      downloadsCount: Math.max(rawDownloadsCount, downloadHistory.length),
      uniqueAppsCount: Math.max(rawUniqueAppsCount, derivedIds.length),
      downloadedAppIds: derivedIds,
      downloadHistory,
    };
  } catch (error) {
    console.error(formatArabicConsoleError('تعذّر قراءة بيانات حساب المستخدم من Firestore', error));
    return emptyProfile;
  }
}

export async function recordUserDownload(
  user: User,
  app: { id: string; nameAr: string },
  currentProfile: UserProfile | null,
): Promise<UserProfile> {
  const email = (user.email ?? currentProfile?.email ?? '').trim();
  const baseProfile: UserProfile = currentProfile ?? {
    email,
    displayName: (user.displayName ?? deriveDisplayName(email)).trim() || 'مستخدم نزّل',
    isDeveloper: false,
    createdAt: parseDateValue(user.metadata?.creationTime),
    downloadsCount: 0,
    uniqueAppsCount: 0,
    downloadedAppIds: [],
    downloadHistory: [],
  };

  const nextState = buildNextUserDownloadState(baseProfile, app);
  const nextProfile: UserProfile = {
    ...baseProfile,
    ...nextState,
  };

  // Store download counters & history strictly inside users/{uid} (never touch apps/{appId}).
  try {
    const profileRef = doc(db, 'users', user.uid);
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, {
        email,
        displayName: baseProfile.displayName.slice(0, 60) || deriveDisplayName(email),
        createdAt: serverTimestamp(),
        downloadsCount: nextState.downloadsCount,
        uniqueAppsCount: nextState.uniqueAppsCount,
        downloadedAppIds: nextState.downloadedAppIds,
        downloadHistory: nextState.downloadHistory,
      });
      return nextProfile;
    }

    const remoteData = snap.data() as Record<string, unknown>;
    const remoteState = buildNextUserDownloadState(
      {
        downloadsCount:
          typeof remoteData.downloadsCount === 'number' ? remoteData.downloadsCount : 0,
        downloadedAppIds: sanitizeDownloadedAppIds(remoteData.downloadedAppIds),
        downloadHistory: sanitizeDownloadHistory(remoteData.downloadHistory),
      },
      app,
    );

    await updateDoc(profileRef, {
      downloadsCount: remoteState.downloadsCount,
      uniqueAppsCount: remoteState.uniqueAppsCount,
      downloadedAppIds: remoteState.downloadedAppIds,
      downloadHistory: remoteState.downloadHistory,
    });

    return {
      ...baseProfile,
      ...remoteState,
    };
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر حفظ سجل التحميل في حساب المستخدم داخل Firestore', error),
    );
    return baseProfile;
  }
}

export async function updateUserDisplayName(user: User, nextName: string): Promise<string> {
  const cleanName = nextName.trim().slice(0, 60);
  if (!cleanName) {
    throw new Error('اكتب اسم صالح.');
  }
  const profileRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      const email = (user.email ?? '').trim();
      await setDoc(profileRef, {
        email,
        displayName: cleanName,
        createdAt: serverTimestamp(),
        downloadsCount: 0,
        uniqueAppsCount: 0,
        downloadedAppIds: [],
        downloadHistory: [],
      });
    } else {
      await updateDoc(profileRef, { displayName: cleanName });
    }
    return cleanName;
  } catch (error) {
    console.error(formatArabicConsoleError('تعذّر تحديث اسم المستخدم في Firestore', error));
    throw error;
  }
}

export async function changeUserPassword(
  user: User,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const email = (user.email ?? '').trim();
  if (!email) {
    throw new Error('لا يوجد بريد إلكتروني مرتبط بهذا الحساب.');
  }
  try {
    const credential = EmailAuthProvider.credential(email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
  } catch (error) {
    console.error(formatArabicConsoleError('تعذّر تغيير كلمة المرور', error));
    throw error;
  }
}

/**
 * هل الحساب ده أدمن؟ نفس شرط قواعد Firestore بالحرف:
 * إيميل الأدمن الأساسي ومؤكَّد، أو مستند في `admins/{uid}`.
 * أي فشل في القراءة معناه «مش أدمن» — مفيش وصول بالغلط.
 */
export async function checkAdminAccess(user: User | null): Promise<boolean> {
  if (!user) {
    return false;
  }
  if (isBootstrapAdminUser(user)) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch (error) {
    console.error(formatArabicConsoleError('تعذّر التحقق من صلاحية الأدمن', error));
    return false;
  }
}

export function subscribeToAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function registerWithEmail(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim();
  await ensureLocalPersistence();

  // 1. Create account with email and password (no email verification step)
  const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);

  // 2. Create users/{uid} document in Firestore (non-fatal)
  await ensureUserProfileDoc(credential.user, cleanEmail);

  return credential.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim();
  await ensureLocalPersistence();
  const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
  await ensureUserProfileDoc(credential.user, cleanEmail);
  return credential.user;
}

/**
 * Google sign-in. Same contract as `signInWithEmail` / `registerWithEmail`:
 * resolves with the Firebase `User`, and makes sure the Firestore profile
 * document exists in exactly the same collection and shape the email flow uses
 * (`users/{uid}`), so a brand-new Google account is stored like any other user.
 */
export async function signInWithGoogle(): Promise<User> {
  await ensureLocalPersistence();

  const provider = new GoogleAuthProvider();
  // Show the account chooser instead of silently reusing the last Google account.
  provider.setCustomParameters({ prompt: 'select_account' });

  const credential = await signInWithPopup(auth, provider);
  const user = credential.user;

  // Non-fatal, identical to the email paths: existing profiles are left untouched.
  await ensureUserProfileDoc(user, (user.email ?? '').trim());

  return user;
}

export async function signOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error(formatArabicConsoleError('تعذّر تسجيل الخروج', error));
    throw error;
  }
}
