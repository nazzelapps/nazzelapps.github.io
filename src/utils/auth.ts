export interface AuthValidationResult {
  valid: boolean;
  error: string | null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 6;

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
