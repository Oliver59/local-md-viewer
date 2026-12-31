import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// 第二阶段构建：将 Content Script 打包为单文件 IIFE，避免 MV3 在 file:// 下加载 ESM 报错
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    target: 'es2022',
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve(rootDir, 'src/content/index.ts'),
      output: {
        format: 'iife',
        name: 'LocalMdViewerContent',
        entryFileNames: 'content.js',
        assetFileNames: (assetInfo) =>
          assetInfo.names?.some((name) => name.endsWith('.css'))
            ? 'content.css'
            : 'assets/[name][extname]',
        inlineDynamicImports: true,
      },
    },
  },
});
