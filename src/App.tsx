import { useState } from 'react';
import { CatalogListDirectory } from '@/components/catalog/CatalogListDirectory';
import { HeroFlagshipStage } from '@/components/hero/HeroFlagshipStage';
import { TelemetryStrip } from '@/components/hero/TelemetryStrip';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { ProductDetailDrawer } from '@/components/product/ProductDetailDrawer';
import { useCatalog } from '@/hooks/useCatalog';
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

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [drawerContextList, setDrawerContextList] = useState<Product[]>([]);

  // Tạm dừng cuộn trang nền khi đang mở ngăn kéo thông số thiết bị
  useSmoothScroll(Boolean(selectedProduct));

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
        syncState={syncState}
        activeSheetId={activeSheetId}
        syncError={errorMessage}
        onConnectSheet={connectSheet}
        onDisconnectSheet={disconnectSheet}
        onRefreshSheet={refreshFromSheet}
      />

      <main id="main-content">
        <HeroFlagshipStage
          products={products}
          company={company}
          totalCategories={categories.length}
          onInspectProduct={(p) => handleOpenProduct(p, products)}
        />

        <TelemetryStrip
          company={company}
          productCount={products.length}
          categoryCount={categories.length}
        />

        <CatalogListDirectory
          categories={categories}
          products={products}
          company={company}
          onSelectProduct={handleOpenProduct}
        />

        <Footer company={company} />
      </main>

      <ProductDetailDrawer
        product={selectedProduct}
        categories={categories}
        filteredList={drawerContextList.length > 0 ? drawerContextList : products}
        company={company}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={(next) => setSelectedProduct(next)}
      />
    </div>
  );
}

export default App;
