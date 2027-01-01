import { useEffect, useState } from 'react';
import { ClipboardList, Menu, Phone, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import type { CompanyConfig } from '@/types/catalog';

interface NavbarProps {
  company: CompanyConfig;
  quoteCount: number;
  onOpenQuoteDrawer: () => void;
}

export function Navbar({
  company,
  quoteCount,
  onOpenQuoteDrawer,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Combo mở tiệm', href: '#combo-mo-tiem' },
    { label: 'Sản phẩm', href: '#danh-muc' },
    { label: 'Liên hệ', href: '#lien-he' },
  ];

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-3.5">
      <div className="mx-auto max-w-[1340px]">
        <div
          className={`flex h-14 items-center justify-between gap-4 rounded-full px-3.5 transition-shadow duration-200 sm:h-15 sm:px-5 ${
            scrolled || mobileOpen
              ? 'border border-[#24160E]/10 bg-white/95 shadow-[0_10px_30px_rgba(36,22,14,0.08)]'
              : 'border border-[#24160E]/8 bg-white/88 shadow-[0_6px_20px_rgba(36,22,14,0.05)]'
          }`}
        >
          {/* 1. Logo gọn 1 dòng */}
          <a
            href="#may-chu-luc"
            className="group shrink-0 rounded-full whitespace-nowrap focus-visible:outline-[#24160E]"
          >
            <BrandLogo theme="light" showSubline={false} />
          </a>

          {/* 2. Đúng 3 mục điều hướng viên thuốc mềm mại */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-2 md:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-[#5C4B3E] transition-colors hover:bg-[#DCEAF8]/75 hover:text-[#24160E]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* 3. Cụm nút hành động bo tròn viên thuốc */}
          <div className="flex shrink-0 items-center gap-2">
            {quoteCount > 0 && (
              <button
                type="button"
                onClick={onOpenQuoteDrawer}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F2C96B] px-3.5 py-2 text-xs font-bold whitespace-nowrap text-[#24160E] shadow-xs transition-transform hover:bg-[#E7B94E] active:scale-95"
                aria-label={`Mở phiếu báo giá (${quoteCount} thiết bị)`}
              >
                <ClipboardList aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Báo giá</span>
                <span className="tabular-specs rounded-full bg-[#24160E] px-1.5 py-0.5 text-[11px] font-bold text-[#FBF9F3]">
                  {quoteCount}
                </span>
              </button>
            )}

            <a
              href={`tel:${company.hotline}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#24160E] px-4 py-2 text-xs font-bold whitespace-nowrap text-[#FBF9F3] shadow-xs transition-transform duration-150 hover:bg-[#3A261B] active:scale-95 sm:text-[13px]"
            >
              <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#F2C96B]" />
              <span className="tabular-specs">{company.hotlineDisplay}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#DCEAF8] text-[#24160E] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Menu Mobile bo tròn mềm */}
        {mobileOpen && (
          <div className="mt-2 rounded-3xl border border-[#24160E]/10 bg-white p-3 shadow-lg md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-[#24160E] hover:bg-[#DCEAF8]/60"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
