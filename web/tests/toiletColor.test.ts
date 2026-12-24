import { expect, test } from 'vitest'
import { TOILET_COLORS, toiletColor } from '../src/ui/toiletColor.ts'

test('seven people who joined in a row get all seven colors', () => {
  const people = Array.from({ length: 7 }, (_, index) => 40 + index)
  expect(new Set(people.map(toiletColor))).toEqual(new Set(TOILET_COLORS))
})
