import type { ThemeSeason } from '../utils/theme';

interface SeasonDecorProps {
  season: ThemeSeason;
  seasonYear: number | null;
}

/**
 * طبقة زينة الموسم — المرحلة الأولى بترسم إطار فاضي بس، من غير أي صورة أو حركة.
 *
 * المرحلة التانية هتكمّل هنا: فوانيس رمضان، فرحة العيد، الخروف، وأرقام رأس السنة
 * اللي بتتحرك. كل حاجة هتتحط جوه الـ div ده، فمش هيحتاج أي تعديل في باقي المشروع.
 *
 * مفاتيح جاهزة:
 * - `data-season` و `data-season-year` على الـ div، وعلى <html> كمان.
 * - ألوان الزينة: --nazzel-accent / --nazzel-decor / --nazzel-decor-opacity.
 * - الـ div ثابت فوق الصفحة و pointer-events: none، فمش بيأثر على أي ضغطة أو سكرول.
 */
export function SeasonDecor({ season, seasonYear }: SeasonDecorProps) {
  const activeYear = season === 'newyear' ? seasonYear : null;

  return (
    <div
      aria-hidden="true"
      data-season={season}
      data-season-year={activeYear === null ? undefined : String(activeYear)}
      className="nazzel-season-decor"
    />
  );
}
