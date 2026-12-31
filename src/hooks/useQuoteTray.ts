import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  Product,
  ProductVariant,
  QuoteCustomerMeta,
  QuoteTrayEntry,
  ResolvedQuoteItem,
} from '@/types/catalog';
import { formatProductPrice } from '@/utils/format';

const TRAY_STORAGE_KEY = 'th_vina_foods_quote_tray_v1';
const META_STORAGE_KEY = 'th_vina_foods_quote_meta_v1';

export interface QuoteSummaryStats {
  totalDistinctItems: number;
  totalUnits: number;
  totalPowerKw: number;
  strict380vCount: number;
  flexible220or380Count: number;
  pure220vCount: number;
  gasCount: number;
  requires3Phase: boolean;
  highSinglePhaseLoad: boolean;
  pricedUnitsCount: number;
  unpricedUnitsCount: number;
  knownSubtotalVnd: number;
}

export function makeQuoteEntryKey(productId: string, variantId?: string): string {
  return `${productId}::${variantId || 'default'}`;
}

export function useQuoteTray(products: Product[]) {
  const [entries, setEntries] = useState<QuoteTrayEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(TRAY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as QuoteTrayEntry[];
      return Array.isArray(parsed) ? parsed.filter((e) => e.productId && e.quantity > 0) : [];
    } catch {
      return [];
    }
  });

  const [customerMeta, setCustomerMeta] = useState<QuoteCustomerMeta>(() => {
    if (typeof window === 'undefined') {
      return { customerName: '', customerPhone: '', installLocation: '', note: '' };
    }
    try {
      const raw = window.localStorage.getItem(META_STORAGE_KEY);
      if (!raw) {
        return { customerName: '', customerPhone: '', installLocation: '', note: '' };
      }
      return {
        customerName: '',
        customerPhone: '',
        installLocation: '',
        note: '',
        ...(JSON.parse(raw) as Partial<QuoteCustomerMeta>),
      };
    } catch {
      return { customerName: '', customerPhone: '', installLocation: '', note: '' };
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(TRAY_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage quota errors
    }
  }, [entries]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(customerMeta));
    } catch {
      // ignore
    }
  }, [customerMeta]);

  const productMap = useMemo(() => {
    const m = new Map<string, Product>();
    for (const p of products) m.set(p.id, p);
    return m;
  }, [products]);

  const items: ResolvedQuoteItem[] = useMemo(() => {
    const resolved: ResolvedQuoteItem[] = [];
    for (const entry of entries) {
      const prod = productMap.get(entry.productId);
      if (!prod) continue;
      const variant = entry.variantId
        ? prod.variants?.find((v) => v.id === entry.variantId)
        : prod.variants?.[0];

      const sku = variant?.sku || prod.sku;
      const voltage = variant?.voltage || prod.voltage;
      const powerKw = variant?.powerKw ?? prod.powerKw;
      const powerLabel =
        variant?.powerKw !== undefined ? `${variant.powerKw} kW` : prod.powerLabel;
      const dimensions = variant?.dimensions || prod.dimensions;
      const price = variant?.price ?? prod.price;

      resolved.push({
        ...entry,
        variantId: variant?.id ?? entry.variantId,
        variantLabel: variant?.label ?? entry.variantLabel,
        sku,
        name: prod.name,
        image: prod.image,
        categoryId: prod.categoryId,
        voltage,
        powerKw,
        powerLabel,
        dimensions,
        capacityLabel: prod.capacityLabel,
        price,
      });
    }
    return resolved;
  }, [entries, productMap]);

  const stats: QuoteSummaryStats = useMemo(() => {
    let totalUnits = 0;
    let totalPowerKw = 0;
    let strict380vCount = 0;
    let flexible220or380Count = 0;
    let pure220vCount = 0;
    let gasCount = 0;
    let pricedUnitsCount = 0;
    let unpricedUnitsCount = 0;
    let knownSubtotalVnd = 0;

    for (const item of items) {
      const qty = item.quantity;
      totalUnits += qty;
      totalPowerKw += (Number.isFinite(item.powerKw) ? item.powerKw : 0) * qty;

      if (item.voltage === '380V') strict380vCount += qty;
      else if (item.voltage === '220V/380V') flexible220or380Count += qty;
      else if (item.voltage === 'Gas + 220V') gasCount += qty;
      else if (item.voltage === '220V') pure220vCount += qty;

      const formatted = formatProductPrice(item.price);
      if (!formatted.isContact && formatted.numericValue !== null) {
        pricedUnitsCount += qty;
        knownSubtotalVnd += formatted.numericValue * qty;
      } else {
        unpricedUnitsCount += qty;
      }
    }

    const roundedKw = Math.round(totalPowerKw * 100) / 100;
    return {
      totalDistinctItems: items.length,
      totalUnits,
      totalPowerKw: roundedKw,
      strict380vCount,
      flexible220or380Count,
      pure220vCount,
      gasCount,
      requires3Phase: strict380vCount > 0,
      highSinglePhaseLoad: strict380vCount === 0 && roundedKw >= 12,
      pricedUnitsCount,
      unpricedUnitsCount,
      knownSubtotalVnd,
    };
  }, [items]);

  const addItem = useCallback(
    (product: Product, variant?: ProductVariant | null, quantity = 1) => {
      const chosenVariant = variant ?? product.variants?.[0] ?? undefined;
      const key = makeQuoteEntryKey(product.id, chosenVariant?.id);

      setEntries((prev) => {
        const existingIdx = prev.findIndex((e) => e.key === key);
        if (existingIdx >= 0) {
          const next = [...prev];
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: Math.min(99, next[existingIdx].quantity + quantity),
          };
          return next;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            variantId: chosenVariant?.id,
            variantLabel: chosenVariant?.label,
            quantity: Math.max(1, quantity),
          },
        ];
      });
    },
    [],
  );

  const loadComboPreset = useCallback(
    (presetItems: { productId: string; variantId?: string; quantity?: number }[]) => {
      setEntries((prev) => {
        const map = new Map<string, QuoteTrayEntry>();
        for (const e of prev) map.set(e.key, e);

        for (const preset of presetItems) {
          const prod = productMap.get(preset.productId);
          if (!prod) continue;
          const variant = preset.variantId
            ? prod.variants?.find((v) => v.id === preset.variantId)
            : prod.variants?.[0];
          const key = makeQuoteEntryKey(prod.id, variant?.id);
          if (!map.has(key)) {
            map.set(key, {
              key,
              productId: prod.id,
              variantId: variant?.id,
              variantLabel: variant?.label,
              quantity: preset.quantity ?? 1,
            });
          }
        }
        return Array.from(map.values());
      });
    },
    [productMap],
  );

  const updateQuantity = useCallback((key: string, nextQuantity: number) => {
    setEntries((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((e) => e.key !== key);
      }
      return prev.map((e) =>
        e.key === key ? { ...e, quantity: Math.min(99, nextQuantity) } : e,
      );
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setEntries((prev) => prev.filter((e) => e.key !== key));
  }, []);

  const clearTray = useCallback(() => {
    setEntries([]);
  }, []);

  const getProductQuantity = useCallback(
    (productId: string): number => {
      let sum = 0;
      for (const e of entries) {
        if (e.productId === productId) sum += e.quantity;
      }
      return sum;
    },
    [entries],
  );

  return {
    items,
    stats,
    customerMeta,
    setCustomerMeta,
    addItem,
    loadComboPreset,
    updateQuantity,
    removeItem,
    clearTray,
    getProductQuantity,
  };
}
