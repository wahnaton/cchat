import react from '@vitejs/plugin-react'
import { defineConfig, type ProxyOptions } from 'vite'
import { demoLocation } from './demo/plugin.ts'
import { seedDemo } from './demo/seed.ts'

const server = process.env.SERVER_URL ?? 'http://localhost:8787'
const apiPaths = [
  '/health',
  '/sessions',
  '/me',
  '/toilets',
  '/location-checks',
  '/invites',
  '/people',
  '/friend-requests',
  '/friendships',
  '/chats',
]

const allowCookiesOverHttp: ProxyOptions['configure'] = (proxy) => {
  proxy.on('proxyRes', ({ headers }) => {
    const cookies = headers['set-cookie']
    if (cookies) headers['set-cookie'] = cookies.map((cookie) => cookie.replace(/; *Secure/i, ''))
  })
}

export default defineConfig(async ({ command, mode }) => {
  const demo = command === 'serve' && mode === 'demo'
  const target = {
    target: server,
    configure: allowCookiesOverHttp,
    ...(demo && { headers: { cookie: await seedDemo(server) } }),
  }
  return {
    plugins: [react(), demo && demoLocation],
    server: {
      proxy: {
        ...Object.fromEntries(apiPaths.map((path) => [`^${path}(/|\\?|$)`, target])),
        '^/events(\\?|$)': { ...target, ws: true },
      },
    },
  }
})
