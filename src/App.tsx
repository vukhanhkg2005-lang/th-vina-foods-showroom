import { useState } from 'react';
import { CatalogListDirectory } from '@/components/catalog/CatalogListDirectory';
import { HeroFlagshipStage } from '@/components/hero/HeroFlagshipStage';
import { TelemetryStrip } from '@/components/hero/TelemetryStrip';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { ProductDetailDrawer } from '@/components/product/ProductDetailDrawer';
import { ComboPresetsSection } from '@/components/quote/ComboPresetsSection';
import { QuoteBuilderDrawer } from '@/components/quote/QuoteBuilderDrawer';
import { QuoteFloatingBar } from '@/components/quote/QuoteFloatingBar';
import { useCatalog } from '@/hooks/useCatalog';
import { useQuoteTray } from '@/hooks/useQuoteTray';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import type { Product } from '@/types/catalog';

export function App() {
  const {
    company,
    categories,
    products,
    syncState,
    activeSheetId,
    errorMessage,
    connectSheet,
    disconnectSheet,
    refreshFromSheet,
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

  // Tạm khóa cuộn trang nền khi đang mở bất kỳ ngăn kéo chi tiết hoặc phiếu báo giá nào
  useSmoothScroll(Boolean(selectedProduct) || quoteDrawerOpen);

  const handleOpenProduct = (product: Product, contextList?: Product[]) => {
    setDrawerContextList(contextList && contextList.length > 0 ? contextList : products);
    setSelectedProduct(product);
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
        productCount={products.length}
        quoteCount={quoteStats.totalUnits}
        syncState={syncState}
        activeSheetId={activeSheetId}
        syncError={errorMessage}
        onConnectSheet={connectSheet}
        onDisconnectSheet={disconnectSheet}
        onRefreshSheet={refreshFromSheet}
        onOpenQuoteDrawer={() => setQuoteDrawerOpen(true)}
      />

      <main id="main-content">
        <HeroFlagshipStage
          products={products}
          company={company}
          totalCategories={categories.length}
          onInspectProduct={(p) => handleOpenProduct(p, products)}
          onAddToQuote={(p, variant) => addToQuote(p, variant)}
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
          onSelectProduct={handleOpenProduct}
          onAddToQuote={(p) => addToQuote(p)}
          getQuoteQuantity={getProductQuantity}
        />

        <Footer company={company} />
      </main>

      <QuoteFloatingBar
        items={quoteItems}
        stats={quoteStats}
        hidden={Boolean(selectedProduct) || quoteDrawerOpen}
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
    </div>
  );
}

export default App;
