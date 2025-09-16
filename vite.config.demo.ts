import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  plugins: [],
  root: 'demo',
  base: './',
  build: {
    outDir: '../demo-dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'demo/index.html'),
      },
    },
  },
  server: {
    port: 3000,
    open: true,
    hmr: {
      overlay: true, // 에러 오버레이 표시
    },
    watch: {
      usePolling: false, // 파일 감시 최적화
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      'video-player-sdk': resolve(__dirname, 'src/index.ts'),
    },
  },
  optimizeDeps: {
    include: ['video.js', 'hls.js'],
  },
});
