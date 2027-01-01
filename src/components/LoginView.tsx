import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Mail,
  MailCheck,
  Lock,
  RefreshCw,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { registerWithEmail, signInWithEmail } from '../services/authService';
import { formatArabicConsoleError } from '../utils/access';
import {
  formatFirebaseAuthError,
  validateSignInForm,
  validateSignUpForm,
  type FirebaseAuthErrorDetails,
} from '../utils/auth';
import { BrandMark } from './Header';

interface LoginViewProps {
  logoText?: string;
  currentUser: User | null;
  onAuthSuccess: (mode: 'signin' | 'signup') => void;
  onSignOut: () => Promise<void>;
  onResendVerification?: () => Promise<void>;
  onRefreshVerification?: () => Promise<boolean>;
  onGoHome: () => void;
  onBrowseApps: () => void;
}

type AuthTab = 'signup' | 'signin';

export function LoginView({
  logoText = 'نزّل',
  currentUser,
  onAuthSuccess,
  onSignOut,
  onResendVerification,
  onRefreshVerification,
  onGoHome,
  onBrowseApps,
}: LoginViewProps) {
  const [activeTab, setActiveTab] = useState<AuthTab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [errorInfo, setErrorInfo] = useState<FirebaseAuthErrorDetails | null>(null);

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorInfo(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorInfo(null);

    const validation =
      activeTab === 'signup'
        ? validateSignUpForm(email, password, confirmPassword)
        : validateSignInForm(email, password);

    if (!validation.valid) {
      setErrorInfo({
        label: validation.error ?? 'تحقق من البيانات المدخلة.',
        code: '',
        message: '',
      });
      return;
    }

    setSubmitting(true);
    try {
      if (activeTab === 'signup') {
        await registerWithEmail(email, password);
        onAuthSuccess('signup');
      } else {
        await signInWithEmail(email, password);
        onAuthSuccess('signin');
      }
    } catch (error) {
      console.error(formatArabicConsoleError('فشل تسجيل الدخول أو إنشاء الحساب', error));
      setErrorInfo(formatFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (currentUser) {
    const needsVerification = currentUser.emailVerified !== true;

    const handleResendClick = async () => {
      if (!onResendVerification) {
        return;
      }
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
      if (!onRefreshVerification) {
        return;
      }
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
      <section className="mx-auto w-full max-w-lg px-4 pt-12 pb-16 sm:px-6 sm:pt-16">
        <div className="nazzel-card p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-nazzel-green-soft text-nazzel-green">
            {needsVerification ? (
              <MailCheck className="h-7 w-7" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            )}
          </div>
          <h1 className="mt-5 text-2xl font-bold text-nazzel-text">
            أنت مسجل دخول بالفعل
          </h1>
          <p
            className="mt-2 break-all text-sm font-semibold text-nazzel-green"
            dir="ltr"
          >
            {currentUser.email}
          </p>

          {needsVerification && (
            <div className="mt-5 rounded-[11px] border border-amber-200 bg-amber-50 p-4 text-right text-sm text-amber-900">
              <p className="font-bold">بريدك الإلكتروني يحتاج تأكيد</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                تقدر تتصفح المنصة عادي، بس التحميل هيتفتح بعد تأكيد بريدك من الرابط اللي اتبعتلك.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {onRefreshVerification && (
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
                )}
                {onResendVerification && (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={() => void handleResendClick()}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[9px] border border-amber-300 bg-nazzel-card px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100/60 disabled:opacity-65 cursor-pointer"
                  >
                    {resending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                    <span>إعادة إرسال الرابط</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {verifyNotice && (
            <div
              role="status"
              className={`mt-4 rounded-[10px] px-3.5 py-2.5 text-xs font-medium ${
                verifyNotice.type === 'success'
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {verifyNotice.text}
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onBrowseApps}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-nazzel-green px-7 py-2.5 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer"
            >
              تصفح التطبيقات
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] border border-nazzel-border bg-nazzel-card px-6 py-2.5 text-sm font-semibold text-nazzel-text transition-colors hover:bg-nazzel-bg cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-md px-4 pt-10 pb-16 sm:px-6 sm:pt-14">
      <button
        type="button"
        onClick={onGoHome}
        className="mb-6 inline-flex min-h-[40px] items-center gap-2 rounded-[10px] px-1 text-sm font-semibold text-nazzel-muted transition-colors hover:text-nazzel-green cursor-pointer"
      >
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
        <span>رجوع للرئيسية</span>
      </button>

      <div className="nazzel-card overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandMark size={40} inverted />
          <h1 className="mt-4 text-2xl font-bold text-nazzel-text">
            {activeTab === 'signup'
              ? `إنشاء حساب في ${logoText}`
              : `تسجيل الدخول إلى ${logoText}`}
          </h1>
          <p className="mt-1.5 text-sm text-nazzel-muted">
            {activeTab === 'signup'
              ? 'سجّل بإيميلك بسهولة خلال لحظات.'
              : 'أهلاً بعودتك — أدخل بيانات حسابك للمتابعة.'}
          </p>
        </div>

        {/* Tabs: تسجيل حساب جديد / دخول */}
        <div
          role="tablist"
          aria-label="اختيار التسجيل أو الدخول"
          className="mt-6 grid grid-cols-2 gap-1.5 rounded-[12px] bg-nazzel-bg p-1.5"
        >
          <button
            type="button"
            role="tab"
            id="tab-signin"
            aria-selected={activeTab === 'signin'}
            aria-controls="auth-form-panel"
            onClick={() => switchTab('signin')}
            className={`min-h-[42px] rounded-[9px] text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'signin'
                ? 'bg-nazzel-card text-nazzel-text border border-nazzel-border shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                : 'text-nazzel-muted hover:text-nazzel-text'
            }`}
          >
            دخول
          </button>
          <button
            type="button"
            role="tab"
            id="tab-signup"
            aria-selected={activeTab === 'signup'}
            aria-controls="auth-form-panel"
            onClick={() => switchTab('signup')}
            className={`min-h-[42px] rounded-[9px] text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'signup'
                ? 'bg-nazzel-card text-nazzel-text border border-nazzel-border shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                : 'text-nazzel-muted hover:text-nazzel-text'
            }`}
          >
            تسجيل حساب جديد
          </button>
        </div>

        <form
          id="auth-form-panel"
          role="tabpanel"
          aria-labelledby={activeTab === 'signup' ? 'tab-signup' : 'tab-signin'}
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
          className="mt-6 space-y-4"
        >
          {errorInfo && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[11px] border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <p>{errorInfo.label}</p>
                {errorInfo.code && (
                  <p dir="ltr" className="break-all text-right text-xs font-mono text-red-700/90">
                    {errorInfo.code}
                  </p>
                )}
                {errorInfo.message && errorInfo.message !== errorInfo.label && (
                  <p dir="ltr" className="break-all text-right text-xs text-red-700/80">
                    {errorInfo.message}
                  </p>
                )}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-sm font-semibold text-nazzel-text"
            >
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nazzel-muted"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                disabled={submitting}
                className="h-12 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card pr-10 pl-3.5 text-right text-sm text-nazzel-text placeholder:text-nazzel-muted/75 transition-colors focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-sm font-semibold text-nazzel-text"
            >
              كلمة المرور
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nazzel-muted"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={
                  activeTab === 'signup' ? 'new-password' : 'current-password'
                }
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                disabled={submitting}
                className="h-12 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card pr-10 pl-10 text-right text-sm text-nazzel-text placeholder:text-nazzel-muted/75 transition-colors focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-nazzel-muted transition-colors hover:text-nazzel-text cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {activeTab === 'signup' && (
              <p className="mt-1.5 text-xs text-nazzel-muted">
                استخدم 6 أحرف على الأقل.
              </p>
            )}
          </div>

          {activeTab === 'signup' && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="mb-1.5 block text-sm font-semibold text-nazzel-text"
              >
                تأكيد كلمة المرور
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nazzel-muted"
                  aria-hidden="true"
                />
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="••••••••"
                  disabled={submitting}
                  className="h-12 w-full rounded-[11px] border border-nazzel-border bg-nazzel-card pr-10 pl-10 text-right text-sm text-nazzel-text placeholder:text-nazzel-muted/75 transition-colors focus:border-nazzel-green focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'إخفاء تأكيد كلمة المرور'
                      : 'إظهار تأكيد كلمة المرور'
                  }
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-nazzel-muted transition-colors hover:text-nazzel-text cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[12px] bg-nazzel-green px-6 py-3 text-[15px] font-bold text-nazzel-on-primary shadow-[0_6px_18px_rgba(14,124,102,0.22)] transition-all hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green disabled:opacity-65 cursor-pointer"
          >
            {submitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>
              {activeTab === 'signup' ? 'تسجيل حساب جديد' : 'دخول'}
            </span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-nazzel-muted">
          التصفح متاح للجميع، والتحميل متاح بعد تسجيل الدخول وتأكيد البريد الإلكتروني.
        </p>
      </div>
    </section>
  );
}
