import { expect, test } from 'vitest'
import { nextMoveAfter, sentAt, toiletMove } from '../src/state/dates.ts'

const now = new Date(2026, 11, 24, 21, 30)
const seconds = (...parts: [number, number, number, number, number]) =>
  new Date(...parts).getTime() / 1000

test.each([
  [seconds(2026, 11, 24, 9, 12), 'Today 9:12 AM'],
  [seconds(2026, 11, 23, 23, 59), 'Yesterday 11:59 PM'],
  [seconds(2026, 2, 3, 9, 12), 'March 3, 9:12 AM'],
  [seconds(2025, 2, 3, 9, 12), 'March 3, 2025, 9:12 AM'],
])('a message sent at %d is labeled %s', (sent, label) => {
  expect(sentAt(sent, now)).toBe(label)
})

test.each([
  ['fixable today', seconds(2026, 11, 23, 22, 0), { kind: 'fix', until: 'today, 10:00 PM' }],
  ['fixable tomorrow', seconds(2026, 11, 24, 9, 12), { kind: 'fix', until: 'tomorrow, 9:12 AM' }],
  ['a day old', seconds(2026, 11, 23, 21, 30), { kind: 'wait', until: 'December 23' }],
  ['nearly a year old', seconds(2026, 2, 3, 9, 12), { kind: 'wait', until: 'March 3' }],
  ['a year old', seconds(2025, 11, 24, 21, 30), { kind: 'change' }],
])('a toilet that is %s', (_, changedAt, move) => {
  expect(toiletMove(changedAt, now)).toEqual(move)
})

test('a move now allows the next one a year later, with the year spelled out', () => {
  expect(nextMoveAfter(now)).toBe('December 24, 2027')
})
