import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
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

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/10 bg-[#0D0E10]/92 backdrop-blur-xl'
          : 'border-b border-white/6 bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-8">
        {/* 1. Logo gọn 1 dòng (bỏ dòng phụ MST dài trên Header, giữ ở Footer) */}
        <a
          href="#may-chu-luc"
          className="group shrink-0 whitespace-nowrap text-[#F4F0E8] focus-visible:outline-[#D95D24]"
        >
          <BrandLogo theme="dark" showSubline={false} />
        </a>

        {/* 2. Đúng 3 mục điều hướng ngắn gọn, không bao giờ rớt dòng */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-9 md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative py-1 text-sm font-medium whitespace-nowrap text-[#D2CDC3] transition-colors hover:text-white"
            >
              <span>{item.label}</span>
              <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-[#D95D24] transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* 3. Nút hành động gọn gàng (Phiếu báo giá chỉ hiện khi khách đã chọn >= 1 máy) */}
        <div className="flex shrink-0 items-center gap-2.5">
          {quoteCount > 0 && (
            <button
              type="button"
              onClick={onOpenQuoteDrawer}
              className="inline-flex items-center gap-1.5 border border-white/18 bg-white/[0.06] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#F4F0E8] transition-colors hover:border-[#D95D24] hover:bg-white/[0.12]"
              aria-label={`Mở phiếu báo giá (${quoteCount} thiết bị)`}
            >
              <ClipboardList aria-hidden="true" className="h-3.5 w-3.5 text-[#F49365]" />
              <span className="hidden sm:inline">Báo giá</span>
              <span className="tabular-specs bg-[#D95D24] px-1.5 py-0.5 text-[11px] font-bold text-white">
                {quoteCount}
              </span>
            </button>
          )}

          <a
            href={`tel:${company.hotline}`}
            className="inline-flex items-center gap-2 border-b-2 border-[#9B3B10] bg-[#D95D24] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-[background-color,transform] duration-150 hover:bg-[#C04D18] active:translate-y-[1px] sm:text-[13px]"
          >
            <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span className="tabular-specs">{company.hotlineDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            className="inline-flex h-9 w-9 items-center justify-center border border-white/16 bg-white/5 text-[#F4F0E8] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Sợi chỉ nhiệt tiến độ cuộn */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[#D95D24] via-[#F28C5A] to-[#D95D24]"
      />

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-b border-white/12 bg-[#0D0E10] px-4 py-3 text-[#F4F0E8] md:hidden">
          <div className="flex flex-col divide-y divide-white/8">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium text-[#E5E0D7]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
