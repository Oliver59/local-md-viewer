import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// 第二阶段构建：将 Content Script 打包为单文件 IIFE，避免 MV3 在 file:// 下加载 ESM 报错
export default defineConfig({
  publicDir: false,
  esbuild: {
    // 强制输出 ASCII 转义字符（例如将 mermaid 内的 \uFDD0 保留为转义序列），
    // 避免 Chromium 的 base::IsStringUTF8() 拒绝 Unicode 非字符导致扩展无法加载。
    charset: 'ascii',
  },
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
