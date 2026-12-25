import { expect, test } from 'vitest'
import { findChats, moveToTop } from '../src/state/chats.ts'

const ada = { id: 1, friend_id: 11, friend: 'Ada', unread: 0 }
const bob = { id: 2, friend_id: 12, friend: 'Bob', unread: 2 }
const cy = { id: 3, friend_id: 13, friend: 'Cy', unread: 5 }

test('a chat moves to the top with its new unread count, and the rest keep their order', () => {
  expect(moveToTop([ada, bob, cy], 3, 6)).toEqual([{ ...cy, unread: 6 }, ada, bob])
})

test('a chat moved without a new count keeps the one it had', () => {
  expect(moveToTop([ada, bob, cy], 2)).toEqual([bob, ada, cy])
})

test('a chat that is not listed cannot be moved', () => {
  expect(moveToTop([ada, bob], 3, 1)).toBeUndefined()
})

test.each([
  ['', ['Ada', 'Tomás Rivera']],
  [' tomas ', ['Tomás Rivera']],
  ['RIV', ['Tomás Rivera']],
  ['zed', []],
])('searching chats for %j finds %j', (typed, friends) => {
  const chats = [ada, { ...bob, friend: 'Tomás Rivera' }]
  expect(findChats(chats, typed).map((chat) => chat.friend)).toEqual(friends)
})
