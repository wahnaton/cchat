import { FRIENDS } from './friends.ts'
import { HOME, WORK } from './spots.ts'

const request = async (method: string, url: string, body?: object, cookie = '') => {
  const response = await fetch(url, {
    method,
    headers: { cookie, 'content-type': 'application/json' },
    ...(body && { body: JSON.stringify(body) }),
  })
  if (!response.ok) throw new Error(`${method} ${url}: ${await response.text()}`)
  return response
}

const signIn = async (server: string, name: string) => {
  const session = await request('POST', `${server}/sessions`, { name })
  const [cookie = ''] = session.headers.get('set-cookie')?.split(';') ?? []
  const call = async (method: string, path: string, body?: object): Promise<unknown> =>
    (await request(method, server + path, body, cookie)).json()
  return { cookie, call }
}

type Person = Awaited<ReturnType<typeof signIn>>['call']

const sitDown = async (person: Person) => {
  const { toilets } = (await person('GET', '/me')) as { toilets: unknown[] }
  if (toilets.length === 0) {
    await person('PUT', '/toilets/home', HOME)
    await person('PUT', '/toilets/work', WORK)
  }
  await person('POST', '/location-checks', { ...HOME, accuracy: 10 })
}

export const seedDemo = async (server: string) => {
  const { cookie, call: you } = await signIn(server, `Demo ${new Date().toISOString()}`)
  await sitDown(you)
  for (const { name, read, unread } of FRIENDS) {
    const { call: friend } = await signIn(server, name)
    await sitDown(friend)
    const invite = (await you('POST', '/invites')) as { code: string }
    const { chat } = (await friend('POST', '/friendships', invite)) as { chat: number }
    const messages = `/chats/${String(chat)}/messages`
    for (const { from, text } of read) {
      await (from === 'you' ? you : friend)('POST', messages, { text })
    }
    await you('GET', messages)
    for (const text of unread) await friend('POST', messages, { text })
  }
  return cookie
}
