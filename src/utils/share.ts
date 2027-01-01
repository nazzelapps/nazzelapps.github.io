/**
 * مشاركة رابط تطبيق من متجر نزّل.
 *
 * الفكرة: على الموبايل بنستخدم شيت المشاركة الأصلية بتاع النظام (navigator.share)،
 * ولو المتصفح مش بيدعمها (زي الديسكتوب) بننسخ الرابط للكليبورد.
 * ولو النسخ فشل لأي سبب بنرجّع رسالة واضحة بدل ما نسكت.
 */

/** الدومين الرسمي للموقع، والروابط بتتبني منه عشان تفضل صح مهما كان مكان التشغيل. */
export const NAZZEL_SITE_ORIGIN = 'https://nazzelapps.github.io';

export const SHARE_COPY_SUCCESS_MESSAGE = 'تم نسخ الرابط';
export const SHARE_FAILED_MESSAGE =
  'تعذّر نسخ الرابط تلقائياً — انسخ الرابط المكتوب تحت يدوياً.';

export interface AppSharePayload {
  title: string;
  text: string;
  url: string;
}

export type AppShareResult =
  | { status: 'shared' }
  | { status: 'cancelled' }
  | { status: 'copied' }
  | { status: 'failed'; message: string };

/** رابط صفحة التطبيق زي ما الراوتر بيفهمه: https://nazzelapps.github.io/#/app/<id> */
export function buildAppShareUrl(appId: string): string {
  return `${NAZZEL_SITE_ORIGIN}/#/app/${encodeURIComponent(appId)}`;
}

/** المستخدم قفل شيت المشاركة بنفسه — دي مش حالة خطأ. */
export function isShareCancellation(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const name = (error as { name?: unknown }).name;
  return name === 'AbortError';
}

export function canUseNativeShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

async function copyWithClipboardApi(text: string): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof navigator.clipboard.writeText !== 'function'
  ) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function copyWithLegacyCommand(text: string): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  area.style.position = 'fixed';
  area.style.top = '-1000px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  try {
    area.select();
    area.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(area);
  }
}

/** بنجرّب الكليبورد الحديث الأول، وبعدين الطريقة القديمة، وأخيراً بنقول إن النسخ فشل. */
export async function copyShareUrl(url: string): Promise<boolean> {
  if (await copyWithClipboardApi(url)) {
    return true;
  }
  return copyWithLegacyCommand(url);
}

export async function shareApp(payload: AppSharePayload): Promise<AppShareResult> {
  if (canUseNativeShare()) {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: payload.url,
      });
      return { status: 'shared' };
    } catch (error) {
      if (isShareCancellation(error)) {
        return { status: 'cancelled' };
      }
      // الشيت الأصلية رفضت (صلاحيات أو مش مدعومة فعلياً) — بنكمّل بالنسخ بدل ما نقف.
    }
  }

  const copied = await copyShareUrl(payload.url);
  if (copied) {
    return { status: 'copied' };
  }
  return { status: 'failed', message: SHARE_FAILED_MESSAGE };
}
