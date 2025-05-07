import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import react from '@vitejs/plugin-react-swc';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  build: {
    lib: {
      entry: {
        'libCode': resolve(__dirname, 'src/index.tsx'),
      },
      formats: ['es'],
    },
    outDir: resolve(__dirname, '../../../components/libCode'),
    emptyOutDir: true,
    rollupOptions: {
      // make sure to externalize deps that shouldn't be bundled
      // into your library
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        manualChunks: (id) => {
          if (id.includes('react-reconciler')) {
            return `react-reconciler`;
          }
          if (id.includes('lodash')) {
            return `lodash`;
          }
          if (id.includes('node_modules')) {
            return `vendor`;
          }
        }
      }
    },
  },
  plugins: [tsconfigPaths(), react()]
});
