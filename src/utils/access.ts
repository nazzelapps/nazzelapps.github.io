import type { AppCategory, AppPlatform, DeveloperAppInput } from '../types/app';
import { isSafeHttpUrl } from './apps';

export type DownloadAccessResult =
  | { status: 'allowed' }
  | { status: 'require_auth'; message: string }
  | { status: 'require_email_verification'; message: string };

export type DeveloperAccessResult =
  | { status: 'allowed' }
  | { status: 'require_auth'; message: string }
  | { status: 'not_developer'; message: string };

export interface ValidationResult {
  valid: boolean;
  error: string | null;
}

export const SUPPORT_MESSAGE_MAX_LENGTH = 1000;

const VALID_APP_CATEGORIES = new Set<AppCategory>([
  'محاسبة',
  'تعليم',
  'إسلامي',
  'أدوات',
  'أخرى',
]);

const VALID_APP_PLATFORMS = new Set<AppPlatform>(['windows', 'android', 'ios']);
const VERSION_PATTERN = /^[0-9]+\.[0-9]+(\.[0-9]+)?(-[a-zA-Z0-9.\-]+)?$/;

export function evaluateDownloadAccess(
  user: { emailVerified?: boolean | null } | null | undefined,
): DownloadAccessResult {
  if (!user) {
    return {
      status: 'require_auth',
      message: 'لازم تسجّل الدخول أو تنشئ حساب الأول علشان تقدر تحمّل التطبيق.',
    };
  }
  if (user.emailVerified !== true) {
    return {
      status: 'require_email_verification',
      message: 'أكّد بريدك الإلكتروني الأول من الرابط اللي اتبعتلك علشان تقدر تحمّل التطبيق.',
    };
  }
  return { status: 'allowed' };
}

export function evaluateDeveloperAccess(
  user: { uid: string } | null | undefined,
  isDeveloper: boolean,
): DeveloperAccessResult {
  if (!user) {
    return {
      status: 'require_auth',
      message: 'القسم ده للمطورين بس. سجّل الدخول بحساب مطور علشان تضيف تطبيقك.',
    };
  }
  if (isDeveloper !== true) {
    return {
      status: 'not_developer',
      message: 'القسم ده للمطورين بس.',
    };
  }
  return { status: 'allowed' };
}

export function validateSupportMessage(rawText: string): ValidationResult {
  const cleaned = rawText.trim();
  if (!cleaned) {
    return { valid: false, error: 'اكتب رسالتك الأول قبل الإرسال.' };
  }
  if (cleaned.length > SUPPORT_MESSAGE_MAX_LENGTH) {
    return {
      valid: false,
      error: `الرسالة طويلة جداً — الحد الأقصى ${SUPPORT_MESSAGE_MAX_LENGTH} حرف.`,
    };
  }
  return { valid: true, error: null };
}

export function parseFeaturesText(rawText: string): string[] {
  return rawText
    .split('\n')
    .map((line) => line.trim().slice(0, 240))
    .filter((line) => line.length > 0)
    .slice(0, 20);
}

export function sanitizeSlugFromName(nameEn: string, fallbackId: string): string {
  const cleaned = nameEn
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned.length >= 2) {
    return cleaned;
  }
  return fallbackId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64) || 'app-entry';
}

export function validateDeveloperAppForm(input: DeveloperAppInput): ValidationResult {
  const nameAr = input.nameAr.trim();
  const nameEn = input.nameEn.trim();
  const taglineAr = input.taglineAr.trim();
  const descriptionAr = input.descriptionAr.trim();
  const version = input.version.trim();
  const developerName = input.developerName.trim();
  const iconUrl = input.iconUrl.trim();
  const downloadUrl = input.downloadUrl.trim();
  const sizeNum = Number(input.sizeMb.trim());

  if (!nameAr || nameAr.length > 120) {
    return { valid: false, error: 'اكتب اسم التطبيق بالعربي (بحد أقصى 120 حرف).' };
  }
  if (!nameEn || nameEn.length > 120) {
    return { valid: false, error: 'اكتب اسم التطبيق بالإنجليزي (بحد أقصى 120 حرف).' };
  }
  if (!taglineAr || taglineAr.length > 220) {
    return { valid: false, error: 'اكتب وصف مختصر للتطبيق (بحد أقصى 220 حرف).' };
  }
  if (!descriptionAr || descriptionAr.length > 4000) {
    return { valid: false, error: 'اكتب وصف كامل للتطبيق (بحد أقصى 4000 حرف).' };
  }
  if (!VALID_APP_CATEGORIES.has(input.category)) {
    return { valid: false, error: 'اختر تصنيف صحيح للتطبيق.' };
  }
  if (!VERSION_PATTERN.test(version) || version.length > 40) {
    return { valid: false, error: 'اكتب رقم إصدار صحيح مثل 1.0.0.' };
  }
  if (!input.sizeMb.trim() || !Number.isFinite(sizeNum) || sizeNum < 0 || sizeNum > 50000) {
    return { valid: false, error: 'اكتب حجم التطبيق بالميجابايت بشكل صحيح.' };
  }
  if (!developerName || developerName.length > 120) {
    return { valid: false, error: 'اكتب اسم المطوّر (بحد أقصى 120 حرف).' };
  }
  const validPlatforms = input.platforms.filter((p) => VALID_APP_PLATFORMS.has(p));
  if (validPlatforms.length === 0) {
    return { valid: false, error: 'اختر نظام تشغيل واحد على الأقل.' };
  }
  if (iconUrl && !isSafeHttpUrl(iconUrl)) {
    return { valid: false, error: 'رابط الأيقونة لازم يبدأ بـ https:// أو http://.' };
  }
  if (!downloadUrl || !isSafeHttpUrl(downloadUrl)) {
    return { valid: false, error: 'اكتب رابط تحميل مباشر صحيح يبدأ بـ https:// أو http://.' };
  }

  return { valid: true, error: null };
}

export function formatArabicConsoleError(context: string, error: unknown): string {
  const details =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message?: unknown }).message ?? '')
        : String(error ?? '');
  return details ? `${context}: ${details}` : context;
}

const ADMIN_SENDER_LABELS = new Set([
  'إدارة نزّل',
  'ادارة نزل',
  'إدارة نزل',
  'الإدارة',
  'الادارة',
  'الأدمن',
  'الادمن',
  'فريق نزّل',
  'دعم نزّل',
  'admin',
]);

export function resolveSupportMessageRole(
  message: { senderId: string; senderName?: string; senderRole?: 'user' | 'admin' },
  currentUserUid: string,
): 'user' | 'admin' {
  if (message.senderRole === 'admin') {
    return 'admin';
  }
  const normalizedName = (message.senderName ?? '').trim().toLowerCase();
  if (ADMIN_SENDER_LABELS.has(normalizedName)) {
    return 'admin';
  }
  if (!message.senderId || message.senderId !== currentUserUid) {
    return 'admin';
  }
  return 'user';
}

export function getSupportMessageSenderLabel(role: 'user' | 'admin'): string {
  return role === 'user' ? 'أنا' : 'إدارة نزّل';
}
