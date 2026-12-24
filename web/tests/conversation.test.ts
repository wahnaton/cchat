import { expect, test } from 'vitest'
import type { Message } from '../src/state/api.ts'
import { joinNewest, joinSent } from '../src/state/conversation.ts'

const message = (id: number): Message => ({ id, sender: 1, content: String(id), sent_at: id })
const messages = (...ids: number[]) => ids.map(message)

test('new messages keep the older pages already loaded', () => {
  expect(joinNewest(messages(1, 2, 3), messages(3, 4))).toEqual(messages(1, 2, 3, 4))
})

test('messages missed in between are not skipped over', () => {
  expect(joinNewest(messages(1, 2), messages(8, 9))).toEqual(messages(8, 9))
})

test.each([
  ['the messages before it', messages(1, 2)],
  ['an empty chat', []],
])('a sent message stays when a slower response brings %s', (_, newest) => {
  expect(joinNewest(messages(3), newest)).toEqual([...newest, message(3)])
})

test('a sent message that already arrived is shown once, in order', () => {
  expect(joinSent(messages(1, 2, 3), message(2))).toEqual(messages(1, 2, 3))
})
