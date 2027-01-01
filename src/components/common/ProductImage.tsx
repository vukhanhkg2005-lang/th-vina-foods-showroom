import { useEffect, useState } from 'react';
import { getDriveFallbackImageUrl, resolveProductImageUrl } from '@/utils/format';

interface ProductImageProps {
  src: string;
  alt: string;
  fallbackCategorySlug?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  width?: number;
  height?: number;
}

export function ProductImage({
  src,
  alt,
  fallbackCategorySlug = 'lo-nuong-banh',
  className = '',
  loading = 'lazy',
  fetchPriority,
  width = 640,
  height = 640,
}: ProductImageProps) {
  const localFallback = `/images/categories/${fallbackCategorySlug}.webp`;
  const primaryUrl = resolveProductImageUrl(src, localFallback);
  const driveSecondaryUrl = getDriveFallbackImageUrl(src);

  const [currentSrc, setCurrentSrc] = useState(primaryUrl);
  const [triedSecondary, setTriedSecondary] = useState(false);

  useEffect(() => {
    setCurrentSrc(resolveProductImageUrl(src, localFallback));
    setTriedSecondary(false);
  }, [src, localFallback]);

  const handleError = () => {
    if (!triedSecondary && driveSecondaryUrl && currentSrc !== driveSecondaryUrl) {
      setTriedSecondary(true);
      setCurrentSrc(driveSecondaryUrl);
      return;
    }
    if (currentSrc !== localFallback) {
      setCurrentSrc(localFallback);
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      onError={handleError}
      className={className}
    />
  );
}
