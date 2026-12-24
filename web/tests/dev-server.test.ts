import { createServer as createHttpServer, request as httpRequest, type Server } from 'node:http'
import { createServer as createViteServer, type ViteDevServer } from 'vite'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'

let backend: Server
let vite: ViteDevServer | undefined
let url: string

const portOf = (server: Pick<Server, 'address'> | null) => {
  const address = server?.address()
  if (!address || typeof address === 'string') throw new Error('Server has no port')
  return String(address.port)
}

beforeAll(async () => {
  backend = createHttpServer((request, response) => {
    response.setHeader('set-cookie', 'sid=token; HttpOnly; Secure; Path=/')
    response.end(`backend ${request.url ?? ''}`)
  })
  backend.on('upgrade', (request, socket) =>
    socket.end('HTTP/1.1 418 Backend\r\nConnection: close\r\n\r\n'),
  )
  await new Promise<void>((resolve) => {
    backend.listen(0, '127.0.0.1', resolve)
  })
  vi.stubEnv('SERVER_URL', `http://127.0.0.1:${portOf(backend)}`)
  vite = await createViteServer({
    configFile: './vite.config.ts',
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, hmr: false },
  })
  await vite.listen()
  url = `http://127.0.0.1:${portOf(vite.httpServer)}`
})

afterAll(async () => {
  await vite?.close()
  backend.close()
  vi.unstubAllEnvs()
})

const get = async (path: string) =>
  (await fetch(url + path, { headers: { accept: 'text/html' } })).text()

test.each(['/me', '/chats', '/chats/1/messages', '/toilets/home', '/chats?after=1'])(
  'sends %s to the backend',
  async (path) => {
    expect(await get(path)).toBe(`backend ${path}`)
  },
)

test.each(['/', '/menu', '/chatsworth'])('serves %s from the web app', async (path) => {
  expect(await get(path)).toContain('<title>CrapChat: The “Number 2” app</title>')
})

test('lets browsers keep the sign-in cookie over plain HTTP', async () => {
  const response = await fetch(`${url}/me`)
  expect(response.headers.get('set-cookie')).toBe('sid=token; HttpOnly; Path=/')
})

test('leaves the pretend location out of the normal app', async () => {
  expect(await get('/')).not.toContain('demo')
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
      .on('response', (response) => {
        resolve(response.statusCode)
      })
      .on('error', reject)
      .end()
  })
  expect(status).toBe(418)
})
