interface BrandLogoProps {
  theme?: 'dark' | 'light';
  taxCode?: string;
  showSubline?: boolean;
}

/**
 * Bộ nhận diện Logo TH VINA FOODS thiết kế mới:
 * Hiện đại, trẻ trung, năng động với biểu tượng Monogram TH bo tròn kết hợp cánh lửa nhiệt / bông lúa vàng cam,
 * đi kèm cụm chữ TH VINA FOODS khỏe khoắn.
 */
export function BrandLogo({
  theme = 'dark',
  taxCode = '0317851345',
  showSubline = true,
}: BrandLogoProps) {
  const isDark = theme === 'dark';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Dynamic Vector Emblem */}
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF531D] via-[#FF772B] to-[#F59E0B] shadow-[0_6px_18px_rgba(255,95,36,0.34)] transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11">
        {/* Subtle inner glass sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[1px] rounded-[11px] border border-white/25 bg-gradient-to-b from-white/18 to-transparent"
        />

        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="relative z-10 h-7 w-7 sm:h-8 sm:w-8"
        >
          {/* Stylized energetic rounded T */}
          <path
            d="M11 20.5C11 18.567 12.567 17 14.5 17H30.5C32.433 17 34 18.567 34 20.5C34 22.433 32.433 24 30.5 24H25.8V45.5C25.8 47.433 24.233 49 22.3 49C20.367 49 18.8 47.433 18.8 45.5V24H14.5C12.567 24 11 22.433 11 20.5Z"
            fill="white"
          />
          {/* Stylized dynamic H connected in rhythm */}
          <path
            d="M34.8 28.5C34.8 26.567 36.367 25 38.3 25C40.233 25 41.8 26.567 41.8 28.5V32.5H47V23.5C47 21.567 48.567 20 50.5 20C52.433 20 54 21.567 54 23.5V45.5C54 47.433 52.433 49 50.5 49C48.567 49 47 47.433 47 45.5V39H41.8V45.5C41.8 47.433 40.233 49 38.3 49C36.367 49 34.8 47.433 34.8 45.5V28.5Z"
            fill="white"
          />
          {/* Rising culinary flame / golden wheat leaf accent */}
          <path
            d="M36.5 20.5C38.4 14.8 43.8 11.8 50.8 12.6C47.5 16.9 44.2 20.2 36.5 20.5Z"
            fill="#FFF7ED"
          />
        </svg>
      </div>

      {/* Modern Youthful Wordmark Lockup */}
      <div className="leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display text-[17px] font-extrabold tracking-tight sm:text-[19px] ${
              isDark ? 'text-white' : 'text-[#141416]'
            }`}
          >
            TH VINA
          </span>
          <span className="rounded-md bg-gradient-to-r from-[#FF5B22] to-[#F0781E] px-1.5 py-0.5 font-display text-[11px] font-extrabold tracking-wider text-white sm:text-xs">
            FOODS
          </span>
        </div>

        {showSubline && (
          <div
            className={`mt-1 flex items-center gap-1.5 text-[10px] font-medium sm:text-[11px] ${
              isDark ? 'text-[#9E9A91]' : 'text-[#5A564F]'
            }`}
          >
            <span>Food &amp; Bakery Machinery</span>
            <span aria-hidden="true" className="text-[#FF6B2C]">
              •
            </span>
            <span className="tabular-specs">MST {taxCode}</span>
          </div>
        )}
      </div>
    </div>
  );
}
