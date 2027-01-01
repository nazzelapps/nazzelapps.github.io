import type { User } from 'firebase/auth';
import { ArrowRight, Loader2, LogIn, MessageSquare } from 'lucide-react';
import type { UserProfile } from '../types/app';
import { SupportChatPanel } from './SupportChatPanel';

interface ContactViewProps {
  authReady: boolean;
  currentUser: User | null;
  userProfile: UserProfile | null;
  onGoHome: () => void;
  onGoToLogin: () => void;
}

export function ContactView({
  authReady,
  currentUser,
  userProfile,
  onGoHome,
  onGoToLogin,
}: ContactViewProps) {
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

      {!authReady ? (
        <div className="nazzel-card flex items-center justify-center gap-3 p-12 text-sm font-semibold text-nazzel-muted">
          <Loader2 className="h-5 w-5 animate-spin text-nazzel-green" aria-hidden="true" />
          <span>جاري التحقق من الحساب…</span>
        </div>
      ) : !currentUser ? (
        <div className="nazzel-card p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-nazzel-green-soft text-nazzel-green">
            <MessageSquare className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-nazzel-text">
            تواصل مع إدارة نزّل
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-[15px] leading-relaxed text-nazzel-muted">
            سجّل الدخول الأول علشان تفتح المحادثة مع الإدارة وتقدر تبعت رسائلك وتتابع الردود هنا مباشرة.
          </p>
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={onGoToLogin}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[12px] bg-nazzel-green px-8 py-2.5 text-sm font-bold text-nazzel-on-primary shadow-[0_6px_18px_rgba(14,124,102,0.22)] transition-colors hover:bg-nazzel-green-hover cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>دخول أو إنشاء حساب</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-nazzel-text sm:text-3xl">
              تواصل مع الإدارة
            </h1>
            <p className="mt-1.5 text-sm text-nazzel-muted sm:text-[15px]">
              ابعت رسالتك مباشرة لفريق «نزّل» وتابع الردود الفورية هنا.
            </p>
          </div>

          <SupportChatPanel
            currentUser={currentUser}
            displayName={userProfile?.displayName}
          />
        </div>
      )}
    </section>
  );
}
