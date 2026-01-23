import { defineConfig } from 'vite';
import { defineConfig as vitestConfig } from 'vitest/config';

export default defineConfig({
  ...vitestConfig({
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./tests/setup.js'],
      include: ['tests/**/*.test.js'],
      exclude: ['node_modules', 'dist', 'tests/e2e'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html'],
        exclude: [
          'node_modules/',
          'tests/',
          'dist/',
          '*.config.js',
          '**/*.test.js',
          '**/*.spec.js'
        ]
      }
    }
  }),
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0')
  },
  root: '.',
  // Base path для GitHub Pages. Измените '/HUNTER_TOOL/' на имя вашего репозитория
  // Если репозиторий в корне GitHub: '/REPO_NAME/'
  // Если репозиторий в организации: '/ORG_NAME/REPO_NAME/'
  // Пример: если репозиторий https://github.com/G4lKir95/HUNTER_TOOL, то путь '/HUNTER_TOOL/'
  base: process.env.GITHUB_ACTIONS ? '/HUNTER_TOOL/' : '/',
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
