import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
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
  'TƯƠNG THÍCH ĐIỆN GIA ĐÌNH 220V & XƯỞNG 380V',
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

    // Parse pattern like "0–300", "-30", "304", "70"
    const rangeMatch = targetText.match(/^(\d+)[–-](\d+)$/);
    const signedMatch = targetText.match(/^([+-]?)(\d+)$/);

    const duration = 1150;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      if (rangeMatch) {
        const prefix = rangeMatch[1];
        const endVal = Number(rangeMatch[2]);
        setDisplay(`${prefix}–${Math.round(endVal * eased)}`);
      } else if (signedMatch) {
        const sign = signedMatch[1];
        const endVal = Number(signedMatch[2]);
        setDisplay(`${sign}${Math.round(endVal * eased)}`);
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
  const isInView = useInView(gridRef, { once: true, margin: '-80px' });

  // Scroll-Velocity Reactive Kinetic Engineering Ticker
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 45,
    stiffness: 320,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 3.8], {
    clamp: false,
  });
  const directionRef = useRef<number>(-1);

  useAnimationFrame((_, delta) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const vf = velocityFactor.get();
    if (vf < -0.1) directionRef.current = 1;
    else if (vf > 0.1) directionRef.current = -1;

    const moveBy =
      directionRef.current * 2.6 * (delta / 1000) * (1 + Math.min(4, Math.abs(vf)));
    let next = baseX.get() + moveBy;
    if (next <= -50) next += 50;
    if (next >= 0) next -= 50;
    baseX.set(next);
  });

  const marqueeTransform = useTransform(baseX, (v) => `${v}%`);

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

  return (
    <section
      id="thong-so-chuan"
      aria-label="Chuẩn mực kỹ thuật thiết bị"
      className="scroll-mt-20 bg-[#EFEAE1]"
    >
      {/* Scroll-Velocity Kinetic Industrial Specification Ribbon */}
      <div className="overflow-hidden border-b border-[#D4CDC0] bg-[#16181C] py-3 text-[#EAE5DC]">
        <motion.div
          style={{ x: marqueeTransform }}
          className="flex w-max items-center gap-8 whitespace-nowrap"
        >
          {[...RIBBON_SPECS, ...RIBBON_SPECS, ...RIBBON_SPECS, ...RIBBON_SPECS].map(
            (spec, idx) => (
              <div key={idx} className="flex items-center gap-8">
                <span className="font-industrial text-sm font-bold tracking-widest uppercase text-[#EAE5DC]">
                  {spec}
                </span>
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#D95D24]" />
              </div>
            ),
          )}
        </motion.div>
      </div>

      {/* Architectural 4-Column Hairline Telemetry Matrix (Zero Rounded SaaS Boxes) */}
      <div ref={gridRef} className="border-b border-[#D4CDC0]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 divide-y divide-[#D4CDC0] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {metrics.map((metric, idx) => (
            <div
              key={metric.label}
              className="flex flex-col justify-between px-5 py-8 sm:px-8 sm:py-11"
            >
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="tabular-specs text-[11px] font-semibold text-[#7E786E]">
                    CHỈ SỐ 0{idx + 1}
                  </span>
                  <span className="tabular-specs border border-[#D95D24]/35 bg-[#D95D24]/10 px-2 py-0.5 text-[11px] font-semibold text-[#B84814]">
                    {metric.unit}
                  </span>
                </div>

                <div className="mt-3 font-industrial text-6xl leading-none font-extrabold tracking-tight text-[#141416] sm:text-7xl">
                  <AnimatedCounter targetText={metric.value} active={isInView} />
                </div>

                {/* Animated Thermal Calibration Bar */}
                <div className="mt-4 h-[2px] w-full overflow-hidden bg-[#D8D1C4]">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isInView ? 1 : 0 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.12 * idx,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full origin-left bg-[#141416]"
                  />
                </div>
              </div>

              <div className="mt-5">
                <h2 className="font-display text-base font-bold text-[#141416]">
                  {metric.label}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5A564F] sm:text-[13px]">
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
