import { MessageSquare } from 'lucide-react';
import type { CategoryFilter, RouteState } from '../types/app';
import { BrandMark } from './Header';

interface FooterProps {
  logoText?: string;
  onNavigate: (route: RouteState) => void;
  onSelectCategory: (category: CategoryFilter) => void;
}

export function Footer({
  logoText = 'نزّل',
  onNavigate,
  onSelectCategory,
}: FooterProps) {
  return (
    <footer className="mt-20 bg-nazzel-header text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          <div>
            <div className="inline-flex items-center gap-2.5 text-xl font-bold text-white">
              <BrandMark size={28} inverted />
              <span>{logoText}</span>
            </div>
            <h2 className="mt-4 text-sm font-semibold text-white/95">عن {logoText}</h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/70">
              منصة عربية هادئة لعرض وتحميل تطبيقات ويندوز وأندرويد العملية
              الموثوقة — وقريباً للآيفون.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">روابط</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-white/75">
              <li>
                <a
                  href="#/apps"
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectCategory('الكل');
                    onNavigate({ view: 'apps' });
                  }}
                  className="transition-colors hover:text-white"
                >
                  جميع التطبيقات
                </a>
              </li>
              <li>
                <a
                  href="#/apps"
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectCategory('محاسبة');
                    onNavigate({ view: 'apps' });
                  }}
                  className="transition-colors hover:text-white"
                >
                  تطبيقات المحاسبة
                </a>
              </li>
              <li>
                <a
                  href="#/apps"
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectCategory('إسلامي');
                    onNavigate({ view: 'apps' });
                  }}
                  className="transition-colors hover:text-white"
                >
                  التطبيقات الإسلامية
                </a>
              </li>
              <li>
                <a
                  href="#/add-app"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate({ view: 'add-app' });
                  }}
                  className="transition-colors hover:text-white"
                >
                  أضف تطبيقك
                </a>
              </li>
              <li>
                <a
                  href="#/contact"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate({ view: 'contact' });
                  }}
                  className="transition-colors hover:text-white"
                >
                  تواصل
                </a>
              </li>
              <li>
                <a
                  href="#/about"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate({ view: 'about' });
                  }}
                  className="transition-colors hover:text-white"
                >
                  عن المنصة
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">تواصل</h2>
            <div className="mt-3.5 space-y-3 text-sm text-white/75">
              <p className="text-sm leading-relaxed text-white/65">
                للاستفسارات والاقتراحات وإضافة التطبيقات العربية، افتح محادثة مباشرة مع إدارة المنصة.
              </p>
              <a
                href="#/contact"
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate({ view: 'contact' });
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/25 bg-white/[0.08] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/[0.16]"
              >
                <MessageSquare className="h-4 w-4 text-[var(--nazzel-accent)]" aria-hidden="true" />
                <span>تواصل مع الإدارة</span>
              </a>
            </div>
          </div>
        </div>

        <div className="nazzel-footer-bottom mt-10 border-t border-white/10 pt-6 text-center text-xs text-white/60">
          © {new Date().getFullYear()} {logoText} — منصة تطبيقات عربية. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
