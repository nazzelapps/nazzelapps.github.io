import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { AlertCircle, Loader2, MessageSquare, Send, X } from 'lucide-react';
import { sendSupportMessage, subscribeSupportMessages } from '../services/supportService';
import type { SupportMessage } from '../types/app';
import {
  getSupportMessageSenderLabel,
  resolveSupportMessageRole,
  SUPPORT_MESSAGE_MAX_LENGTH,
  validateSupportMessage,
} from '../utils/access';
import { isSafeHttpUrl } from '../utils/apps';

interface SupportChatPanelProps {
  currentUser: User;
  displayName?: string;
  initialDraft?: string;
  includeAppFields?: boolean;
  onClose?: () => void;
}

function formatMessageTime(date: Date | null): string {
  if (!date) {
    return 'الآن';
  }
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
      numberingSystem: 'latn',
    }).format(date);
  } catch {
    return '';
  }
}

export function SupportChatPanel({
  currentUser,
  displayName,
  initialDraft = '',
  includeAppFields = false,
  onClose,
}: SupportChatPanelProps) {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState(initialDraft);
  const [appName, setAppName] = useState('');
  const [appLink, setAppLink] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialDraft) {
      setDraft((prev) => (prev ? prev : initialDraft));
    }
  }, [initialDraft]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribe = subscribeSupportMessages(
      currentUser.uid,
      (nextMessages) => {
        setMessages(nextMessages);
        setLoading(false);
      },
      (arabicError) => {
        setError(arabicError);
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, [currentUser.uid]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedAppName = appName.trim();
    const trimmedAppLink = appLink.trim();

    if (includeAppFields && trimmedAppLink && !isSafeHttpUrl(trimmedAppLink)) {
      setError('رابط التطبيق لازم يبدأ بـ https:// أو http://.');
      return;
    }

    const parts: string[] = [];
    if (draft.trim()) {
      parts.push(draft.trim());
    }
    if (includeAppFields && trimmedAppName) {
      parts.push(`اسم التطبيق: ${trimmedAppName}`);
    }
    if (includeAppFields && trimmedAppLink) {
      parts.push(`رابط التطبيق: ${trimmedAppLink}`);
    }

    const composedText = parts.join('\n').trim();
    const validation = validateSupportMessage(composedText);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setSending(true);
    try {
      await sendSupportMessage({
        userId: currentUser.uid,
        userEmail: currentUser.email ?? '',
        userName: displayName,
        text: composedText,
      });
      setDraft('');
      setAppName('');
      setAppLink('');
    } catch {
      setError('تعذّر إرسال الرسالة الآن. تأكد من اتصالك وحاول مرة أخرى.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="nazzel-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 bg-nazzel-header px-5 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/12">
            <MessageSquare className="h-4.5 w-4.5 text-[var(--nazzel-accent)]" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold sm:text-base">محادثة إدارة نزّل</h2>
            <p className="text-xs text-white/75">
              اكتب رسالتك وستظهر هنا ردود الإدارة فور وصولها.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المحادثة"
            className="rounded-[8px] p-1.5 text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="h-[360px] overflow-y-auto bg-nazzel-bg/75 px-4 py-5 space-y-5 sm:px-5 sm:py-6">
        {loading && (
          <div className="flex h-full items-center justify-center gap-2 text-sm text-nazzel-muted">
            <Loader2 className="h-4 w-4 animate-spin text-nazzel-green" aria-hidden="true" />
            <span>جاري تحميل المحادثة…</span>
          </div>
        )}

        {!loading && messages.length === 0 && !error && (
          <div className="flex h-full flex-col items-center justify-center text-center text-nazzel-muted">
            <MessageSquare className="h-8 w-8 text-nazzel-green/50" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-nazzel-text">
              ابدأ المحادثة مع الإدارة
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed">
              جميع رسائلك محفوظة هنا وتصلك ردود الإدارة مباشرة في نفس المحادثة.
            </p>
          </div>
        )}

        {messages.map((msg) => {
          const role = resolveSupportMessageRole(msg, currentUser.uid);
          const isUser = role === 'user';
          const senderLabel = getSupportMessageSenderLabel(role);
          return (
            <div
              key={msg.id}
              dir="ltr"
              className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`flex max-w-[82%] flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  dir="rtl"
                  className={`rounded-[14px] px-4 py-3 text-sm leading-relaxed shadow-[0_2px_10px_rgba(11,59,50,0.07)] ${
                    isUser
                      ? 'rounded-br-[4px] bg-nazzel-green text-nazzel-on-primary'
                      : 'rounded-bl-[4px] border border-[var(--nazzel-border-strong)] bg-[var(--nazzel-surface-sunken)] text-[var(--nazzel-text)]'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-right">{msg.text}</p>
                </div>
                <div
                  dir="rtl"
                  className="mt-1.5 flex items-center gap-1.5 px-1 text-[11px] tabular-nums"
                >
                  <span
                    className={`font-bold ${
                      isUser ? 'text-nazzel-green' : 'text-nazzel-muted'
                    }`}
                  >
                    {senderLabel}
                  </span>
                  <span className="text-nazzel-muted/75" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-nazzel-muted">
                    {formatMessageTime(msg.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="border-t border-nazzel-border bg-nazzel-card p-3.5 sm:p-4 space-y-3"
      >
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {includeAppFields && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="chat-app-name"
                className="mb-1 block text-xs font-semibold text-nazzel-text"
              >
                اسم التطبيق
              </label>
              <input
                id="chat-app-name"
                type="text"
                value={appName}
                onChange={(event) => setAppName(event.target.value)}
                placeholder="مثال: دكتور كاشير"
                disabled={sending}
                className="h-10 w-full rounded-[10px] border border-nazzel-border bg-nazzel-bg/45 px-3 text-sm text-nazzel-text placeholder:text-nazzel-muted/75 focus:border-nazzel-green focus:bg-nazzel-card focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
              />
            </div>
            <div>
              <label
                htmlFor="chat-app-link"
                className="mb-1 block text-xs font-semibold text-nazzel-text"
              >
                رابط التطبيق
              </label>
              <input
                id="chat-app-link"
                type="url"
                dir="ltr"
                value={appLink}
                onChange={(event) => setAppLink(event.target.value)}
                placeholder="https://example.com/app"
                disabled={sending}
                className="h-10 w-full rounded-[10px] border border-nazzel-border bg-nazzel-bg/45 px-3 text-right text-sm text-nazzel-text placeholder:text-nazzel-muted/75 focus:border-nazzel-green focus:bg-nazzel-card focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
              />
            </div>
          </div>
        )}

        <div className="flex items-end gap-2">
          <label htmlFor="support-message-input" className="sr-only">
            اكتب رسالتك للإدارة
          </label>
          <textarea
            id="support-message-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={SUPPORT_MESSAGE_MAX_LENGTH}
            rows={2}
            placeholder="اكتب رسالتك هنا…"
            disabled={sending}
            className="flex-1 resize-none rounded-[11px] border border-nazzel-border bg-nazzel-bg/45 px-3.5 py-2.5 text-sm text-nazzel-text placeholder:text-nazzel-muted/75 focus:border-nazzel-green focus:bg-nazzel-card focus:outline-none focus:ring-2 focus:ring-nazzel-green/20 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending}
            aria-label="إرسال الرسالة"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[11px] bg-nazzel-green px-4 text-sm font-bold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover disabled:opacity-65 cursor-pointer"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span>إرسال</span>
          </button>
        </div>
      </form>
    </div>
  );
}
