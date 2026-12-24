import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { LockCheck } from '../src/state/api.ts'
import { keepCheckingLocation } from '../src/state/lock.ts'
import { useStore } from '../src/state/store.ts'

const PERMISSION_DENIED = 1
const TIMEOUT = 3
const conversation = {
  chat: 1,
  messages: [{ id: 1, sender: 2, content: 'secret', sent_at: 0 }],
  hasOlder: false,
}

let stop: (() => void) | undefined
let locate: (found: PositionCallback, failed: (error: object) => void) => void
let answer: LockCheck

const located = (found: PositionCallback) => {
  found({ coords: { latitude: 1, longitude: 2, accuracy: 10 } } as GeolocationPosition)
}
const failing = (code: number) => (_: PositionCallback, failed: (error: object) => void) => {
  failed({ code, PERMISSION_DENIED })
}

beforeEach(() => {
  vi.useFakeTimers()
  locate = located
  vi.stubGlobal('navigator', {
    geolocation: {
      getCurrentPosition: (found: PositionCallback, failed: (error: object) => void) => {
        locate(found, failed)
      },
    },
  })
  vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }))
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json(answer)))
  answer = { open: true, seconds: 60, vague: false }
  useStore.setState({ lock: 'away', conversation })
})

afterEach(() => {
  stop?.()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const start = async () => {
  stop = keepCheckingLocation()
  await vi.advanceTimersByTimeAsync(0)
}

test('leaving the toilet locks and forgets the messages', async () => {
  await start()
  expect(useStore.getState()).toMatchObject({ lock: 'open', conversation })
  answer = { open: false, seconds: 0, vague: false }
  await vi.advanceTimersByTimeAsync(19_999)
  expect(useStore.getState().lock).toBe('open')
  await vi.advanceTimersByTimeAsync(1)
  expect(useStore.getState()).toMatchObject({ lock: 'away', conversation: undefined })
})

test('chats lock when the server cannot be reached to renew them', async () => {
  await start()
  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')))
  await vi.advanceTimersByTimeAsync(59_000)
  expect(useStore.getState().lock).toBe('open')
  await vi.advanceTimersByTimeAsync(1000)
  expect(useStore.getState()).toMatchObject({ lock: 'away', conversation: undefined })
})

test('a vague location says so instead of saying you are away', async () => {
  answer = { open: false, seconds: 0, vague: true }
  await start()
  expect(useStore.getState().lock).toBe('vague')
})

test('no location reading counts as vague, but does not close an open lock early', async () => {
  locate = failing(TIMEOUT)
  await start()
  expect(useStore.getState().lock).toBe('vague')
  locate = located
  await vi.advanceTimersByTimeAsync(5000)
  locate = failing(TIMEOUT)
  await vi.advanceTimersByTimeAsync(20_000)
  expect(useStore.getState().lock).toBe('open')
})

test('refusing location locks at the next check, and allowing it again recovers', async () => {
  await start()
  locate = failing(PERMISSION_DENIED)
  await vi.advanceTimersByTimeAsync(20_000)
  expect(useStore.getState()).toMatchObject({ lock: 'refused', conversation: undefined })
  locate = located
  await vi.advanceTimersByTimeAsync(5000)
  expect(useStore.getState().lock).toBe('open')
})
