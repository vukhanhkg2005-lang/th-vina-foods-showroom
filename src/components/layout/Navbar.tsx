import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { Check, Database, Menu, Phone, RefreshCw, Unplug, X } from 'lucide-react';
import type { CompanyConfig } from '@/types/catalog';
import type { SyncState } from '@/services/sheetSync';

interface NavbarProps {
  company: CompanyConfig;
  productCount: number;
  syncState: SyncState;
  activeSheetId: string;
  syncError?: string;
  onConnectSheet: (input: string) => Promise<boolean>;
  onDisconnectSheet: () => void;
  onRefreshSheet: () => Promise<void>;
}

export function Navbar({
  company,
  productCount,
  syncState,
  activeSheetId,
  syncError,
  onConnectSheet,
  onDisconnectSheet,
  onRefreshSheet,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sheetPanelOpen, setSheetPanelOpen] = useState(false);
  const [sheetInput, setSheetInput] = useState(activeSheetId);
  const [justConnected, setJustConnected] = useState(false);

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

  const isLocalDev = import.meta.env.DEV;

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetInput.trim()) return;
    const ok = await onConnectSheet(sheetInput.trim());
    if (ok) {
      setJustConnected(true);
      window.setTimeout(() => setJustConnected(false), 2200);
    }
  };

  const navItems = [
    { label: 'Sân khấu chủ lực', href: '#may-chu-luc' },
    { label: 'Sàn trưng bày thực tế', href: '#san-trung-bay' },
    { label: `12 Nhóm thiết bị (${productCount})`, href: '#danh-muc' },
    { label: 'Hệ thống 2 miền', href: '#lien-he' },
  ];

  const syncBadgeLabel =
    syncState === 'syncing'
      ? 'Đang đồng bộ…'
      : syncState === 'synced' || syncState === 'cached'
        ? 'Google Sheets Live'
        : syncState === 'error'
          ? 'Bản gốc an toàn'
          : `${productCount} máy chuẩn`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || mobileOpen || sheetPanelOpen
          ? 'border-b border-white/10 bg-[#0D0E10]/92 backdrop-blur-xl'
          : 'border-b border-white/6 bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-8">
        {/* Architectural Brand Wordmark */}
        <a
          href="#may-chu-luc"
          className="group flex items-center gap-3.5 text-[#F4F0E8] focus-visible:outline-[#D95D24]"
        >
          <span className="relative flex h-9 w-9 items-center justify-center border border-white/20 bg-[#16181D] font-industrial text-base font-extrabold tracking-wider text-[#F4F0E8] transition-colors group-hover:border-[#D95D24]">
            TH
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-[#D95D24]" />
          </span>
          <div className="leading-none">
            <div className="font-industrial text-lg font-bold tracking-wide text-[#F4F0E8] sm:text-xl">
              {company.shortBrand}
            </div>
            <div className="tabular-specs mt-0.5 text-[10px] text-[#8E8A82]">
              MST {company.taxCode}
            </div>
          </div>
        </a>

        {/* Minimal Architectural Nav Links */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative py-1 text-[13px] font-medium text-[#C8C3B9] transition-colors hover:text-white"
            >
              <span>{item.label}</span>
              <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-[#D95D24] transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {isLocalDev && (
            <button
              type="button"
              onClick={() => setSheetPanelOpen((v) => !v)}
              className="hidden items-center gap-2 border border-white/14 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#D6D1C7] transition-colors hover:border-white/28 hover:bg-white/[0.08] md:inline-flex"
              title="Đồng bộ trực tiếp với Google Sheets"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  syncState === 'synced' || syncState === 'cached'
                    ? 'bg-emerald-400'
                    : syncState === 'syncing'
                      ? 'animate-ping bg-amber-400'
                      : syncState === 'error'
                        ? 'bg-rose-400'
                        : 'bg-[#D95D24]'
                }`}
              />
              <span className="tabular-specs">{syncBadgeLabel}</span>
            </button>
          )}

          <a
            href={`tel:${company.hotline}`}
            className="inline-flex items-center gap-2 border-b-2 border-[#9B3B10] bg-[#D95D24] px-3.5 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#C04D18] active:translate-y-[1px] sm:px-4 sm:text-[13px]"
          >
            <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span className="tabular-specs">{company.hotlineDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            className="inline-flex h-9 w-9 items-center justify-center border border-white/16 bg-white/5 text-[#F4F0E8] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Thermal Amber Live Scroll Progress Filament */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[#D95D24] via-[#F28C5A] to-[#D95D24]"
      />

      {/* Localhost Google Sheets Connector Drawer */}
      {isLocalDev && sheetPanelOpen && (
        <div className="border-b border-white/12 bg-[#14161A] px-4 py-4 text-[#F4F0E8] sm:px-8">
          <div className="mx-auto max-w-[1400px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 font-display text-sm font-bold">
                  <Database aria-hidden="true" className="h-4 w-4 text-[#D95D24]" />
                  <span>Đồng bộ trực tiếp Google Sheets (Localhost)</span>
                </div>
                <p className="mt-1 text-xs text-[#A39E94]">
                  Tải file mẫu <code className="bg-white/8 px-1.5 py-0.5 font-mono text-[#F2A47E]">exports/TH_VINA_FOODS_Catalog_Master.xlsx</code> lên Google Sheets, bật quyền &ldquo;Ai có liên kết đều có thể xem&rdquo; rồi dán link vào ô dưới.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetPanelOpen(false)}
                aria-label="Đóng bảng cấu hình Sheets"
                className="p-1 text-[#A39E94] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConnectSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                name="googleSheetUrl"
                aria-label="Đường dẫn hoặc mã Google Sheets"
                autoComplete="off"
                spellCheck={false}
                value={sheetInput}
                onChange={(e) => setSheetInput(e.target.value)}
                placeholder="Dán link Google Sheets hoặc mã SHEET_ID vào đây…"
                className="flex-1 border border-white/16 bg-[#0D0E10] px-3.5 py-2 font-mono text-xs text-white placeholder:text-[#736F68]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={syncState === 'syncing'}
                  className="inline-flex items-center gap-1.5 bg-[#D95D24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C04D18] disabled:opacity-60"
                >
                  {justConnected ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <RefreshCw className={`h-3.5 w-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`} />
                  )}
                  <span>{justConnected ? 'Đã đồng bộ' : 'Đồng bộ ngay'}</span>
                </button>
                {activeSheetId && (
                  <>
                    <button
                      type="button"
                      onClick={() => void onRefreshSheet()}
                      className="border border-white/16 px-3 py-2 text-xs font-medium text-[#E5E0D7] hover:bg-white/8"
                    >
                      Làm mới
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSheetInput('');
                        onDisconnectSheet();
                      }}
                      className="inline-flex items-center gap-1 border border-rose-500/40 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
                    >
                      <Unplug className="h-3.5 w-3.5" />
                      <span>Ngắt</span>
                    </button>
                  </>
                )}
              </div>
            </form>

            {syncError && (
              <p className="mt-2 border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
                {syncError}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-b border-white/12 bg-[#0D0E10] px-4 py-4 text-[#F4F0E8] lg:hidden">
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
          {isLocalDev && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSheetPanelOpen(true);
              }}
              className="mt-3 flex w-full items-center justify-between border border-white/14 bg-white/5 px-3.5 py-2.5 text-xs text-[#CFCAC0]"
            >
              <span>Đồng bộ Google Sheets</span>
              <span className="tabular-specs">{syncBadgeLabel}</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
