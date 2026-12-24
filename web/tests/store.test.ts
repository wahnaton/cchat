import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Chat } from '../src/state/api.ts'
import { loadChats, receive, send, useStore } from '../src/state/store.ts'

const ada = { id: 1, friend_id: 11, friend: 'Ada', unread: 0 }
const bob = { id: 2, friend_id: 12, friend: 'Bob', unread: 2 }
const message = { id: 9, sender: 2, content: 'hi', sent_at: 0 }
const fromBob = { chat: 2, sender: 12, from: 'Bob', unread: 5 }

let listed: Chat[]
let messagesResponse: () => Response
const fetched = vi.fn<(request: string) => Promise<Response>>()

const respond = (request: string) =>
  Promise.resolve(request === 'GET /chats' ? Response.json(listed) : messagesResponse())

const chatLoads = () => fetched.mock.calls.filter(([request]) => request === 'GET /chats').length

const holdNextLoad = () => {
  let finish: (response: Response) => void = () => undefined
  fetched.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve
    }),
  )
  return (chats: Chat[]) => {
    finish(Response.json(chats))
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  fetched.mockReset().mockImplementation(respond)
  vi.stubGlobal('fetch', (path: string, { method }: { method: string }) =>
    fetched(`${method} ${path}`),
  )
  vi.stubGlobal('document', { visibilityState: 'visible' })
  messagesResponse = () => Response.json([message])
  listed = [ada, bob]
  useStore.setState({ chats: [ada, bob], conversation: undefined, notice: undefined })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('messages for listed chats update the list and notify without fetching it', async () => {
  await receive(fromBob)
  await receive({ chat: 1, sender: 11, from: 'Ada', unread: 1 })
  await receive({ ...fromBob, unread: 6 })
  expect(useStore.getState()).toMatchObject({
    chats: [
      { ...bob, unread: 6 },
      { ...ada, unread: 1 },
    ],
    notice: { kind: 'message', sender: 12, from: 'Bob', unread: 6 },
  })
  expect(chatLoads()).toBe(0)
})

test.each([
  ['the list has not loaded', undefined],
  ['the chat is not listed', [ada]],
])('a message fetches the list once when %s', async (_, chats) => {
  listed = [{ ...bob, unread: 5 }, ada]
  useStore.setState({ chats })
  await receive(fromBob)
  expect(useStore.getState().chats).toEqual(listed)
  expect(chatLoads()).toBe(1)
})

test('a list requested before a message arrived does not undo it', async () => {
  const finish = holdNextLoad()
  const loading = loadChats()
  listed = [{ ...bob, unread: 5 }, ada]
  await receive(fromBob)
  finish([ada, bob])
  await loading
  expect(useStore.getState().chats).toEqual(listed)
  expect(chatLoads()).toBe(2)
})

test('the first list to arrive shows while a newer one loads, and never replaces it', async () => {
  useStore.setState({ chats: undefined })
  const finishFirst = holdNextLoad()
  const first = loadChats()
  const finishSecond = holdNextLoad()
  const second = loadChats()
  finishFirst([ada])
  await first
  expect(useStore.getState().chats).toEqual([ada])
  finishSecond([bob, ada])
  await second
  expect(useStore.getState().chats).toEqual([bob, ada])
})

test('a message for the chat on screen loads it, marks it read and moves it to the top', async () => {
  useStore.setState({ conversation: { chat: 2, messages: [], hasOlder: true } })
  await receive(fromBob)
  expect(useStore.getState()).toMatchObject({
    chats: [{ ...bob, unread: 0 }, ada],
    conversation: { messages: [message] },
    notice: undefined,
  })
  expect(chatLoads()).toBe(0)
})

test('a message for the open chat in a hidden tab counts as unread', async () => {
  vi.stubGlobal('document', { visibilityState: 'hidden' })
  useStore.setState({ conversation: { chat: 2, messages: [], hasOlder: true } })
  await receive(fromBob)
  expect(useStore.getState().chats).toEqual([{ ...bob, unread: 5 }, ada])
  expect(fetched).not.toHaveBeenCalled()
})

test('sending moves the chat to the top without fetching the list', async () => {
  messagesResponse = () => Response.json(message)
  expect(await send(2, 'hi')).toBe(true)
  expect(useStore.getState().chats).toEqual([bob, ada])
  expect(chatLoads()).toBe(0)
})

test('a message that fails to send leaves the order alone', async () => {
  messagesResponse = () => Response.json({ error: 'No' }, { status: 400 })
  expect(await send(2, 'hi')).toBe(false)
  expect(useStore.getState().chats).toEqual([ada, bob])
})
