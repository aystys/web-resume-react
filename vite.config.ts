import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiPrefix = env.VITE_API_BASE_URL || '/api'
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost:50052'

  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: '0.0.0.0',//'localhost',
      https: {
        key: fs.readFileSync(path.resolve(__dirname, './certs/server.key')),
        cert: fs.readFileSync(path.resolve(__dirname, './certs/server.pem')),
      },
      proxy: {
        [apiPrefix]: {
          target: proxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp(`^${apiPrefix}`), ''),
          cookiePathRewrite: {
            '/user/refresh': `${apiPrefix}/user/refresh`,   //由于浏览器判断是否携带cookie时，检查的url是在去掉/api之前做的，所以要把响应加上/api
          },
        },
        '/interview': {
          target: env.VITE_INTERVIEW_WS_TARGET || 'ws://127.0.0.1:8100',
          ws: true,
          changeOrigin: true,
        },
      },
    },
    plugins: [react()],
  }
})