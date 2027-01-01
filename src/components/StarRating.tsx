import { useState } from 'react';

const STAR_PATH =
  'M12 2.6l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.4l-5.84 3.07 1.11-6.5L2.55 9.47l6.53-.95z';

const SIZE_PX = {
  xs: 12,
  sm: 14,
  md: 18,
  lg: 24,
  xl: 34,
} as const;

type StarSize = keyof typeof SIZE_PX;

interface StarRatingProps {
  value: number;
  size?: StarSize;
  className?: string;
  label?: string;
}

/** عرض نجوم ثابتة بدعم النصف نجمة (تعبئة جزئية بدون أي مكتبة). */
export function StarRating({
  value,
  size = 'sm',
  className = '',
  label,
}: StarRatingProps) {
  const px = SIZE_PX[size];
  const clamped = Math.min(5, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={label ?? `التقييم ${clamped.toFixed(1)} من 5`}
      dir="rtl"
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.min(1, Math.max(0, clamped - index));
        return (
          <span
            key={index}
            className="relative inline-block shrink-0"
            style={{ width: px, height: px }}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="absolute inset-0 h-full w-full text-nazzel-border-strong/55"
              focusable="false"
            >
              <path d={STAR_PATH} fill="currentColor" opacity="0.55" />
            </svg>
            {fill > 0 && (
              <span
                className="absolute top-0 bottom-0 overflow-hidden"
                style={{ insetInlineStart: 0, width: `${fill * 100}%` }}
              >
                <svg
                  viewBox="0 0 24 24"
                  style={{ width: px, height: px }}
                  className="block text-[#F59E0B]"
                  focusable="false"
                >
                  <path d={STAR_PATH} fill="currentColor" />
                </svg>
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

interface StarPickerProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  size?: StarSize;
  className?: string;
}

/** اختيار النجوم (1-5) — أزرار حقيقية تعمل بالكيبورد. */
export function StarPicker({
  value,
  onChange,
  disabled = false,
  size = 'xl',
  className = '',
}: StarPickerProps) {
  const [hovered, setHovered] = useState(0);
  const px = SIZE_PX[size];
  const active = hovered || value;

  return (
    <div
      role="radiogroup"
      aria-label="اختر تقييمك من 5 نجوم"
      className={`inline-flex items-center gap-1 ${className}`}
      dir="rtl"
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isOn = star <= active;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} من 5`}
            disabled={disabled}
            onMouseEnter={() => setHovered(star)}
            onFocus={() => setHovered(star)}
            onBlur={() => setHovered(0)}
            onClick={() => onChange(star)}
            className={`rounded-md p-0.5 transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nazzel-green disabled:cursor-not-allowed disabled:opacity-60 ${
              disabled ? '' : 'cursor-pointer'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              style={{ width: px, height: px }}
              className={`block ${
                isOn ? 'text-[#F59E0B]' : 'text-nazzel-border-strong/60'
              }`}
              aria-hidden="true"
              focusable="false"
            >
              <path d={STAR_PATH} fill="currentColor" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
