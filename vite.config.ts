import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// 第一阶段构建：输出 popup.html、background.js，并复制 public/ 下的静态资源
export default defineConfig({
  publicDir: 'public',
  esbuild: {
    // 统一使用 ASCII 转义输出，避免 Chromium 扩展校验拒绝 Unicode 非字符
    charset: 'ascii',
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    rollupOptions: {
      input: {
        popup: resolve(rootDir, 'popup.html'),
        background: resolve(rootDir, 'src/background/index.ts'),
      },
      output: {
        // background.js 需使用固定文件名，以便 manifest.json 直接引用
        entryFileNames: (chunkInfo) =>
          chunkInfo.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
