import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Khởi tạo cuộn mượt Lenis với quán tính nhẹ (damping tự nhiên, không gây trượt dài mất kiểm soát)
 * và tự động vô hiệu hóa nếu thiết bị người dùng bật chế độ prefers-reduced-motion.
 */
export function useSmoothScroll(paused = false): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
    }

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
