import type { CompanyConfig } from '@/types/catalog';

interface TelemetryStripProps {
  company: CompanyConfig;
  productCount: number;
  categoryCount: number;
}

export function TelemetryStrip({
  company,
  productCount,
  categoryCount,
}: TelemetryStripProps) {
  const metrics = company.telemetryMetrics.map((m, index) => {
    if (index === 3) {
      return {
        ...m,
        value: String(productCount),
        unit: 'MẪU MÁY',
        label: `Trọn bộ ${categoryCount} danh mục`,
      };
    }
    return m;
  });

  return (
    <section
      id="thong-so-chuan"
      aria-label="Chỉ số kỹ thuật cốt lõi"
      className="scroll-mt-24 px-3 pt-8 sm:px-6 sm:pt-12"
    >
      <div className="mx-auto max-w-7xl border-y border-[#DDD6C8]">
        <div className="grid grid-cols-1 divide-y divide-[#DDD6C8] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-8"
            >
              <div className="flex items-baseline gap-2">
                <span className="tabular-specs font-display text-4xl font-extrabold tracking-tight text-[#171719] sm:text-5xl">
                  {metric.value}
                </span>
                <span className="tabular-specs rounded-md bg-[#EAE4D9] px-2 py-0.5 text-xs font-semibold text-[#D95D24]">
                  {metric.unit}
                </span>
              </div>

              <div className="mt-4">
                <h2 className="font-display text-base font-bold text-[#171719]">
                  {metric.label}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#57544E] sm:text-[13px]">
                  {metric.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
