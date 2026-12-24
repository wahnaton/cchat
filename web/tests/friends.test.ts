import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { declineFriend, requestFriend } from '../src/state/friends.ts'
import { useStore } from '../src/state/store.ts'

const nina = { id: 7, name: 'Nina', username: 'nina', friendship: 'received' as const }
const chat = { id: 3, friend_id: 13, friend: 'Nina', unread: 0 }
let responses: Record<string, unknown>

beforeEach(() => {
  vi.stubGlobal('fetch', (path: string, { method }: { method: string }) =>
    Promise.resolve(Response.json(responses[`${method} ${path}`])),
  )
  useStore.setState({ chats: [], requests: [nina] })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('accepting a request swaps it for a chat', async () => {
  responses = {
    'POST /friend-requests': { ...nina, friendship: 'friends' },
    'GET /friend-requests': [],
    'GET /chats': [chat],
  }
  await requestFriend(nina.id)
  expect(useStore.getState()).toMatchObject({ requests: [], chats: [chat] })
})

test('declining a request removes it and adds no chat', async () => {
  responses = { 'DELETE /friend-requests/7': { id: 7 }, 'GET /friend-requests': [] }
  await declineFriend(nina.id)
  expect(useStore.getState()).toMatchObject({ requests: [], chats: [] })
})
