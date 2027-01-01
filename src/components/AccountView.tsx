import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  AppWindow,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MailCheck,
  RefreshCw,
  Save,
  User as UserIcon,
} from 'lucide-react';
import { changeUserPassword, updateUserDisplayName } from '../services/authService';
import type { AppEntry, UserProfile } from '../types/app';
import { formatArabicConsoleError } from '../utils/access';
import { formatArabicDate, formatArabicDateTime } from '../utils/account';
import {
  formatFirebaseAuthError,
  validateChangePasswordForm,
  type FirebaseAuthErrorDetails,
} from '../utils/auth';

interface AccountViewProps {
  authReady: boolean;
  currentUser: User | null;
  userProfile: UserProfile | null;
  profileLoading: boolean;
  apps: AppEntry[];
  onProfileUpdated: (profile: UserProfile) => void;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onGoHome: () => void;
  onGoToLogin: () => void;
  onBrowseApps: () => void;
  onSelectApp: (appId: string) => void;
}

export function AccountView({
  authReady,
  currentUser,
  userProfile,
  profileLoading,
  apps,
  onProfileUpdated,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
  onGoHome,
  onGoToLogin,
  onBrowseApps,
  onSelectApp,
}: AccountViewProps) {
  const [nameInput, setNameInput] = useState(userProfile?.displayName ?? '');
  const [savingName, setSavingName] = useState(false);
  const [nameNotice, setNameNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<FirebaseAuthErrorDetails | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const [resending, setResending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (userProfile?.displayName) {
      setNameInput(userProfile.displayName);
    }
  }, [userProfile?.displayName]);

  if (!authReady || (currentUser && profileLoading && !userProfile)) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 pt-12 pb-16 sm:px-6">
        <div className="nazzel-card flex items-center justify-center gap-3 p-10 text-sm font-semibold text-nazzel-muted">
          <Loader2 className="h-5 w-5 animate-spin text-nazzel-green" aria-hidden="true" />
          <span>جاري تحميل بيانات حسابك…</span>
        </div>
      </section>
    );
  }

  if (!currentUser) {
    return (
      <section className="mx-auto w-full max-w-lg px-4 pt-12 pb-16 sm:px-6 sm:pt-16">
        <button
          type="button"
          onClick={onGoHome}
          className="mb-6 inline-flex min-h-[40px] items-center gap-2 rounded-[10px] px-1 text-sm font-semibold text-nazzel-muted transition-colors hover:text-nazzel-green cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>رجوع للرئيسية</span>
        </button>

        <div className="nazzel-card p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-nazzel-green-soft text-nazzel-green">
            <UserIcon className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-nazzel-text">صفحة حسابي</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-nazzel-muted">
            سجّل الدخول أو أنشئ حساب جديد علشان تتابع بياناتك وسجل التطبيقات اللي حمّلتها.
          </p>
          <button
            type="button"
            onClick={onGoToLogin}
            className="mt-7 inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-nazzel-green px-7 py-2.5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer sm:w-auto"
          >
            تسجيل الدخول / إنشاء حساب
          </button>
        </div>
      </section>
    );
  }

  const email = userProfile?.email || currentUser.email || '';
  const displayName = userProfile?.displayName || 'مستخدم نزّل';
  const createdAtLabel = formatArabicDate(
    userProfile?.createdAt ?? currentUser.metadata?.creationTime ?? null,
  );
  const needsVerification = currentUser.emailVerified !== true;
  const totalDownloads = userProfile?.downloadsCount ?? 0;
  const uniqueAppsCount = userProfile?.uniqueAppsCount ?? 0;
  const history = userProfile?.downloadHistory ?? [];
  const availableAppIds = new Set(apps.map((entry) => entry.id));

  const handleSaveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNameNotice(null);
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setNameNotice({ type: 'error', text: 'اكتب اسم صحيح قبل الحفظ.' });
      return;
    }
    setSavingName(true);
    try {
      const savedName = await updateUserDisplayName(currentUser, cleaned);
      if (userProfile) {
        onProfileUpdated({ ...userProfile, displayName: savedName });
      }
      setNameInput(savedName);
      setNameNotice({ type: 'success', text: 'تم تحديث الاسم بنجاح.' });
    } catch {
      setNameNotice({
        type: 'error',
        text: 'تعذّر حفظ الاسم الآن. تأكد من اتصالك وحاول مرة أخرى.',
      });
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    const validation = validateChangePasswordForm(
      currentPassword,
      newPassword,
      confirmNewPassword,
    );
    if (!validation.valid) {
      setPasswordError({
        label: validation.error ?? 'تحقق من كلمات المرور المدخلة.',
        code: '',
        message: '',
      });
      return;
    }

    setChangingPassword(true);
    try {
      await changeUserPassword(currentUser, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSuccess('تم تغيير كلمة المرور بنجاح.');
    } catch (error) {
      console.error(formatArabicConsoleError('فشل تغيير كلمة المرور من صفحة حسابي', error));
      setPasswordError(formatFirebaseAuthError(error));
    } finally {
      setChangingPassword(false);
    }
  };

  const handleResendClick = async () => {
    setVerifyNotice(null);
    setResending(true);
    try {
      await onResendVerification();
      setVerifyNotice({
        type: 'success',
        text: 'تم إرسال رابط تأكيد جديد إلى بريدك الإلكتروني.',
      });
    } catch {
      setVerifyNotice({
        type: 'error',
        text: 'تعذّر إرسال رابط التأكيد الآن. حاول مرة أخرى بعد قليل.',
      });
    } finally {
      setResending(false);
    }
  };

  const handleRefreshClick = async () => {
    setVerifyNotice(null);
    setRefreshing(true);
    try {
      const verified = await onRefreshVerification();
      if (verified) {
        setVerifyNotice({
          type: 'success',
          text: 'تم تأكيد بريدك الإلكتروني بنجاح. تقدر تحمّل التطبيقات دلوقتي.',
        });
      } else {
        setVerifyNotice({
          type: 'error',
          text: 'البريد الإلكتروني لسه مش متأكد. افتح الرابط المرسل لإيميلك وجرّب تاني.',
        });
      }
    } catch {
      setVerifyNotice({
        type: 'error',
        text: 'تعذّر تحديث حالة التأكيد الآن.',
      });
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-[10px] px-1 text-sm font-semibold text-nazzel-muted transition-colors hover:text-nazzel-green cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>رجوع للرئيسية</span>
        </button>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-nazzel-border bg-nazzel-card px-4 text-xs font-semibold text-nazzel-text transition-colors hover:bg-nazzel-bg cursor-pointer sm:text-sm"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      <header className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-nazzel-header text-xl font-bold text-white shadow-[0_6px_18px_rgba(11,59,50,0.18)]">
          {Array.from(displayName.trim())[0]?.toUpperCase() || 'ن'}
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-nazzel-text sm:text-3xl">حسابي</h1>
          <p className="mt-0.5 truncate text-sm text-nazzel-muted">
            إدارة بياناتك الشخصية، تغيير كلمة المرور، ومتابعة سجل التحميلات.
          </p>
        </div>
      </header>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="nazzel-card flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-nazzel-green-soft text-nazzel-green">
            <AppWindow className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-nazzel-muted">عدد التطبيقات التي حمّلتها</p>
            <p className="mt-0.5 text-2xl font-bold text-nazzel-text tabular-nums">
              {uniqueAppsCount}
            </p>
          </div>
        </div>

        <div className="nazzel-card flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-[#E7EEF3] text-[#334E68]">
            <Download className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-nazzel-muted">إجمالي مرات التحميل</p>
            <p className="mt-0.5 text-2xl font-bold text-nazzel-text tabular-nums">
              {totalDownloads}
            </p>
          </div>
        </div>
      </div>

      {/* Email verification prompt if needed */}
      {needsVerification && (
        <div className="mb-6 rounded-[14px] border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <div className="flex items-start gap-3">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-bold">بريدك الإلكتروني يحتاج تأكيد</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                أكّد بريدك الإلكتروني من الرابط المرسل لك علشان تقدر تحمّل التطبيقات ويتسجّل نشاطك هنا.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={refreshing}
                  onClick={() => void handleRefreshClick()}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[9px] bg-nazzel-green px-3.5 py-1.5 text-xs font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover disabled:opacity-65 cursor-pointer"
                >
                  {refreshing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>تحقّق الآن</span>
                </button>
                <button
                  type="button"
                  disabled={resending}
                  onClick={() => void handleResendClick()}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[9px] border border-amber-300 bg-nazzel-card px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100/60 disabled:opacity-65 cursor-pointer"
                >
                  {resending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>إعادة إرسال الرابط</span>
                </button>
              </div>
              {verifyNotice && (
                <p
                  role="status"
                  className={`mt-3 text-xs font-semibold ${
                    verifyNotice.type === 'success' ? 'text-emerald-800' : 'text-red-800'
                  }`}
                >
                  {verifyNotice.text}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* User Profile Card */}
        <div className="nazzel-card p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <UserIcon className="h-5 w-5 text-nazzel-green" aria-hidden="true" />
            <h2 className="text-lg font-bold text-nazzel-text">بيانات الحساب</h2>
          </div>

          <form onSubmit={(event) => void handleSaveName(event)} className="space-y-2.5">
            <label
              htmlFor="account-display-name"
              className="block text-xs font-semibold text-nazzel-muted"
            >
              الاسم
            </label>
            <div className="flex gap-2">
              <input
                id="account-display-name"
                type="text"
                maxLength={60}
                value={nameInput}
                onChange={(event) => setNameInput(event.target.value)}
                disabled={savingName}
                className="h-11 flex-1 rounded-[10px] border border-nazzel-border bg-nazzel-bg/45 px-3.5 text-sm text-nazzel-text focus:border-nazzel-green focus:bg-nazzel-card focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={savingName || !nameInput.trim() || nameInput.trim() === displayName}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[10px] bg-nazzel-green px-4 text-xs font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover disabled:opacity-55 cursor-pointer"
              >
                {savingName ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>حفظ</span>
              </button>
            </div>
            {nameNotice && (
              <p
                role="status"
                className={`text-xs font-semibold ${
                  nameNotice.type === 'success' ? 'text-nazzel-green' : 'text-red-700'
                }`}
              >
                {nameNotice.text}
              </p>
            )}
          </form>

          <dl className="space-y-3.5 border-t border-nazzel-border pt-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-nazzel-muted" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <dt className="text-xs font-semibold text-nazzel-muted">البريد الإلكتروني</dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-2">
                  <span dir="ltr" className="break-all font-medium text-nazzel-text">
                    {email}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11px] font-bold ${
                      needsVerification
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-nazzel-green-soft text-nazzel-green'
                    }`}
                  >
                    {needsVerification ? 'غير مؤكّد' : 'مؤكّد'}
                  </span>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-nazzel-muted" aria-hidden="true" />
              <div>
                <dt className="text-xs font-semibold text-nazzel-muted">تاريخ التسجيل</dt>
                <dd className="mt-0.5 font-medium text-nazzel-text tabular-nums">
                  {createdAtLabel}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Change Password Card */}
        <div className="nazzel-card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-nazzel-green" aria-hidden="true" />
            <h2 className="text-lg font-bold text-nazzel-text">تغيير كلمة المرور</h2>
          </div>

          <form onSubmit={(event) => void handlePasswordSubmit(event)} noValidate className="space-y-3.5">
            {passwordError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p>{passwordError.label}</p>
                  {passwordError.code && (
                    <p dir="ltr" className="break-all text-right font-mono text-[11px] text-red-700/90">
                      {passwordError.code}
                    </p>
                  )}
                </div>
              </div>
            )}

            {passwordSuccess && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-[10px] border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-900"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="account-current-password"
                className="mb-1 block text-xs font-semibold text-nazzel-muted"
              >
                كلمة المرور الحالية
              </label>
              <div className="relative">
                <input
                  id="account-current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  dir="ltr"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  disabled={changingPassword}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-[10px] border border-nazzel-border bg-nazzel-bg/45 pr-3.5 pl-10 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:bg-nazzel-card focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label={showCurrentPassword ? 'إخفاء كلمة المرور الحالية' : 'إظهار كلمة المرور الحالية'}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-nazzel-muted hover:text-nazzel-text cursor-pointer"
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="account-new-password"
                className="mb-1 block text-xs font-semibold text-nazzel-muted"
              >
                كلمة المرور الجديدة
              </label>
              <div className="relative">
                <input
                  id="account-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  dir="ltr"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  disabled={changingPassword}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-[10px] border border-nazzel-border bg-nazzel-bg/45 pr-3.5 pl-10 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:bg-nazzel-card focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'إخفاء كلمة المرور الجديدة' : 'إظهار كلمة المرور الجديدة'}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-nazzel-muted hover:text-nazzel-text cursor-pointer"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="account-confirm-new-password"
                className="mb-1 block text-xs font-semibold text-nazzel-muted"
              >
                تأكيد كلمة المرور الجديدة
              </label>
              <div className="relative">
                <input
                  id="account-confirm-new-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  dir="ltr"
                  value={confirmNewPassword}
                  onChange={(event) => setConfirmNewPassword(event.target.value)}
                  disabled={changingPassword}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-[10px] border border-nazzel-border bg-nazzel-bg/45 pr-3.5 pl-10 text-right text-sm text-nazzel-text focus:border-nazzel-green focus:bg-nazzel-card focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'إخفاء تأكيد كلمة المرور الجديدة' : 'إظهار تأكيد كلمة المرور الجديدة'}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-nazzel-muted hover:text-nazzel-text cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="mt-1 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[11px] bg-nazzel-green px-5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover disabled:opacity-65 cursor-pointer"
            >
              {changingPassword && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>تحديث كلمة المرور</span>
            </button>
          </form>
        </div>
      </div>

      {/* Download History */}
      <div className="nazzel-card mt-6 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-nazzel-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-nazzel-green" aria-hidden="true" />
            <h2 className="text-lg font-bold text-nazzel-text">سجل التحميلات</h2>
          </div>
          {history.length > 0 && (
            <span className="text-xs font-semibold text-nazzel-muted tabular-nums">
              {history.length} عملية
            </span>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Download className="h-9 w-9 text-nazzel-green/45" aria-hidden="true" />
            <p className="mt-3 text-sm font-bold text-nazzel-text">لسه مفيش تحميلات مسجّلة</p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-nazzel-muted">
              أي تطبيق هتحمّله من المنصة هيظهر هنا تلقائيًا مع تاريخ ووقت التحميل.
            </p>
            <button
              type="button"
              onClick={onBrowseApps}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-[10px] bg-nazzel-green px-5 text-xs font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer"
            >
              تصفح التطبيقات
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-nazzel-border">
            {history.map((item, index) => {
              const canOpenApp = availableAppIds.has(item.appId);
              return (
                <li
                  key={`${item.appId}-${item.downloadedAt}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition-colors hover:bg-nazzel-bg/45"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-nazzel-green-soft text-sm font-bold text-nazzel-green">
                      {Array.from(item.appName.trim())[0]?.toUpperCase() || 'ن'}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-nazzel-text">{item.appName}</p>
                      <p className="mt-0.5 text-xs text-nazzel-muted tabular-nums">
                        {formatArabicDateTime(item.downloadedAt)}
                      </p>
                    </div>
                  </div>
                  {canOpenApp && (
                    <button
                      type="button"
                      onClick={() => onSelectApp(item.appId)}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-[8px] border border-nazzel-border bg-nazzel-card px-3 text-xs font-semibold text-nazzel-green transition-colors hover:bg-nazzel-green-soft cursor-pointer"
                    >
                      <span>عرض التطبيق</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
