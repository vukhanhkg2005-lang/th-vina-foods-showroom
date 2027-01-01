interface BrandLogoProps {
  theme?: 'dark' | 'light';
  taxCode?: string;
  showSubline?: boolean;
}

/**
 * Bộ nhận diện Logo TH VINA FOODS theo Hệ màu 2 (French Patisserie Sky & Butter):
 * Viên bo tròn mềm mại màu Nâu Espresso (#24160E), chữ TH phối Kem Sáng & Bơ Vàng (#F2C96B)
 * cùng chiếc lá/cánh lửa Xanh Trời Sớm (#DCEAF8) tươi mới, trẻ trung.
 */
export function BrandLogo({
  theme = 'light',
  taxCode = '0317851345',
  showSubline = true,
}: BrandLogoProps) {
  const isDark = theme === 'dark';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Soft Rounded Capsule Emblem */}
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform duration-200 group-hover:scale-105 ${
          isDark ? 'bg-[#F2C96B]' : 'bg-[#24160E]'
        }`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="h-6 w-6 sm:h-7 sm:w-7"
        >
          <path
            d="M12 21C12 19.067 13.567 17.5 15.5 17.5H30.5C32.433 17.5 34 19.067 34 21C34 22.933 32.433 24.5 30.5 24.5H26.2V45C26.2 46.933 24.633 48.5 22.7 48.5C20.767 48.5 19.2 46.933 19.2 45V24.5H15.5C13.567 24.5 12 22.933 12 21Z"
            fill={isDark ? '#24160E' : '#FBF9F3'}
          />
          <path
            d="M35 28.5C35 26.567 36.567 25 38.5 25C40.433 25 42 26.567 42 28.5V32.5H47V23.5C47 21.567 48.567 20 50.5 20C52.433 20 54 21.567 54 23.5V45C54 46.933 52.433 48.5 50.5 48.5C48.567 48.5 47 46.933 47 45V39H42V45C42 46.933 40.433 48.5 38.5 48.5C36.567 48.5 35 46.933 35 45V28.5Z"
            fill={isDark ? '#24160E' : '#F2C96B'}
          />
          <path
            d="M36.5 20.5C38.4 14.8 43.8 11.8 50.8 12.6C47.5 16.9 44.2 20.2 36.5 20.5Z"
            fill={isDark ? '#1F4368' : '#DCEAF8'}
          />
        </svg>
      </div>

      {/* Wordmark */}
      <div className="leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display text-[17px] font-extrabold tracking-tight sm:text-[18px] ${
              isDark ? 'text-[#FBF9F3]' : 'text-[#24160E]'
            }`}
          >
            TH VINA
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-display text-[11px] font-extrabold tracking-wide ${
              isDark
                ? 'bg-[#DCEAF8] text-[#1F4368]'
                : 'bg-[#F2C96B] text-[#24160E]'
            }`}
          >
            FOODS
          </span>
        </div>

        {showSubline && (
          <div
            className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-medium ${
              isDark ? 'text-[#C8B9AE]' : 'text-[#625246]'
            }`}
          >
            <span>Thiết bị bánh &amp; thực phẩm</span>
            <span aria-hidden="true" className="text-[#F2C96B]">
              •
            </span>
            <span className="tabular-specs">MST {taxCode}</span>
          </div>
        )}
      </div>
    </div>
  );
}
