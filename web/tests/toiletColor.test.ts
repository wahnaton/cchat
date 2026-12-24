import { expect, test } from 'vitest'
import { TOILET_COLORS, toiletColor } from '../src/ui/toiletColor.ts'

test('a group of friends gets all seven colors', () => {
  const names = Array.from({ length: 50 }, (_, index) => `Friend ${String(index)}`)
  expect(new Set(names.map(toiletColor))).toEqual(new Set(TOILET_COLORS))
})
