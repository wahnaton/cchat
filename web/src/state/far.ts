import type { Me, Reading, Spot } from './api.ts'
import type { useStore } from './store.ts'

const VAGUEST_USABLE_METERS = 50
const CLEARLY_FAR_METERS = 200
const RESEND_AFTER_MS = 30_000
const METERS_PER_DEGREE = 111_320
const RADIANS_PER_DEGREE = Math.PI / 180

type AppState = ReturnType<typeof useStore.getState>

export interface SentCheck {
  me: AppState['me']
  sentAt: number
  foundAway: boolean
}

const metersApart = (a: Spot, b: Spot) => {
  const difference = Math.abs(a.lon - b.lon)
  const degreesEast = Math.min(difference, 360 - difference)
  return (
    Math.hypot(a.lat - b.lat, degreesEast * Math.cos(a.lat * RADIANS_PER_DEGREE)) *
    METERS_PER_DEGREE
  )
}

const isFarFromAll = (reading: Reading, { toilets }: Me) =>
  toilets.every((toilet) => metersApart(reading, toilet) > CLEARLY_FAR_METERS)

export const isStillFarAway = (
  reading: Reading,
  { me, lock }: Pick<AppState, 'me' | 'lock'>,
  last: SentCheck | undefined,
  now: number,
) =>
  last !== undefined &&
  last.foundAway &&
  last.me === me &&
  now - last.sentAt < RESEND_AFTER_MS &&
  lock === 'away' &&
  reading.accuracy <= VAGUEST_USABLE_METERS &&
  typeof me === 'object' &&
  isFarFromAll(reading, me)
