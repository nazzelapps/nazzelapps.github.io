import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogIn,
  MailCheck,
  RefreshCw,
  X,
} from 'lucide-react';
import type { DownloadAccessResult } from '../utils/access';

interface DownloadGateModalProps {
  gateState: Exclude<DownloadAccessResult, { status: 'allowed' }> | null;
  appName?: string;
  userEmail?: string | null;
  onClose: () => void;
  onGoToLogin: () => void;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<boolean>;
}

export function DownloadGateModal({
  gateState,
  appName,
  userEmail,
  onClose,
  onGoToLogin,
  onResendVerification,
  onRefreshVerification,
}: DownloadGateModalProps) {
  const [resending, setResending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    setFeedback(null);
  }, [gateState]);

  useEffect(() => {
    if (!gateState) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gateState, onClose]);

  if (!gateState) {
    return null;
  }

  const isAuthRequired = gateState.status === 'require_auth';

  const handleResend = async () => {
    setFeedback(null);
    setResending(true);
    try {
      await onResendVerification();
      setFeedback({
        type: 'success',
        text: 'تم إرسال رابط تأكيد جديد إلى بريدك الإلكتروني.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'تعذّر إرسال رابط التأكيد الآن. انتظر قليلاً وحاول مرة أخرى.',
      });
    } finally {
      setResending(false);
    }
  };

  const handleRefresh = async () => {
    setFeedback(null);
    setRefreshing(true);
    try {
      const verified = await onRefreshVerification();
      if (!verified) {
        setFeedback({
          type: 'error',
          text: 'البريد الإلكتروني لسه مش متأكد. افتح الرابط في بريدك وحاول تاني.',
        });
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'تعذّر تحديث حالة الحساب الآن. حاول مرة أخرى.',
      });
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06241E]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="nazzel-card relative w-full max-w-md p-6 text-center sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الرسالة"
          className="absolute left-3.5 top-3.5 rounded-[8px] p-1.5 text-nazzel-muted transition-colors hover:bg-nazzel-bg hover:text-nazzel-text cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-nazzel-green-soft text-nazzel-green">
          {isAuthRequired ? (
            <LogIn className="h-7 w-7" aria-hidden="true" />
          ) : (
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          )}
        </div>

        <h2
          id="download-gate-title"
          className="mt-5 text-xl font-bold text-nazzel-text"
        >
          {isAuthRequired
            ? 'سجّل الدخول للتحميل'
            : 'أكّد بريدك الإلكتروني أولاً'}
        </h2>

        <p className="mt-2.5 text-[15px] leading-relaxed text-nazzel-muted">
          {gateState.message}
        </p>

        {appName && (
          <p className="mt-2 text-xs font-semibold text-nazzel-header">
            التطبيق المطلوب: {appName}
          </p>
        )}

        {!isAuthRequired && userEmail && (
          <p
            dir="ltr"
            className="mt-2 break-all text-xs font-semibold text-nazzel-green"
          >
            {userEmail}
          </p>
        )}

        {feedback && (
          <div
            role="status"
            className={`mt-4 flex items-start gap-2 rounded-[10px] px-3.5 py-2.5 text-right text-xs font-medium ${
              feedback.type === 'success'
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            )}
            <span className="leading-snug">{feedback.text}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {isAuthRequired ? (
            <button
              type="button"
              onClick={onGoToLogin}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-nazzel-green px-6 py-2.5 text-sm font-bold text-nazzel-on-primary shadow-[0_6px_18px_rgba(14,124,102,0.22)] transition-colors hover:bg-nazzel-green-hover cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>دخول أو إنشاء حساب</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={refreshing}
                onClick={() => void handleRefresh()}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-nazzel-green px-6 py-2.5 text-sm font-bold text-nazzel-on-primary shadow-[0_6px_18px_rgba(14,124,102,0.22)] transition-colors hover:bg-nazzel-green-hover disabled:opacity-65 cursor-pointer"
              >
                {refreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                )}
                <span>أكّدت الإيميل — تحقّق الآن</span>
              </button>

              <button
                type="button"
                disabled={resending}
                onClick={() => void handleResend()}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] border border-nazzel-border bg-nazzel-card px-5 py-2 text-sm font-semibold text-nazzel-text transition-colors hover:bg-nazzel-bg disabled:opacity-65 cursor-pointer"
              >
                {resending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>إعادة إرسال رابط التأكيد</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-[12px] px-5 py-2 text-sm font-semibold text-nazzel-muted transition-colors hover:bg-nazzel-bg hover:text-nazzel-text cursor-pointer"
          >
            متابعة التصفح
          </button>
        </div>
      </div>
    </div>
  );
}
