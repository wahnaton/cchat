import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const server = process.env.SERVER_URL ?? 'http://localhost:8787'
const apiPaths = [
  '/health',
  '/sessions',
  '/me',
  '/toilets',
  '/location-checks',
  '/invites',
  '/friendships',
  '/chats',
]

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      ...Object.fromEntries(apiPaths.map((path) => [`^${path}(/|\\?|$)`, server])),
      '^/events(\\?|$)': { target: server, ws: true },
    },
  },
})
