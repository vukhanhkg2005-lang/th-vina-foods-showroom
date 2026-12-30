/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_SHEET_ID?: string;
  readonly VITE_GOOGLE_SHEET_PRODUCTS_TAB?: string;
  readonly VITE_GOOGLE_SHEET_COMPANY_TAB?: string;
  readonly VITE_ENABLE_LOCAL_STUDIO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
