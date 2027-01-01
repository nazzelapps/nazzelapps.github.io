import { useEffect } from 'react';
import { LogIn, X } from 'lucide-react';
import type { DownloadAccessResult } from '../utils/access';

interface DownloadGateModalProps {
  gateState: Exclude<DownloadAccessResult, { status: 'allowed' }> | null;
  appName?: string;
  onClose: () => void;
  onGoToLogin: () => void;
}

export function DownloadGateModal({
  gateState,
  appName,
  onClose,
  onGoToLogin,
}: DownloadGateModalProps) {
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
          <LogIn className="h-7 w-7" aria-hidden="true" />
        </div>

        <h2
          id="download-gate-title"
          className="mt-5 text-xl font-bold text-nazzel-text"
        >
          سجّل الدخول للتحميل
        </h2>

        <p className="mt-2.5 text-[15px] leading-relaxed text-nazzel-muted">
          {gateState.message}
        </p>

        {appName && (
          <p className="mt-2 text-xs font-semibold text-nazzel-header">
            التطبيق المطلوب: {appName}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onGoToLogin}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-nazzel-green px-6 py-2.5 text-sm font-bold text-nazzel-on-primary shadow-[0_6px_18px_rgba(14,124,102,0.22)] transition-colors hover:bg-nazzel-green-hover cursor-pointer"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>دخول أو إنشاء حساب</span>
          </button>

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
