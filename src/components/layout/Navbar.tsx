import { useState } from 'react';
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sheetPanelOpen, setSheetPanelOpen] = useState(false);
  const [sheetInput, setSheetInput] = useState(activeSheetId);
  const [justConnected, setJustConnected] = useState(false);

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
    { label: 'Máy chủ lực', href: '#may-chu-luc' },
    { label: 'Chuẩn kỹ thuật', href: '#thong-so-chuan' },
    { label: `12 Danh mục (${productCount})`, href: '#danh-muc' },
    { label: 'Liên hệ 2 miền', href: '#lien-he' },
  ];

  const syncBadgeLabel =
    syncState === 'syncing'
      ? 'Đang đồng bộ Sheets…'
      : syncState === 'synced' || syncState === 'cached'
        ? 'Đã đồng bộ Sheets'
        : syncState === 'error'
          ? 'Dữ liệu gốc an toàn'
          : `${productCount} mẫu chuẩn`;

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto max-w-7xl">
        <nav
          aria-label="Điều hướng chính"
          className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#141416]/90 px-3.5 py-2.5 text-[#F6F2EA] shadow-[0_12px_32px_rgba(20,20,22,0.18)] backdrop-blur-xl sm:rounded-full sm:px-5"
        >
          {/* Brand Identity */}
          <a
            href="#may-chu-luc"
            className="flex items-center gap-3 rounded-full focus-visible:outline-[#D95D24]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-[#2C2E35] to-[#1A1B1F] font-display text-xs font-extrabold tracking-tight text-[#F6F2EA]">
              TH
            </span>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold tracking-tight text-[#F6F2EA] sm:text-[15px]">
                {company.shortBrand}
              </div>
              <div className="tabular-specs hidden text-[11px] text-[#A5A19A] sm:block">
                MST {company.taxCode}
              </div>
            </div>
          </a>

          {/* Desktop Navigation Pills */}
          <div className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#D5D0C7] transition-colors hover:bg-white/8 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Right Actions: Hybrid Data Status (Dev / Connected) + Direct Call CTA */}
          <div className="flex items-center gap-2">
            {isLocalDev ? (
              <button
                type="button"
                onClick={() => setSheetPanelOpen((v) => !v)}
                className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-medium text-[#D8D3CA] transition-colors hover:bg-white/12 md:inline-flex"
                title="Cấu hình đồng bộ Google Sheets (Chế độ máy chủ bộ)"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    syncState === 'synced' || syncState === 'cached'
                      ? 'bg-emerald-400'
                      : syncState === 'syncing'
                        ? 'animate-pulse bg-amber-400'
                        : syncState === 'error'
                          ? 'bg-rose-400'
                          : 'bg-[#9E9990]'
                  }`}
                />
                <span>{syncBadgeLabel}</span>
              </button>
            ) : activeSheetId ? (
              <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#CFCAC0] md:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>Dữ liệu trực tuyến</span>
              </span>
            ) : null}

            <a
              href={`tel:${company.hotline}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#D95D24] px-3.5 py-2 text-xs font-semibold text-white transition-transform duration-150 hover:bg-[#BF4D19] active:scale-[0.98] sm:px-4 sm:text-[13px]"
            >
              <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span className="tabular-specs">{company.hotlineDisplay}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/6 text-[#F6F2EA] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        {/* Localhost Zero-Login Google Sheets Quick Connector Panel */}
        {isLocalDev && sheetPanelOpen && (
          <div className="mt-2 rounded-2xl border border-[#DDD6C8] bg-white p-4 text-[#171719] shadow-xl">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 font-display text-sm font-bold">
                  <Database className="h-4 w-4 text-[#D95D24]" />
                  <span>Kết nối nhanh Google Sheets (Chế độ Localhost)</span>
                </div>
                <p className="mt-0.5 text-xs text-[#57544E]">
                  Tải file mẫu <code className="rounded bg-[#F6F2EA] px-1.5 py-0.5 font-mono">exports/TH_VINA_FOODS_Catalog_Master.xlsx</code> lên Google Sheets, bật chia sẻ &ldquo;Ai có liên kết đều có thể xem&rdquo; rồi dán link vào bên dưới.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetPanelOpen(false)}
                className="rounded-lg p-1 text-[#57544E] hover:bg-[#F6F2EA]"
                aria-label="Đóng bảng cấu hình Sheets"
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
                className="flex-1 rounded-xl border border-[#DDD6C8] bg-[#F6F2EA] px-3.5 py-2 font-mono text-xs text-[#171719] placeholder:text-[#8A857C]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={syncState === 'syncing'}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#141416] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2B30] disabled:opacity-60"
                >
                  {justConnected ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <RefreshCw className={`h-3.5 w-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`} />}
                  <span>{justConnected ? 'Đã đồng bộ' : 'Đồng bộ ngay'}</span>
                </button>
                {activeSheetId && (
                  <>
                    <button
                      type="button"
                      onClick={() => void onRefreshSheet()}
                      className="rounded-xl border border-[#DDD6C8] px-3 py-2 text-xs font-medium text-[#171719] hover:bg-[#F6F2EA]"
                    >
                      Làm mới
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSheetInput('');
                        onDisconnectSheet();
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <Unplug className="h-3.5 w-3.5" />
                      <span>Ngắt</span>
                    </button>
                  </>
                )}
              </div>
            </form>

            {syncError && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
                {syncError}
              </p>
            )}
          </div>
        )}

        {/* Mobile Dropdown Menu */}
        {mobileOpen && (
          <div className="mt-2 rounded-2xl border border-white/12 bg-[#141416]/96 p-3 text-[#F6F2EA] shadow-xl backdrop-blur-xl lg:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E5E0D7] hover:bg-white/8"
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
                className="mt-2 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-[#CFCAC0]"
              >
                <span>Đồng bộ Google Sheets</span>
                <span className="tabular-specs">{syncBadgeLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
