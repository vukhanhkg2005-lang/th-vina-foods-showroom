import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import type { CompanyConfig } from '@/types/catalog';

interface TelemetryStripProps {
  company: CompanyConfig;
  productCount: number;
  categoryCount: number;
}

const RIBBON_SPECS = [
  'THÉP KHÔNG GỈ INOX 304 CHUẨN THỰC PHẨM',
  'MÁY NÉN LẠNH SECOP NHẬP KHẨU ĐỨC',
  'ĐỐI LƯU PHUN SƯƠNG TỰ ĐỘNG 0–300°C',
  'ĐIỆN GIA ĐÌNH 220V & CÔNG NGHIỆP 380V',
  'BẢO HÀNH KỸ THUẬT 2 MIỀN NAM – BẮC',
];

function AnimatedCounter({
  targetText,
  active,
}: {
  targetText: string;
  active: boolean;
}) {
  const [display, setDisplay] = useState(targetText);

  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(targetText);
      return;
    }

    const rangeMatch = targetText.match(/^(\d+)[–-](\d+)$/);
    const signedMatch = targetText.match(/^([+-]?)(\d+)$/);

    const duration = 950;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      if (rangeMatch) {
        setDisplay(`${rangeMatch[1]}–${Math.round(Number(rangeMatch[2]) * eased)}`);
      } else if (signedMatch) {
        setDisplay(`${signedMatch[1]}${Math.round(Number(signedMatch[2]) * eased)}`);
      } else {
        setDisplay(targetText);
      }

      if (t < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [active, targetText]);

  return <>{display}</>;
}

export function TelemetryStrip({
  company,
  productCount,
  categoryCount,
}: TelemetryStripProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(gridRef, { once: true, margin: '-60px' });

  const metrics = company.telemetryMetrics.map((m, index) => {
    if (index === 3) {
      return {
        ...m,
        value: String(productCount),
        unit: 'THIẾT BỊ',
        label: `Đồng bộ ${categoryCount} dây chuyền`,
      };
    }
    return m;
  });

  const repeatedSpecs = [...RIBBON_SPECS, ...RIBBON_SPECS];

  return (
    <section
      id="thong-so-chuan"
      aria-label="Chuẩn mực kỹ thuật thiết bị"
      className="scroll-mt-20 bg-[#FBF9F3]"
    >
      {/* Pure GPU CSS Marquee Ribbon (0% JS main-thread cost while scrolling) */}
      <div className="overflow-hidden bg-[#24160E] py-3 text-[#FBF9F3]">
        <div className="gpu-marquee flex w-max items-center">
          {[0, 1].map((groupIdx) => (
            <div key={groupIdx} className="flex items-center gap-8 pr-8 whitespace-nowrap">
              {repeatedSpecs.map((spec, idx) => (
                <div key={idx} className="flex items-center gap-8">
                  <span className="font-display text-xs font-bold tracking-wider uppercase text-[#FBF9F3]">
                    {spec}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#F2C96B]"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 4 Soft Rounded Telemetry Cards */}
      <div ref={gridRef} className="mx-auto max-w-[1340px] px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col justify-between rounded-3xl border border-[#E7E0CF] bg-white p-6 shadow-[0_6px_20px_rgba(36,22,14,0.03)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-industrial text-5xl leading-none font-extrabold tracking-tight text-[#24160E] sm:text-6xl">
                    <AnimatedCounter targetText={metric.value} active={isInView} />
                  </span>
                  <span className="tabular-specs rounded-full bg-[#DCEAF8] px-3 py-1 text-xs font-bold text-[#1F4368]">
                    {metric.unit}
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t border-[#EFE9DC] pt-3.5">
                <h2 className="font-display text-sm font-bold text-[#24160E] sm:text-base">
                  {metric.label}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#625246]">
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
