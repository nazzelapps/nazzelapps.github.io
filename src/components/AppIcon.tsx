import { useState } from 'react';
import type { AppCategory } from '../types/app';
import { getAppInitial, isSafeImageSource } from '../utils/apps';

interface AppIconProps {
  nameAr: string;
  iconUrl: string;
  category?: AppCategory;
  size?: 'md' | 'card' | 'lg' | 'xl';
  inverted?: boolean;
}

const CATEGORY_COLORS: Record<AppCategory, string> = {
  'محاسبة': 'bg-nazzel-green',
  'إسلامي': 'bg-[#0B4F42]',
  'تعليم': 'bg-[#1D5B79]',
  'أدوات': 'bg-[#354B54]',
  'أخرى': 'bg-[#2C6B5E]',
};

export function AppIcon({
  nameAr,
  iconUrl,
  category = 'محاسبة',
  size = 'card',
  inverted = false,
}: AppIconProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const canShowImage = Boolean(iconUrl && isSafeImageSource(iconUrl) && !imageFailed);
  const initial = getAppInitial(nameAr);

  const boxClasses =
    size === 'xl'
      ? 'h-20 w-20 sm:h-24 sm:w-24 rounded-[14px] text-4xl sm:text-[42px]'
      : size === 'lg'
        ? 'h-20 w-20 rounded-[14px] text-3xl'
        : size === 'card'
          ? 'h-16 w-16 rounded-[14px] text-[26px]'
          : 'h-14 w-14 rounded-[12px] text-2xl';

  if (canShowImage) {
    return (
      <div
        className={`${boxClasses} shrink-0 overflow-hidden ${
          inverted ? 'bg-white/95' : 'bg-nazzel-green-soft'
        } flex items-center justify-center`}
      >
        <img
          src={iconUrl}
          alt={`أيقونة تطبيق ${nameAr}`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      </div>
    );
  }

  const toneClass = inverted
    ? 'bg-white text-[#0B1528] shadow-[0_10px_24px_rgba(0,0,0,0.18)]'
    : `${CATEGORY_COLORS[category]} ${category === 'محاسبة' ? 'text-nazzel-on-primary' : 'text-white'} shadow-[0_6px_16px_rgba(0,0,0,0.18)]`;

  return (
    <div
      aria-hidden="true"
      className={`${boxClasses} ${toneClass} shrink-0 select-none font-bold flex items-center justify-center`}
    >
      <span className="leading-none -translate-y-[1px]">{initial}</span>
    </div>
  );
}
