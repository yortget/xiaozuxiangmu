
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1' },
  build: {
    manifest: true,
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          const modulePath = id.replaceAll('\\', '/')
          if (/\/node_modules\/(?:zrender|tslib)\//.test(modulePath)) return 'zrender'
          if (/\/node_modules\/echarts\//.test(modulePath)) return 'echarts-runtime'
          if (/\/node_modules\/(?:react|react-dom|scheduler)\//.test(modulePath) || modulePath.includes('commonjsHelpers.js')) return 'react-runtime'
          if (/\/node_modules\/(?:gsap|@gsap\/react)\//.test(modulePath)) return 'gsap-runtime'
          if (/\/node_modules\/(?:motion|framer-motion|motion-dom|motion-utils)\//.test(modulePath)) return 'motion-runtime'
        },
      },
    },
  },
})
