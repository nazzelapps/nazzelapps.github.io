import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Code2,
  Loader2,
  Lock,
  LogIn,
  MessageSquare,
  Send,
} from 'lucide-react';
import { submitDeveloperApp } from '../services/appsService';
import type {
  AppCategory,
  AppPlatform,
  DeveloperAppInput,
  UserProfile,
} from '../types/app';
import {
  evaluateDeveloperAccess,
  validateDeveloperAppForm,
} from '../utils/access';
import { SupportChatPanel } from './SupportChatPanel';

interface AddAppViewProps {
  currentUser: User | null;
  userProfile: UserProfile | null;
  profileLoading: boolean;
  onGoHome: () => void;
  onGoToLogin: () => void;
  onBrowseApps: () => void;
}

const APP_CATEGORY_OPTIONS: readonly AppCategory[] = [
  'محاسبة',
  'تعليم',
  'إسلامي',
  'أدوات',
  'أخرى',
];

const PLATFORM_OPTIONS: readonly { id: AppPlatform; label: string }[] = [
  { id: 'windows', label: 'ويندوز' },
  { id: 'android', label: 'أندرويد' },
  { id: 'ios', label: 'آيفون' },
];

const INITIAL_FORM: DeveloperAppInput = {
  nameAr: '',
  nameEn: '',
  taglineAr: '',
  descriptionAr: '',
  category: 'أدوات',
  version: '1.0.0',
  sizeMb: '',
  developerName: '',
  platforms: ['windows'],
  iconUrl: '',
  downloadUrl: '',
  featuresText: '',
};

export function AddAppView({
  currentUser,
  userProfile,
  profileLoading,
  onGoHome,
  onGoToLogin,
  onBrowseApps,
}: AddAppViewProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [showDeveloperForm, setShowDeveloperForm] = useState(false);
  const [form, setForm] = useState<DeveloperAppInput>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const isDeveloper = userProfile?.isDeveloper === true;
  const access = evaluateDeveloperAccess(currentUser, isDeveloper);
  const canShowForm = access.status === 'allowed' && showDeveloperForm;

  const togglePlatform = (platform: AppPlatform) => {
    setForm((prev) => {
      const exists = prev.platforms.includes(platform);
      const next = exists
        ? prev.platforms.filter((item) => item !== platform)
        : [...prev.platforms, platform];
      return { ...prev, platforms: next };
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentUser) {
      return;
    }
    setFormError(null);

    const validation = validateDeveloperAppForm(form);
    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }

    setSubmitting(true);
    try {
      const appId = await submitDeveloperApp(currentUser.uid, form);
      setSubmittedAppId(appId);
      setForm(INITIAL_FORM);
    } catch {
      setFormError(
        'تعذّر إرسال التطبيق حالياً. تأكد من اتصالك وصلاحيات حساب المطور وحاول مرة أخرى.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-3xl px-4 pt-10 pb-16 sm:px-6 sm:pt-12">
      <button
        type="button"
        onClick={onGoHome}
        className="mb-6 inline-flex min-h-[40px] items-center gap-2 rounded-[10px] px-1 text-sm font-semibold text-nazzel-muted transition-colors hover:text-nazzel-green cursor-pointer"
      >
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
        <span>رجوع للرئيسية</span>
      </button>

      {currentUser && profileLoading ? (
        <div className="nazzel-card flex items-center justify-center gap-3 p-12 text-sm font-semibold text-nazzel-muted">
          <Loader2 className="h-5 w-5 animate-spin text-nazzel-green" aria-hidden="true" />
          <span>جاري التحقق من صلاحيات الحساب…</span>
        </div>
      ) : !canShowForm ? (
        <div className="space-y-6">
          <div className="nazzel-card p-8 text-center sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-nazzel-green-soft text-nazzel-green">
              <Lock className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-nazzel-text">
              أضف تطبيقك
            </h1>
            <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-nazzel-muted sm:text-base">
              التقديم متاح للمطورين. تواصل مع الإدارة وهنرد عليك خلال 3 إلى 5 أيام عمل.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setChatOpen((prev) => !prev)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] bg-nazzel-green px-7 py-2.5 text-sm font-bold text-nazzel-on-primary shadow-[0_6px_18px_rgba(14,124,102,0.22)] transition-colors hover:bg-nazzel-green-hover cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>تواصل مع الإدارة</span>
              </button>

              {access.status === 'allowed' ? (
                <button
                  type="button"
                  onClick={() => setShowDeveloperForm(true)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] border border-nazzel-border bg-nazzel-card px-6 py-2.5 text-sm font-semibold text-nazzel-text transition-colors hover:bg-nazzel-bg cursor-pointer"
                >
                  <Code2 className="h-4 w-4 text-nazzel-green" aria-hidden="true" />
                  <span>فتح نموذج إضافة التطبيق</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBrowseApps}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] border border-nazzel-border bg-nazzel-card px-6 py-2.5 text-sm font-semibold text-nazzel-text transition-colors hover:bg-nazzel-bg cursor-pointer"
                >
                  تصفح التطبيقات
                </button>
              )}
            </div>

            {!currentUser && chatOpen && (
              <div
                role="status"
                className="mx-auto mt-6 max-w-md space-y-3 rounded-[11px] border border-nazzel-green/20 bg-nazzel-green-soft/70 px-4 py-4 text-sm font-medium text-nazzel-header"
              >
                <p>سجّل الدخول الأول علشان تفتح الشات مع الإدارة وتبعت بيانات تطبيقك.</p>
                <button
                  type="button"
                  onClick={onGoToLogin}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] bg-nazzel-green px-5 py-2 text-xs font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>دخول أو إنشاء حساب</span>
                </button>
              </div>
            )}
          </div>

          {currentUser && chatOpen && (
            <SupportChatPanel
              currentUser={currentUser}
              displayName={userProfile?.displayName}
              initialDraft="مرحباً، أرغب في تقديم تطبيق جديد للنشر على منصة نزّل."
              includeAppFields
              onClose={() => setChatOpen(false)}
            />
          )}
        </div>
      ) : submittedAppId ? (
        <div className="nazzel-card p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-nazzel-green-soft text-nazzel-green">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-nazzel-text">
            تم إرسال تطبيقك للمراجعة
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-[15px] leading-relaxed text-nazzel-muted">
            استلمنا بيانات التطبيق بنجاح، وسيتم مراجعته ونشره في دليل «نزّل» بعد الموافقة.
          </p>
          <p dir="ltr" className="mt-2 font-mono text-xs text-nazzel-green">
            {submittedAppId}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => setSubmittedAppId(null)}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-nazzel-green px-7 py-2.5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer"
            >
              إضافة تطبيق آخر
            </button>
            <button
              type="button"
              onClick={onBrowseApps}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] border border-nazzel-border bg-nazzel-card px-6 py-2.5 text-sm font-semibold text-nazzel-text transition-colors hover:bg-nazzel-bg cursor-pointer"
            >
              العودة للتطبيقات
            </button>
          </div>
        </div>
      ) : (
        <div className="nazzel-card p-6 sm:p-8">
          <div className="flex items-start gap-4 border-b border-nazzel-border pb-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-nazzel-green-soft text-nazzel-green">
              <Code2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-nazzel-text">إضافة تطبيق جديد</h1>
              <p className="mt-1 text-sm text-nazzel-muted">
                أدخل بيانات تطبيقك لإرساله لمراجعة فريق «نزّل» قبل النشر.
              </p>
            </div>
          </div>

          <form onSubmit={(event) => void handleSubmit(event)} noValidate className="mt-6 space-y-5">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[11px] border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="app-name-ar" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  اسم التطبيق بالعربي
                </label>
                <input
                  id="app-name-ar"
                  type="text"
                  value={form.nameAr}
                  onChange={(e) => setForm((p) => ({ ...p, nameAr: e.target.value }))}
                  placeholder="مثال: دكتور كاشير"
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                />
              </div>

              <div>
                <label htmlFor="app-name-en" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  اسم التطبيق بالإنجليزي
                </label>
                <input
                  id="app-name-en"
                  type="text"
                  dir="ltr"
                  value={form.nameEn}
                  onChange={(e) => setForm((p) => ({ ...p, nameEn: e.target.value }))}
                  placeholder="Doctor Cashier"
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="app-tagline" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                وصف مختصر
              </label>
              <input
                id="app-tagline"
                type="text"
                value={form.taglineAr}
                onChange={(e) => setForm((p) => ({ ...p, taglineAr: e.target.value }))}
                placeholder="سطر واحد يوضح فكرة التطبيق"
                className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
              />
            </div>

            <div>
              <label htmlFor="app-description" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                الوصف الكامل
              </label>
              <textarea
                id="app-description"
                rows={4}
                value={form.descriptionAr}
                onChange={(e) => setForm((p) => ({ ...p, descriptionAr: e.target.value }))}
                placeholder="اشرح مميزات التطبيق وكيف يفيد المستخدمين…"
                className="w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 py-2.5 text-sm leading-relaxed text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="app-category" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  التصنيف
                </label>
                <select
                  id="app-category"
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value as AppCategory }))
                  }
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3 text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                >
                  {APP_CATEGORY_OPTIONS.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="app-version" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  الإصدار
                </label>
                <input
                  id="app-version"
                  type="text"
                  dir="ltr"
                  value={form.version}
                  onChange={(e) => setForm((p) => ({ ...p, version: e.target.value }))}
                  placeholder="1.0.0"
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                />
              </div>

              <div>
                <label htmlFor="app-size" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  الحجم (ميجابايت)
                </label>
                <input
                  id="app-size"
                  type="number"
                  min="0"
                  step="0.1"
                  dir="ltr"
                  value={form.sizeMb}
                  onChange={(e) => setForm((p) => ({ ...p, sizeMb: e.target.value }))}
                  placeholder="45.0"
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="app-developer" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  اسم المطوّر أو الاستوديو
                </label>
                <input
                  id="app-developer"
                  type="text"
                  value={form.developerName}
                  onChange={(e) => setForm((p) => ({ ...p, developerName: e.target.value }))}
                  placeholder="اسمك أو اسم فريقك"
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  الأنظمة المدعومة
                </span>
                <div className="flex flex-wrap gap-2 pt-1">
                  {PLATFORM_OPTIONS.map((platform) => {
                    const checked = form.platforms.includes(platform.id);
                    return (
                      <button
                        key={platform.id}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => togglePlatform(platform.id)}
                        className={`min-h-[38px] rounded-[10px] px-4 text-sm font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-nazzel-green text-nazzel-on-primary'
                            : 'bg-nazzel-bg text-nazzel-muted hover:bg-nazzel-green-soft hover:text-nazzel-header'
                        }`}
                      >
                        {platform.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="app-download-url" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  رابط التحميل المباشر
                </label>
                <input
                  id="app-download-url"
                  type="url"
                  dir="ltr"
                  value={form.downloadUrl}
                  onChange={(e) => setForm((p) => ({ ...p, downloadUrl: e.target.value }))}
                  placeholder="https://example.com/setup.exe"
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                />
              </div>

              <div>
                <label htmlFor="app-icon-url" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                  رابط الأيقونة (اختياري)
                </label>
                <input
                  id="app-icon-url"
                  type="url"
                  dir="ltr"
                  value={form.iconUrl}
                  onChange={(e) => setForm((p) => ({ ...p, iconUrl: e.target.value }))}
                  placeholder="https://example.com/icon.png"
                  className="h-11 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="app-features" className="mb-1.5 block text-sm font-semibold text-nazzel-text">
                أبرز المميزات (ميزة في كل سطر)
              </label>
              <textarea
                id="app-features"
                rows={3}
                value={form.featuresText}
                onChange={(e) => setForm((p) => ({ ...p, featuresText: e.target.value }))}
                placeholder={'يعمل بدون إنترنت\nواجهة عربية سهلة'}
                className="w-full rounded-[11px] border border-nazzel-border bg-nazzel-card px-3.5 py-2.5 text-sm leading-relaxed text-nazzel-text focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[12px] bg-nazzel-green px-6 py-3 text-[15px] font-bold text-nazzel-on-primary shadow-[0_6px_18px_rgba(14,124,102,0.22)] transition-colors hover:bg-nazzel-green-hover disabled:opacity-65 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>إرسال التطبيق للمراجعة</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
