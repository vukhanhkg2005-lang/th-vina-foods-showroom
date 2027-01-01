import { useEffect } from 'react';

/**
 * Để đạt tốc độ cuộn tối đa 120fps / 144fps mượt gốc trên GPU compositor của trình duyệt,
 * không dùng JS chặn sự kiện `wheel` trên trang chính; chỉ khóa cuộn `overflow: hidden`
 * trên body khi đang mở Ngăn kéo thông số, Phiếu báo giá hoặc Local Studio.
 */
export function useSmoothScroll(locked = false): void {
  useEffect(() => {
    if (typeof window === 'undefined' || !locked) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [locked]);
}
