
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Served under https://dongtaiwangzhan.top/zijinkuangye/
  base: '/zijinkuangye/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    // 本地 npm run dev 时把接口请求代理到 Node.js 后端（npm run api）
    proxy: {
      '/zijinkuangye/api': {
        target: 'http://127.0.0.1:8090',
        changeOrigin: true,
        rewrite: (path) => path.replace('/zijinkuangye/api', '/api'),
      },
    },
  },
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
