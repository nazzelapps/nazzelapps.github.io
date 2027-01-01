import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Check, Share2 } from 'lucide-react';
import type { AppEntry } from '../types/app';
import { buildAppShareUrl, shareApp } from '../utils/share';

type ShareFeedback =
  | { kind: 'idle' }
  | { kind: 'success'; message: string }
  | { kind: 'error'; message: string };

interface ShareAppButtonProps {
  app: AppEntry;
  /** detail = زرار كبير في صفحة التطبيق، card = زرار أيقونة صغير في كارت التطبيق */
  variant?: 'detail' | 'card';
}

const FEEDBACK_DURATION_MS = 4000;

export function ShareAppButton({ app, variant = 'detail' }: ShareAppButtonProps) {
  const [feedback, setFeedback] = useState<ShareFeedback>({ kind: 'idle' });
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  const shareUrl = buildAppShareUrl(app.id);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showFeedback = (next: ShareFeedback) => {
    setFeedback(next);
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setFeedback({ kind: 'idle' });
    }, FEEDBACK_DURATION_MS);
  };

  const handleShare = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      const result = await shareApp({
        title: app.nameAr,
        text: app.taglineAr,
        url: shareUrl,
      });
      if (result.status === 'copied') {
        showFeedback({ kind: 'success', message: 'تم نسخ الرابط' });
      } else if (result.status === 'failed') {
        showFeedback({ kind: 'error', message: result.message });
      } else {
        // شارك من شيت النظام أو قفل الشيت بنفسه — مفيش رسالة محتاجة تظهر.
        showFeedback({ kind: 'idle' });
      }
    } finally {
      setBusy(false);
    }
  };

  const isCard = variant === 'card';

  const button = isCard ? (
    <button
      type="button"
      onClick={() => void handleShare()}
      aria-label={`مشاركة تطبيق ${app.nameAr}`}
      aria-busy={busy}
      title="مشاركة"
      className="inline-flex min-h-[44px] w-11 shrink-0 items-center justify-center rounded-lg border border-nazzel-border bg-transparent text-nazzel-text transition-colors duration-200 hover:bg-nazzel-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
    >
      {feedback.kind === 'success' ? (
        <Check className="h-4 w-4 text-nazzel-green" aria-hidden="true" />
      ) : (
        <Share2 className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  ) : (
    <button
      type="button"
      onClick={() => void handleShare()}
      aria-label={`مشاركة تطبيق ${app.nameAr}`}
      aria-busy={busy}
      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-nazzel-border bg-transparent px-6 py-3 text-base font-semibold text-nazzel-text whitespace-nowrap transition-colors duration-200 hover:bg-nazzel-surface-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green sm:w-auto sm:min-w-[160px] cursor-pointer"
    >
      <Share2 className="h-5 w-5" aria-hidden="true" />
      <span>مشاركة</span>
    </button>
  );

  if (feedback.kind === 'idle') {
    return button;
  }

  if (isCard) {
    // الإشعار بيتعمل portal على body عشان الكارت فيه transform، وده بيخلي position: fixed
    // يتحسب جوه الكارت بدل الشاشة.
    const toast =
      typeof document === 'undefined'
        ? null
        : createPortal(
            <div
              role={feedback.kind === 'error' ? 'alert' : 'status'}
              aria-live={feedback.kind === 'error' ? 'assertive' : 'polite'}
              className="fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-[12px] bg-nazzel-header px-4 py-3.5 text-sm font-medium text-white shadow-[0_14px_34px_rgba(11,59,50,0.3)]"
            >
              {feedback.kind === 'error' ? (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nazzel-accent)]"
                  aria-hidden="true"
                />
              ) : (
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nazzel-accent)]"
                  aria-hidden="true"
                />
              )}
              <span className="flex-1 leading-snug">
                {feedback.message}
                {feedback.kind === 'error' && (
                  <span
                    dir="ltr"
                    className="mt-1 block select-all break-all font-mono text-xs text-white/80"
                  >
                    {shareUrl}
                  </span>
                )}
              </span>
            </div>,
            document.body,
          );

    return (
      <>
        {button}
        {toast}
      </>
    );
  }

  return (
    <>
      {button}
      <span
        role={feedback.kind === 'error' ? 'alert' : 'status'}
        aria-live={feedback.kind === 'error' ? 'assertive' : 'polite'}
        className={`inline-flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold ${
          feedback.kind === 'error' ? 'text-nazzel-danger' : 'text-nazzel-green'
        }`}
      >
        {feedback.kind === 'error' ? (
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{feedback.message}</span>
        {feedback.kind === 'error' && (
          <span
            dir="ltr"
            className="select-all break-all rounded-md border border-nazzel-border bg-nazzel-surface-hover px-2 py-1 font-mono text-xs font-normal text-nazzel-text"
          >
            {shareUrl}
          </span>
        )}
      </span>
    </>
  );
}
