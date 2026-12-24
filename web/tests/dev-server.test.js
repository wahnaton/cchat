import { createServer as createHttpServer, request as httpRequest } from 'node:http'
import { createServer as createViteServer } from 'vite'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'

let backend
let vite
let url

beforeAll(async () => {
  backend = createHttpServer((request, response) => response.end(`backend ${request.url}`))
  backend.on('upgrade', (request, socket) =>
    socket.end('HTTP/1.1 418 Backend\r\nConnection: close\r\n\r\n'),
  )
  await new Promise((resolve) => backend.listen(0, '127.0.0.1', resolve))
  vi.stubEnv('SERVER_URL', `http://127.0.0.1:${backend.address().port}`)
  vite = await createViteServer({
    configFile: './vite.config.js',
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, hmr: false },
  })
  await vite.listen()
  url = `http://127.0.0.1:${vite.httpServer.address().port}`
})

afterAll(async () => {
  await vite?.close()
  backend?.close()
  vi.unstubAllEnvs()
})

const get = async (path) => (await fetch(url + path, { headers: { accept: 'text/html' } })).text()

test.each(['/me', '/chats', '/chats/1/messages', '/toilets/home', '/chats?after=1'])(
  'sends %s to the backend',
  async (path) => {
    expect(await get(path)).toBe(`backend ${path}`)
  },
)

test.each(['/', '/menu', '/chatsworth'])('serves %s from the web app', async (path) => {
  expect(await get(path)).toContain('<title>CrapChat</title>')
})

test('passes the events WebSocket to the backend', async () => {
  const status = await new Promise((resolve, reject) => {
    httpRequest(`${url}/events`, {
      headers: {
        connection: 'Upgrade',
        upgrade: 'websocket',
        'sec-websocket-version': '13',
        'sec-websocket-key': 'dGhlIHNhbXBsZSBub25jZQ==',
      },
    })
      .on('response', (response) => resolve(response.statusCode))
      .on('error', reject)
      .end()
  })
  expect(status).toBe(418)
})
