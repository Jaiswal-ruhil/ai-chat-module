import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.js',
      name: 'SugarMillFE_AI',
      fileName: (format) => `sugarmillfe-ai.${format}.js`,
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react-router-dom',
        'lucide-react'
      ],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react-router-dom': 'ReactRouterDOM',
          'lucide-react': 'LucideReact'
        }
      }
    }
  },
  server: {
    port: 5174, // Different port from main app
    proxy: {
      '/api': {
        target: 'http://localhost:11434',  // Direct to Ollama
        changeOrigin: true,
        secure: false,
      },
    },
  }
})