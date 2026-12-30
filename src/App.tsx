import { HeroFlagshipStage } from '@/components/hero/HeroFlagshipStage';
import { TelemetryStrip } from '@/components/hero/TelemetryStrip';
import { CatalogOverviewPreview } from '@/components/layout/CatalogOverviewPreview';
import { Navbar } from '@/components/layout/Navbar';
import { useCatalog } from '@/hooks/useCatalog';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

export function App() {
  useSmoothScroll(false);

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

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F6F2EA] text-[#171719]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-[#D95D24] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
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
        />

        <TelemetryStrip
          company={company}
          productCount={products.length}
          categoryCount={categories.length}
        />

        <CatalogOverviewPreview
          categories={categories}
          products={products}
          company={company}
        />
      </main>
    </div>
  );
}

export default App;
