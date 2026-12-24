import type { Message } from './api.ts'

const HOUR_SECONDS = 60 * 60
const DAY_SECONDS = 24 * HOUR_SECONDS
const YEAR_SECONDS = 365 * DAY_SECONDS

const dateOf = (seconds: number) => new Date(seconds * 1000)

const timeOf = (date: Date) =>
  date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

const daysAfter = (date: Date, now: Date) => {
  const midnight = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  return (midnight(date) - midnight(now)) / (DAY_SECONDS * 1000)
}

export const sentAt = (seconds: number, now: Date) => {
  const date = dateOf(seconds)
  const days = daysAfter(date, now)
  if (days === 0) return `Today ${timeOf(date)}`
  if (days === -1) return `Yesterday ${timeOf(date)}`
  return `${date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
  })}, ${timeOf(date)}`
}

export const startsNewTime = (message: Message, previous: Message | undefined) =>
  !previous || message.sent_at - previous.sent_at >= HOUR_SECONDS

export const nextMoveAfter = (move: Date) =>
  dateOf(move.getTime() / 1000 + YEAR_SECONDS).toLocaleDateString('en-US', { dateStyle: 'long' })

export type ToiletMove =
  | { kind: 'fix'; until: string }
  | { kind: 'change' }
  | { kind: 'wait'; until: string }

export const toiletMove = (changedAt: number, now: Date): ToiletMove => {
  const age = now.getTime() / 1000 - changedAt
  if (age < DAY_SECONDS) {
    const until = dateOf(changedAt + DAY_SECONDS)
    const day = daysAfter(until, now) === 0 ? 'today' : 'tomorrow'
    return { kind: 'fix', until: `${day}, ${timeOf(until)}` }
  }
  if (age >= YEAR_SECONDS) return { kind: 'change' }
  const until = dateOf(changedAt + YEAR_SECONDS)
  return {
    kind: 'wait',
    until: until.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }),
  }
}
