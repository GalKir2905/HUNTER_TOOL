import { defineConfig } from 'vite';
import { defineConfig as vitestConfig } from 'vitest/config';

export default defineConfig({
  ...vitestConfig({
    test: {
      globals: true,
      environment: 'jsdom',
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html'],
        exclude: [
          'node_modules/',
          'tests/',
          'dist/',
          '*.config.js'
        ]
      }
    }
  }),
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0')
  },
  root: '.',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false, // Оставляем console для отладки
        drop_debugger: true
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-utils': ['./src/utils/eventBus.js', './src/utils/helpers.js'],
          'vendor-services': [
            './src/services/StorageService.js',
            './src/services/LoggerService.js',
            './src/services/ConfigService.js'
          ]
        }
      }
    }
  },
  server: {
    port: 5173,
    open: true
  }
});
