import { expect, test } from 'vitest'
import type { Me, Spot } from '../src/state/api.ts'
import { isStillFarAway } from '../src/state/far.ts'

const livingAt = (...spots: Spot[]): Me => ({
  id: 1,
  name: 'Ada',
  username: 'ada',
  toilets: spots.map((spot, i) => ({ ...spot, place: i ? 'work' : 'home', changed_at: 0 })),
})

const me = livingAt({ lat: 10, lon: 20 }, { lat: 11, lon: 20 })
const phone = { lat: 10.5, lon: 20, accuracy: 50 }
const locked = { me, lock: 'away' } as const
const last = { me, sentAt: 1000, foundAway: true }
const now = 30_999

test('a precise reading far from both toilets need not be sent again yet', () => {
  expect(isStillFarAway(phone, locked, last, now)).toBe(true)
})

test.each([
  ['nothing was sent before', phone, locked, undefined, now],
  ['the last answer was not away', phone, locked, { ...last, foundAway: false }, now],
  ['the lock is open', phone, { ...locked, lock: 'open' as const }, last, now],
  ['the location was vague since', phone, { ...locked, lock: 'vague' as const }, last, now],
  ['the location was refused since', phone, { ...locked, lock: 'refused' as const }, last, now],
  ['the reading is too vague', { ...phone, accuracy: 50.1 }, locked, last, now],
  ['the first toilet is near', { ...phone, lat: 10.001 }, locked, last, now],
  ['the second toilet is near', { ...phone, lat: 11.001 }, locked, last, now],
  ['the toilets were loaded again', phone, { ...locked, me: { ...me } }, last, now],
  [
    'the toilets are not loaded',
    phone,
    { ...locked, me: 'loading' as const },
    { ...last, me: 'loading' as const },
    now,
  ],
  ['30 seconds have passed', phone, locked, last, 31_000],
])('a reading is sent when %s', (_, reading, state, sent, at) => {
  expect(isStillFarAway(reading, state, sent, at)).toBe(false)
})

test.each([
  ['north, 189 m', { lat: 0, lon: 0 }, { lat: 0.0017, lon: 0 }, false],
  ['north, 211 m', { lat: 0, lon: 0 }, { lat: 0.0019, lon: 0 }, true],
  ['east at the equator, 211 m', { lat: 0, lon: 0 }, { lat: 0, lon: 0.0019 }, true],
  ['east at 60° north, 106 m', { lat: 60, lon: 0 }, { lat: 60, lon: 0.0019 }, false],
  ['east at 60° north, 223 m', { lat: 60, lon: 0 }, { lat: 60, lon: 0.004 }, true],
  ['across the date line, 111 m', { lat: 0, lon: 179.9995 }, { lat: 0, lon: -179.9995 }, false],
  [
    'back across the date line, 111 m',
    { lat: 0, lon: -179.9995 },
    { lat: 0, lon: 179.9995 },
    false,
  ],
])('a toilet %s away', (_, spot, toilet, far) => {
  const home = livingAt(toilet)
  const state = { me: home, lock: 'away' } as const
  expect(isStillFarAway({ ...spot, accuracy: 10 }, state, { ...last, me: home }, now)).toBe(far)
})

test('with no toilets saved there is nothing to open, so nothing to send yet', () => {
  const nobody = livingAt()
  expect(isStillFarAway(phone, { ...locked, me: nobody }, { ...last, me: nobody }, now)).toBe(true)
})
