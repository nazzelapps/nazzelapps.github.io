export interface AuthValidationResult {
  valid: boolean;
  error: string | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 6;

/** إيميل الأدمن الأساسي — نفس الشرط المكتوب في قواعد Firestore (isAdmin). */
export const BOOTSTRAP_ADMIN_EMAIL = 'mahamedalshhat@gmail.com';

/**
 * الأدمن الأساسي: نفس الإيميل، ومؤكَّد. القواعد بتشترط `email_verified == true`
 * كمان، فمن غير التأكيد السيرفر هيرفض القراءة أصلًا.
 */
export function isBootstrapAdminUser(
  user: { email?: string | null; emailVerified?: boolean | null } | null | undefined,
): boolean {
  if (!user) {
    return false;
  }
  return (
    (user.email ?? '').trim() === BOOTSTRAP_ADMIN_EMAIL &&
    user.emailVerified === true
  );
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 3 && trimmed.length <= 254 && EMAIL_PATTERN.test(trimmed);
}

export function validateSignInForm(email: string, password: string): AuthValidationResult {
  if (!isValidEmail(email)) {
    return { valid: false, error: 'اكتب بريد إلكتروني صحيح.' };
  }
  if (!password || password.length === 0) {
    return { valid: false, error: 'اكتب كلمة المرور.' };
  }
  return { valid: true, error: null };
}

export function validateSignUpForm(
  email: string,
  password: string,
  confirmPassword: string,
): AuthValidationResult {
  if (!isValidEmail(email)) {
    return { valid: false, error: 'اكتب بريد إلكتروني صحيح.' };
  }
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      error: 'الباسورد قصير — استخدم 6 أحرف على الأقل.',
    };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'تأكيد الباسورد غير مطابق.' };
  }
  return { valid: true, error: null };
}

export function validateChangePasswordForm(
  currentPassword: string,
  newPassword: string,
  confirmNewPassword: string,
): AuthValidationResult {
  if (!currentPassword || currentPassword.length === 0) {
    return { valid: false, error: 'اكتب كلمة المرور الحالية.' };
  }
  if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      error: 'كلمة المرور الجديدة قصيرة — استخدم 6 أحرف على الأقل.',
    };
  }
  if (newPassword === currentPassword) {
    return {
      valid: false,
      error: 'اختر كلمة مرور جديدة مختلفة عن كلمة المرور الحالية.',
    };
  }
  if (newPassword !== confirmNewPassword) {
    return { valid: false, error: 'تأكيد كلمة المرور الجديدة غير مطابق.' };
  }
  return { valid: true, error: null };
}

export function deriveDisplayName(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  const raw = atIndex > 0 ? trimmed.slice(0, atIndex) : trimmed;
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 60);
  return cleaned || 'مستخدم نزّل';
}

export interface FirebaseAuthErrorDetails {
  label: string;
  code: string;
  message: string;
}

export function extractFirebaseErrorDetails(error: unknown): {
  code: string;
  message: string;
} {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').trim()
      : '';

  const message =
    error instanceof Error
      ? error.message.trim()
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message?: unknown }).message ?? '').trim()
        : String(error ?? '').trim();

  return { code, message };
}

export function mapFirebaseAuthError(error: unknown): string {
  const { code, message } = extractFirebaseErrorDetails(error);
  const combined = `${code} ${message}`.toLowerCase();

  if (
    code === 'auth/api-key-not-valid' ||
    code === 'auth/invalid-api-key' ||
    combined.includes('requests-from-referer') ||
    combined.includes('api-key-not-valid')
  ) {
    return 'مفتاح المشروع مرفوض من النطاق الحالي';
  }

  switch (code) {
    case 'auth/email-already-in-use':
      return 'الإيميل ده مسجل بالفعل';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة';
    case 'auth/invalid-email':
      return 'الإيميل غير صحيح';
    case 'auth/operation-not-allowed':
      return 'إنشاء الحسابات مقفول في إعدادات المشروع';
    case 'auth/configuration-not-found':
      return 'Firebase Auth مش متفعّل على المشروع';
    case 'auth/network-request-failed':
      return 'مشكلة في الاتصال';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'بيانات غلط — تأكد من الإيميل والباسورد.';
    case 'auth/too-many-requests':
      return 'محاولات كتير — انتظر شوية وجرّب تاني.';
    case 'auth/user-disabled':
      return 'تم إيقاف هذا الحساب.';
    case 'auth/internal-error':
    case 'auth/timeout':
      // IndexedDB بيرمي DB_TIMEOUT لو حفظ الجلسة اتأخر — الرسالة تبقى مفهومة.
      return combined.includes('db_timeout')
        ? 'المتصفح اتأخر في حفظ الجلسة — جرّب تاني.'
        : 'حصل خطأ مؤقت من Firebase — جرّب تاني.';
    case 'auth/requires-recent-login':
      return 'لأسباب أمنية، سجّل الخروج وادخل تاني ثم غيّر كلمة المرور.';
    default:
      return code || message || 'AUTH_ERROR';
  }
}

export function formatFirebaseAuthError(error: unknown): FirebaseAuthErrorDetails {
  const { code, message } = extractFirebaseErrorDetails(error);
  return {
    label: mapFirebaseAuthError(error),
    code,
    message,
  };
}

// Firebase codes that mean "the user changed their mind", not a failure.
const AUTH_CANCELLED_CODES = new Set([
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/user-cancelled',
]);

export function isAuthCancelledError(error: unknown): boolean {
  const { code, message } = extractFirebaseErrorDetails(error);
  if (AUTH_CANCELLED_CODES.has(code)) {
    return true;
  }
  const combined = `${code} ${message}`.toLowerCase();
  return (
    combined.includes('popup-closed-by-user') ||
    combined.includes('cancelled-popup-request')
  );
}

/**
 * Google sign-in speaks its own set of Firebase codes (popup blocked, popup
 * cancelled, an existing email/password account on the same email, an
 * unauthorized domain). Everything else falls back to the shared mapping.
 */
export function formatGoogleAuthError(error: unknown): FirebaseAuthErrorDetails {
  const { code, message } = extractFirebaseErrorDetails(error);
  let label: string;

  switch (code) {
    case 'auth/popup-blocked':
      label = 'المتصفح منع فتح نافذة Google — اسمح بالنوافذ المنبثقة للموقع وجرّب تاني.';
      break;
    case 'auth/account-exists-with-different-credential':
      label =
        'الإيميل ده مسجل عندنا بطريقة تانية — سجّل دخول بنفس الإيميل وكلمة المرور الأول، وبعد كده تقدر تدخل بجوجل.';
      break;
    case 'auth/unauthorized-domain':
      label =
        'الدومين ده مش مسموح في إعدادات المشروع — لازم يتضاف في Authorized domains في Firebase Console.';
      break;
    case 'auth/operation-not-allowed':
      label = 'تسجيل الدخول بجوجل مش متفعّل في المشروع — فعّل Google في Firebase Console.';
      break;
    case 'auth/network-request-failed':
      label = 'مشكلة في الاتصال بالإنترنت — راجع الشبكة وجرّب تاني.';
      break;
    case 'auth/web-storage-unsupported':
      label =
        'المتصفح مانع التخزين (كوكيز أو وضع خاص) — اسمح بالتخزين للموقع وجرّب تاني.';
      break;
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      // Not an error: the user closed the Google window on purpose.
      label = '';
      break;
    default:
      label = mapFirebaseAuthError(error);
  }

  return { label, code, message };
}
