import { expect, test } from 'vitest'
import { parseRoute, pathTo, type Route } from '../src/state/route.ts'

test.each<Route>([
  { name: 'chats' },
  { name: 'invite' },
  { name: 'compose' },
  { name: 'chat', id: 12 },
  { name: 'profile' },
  { name: 'toilet', place: 'work' },
  { name: 'accept', code: '7f3a' },
])('a link to %o opens that screen', (route) => {
  expect(parseRoute(pathTo(route))).toEqual(route)
})

test.each(['', '#/chats/abc', '#/toilets', '#/nowhere'])(
  '%j falls back to the chat list',
  (hash) => {
    expect(parseRoute(hash)).toEqual({ name: 'chats' })
  },
)

test('an invite code that could escape its request path is ignored', () => {
  expect(parseRoute('#/invite/..%2Fme')).toEqual({ name: 'invite' })
})
