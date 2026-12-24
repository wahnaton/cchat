import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { acceptInvite, findInviter } from '../src/state/invite.ts'

const replace = vi.fn<(path: string) => void>()
const fetched = vi.fn<() => Promise<Response>>()

const ada = { id: 1, name: 'Ada' }

const stayOnPage = () => false

beforeEach(() => {
  vi.useFakeTimers()
  replace.mockReset()
  fetched.mockReset()
  vi.stubGlobal('fetch', fetched)
  vi.stubGlobal('location', { replace })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('an invite survives a dropped connection and a server error', async () => {
  fetched
    .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    .mockResolvedValueOnce(new Response('', { status: 502 }))
    .mockResolvedValueOnce(Response.json(ada))
  const inviter = findInviter('code', stayOnPage)
  await vi.runAllTimersAsync()
  expect(await inviter).toEqual(ada)
  expect(replace).not.toHaveBeenCalled()
})

test('leaving the page stops asking for the inviter', async () => {
  fetched.mockRejectedValue(new TypeError('Failed to fetch'))
  let left = false
  const inviter = findInviter('code', () => left)
  await vi.advanceTimersByTimeAsync(0)
  left = true
  await vi.runAllTimersAsync()
  expect(await inviter).toBeUndefined()
  expect(fetched).toHaveBeenCalledTimes(1)
})

test('a refused invite goes to the chats', async () => {
  fetched.mockResolvedValue(Response.json({ error: 'No' }, { status: 404 }))
  expect(await findInviter('code', stayOnPage)).toBeUndefined()
  expect(replace).toHaveBeenCalledWith('#/')
})

test('failing to accept over a dropped connection keeps the invite open', async () => {
  fetched.mockRejectedValue(new TypeError('Failed to fetch'))
  await acceptInvite('code')
  expect(replace).not.toHaveBeenCalled()
})
