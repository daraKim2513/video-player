import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  server: {
    port: 3000,
    open: true,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  optimizeDeps: {
    include: ['video.js', 'hls.js'],
  },
  build: {
    outDir: 'dist',
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'VideoPlayerSDK',
      fileName: 'index',
    },
    rollupOptions: {
      external: ['video.js', 'hls.js'],
      output: {
        globals: {
          'video.js': 'videojs',
          'hls.js': 'Hls',
        },
      },
    },
  },
});

