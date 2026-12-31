import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Khởi tạo cuộn mượt Lenis cho trang chính:
 * - Bỏ qua hoàn toàn các vùng có gắn [data-lenis-prevent] (như Drawer chi tiết sản phẩm, bảng cuộn nội bộ).
 * - Khi mở Modal/Drawer (paused = true), tạm ngắt bộ bắt sự kiện wheel của Lenis và khóa cuộn body gốc
 *   để con lăn chuột (mouse wheel / trackpad) bên trong Drawer hoạt động mượt tự nhiên 100% của trình duyệt.
 */
export function useSmoothScroll(paused = false): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (paused) {
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
      };
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      prevent: (node) => Boolean(node?.closest?.('[data-lenis-prevent]')),
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [paused]);
}
