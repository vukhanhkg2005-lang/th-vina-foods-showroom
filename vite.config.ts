import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Vite Dev Middleware chỉ chạy ở môi trường máy cá nhân (localhost `npm run dev`).
 * Cho phép giao diện Local Catalog Studio lưu thẳng thay đổi vào `src/data/products.json`,
 * `src/data/company.json` và tải ảnh sản phẩm mới vào `public/images/products/` không cần đăng nhập.
 * Khi build production (`npm run build`), plugin này hoàn toàn không tồn tại trong gói tĩnh `dist/`.
 */
function localCatalogStudioDevPlugin(): Plugin {
  return {
    name: 'th-vina-local-catalog-studio',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__studio/save-catalog', async (req, res) => {
        const remote = req.socket.remoteAddress || '';
        const isLoopback =
          remote === '127.0.0.1' ||
          remote === '::1' ||
          remote === '::ffff:127.0.0.1';

        if (!isLoopback || req.method !== 'POST') {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Chỉ cho phép lưu từ máy cục bộ (localhost).' }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const body = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
            products?: unknown[];
            company?: Record<string, unknown>;
          };

          const dataDir = path.resolve(__dirname, './src/data');
          if (Array.isArray(body.products)) {
            await fs.writeFile(
              path.join(dataDir, 'products.json'),
              `${JSON.stringify(body.products, null, 2)}\n`,
              'utf-8',
            );
          }
          if (body.company && typeof body.company === 'object') {
            await fs.writeFile(
              path.join(dataDir, 'company.json'),
              `${JSON.stringify(body.company, null, 2)}\n`,
              'utf-8',
            );
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              error: err instanceof Error ? err.message : 'Lỗi ghi file dữ liệu.',
            }),
          );
        }
      });

      server.middlewares.use('/__studio/upload-image', async (req, res) => {
        const remote = req.socket.remoteAddress || '';
        const isLoopback =
          remote === '127.0.0.1' ||
          remote === '::1' ||
          remote === '::ffff:127.0.0.1';

        if (!isLoopback || req.method !== 'POST') {
          res.statusCode = 403;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Forbidden' }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
            fileName: string;
            dataUrl: string;
          };

          const match = payload.dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
          if (!match) {
            throw new Error('Định dạng dữ liệu ảnh không hợp lệ.');
          }

          const extRaw = match[1].toLowerCase().replace('jpeg', 'jpg');
          const ext = ['webp', 'png', 'jpg', 'svg'].includes(extRaw) ? extRaw : 'png';
          const safeBase = payload.fileName
            .toLowerCase()
            .replace(/\.[a-z0-9]+$/i, '')
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/^-+|-+$/g, '') || `sp-${Date.now()}`;

          const finalName = `${safeBase}.${ext}`;
          const targetDir = path.resolve(__dirname, './public/images/products');
          await fs.mkdir(targetDir, { recursive: true });
          await fs.writeFile(path.join(targetDir, finalName), Buffer.from(match[2], 'base64'));

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, publicPath: `/images/products/${finalName}` }));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              error: err instanceof Error ? err.message : 'Lỗi tải ảnh lên thư mục public.',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localCatalogStudioDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['motion', 'lenis', 'lucide-react'],
        },
      },
    },
  },
});
