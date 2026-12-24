import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { LockCheck, Me } from '../src/state/api.ts'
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
let requests: number

const located = (found: PositionCallback) => {
  found({ coords: { latitude: 1, longitude: 2, accuracy: 10 } } as GeolocationPosition)
}
const locatedElsewhere = (found: PositionCallback) => {
  found({ coords: { latitude: 1.5, longitude: 2, accuracy: 10 } } as GeolocationPosition)
}
const livingFarAway = (): Me => ({
  id: 1,
  name: 'Ada',
  username: 'ada',
  toilets: [
    { place: 'home', lat: 3, lon: 2, changed_at: 0 },
    { place: 'work', lat: 4, lon: 2, changed_at: 0 },
  ],
})
const away = { open: false, seconds: 0, vague: false }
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
  requests = 0
  vi.stubGlobal('fetch', () => {
    requests += 1
    return Promise.resolve(Response.json(answer))
  })
  answer = { open: true, seconds: 60, vague: false }
  useStore.setState({ me: livingFarAway(), lock: 'away', conversation })
})

afterEach(() => {
  stop?.()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const holdAnswers = () => {
  const held: ((response: Response) => void)[] = []
  vi.stubGlobal('fetch', () => {
    requests += 1
    return new Promise<Response>((resolve) => {
      held.push(resolve)
    })
  })
  return (check: LockCheck) => {
    held.shift()?.(Response.json(check))
  }
}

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

test('a minute far from both toilets asks the server twice but keeps following the phone', async () => {
  answer = away
  await start()
  await vi.advanceTimersByTimeAsync(5000)
  locate = locatedElsewhere
  await vi.advanceTimersByTimeAsync(5000)
  expect(useStore.getState().position).toEqual({ lat: 1.5, lon: 2 })
  await vi.advanceTimersByTimeAsync(49_999)
  expect(requests).toBe(2)
})

test('arriving at a toilet opens the lock on the next reading', async () => {
  answer = away
  await start()
  await vi.advanceTimersByTimeAsync(5000)
  expect(requests).toBe(1)
  answer = { open: true, seconds: 60, vague: false }
  locate = (found) => {
    found({ coords: { latitude: 3, longitude: 2, accuracy: 10 } } as GeolocationPosition)
  }
  await vi.advanceTimersByTimeAsync(5000)
  expect(useStore.getState().lock).toBe('open')
})

test('coming back to the app asks the server at once', async () => {
  answer = away
  await start()
  await vi.advanceTimersByTimeAsync(5000)
  expect(requests).toBe(1)
  document.dispatchEvent(new Event('visibilitychange'))
  await vi.advanceTimersByTimeAsync(0)
  expect(requests).toBe(2)
})

test('coming back while a check is under way still asks again on the next reading', async () => {
  const respond = holdAnswers()
  await start()
  document.dispatchEvent(new Event('visibilitychange'))
  respond(away)
  await vi.advanceTimersByTimeAsync(5000)
  expect(requests).toBe(2)
})

test('toilets that change while a check is under way are asked about on the next reading', async () => {
  const respond = holdAnswers()
  await start()
  useStore.setState({ me: livingFarAway() })
  respond(away)
  await vi.advanceTimersByTimeAsync(5000)
  expect(requests).toBe(2)
})

test('a failed check is tried again on the next reading', async () => {
  answer = away
  await start()
  vi.stubGlobal('fetch', () => {
    requests += 1
    return Promise.reject(new TypeError('offline'))
  })
  await vi.advanceTimersByTimeAsync(30_000)
  expect(requests).toBe(2)
  await vi.advanceTimersByTimeAsync(5000)
  expect(requests).toBe(3)
})

test.each([
  ['open', { open: true, seconds: 1, vague: false }, 20_000],
  ['vague', { open: false, seconds: 0, vague: true }, 5000],
])(
  'an answer of %s is followed up on the next reading, even once locked',
  async (_, first, wait) => {
    answer = first
    await start()
    await vi.advanceTimersByTimeAsync(1000)
    useStore.setState({ lock: 'away' })
    await vi.advanceTimersByTimeAsync(wait - 1000)
    expect(requests).toBe(2)
  },
)

const OPEN = JSON.stringify({ open: true, seconds: 60, vague: false })
const HALF = OPEN.slice(0, 9)

const droppedMidway = () =>
  new Response(
    new ReadableStream({
      start: (body) => {
        body.enqueue(new TextEncoder().encode(HALF))
        body.error(new TypeError('network error'))
      },
    }),
  )

test.each([
  ['drops midway', droppedMidway],
  ['ends early', () => new Response(HALF)],
])('chats still open after an answer that %s', async (_, cutOff) => {
  const answers = [cutOff(), new Response(OPEN)]
  vi.stubGlobal('fetch', () => Promise.resolve(answers.shift()))
  await start()
  expect(useStore.getState().lock).toBe('away')
  await vi.advanceTimersByTimeAsync(5000)
  expect(useStore.getState().lock).toBe('open')
})
