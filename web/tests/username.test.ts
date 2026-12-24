import { expect, test } from 'vitest'
import { cleanUsername, isUsername } from '../src/state/username.ts'

test.each(['@Bud_3', ' bud_3 ', 'BUD_3'])('%j is read as bud_3', (typed) => {
  expect(cleanUsername(typed)).toBe('bud_3')
})

test.each(['ab', 'a'.repeat(21), 'bud three', 'bud-3', ''])('%j is not a username', (name) => {
  expect(isUsername(name)).toBe(false)
})
