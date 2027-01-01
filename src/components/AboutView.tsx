import { ArrowLeft } from 'lucide-react';

interface AboutViewProps {
  onGoHome: () => void;
}

export function AboutView({ onGoHome }: AboutViewProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-14 pb-8 sm:px-8 sm:pt-20">
      <article className="nazzel-card nazzel-enter p-7 sm:p-11">
        <p className="text-sm font-semibold text-nazzel-green">عن المنصة</p>
        <h1 className="mt-2 text-[clamp(1.75rem,3.5vw,2.35rem)] font-bold leading-tight text-nazzel-text">
          نزّل — تطبيقات عربية تختارها بثقة
        </h1>

        <div className="mt-6 space-y-4 text-[15px] leading-[1.85] text-nazzel-muted sm:text-base">
          <p>
            «نزّل» منصة عربية هادئة متخصصة في عرض وتحميل تطبيقات ويندوز
            وأندرويد العملية (وقريباً للآيفون)، مصمّمة لتصل إلى التطبيق الذي
            تحتاجه بسرعة ووضوح دون ضجيج أو تعقيد.
          </p>
          <p>
            يُعرض كل تطبيق مع وصف واضح باللغة العربية، وقائمة بأبرز مميزاته،
            وتفاصيل الإصدار والحجم وتاريخ آخر تحديث، حتى تتخذ قرارك بثقة قبل
            التحميل.
          </p>
          <p>
            تركّز هذه النسخة على البساطة والسرعة في استعراض التطبيقات المنشورة
            مباشرةً دون الحاجة إلى إنشاء حساب أو التنقل بين صفحات غير ضرورية.
          </p>
        </div>

        <div className="mt-9 border-t border-nazzel-border pt-7">
          <button
            type="button"
            onClick={onGoHome}
            className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-[12px] bg-nazzel-green px-7 py-3 text-[15px] font-semibold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green cursor-pointer"
          >
            <span>استعراض التطبيقات</span>
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </article>
    </div>
  );
}
