import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { formatArabicConsoleError } from '../utils/access';
import { DEFAULT_THEME, sanitizeThemeDoc, type ThemeSettings } from '../utils/theme';

export interface LoadThemeResult {
  theme: ThemeSettings;
  source: 'firestore' | 'default';
}

export async function loadThemeSettings(): Promise<LoadThemeResult> {
  try {
    const themeDocRef = doc(db, 'settings', 'theme');
    const snapshot = await getDoc(themeDocRef);

    if (!snapshot.exists()) {
      return { theme: DEFAULT_THEME, source: 'default' };
    }

    const sanitized = sanitizeThemeDoc(snapshot.data());
    return { theme: sanitized, source: 'firestore' };
  } catch (error) {
    // Missing document, offline client, or network error safely falls back to defaults.
    console.error(
      formatArabicConsoleError(
        'تعذّر قراءة إعدادات المظهر الموسمي من Firestore؛ تم استخدام الألوان الافتراضية',
        error,
      ),
    );
    return { theme: DEFAULT_THEME, source: 'default' };
  }
}

export function subscribeThemeSettings(
  onUpdate: (result: LoadThemeResult) => void,
): () => void {
  const themeDocRef = doc(db, 'settings', 'theme');
  return onSnapshot(
    themeDocRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate({ theme: DEFAULT_THEME, source: 'default' });
        return;
      }
      onUpdate({
        theme: sanitizeThemeDoc(snapshot.data()),
        source: 'firestore',
      });
    },
    (error) => {
      console.error(
        formatArabicConsoleError(
          'تعذّر متابعة تحديثات المظهر الموسمي من Firestore؛ تم استخدام الألوان الافتراضية',
          error,
        ),
      );
      onUpdate({ theme: DEFAULT_THEME, source: 'default' });
    },
  );
}
