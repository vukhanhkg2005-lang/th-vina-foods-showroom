import { useState } from 'react';
import { Sliders } from 'lucide-react';
import { CatalogListDirectory } from '@/components/catalog/CatalogListDirectory';
import {
  type HeroFilterJumpPayload,
  HeroProductionPipeline,
} from '@/components/hero/HeroProductionPipeline';
import { TelemetryStrip } from '@/components/hero/TelemetryStrip';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { ProductDetailDrawer } from '@/components/product/ProductDetailDrawer';
import { ComboPresetsSection } from '@/components/quote/ComboPresetsSection';
import { QuoteBuilderDrawer } from '@/components/quote/QuoteBuilderDrawer';
import { QuoteFloatingBar } from '@/components/quote/QuoteFloatingBar';
import { LocalCatalogStudio } from '@/components/studio/LocalCatalogStudio';
import { useCatalog } from '@/hooks/useCatalog';
import { useQuoteTray } from '@/hooks/useQuoteTray';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import type { Product } from '@/types/catalog';

const IS_STUDIO_ENABLED =
  import.meta.env.DEV && import.meta.env.VITE_ENABLE_LOCAL_STUDIO !== 'false';

export function App() {
  const {
    company,
    categories,
    products,
    allProducts,
    syncState,
    activeSheetId,
    errorMessage,
    connectSheet,
    disconnectSheet,
    refreshFromSheet,
    applyStudioChanges,
  } = useCatalog();

  const {
    items: quoteItems,
    stats: quoteStats,
    customerMeta,
    setCustomerMeta,
    addItem: addToQuote,
    loadComboPreset,
    updateQuantity,
    removeItem,
    clearTray,
    getProductQuantity,
  } = useQuoteTray(products);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [drawerContextList, setDrawerContextList] = useState<Product[]>([]);
  const [quoteDrawerOpen, setQuoteDrawerOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [heroFilterJump, setHeroFilterJump] = useState<{
    payload: HeroFilterJumpPayload;
    nonce: number;
  } | null>(null);

  // Tạm khóa cuộn trang nền khi đang mở bất kỳ ngăn kéo chi tiết, phiếu báo giá hoặc Local Studio nào
  useSmoothScroll(Boolean(selectedProduct) || quoteDrawerOpen || studioOpen);

  const handleOpenProduct = (product: Product, contextList?: Product[]) => {
    setDrawerContextList(contextList && contextList.length > 0 ? contextList : products);
    setSelectedProduct(product);
  };

  const handleHeroJumpAndFilter = (payload: HeroFilterJumpPayload) => {
    setHeroFilterJump({ payload, nonce: Date.now() });
    const target = document.getElementById('danh-muc');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="grain-overlay min-h-screen overflow-x-clip bg-[#EFEAE1] text-[#141416]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-[#D95D24] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Bỏ qua đến nội dung chính
      </a>

      <Navbar
        company={company}
        quoteCount={quoteStats.totalUnits}
        onOpenQuoteDrawer={() => setQuoteDrawerOpen(true)}
      />

      <main id="main-content">
        <HeroProductionPipeline
          products={products}
          categories={categories}
          company={company}
          onJumpAndFilter={handleHeroJumpAndFilter}
        />

        <TelemetryStrip
          company={company}
          productCount={products.length}
          categoryCount={categories.length}
        />

        <ComboPresetsSection
          products={products}
          onApplyCombo={loadComboPreset}
          onOpenQuoteDrawer={() => setQuoteDrawerOpen(true)}
        />

        <CatalogListDirectory
          categories={categories}
          products={products}
          company={company}
          externalJumpFilter={heroFilterJump}
          onSelectProduct={handleOpenProduct}
          onAddToQuote={(p) => addToQuote(p)}
          getQuoteQuantity={getProductQuantity}
        />

        <Footer company={company} />
      </main>

      <QuoteFloatingBar
        items={quoteItems}
        stats={quoteStats}
        hidden={Boolean(selectedProduct) || quoteDrawerOpen || studioOpen}
        onOpenDrawer={() => setQuoteDrawerOpen(true)}
      />

      <ProductDetailDrawer
        product={selectedProduct}
        categories={categories}
        filteredList={drawerContextList.length > 0 ? drawerContextList : products}
        company={company}
        inQuoteCount={selectedProduct ? getProductQuantity(selectedProduct.id) : 0}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={(next) => setSelectedProduct(next)}
        onAddToQuote={(p, variant) => addToQuote(p, variant)}
        onOpenQuoteDrawer={() => setQuoteDrawerOpen(true)}
      />

      <QuoteBuilderDrawer
        open={quoteDrawerOpen}
        items={quoteItems}
        stats={quoteStats}
        customerMeta={customerMeta}
        company={company}
        onClose={() => setQuoteDrawerOpen(false)}
        onChangeMeta={setCustomerMeta}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onClearAll={clearTray}
      />

      {IS_STUDIO_ENABLED && (
        <>
          {!studioOpen && !selectedProduct && !quoteDrawerOpen && (
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 border border-white/15 bg-[#141416]/90 px-3 py-2 text-xs font-semibold text-[#EAE5DC] shadow-lg backdrop-blur-md transition-colors hover:border-[#D95D24] hover:bg-[#D95D24] hover:text-white"
              title="Quản trị sản phẩm & kết nối Google Sheets (Chỉ hiện trên localhost)"
            >
              <Sliders aria-hidden="true" className="h-3.5 w-3.5 text-[#FF7A3D]" />
              <span>Quản lý SP</span>
            </button>
          )}

          <LocalCatalogStudio
            open={studioOpen}
            allProducts={allProducts}
            categories={categories}
            company={company}
            syncState={syncState}
            activeSheetId={activeSheetId}
            syncError={errorMessage}
            onConnectSheet={connectSheet}
            onDisconnectSheet={disconnectSheet}
            onRefreshSheet={refreshFromSheet}
            onClose={() => setStudioOpen(false)}
            onApplyChanges={applyStudioChanges}
          />
        </>
      )}
    </div>
  );
}

export default App;
