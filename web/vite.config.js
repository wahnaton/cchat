import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const server = 'http://localhost:8787'
const apiPaths = ['/health', '/sessions', '/me', '/toilets', '/location-checks', '/invites', '/friendships', '/chats']

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The backend sends no CORS headers, so the dev server passes API calls through.
    proxy: {
      ...Object.fromEntries(apiPaths.map((path) => [`^${path}(/|\\?|$)`, server])),
      '^/events(\\?|$)': { target: server, ws: true },
    },
  },
})
