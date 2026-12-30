import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BASELINE_CATEGORIES,
  BASELINE_COMPANY,
  BASELINE_PRODUCTS,
  type CatalogSnapshot,
  getConfiguredSheetId,
  loadCachedCatalog,
  saveCustomSheetId,
  syncFromGoogleSheets,
} from '@/services/sheetSync';

export interface UseCatalogReturn extends CatalogSnapshot {
  refreshFromSheet: () => Promise<void>;
  connectSheet: (sheetUrlOrId: string) => Promise<boolean>;
  disconnectSheet: () => void;
}

export function useCatalog(): UseCatalogReturn {
  const initialSheetId = useMemo(() => getConfiguredSheetId(), []);

  const [snapshot, setSnapshot] = useState<CatalogSnapshot>(() => {
    const cached = loadCachedCatalog(initialSheetId);
    if (cached) {
      return {
        company: cached.company,
        categories: BASELINE_CATEGORIES,
        products: cached.products,
        syncState: 'cached',
        lastSyncedAt: cached.syncedAt,
        activeSheetId: initialSheetId,
      };
    }

    return {
      company: BASELINE_COMPANY,
      categories: BASELINE_CATEGORIES,
      products: BASELINE_PRODUCTS.filter((p) => p.status === 'active'),
      syncState: initialSheetId ? 'syncing' : 'baseline',
      lastSyncedAt: null,
      activeSheetId: initialSheetId,
    };
  });

  const runSync = useCallback(async (targetSheetId: string, signal?: AbortSignal) => {
    if (!targetSheetId) {
      setSnapshot({
        company: BASELINE_COMPANY,
        categories: BASELINE_CATEGORIES,
        products: BASELINE_PRODUCTS.filter((p) => p.status === 'active'),
        syncState: 'baseline',
        lastSyncedAt: null,
        activeSheetId: '',
      });
      return;
    }

    setSnapshot((prev) => ({
      ...prev,
      syncState: 'syncing',
      activeSheetId: targetSheetId,
      errorMessage: undefined,
    }));

    try {
      const result = await syncFromGoogleSheets(targetSheetId, signal);
      setSnapshot({
        company: result.company,
        categories: BASELINE_CATEGORIES,
        products: result.products,
        syncState: 'synced',
        lastSyncedAt: result.syncedAt,
        activeSheetId: targetSheetId,
      });
    } catch (err) {
      if (signal?.aborted) return;
      const message = err instanceof Error ? err.message : 'Không thể kết nối Google Sheets.';
      setSnapshot((prev) => ({
        ...prev,
        syncState: 'error',
        activeSheetId: targetSheetId,
        errorMessage: message,
      }));
    }
  }, []);

  useEffect(() => {
    if (!initialSheetId) return;
    const controller = new AbortController();
    void runSync(initialSheetId, controller.signal);
    return () => controller.abort();
  }, [initialSheetId, runSync]);

  const refreshFromSheet = useCallback(async () => {
    if (!snapshot.activeSheetId) return;
    await runSync(snapshot.activeSheetId);
  }, [runSync, snapshot.activeSheetId]);

  const connectSheet = useCallback(
    async (sheetUrlOrId: string): Promise<boolean> => {
      const parsedId = saveCustomSheetId(sheetUrlOrId);
      if (!parsedId) {
        setSnapshot((prev) => ({
          ...prev,
          syncState: 'error',
          errorMessage: 'Đường dẫn hoặc mã Google Sheets không hợp lệ.',
        }));
        return false;
      }

      try {
        setSnapshot((prev) => ({
          ...prev,
          syncState: 'syncing',
          activeSheetId: parsedId,
          errorMessage: undefined,
        }));
        const result = await syncFromGoogleSheets(parsedId);
        setSnapshot({
          company: result.company,
          categories: BASELINE_CATEGORIES,
          products: result.products,
          syncState: 'synced',
          lastSyncedAt: result.syncedAt,
          activeSheetId: parsedId,
        });
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Kết nối Google Sheets thất bại.';
        setSnapshot((prev) => ({
          ...prev,
          syncState: 'error',
          activeSheetId: parsedId,
          errorMessage: message,
        }));
        return false;
      }
    },
    [],
  );

  const disconnectSheet = useCallback(() => {
    saveCustomSheetId('');
    setSnapshot({
      company: BASELINE_COMPANY,
      categories: BASELINE_CATEGORIES,
      products: BASELINE_PRODUCTS.filter((p) => p.status === 'active'),
      syncState: 'baseline',
      lastSyncedAt: null,
      activeSheetId: '',
    });
  }, []);

  return {
    ...snapshot,
    refreshFromSheet,
    connectSheet,
    disconnectSheet,
  };
}
